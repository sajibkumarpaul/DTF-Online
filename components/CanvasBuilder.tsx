import React, { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import {
  DTF_PRICE_PER_SQ_INCH,
  APPAREL_DATA,
  APPAREL_COLORS,
  APPAREL_SIZES,
  GARMENT_STUDIO_BG,
} from '../constants';
import {
  Upload,
  Trash2,
  AlertCircle,
  ShoppingCart,
  ArrowLeft,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignStartVertical,
  AlignEndVertical,
  AlignCenterVertical,
  RotateCcw,
  RotateCw,
  Link as LinkIcon,
  Link2Off,
  AlertTriangle,
  RotateCw as RotateIcon,
  Type as TypeIcon,
  Bold,
  Italic,
  Layers as LayersIcon,
  Eye,
  EyeOff,
  Lock,
  Unlock,
  ChevronUp,
  ChevronDown,
  ArrowUp,
  ArrowDown,
  ZoomIn,
  ZoomOut,
  Check,
} from 'lucide-react';
import {
  CartItem,
  DesignerMode,
  GarmentViewId,
  NormalizedArtworkItem,
  Product,
} from '../types';
import { StoreService } from '../services/store';
import { TShirtMockup } from './TShirtMockup';
import DtfRollSection from './DtfRollSection';
import {
  PRINTFUL_VIEWS,
  STAGE_HEIGHT,
  STAGE_WIDTH,
  VIEW_SPECS,
  extractNormalizedArtwork,
} from '../src/lib/printfulGarmentEngine';

declare const fabric: any;

interface CanvasBuilderProps {
  onBack: () => void;
  onAddToCart: (item: CartItem) => void;
}

interface CanvasLayer {
  id: string;
  name: string;
  type: string;
  visible: boolean;
  locked: boolean;
  active: boolean;
  ref: any;
}

const FONT_CATEGORIES = [
  {
    label: 'Modern Sans',
    fonts: [
      { name: 'Inter', value: 'Inter, sans-serif' },
      { name: 'Montserrat', value: 'Montserrat' },
      { name: 'Poppins', value: 'Poppins' },
      { name: 'Space Grotesk', value: 'Space Grotesk' },
      { name: 'Titillium Web', value: 'Titillium Web' },
      { name: 'Comfortaa', value: 'Comfortaa' },
    ],
  },
  {
    label: 'Streetwear & Heavy',
    fonts: [
      { name: 'Bebas Neue', value: 'Bebas Neue' },
      { name: 'Anton', value: 'Anton' },
      { name: 'Alfa Slab One', value: 'Alfa Slab One' },
      { name: 'Russo One', value: 'Russo One' },
      { name: 'Oswald', value: 'Oswald' },
    ],
  },
  {
    label: 'Retro & Display',
    fonts: [
      { name: 'Bangers', value: 'Bangers' },
      { name: 'Luckiest Guy', value: 'Luckiest Guy' },
      { name: 'Press Start 2P', value: 'Press Start 2P' },
      { name: 'Righteous', value: 'Righteous' },
      { name: 'Special Elite', value: 'Special Elite' },
      { name: 'Monoton', value: 'Monoton' },
      { name: 'Creepster', value: 'Creepster' },
    ],
  },
  {
    label: 'Script & Cursive',
    fonts: [
      { name: 'Pacifico', value: 'Pacifico' },
      { name: 'Dancing Script', value: 'Dancing Script' },
      { name: 'Satisfy', value: 'Satisfy' },
      { name: 'Lobster', value: 'Lobster' },
    ],
  },
  {
    label: 'Serif & Elegant',
    fonts: [
      { name: 'Playfair Display', value: 'Playfair Display' },
      { name: 'Cinzel', value: 'Cinzel' },
      { name: 'Abril Fatface', value: 'Abril Fatface' },
      { name: 'Patua One', value: 'Patua One' },
    ],
  },
  {
    label: 'Utility',
    fonts: [{ name: 'Roboto Mono', value: 'Roboto Mono, monospace' }],
  },
];

type ViewRecord<T> = Record<GarmentViewId, T>;

const createEmptyViewJson = (): ViewRecord<string | null> => ({
  front: null,
  back: null,
  sleeve_left: null,
  sleeve_right: null,
  neck: null,
});

const createEmptyHistory = (): ViewRecord<string[]> => ({
  front: [],
  back: [],
  sleeve_left: [],
  sleeve_right: [],
  neck: [],
});

const createEmptyHistoryIndex = (): ViewRecord<number> => ({
  front: -1,
  back: -1,
  sleeve_left: -1,
  sleeve_right: -1,
  neck: -1,
});

const createEmptyStats = (): ViewRecord<{ width: number; height: number }> => ({
  front: { width: 0, height: 0 },
  back: { width: 0, height: 0 },
  sleeve_left: { width: 0, height: 0 },
  sleeve_right: { width: 0, height: 0 },
  neck: { width: 0, height: 0 },
});

const createEmptyNormalizedArt = (): ViewRecord<NormalizedArtworkItem[]> => ({
  front: [],
  back: [],
  sleeve_left: [],
  sleeve_right: [],
  neck: [],
});

const SERIALIZED_PROPS = [
  'name',
  'customName',
  'selectable',
  'evented',
  'id',
  'src',
  'opacity',
  'visible',
];

const CanvasBuilder: React.FC<CanvasBuilderProps> = ({ onBack, onAddToCart }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fabricRef = useRef<any>(null);
  const isInternalChange = useRef<boolean>(false);

  const [activeTab, setActiveTab] = useState<GarmentViewId>('front');
  const [designerMode, setDesignerMode] = useState<DesignerMode>('edit');
  const [viewJSON, setViewJSON] = useState<ViewRecord<string | null>>(createEmptyViewJson);
  const viewJSONRef = useRef<ViewRecord<string | null>>(viewJSON);
  useEffect(() => {
    viewJSONRef.current = viewJSON;
  }, [viewJSON]);

  const [normalizedArtByView, setNormalizedArtByView] = useState<
    ViewRecord<NormalizedArtworkItem[]>
  >(createEmptyNormalizedArt);
  const normalizedArtRef = useRef(normalizedArtByView);
  useEffect(() => {
    normalizedArtRef.current = normalizedArtByView;
  }, [normalizedArtByView]);

  const [history, setHistory] = useState<ViewRecord<string[]>>(createEmptyHistory);
  const [historyIndex, setHistoryIndex] = useState<ViewRecord<number>>(createEmptyHistoryIndex);

  const activeStoreProducts = StoreService.getProducts().filter((p) => p.activeStatus);
  const initialProduct =
    activeStoreProducts.length > 0 ? activeStoreProducts[0] : (APPAREL_DATA[0] as any);
  const initialColors =
    initialProduct.colors && initialProduct.colors.length > 0
      ? initialProduct.colors
      : APPAREL_COLORS;

  const [availableProducts] = useState<Product[]>(
    activeStoreProducts.length > 0 ? activeStoreProducts : (APPAREL_DATA as any)
  );
  const [selectedProduct, setSelectedProduct] = useState<any>(initialProduct);
  const [selectedColor, setSelectedColor] = useState(initialColors[0]);
  const [selectedSize, setSelectedSize] = useState('L');
  const [onlyPrint, setOnlyPrint] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [hasSelection, setHasSelection] = useState(false);
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [isLocked, setIsLocked] = useState(true);
  const [showWarning, setShowWarning] = useState(false);

  const [focusedField, setFocusedField] = useState<'width' | 'height' | 'rotation' | 'text' | null>(
    null
  );
  const focusedFieldRef = useRef<'width' | 'height' | 'rotation' | 'text' | null>(null);

  const [printStats, setPrintStats] =
    useState<ViewRecord<{ width: number; height: number }>>(createEmptyStats);

  const [layers, setLayers] = useState<CanvasLayer[]>([]);
  const [inputW, setInputW] = useState<string>('0');
  const [inputH, setInputH] = useState<string>('0');
  const [inputR, setInputR] = useState<string>('0');
  const [inputText, setInputText] = useState<string>('');
  const [fontSize, setFontSize] = useState<number>(20);
  const [fontFamily, setFontFamily] = useState<string>(FONT_CATEGORIES[0].fonts[0].value);
  const [isBold, setIsBold] = useState(false);
  const [isItalic, setIsItalic] = useState(false);
  const [textColor, setTextColor] = useState('#000000');

  const [neckBoundaryWidth, setNeckBoundaryWidth] = useState(VIEW_SPECS.neck.widthInch);
  const [neckBoundaryHeight, setNeckBoundaryHeight] = useState(VIEW_SPECS.neck.heightInch);
  const neckDimsRef = useRef({ w: VIEW_SPECS.neck.widthInch, h: VIEW_SPECS.neck.heightInch });
  useEffect(() => {
    neckDimsRef.current = { w: neckBoundaryWidth, h: neckBoundaryHeight };
  }, [neckBoundaryWidth, neckBoundaryHeight]);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const showVerticalLine = useRef(false);
  const showHorizontalLine = useRef(false);
  const lastAngleWasZero = useRef(false);
  const lastXWasCentered = useRef(false);
  const lastYWasCentered = useRef(false);

  const activeTabRef = useRef<GarmentViewId>(activeTab);
  useEffect(() => {
    activeTabRef.current = activeTab;
  }, [activeTab]);
  useEffect(() => {
    focusedFieldRef.current = focusedField;
  }, [focusedField]);

  const activeSpec = VIEW_SPECS[activeTab];

  // Merged swatch bar: always shows the selected product's colors (12 Printful swatches by default)
  const productSwatches = useMemo(() => {
    const prodColors =
      selectedProduct?.colors && selectedProduct.colors.length > 0
        ? selectedProduct.colors
        : APPAREL_COLORS;
    return prodColors;
  }, [selectedProduct]);

  const getBoundaryRectForView = useCallback((view: GarmentViewId) => {
    const spec = VIEW_SPECS[view];
    if (view === 'neck') {
      const w = neckDimsRef.current.w * spec.stagePxPerInch;
      const h = neckDimsRef.current.h * spec.stagePxPerInch;
      return {
        x: (STAGE_WIDTH - w) / 2,
        y: spec.box.centerY - h / 2,
        width: w,
        height: h,
        centerX: STAGE_WIDTH / 2,
        centerY: spec.box.centerY,
        pxPerInch: spec.stagePxPerInch,
        maxWidthInch: neckDimsRef.current.w,
        maxHeightInch: neckDimsRef.current.h,
      };
    }
    return {
      x: spec.box.x,
      y: spec.box.y,
      width: spec.box.width,
      height: spec.box.height,
      centerX: spec.box.centerX,
      centerY: spec.box.centerY,
      pxPerInch: spec.stagePxPerInch,
      maxWidthInch: spec.widthInch,
      maxHeightInch: spec.heightInch,
    };
  }, []);

  useEffect(() => {
    if (fabricRef.current) {
      fabricRef.current.calcOffset();
    }
  }, [zoom, designerMode]);

  const updateLayers = useCallback((canvas: any) => {
    if (!canvas) return;
    const objects = canvas.getObjects().filter((o: any) => o.name !== 'boundary');
    const activeObject = canvas.getActiveObject();

    const newLayers: CanvasLayer[] = objects
      .map((obj: any, index: number) => ({
        id: obj.id || `layer-${index}-${Date.now()}`,
        name:
          obj.customName ||
          (obj.type === 'i-text'
            ? `Text: ${(obj.text || '').substring(0, 12)}`
            : `Artwork ${index + 1}`),
        type: obj.type,
        visible: obj.visible !== false,
        locked: obj.lockMovementX || false,
        active: activeObject === obj,
        ref: obj,
      }))
      .reverse();

    setLayers(newLayers);
  }, []);

  const playBeep = useCallback((freq = 880) => {
    try {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') ctx.resume();

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.08, ctx.currentTime + 0.01);
      gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.09);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.09);
    } catch {
      // Ignore audio block errors
    }
  }, []);

  const syncNormalizedForActiveView = useCallback((canvas: any, view: GarmentViewId) => {
    if (!canvas) return;
    const normalized = extractNormalizedArtwork(canvas, view);
    setNormalizedArtByView((prev) => ({
      ...prev,
      [view]: normalized,
    }));
  }, []);

  const updateStats = useCallback(
    (canvas: any) => {
      if (!canvas) return;
      const currentTab = activeTabRef.current;
      const rectInfo = getBoundaryRectForView(currentTab);
      const pxPerInch = rectInfo.pxPerInch;
      const objects = canvas
        .getObjects()
        .filter((o: any) => o.name !== 'boundary' && o.visible !== false);

      if (objects.length === 0) {
        setPrintStats((prev) => ({
          ...prev,
          [currentTab]: { width: 0, height: 0 },
        }));
      } else {
        let minX = Infinity;
        let minY = Infinity;
        let maxX = -Infinity;
        let maxY = -Infinity;
        objects.forEach((obj: any) => {
          const b = obj.getBoundingRect();
          minX = Math.min(minX, b.left);
          minY = Math.min(minY, b.top);
          maxX = Math.max(maxX, b.left + b.width);
          maxY = Math.max(maxY, b.top + b.height);
        });
        const clampedW = Math.min(
          rectInfo.maxWidthInch,
          parseFloat(((maxX - minX) / pxPerInch).toFixed(2))
        );
        const clampedH = Math.min(
          rectInfo.maxHeightInch,
          parseFloat(((maxY - minY) / pxPerInch).toFixed(2))
        );
        setPrintStats((prev) => ({
          ...prev,
          [currentTab]: {
            width: Math.max(0, clampedW),
            height: Math.max(0, clampedH),
          },
        }));
      }

      const activeObject = canvas.getActiveObject();
      if (activeObject) {
        const w = activeObject.getScaledWidth();
        const h = activeObject.getScaledHeight();
        const r = activeObject.angle || 0;
        setSelectedType(activeObject.type);

        if (focusedFieldRef.current !== 'width') setInputW((w / pxPerInch).toFixed(2));
        if (focusedFieldRef.current !== 'height') setInputH((h / pxPerInch).toFixed(2));
        if (focusedFieldRef.current !== 'rotation') setInputR(Math.round(r).toString());

        if (activeObject.type === 'i-text') {
          setInputText(activeObject.text);
          setFontSize(Math.round(activeObject.fontSize * (activeObject.scaleX || 1)));
          setFontFamily(activeObject.fontFamily);
          setIsBold(activeObject.fontWeight === 'bold');
          setIsItalic(activeObject.fontStyle === 'italic');
          setTextColor(activeObject.fill);
        }
      } else {
        setSelectedType(null);
      }

      syncNormalizedForActiveView(canvas, currentTab);
      updateLayers(canvas);
    },
    [getBoundaryRectForView, syncNormalizedForActiveView, updateLayers]
  );

  const historyIndexRef = useRef(historyIndex);
  useEffect(() => {
    historyIndexRef.current = historyIndex;
  }, [historyIndex]);

  const saveToHistory = useCallback(() => {
    if (!fabricRef.current || isInternalChange.current) return;
    const json = JSON.stringify(fabricRef.current.toJSON(SERIALIZED_PROPS));
    const currentTab = activeTabRef.current;

    setViewJSON((prev) => ({ ...prev, [currentTab]: json }));

    setHistory((prev) => {
      const currentStack = prev[currentTab];
      const idx = historyIndexRef.current[currentTab];
      const newStack = currentStack.slice(0, idx + 1);
      if (newStack.length > 0 && newStack[newStack.length - 1] === json) return prev;
      return { ...prev, [currentTab]: [...newStack, json] };
    });
    setHistoryIndex((prev) => ({ ...prev, [currentTab]: prev[currentTab] + 1 }));
  }, []);

  const handlersRef = useRef({ updateStats, saveToHistory, playBeep, updateLayers });
  useEffect(() => {
    handlersRef.current = { updateStats, saveToHistory, playBeep, updateLayers };
  }, [updateStats, saveToHistory, playBeep, updateLayers]);

  const drawAlignmentLines = useCallback(
    (ctx: CanvasRenderingContext2D) => {
      if (!showVerticalLine.current && !showHorizontalLine.current) return;
      const rectInfo = getBoundaryRectForView(activeTabRef.current);

      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 1;
      ctx.strokeStyle = '#4a493e';

      if (showVerticalLine.current) {
        ctx.beginPath();
        ctx.moveTo(rectInfo.centerX, rectInfo.y);
        ctx.lineTo(rectInfo.centerX, rectInfo.y + rectInfo.height);
        ctx.stroke();
      }

      if (showHorizontalLine.current) {
        ctx.beginPath();
        ctx.moveTo(rectInfo.x, rectInfo.centerY);
        ctx.lineTo(rectInfo.x + rectInfo.width, rectInfo.centerY);
        ctx.stroke();
      }

      ctx.restore();
    },
    [getBoundaryRectForView]
  );

  const setupBoundary = useCallback(
    (canvas: any) => {
      if (!canvas) return;
      const currentTab = activeTabRef.current;
      const rectInfo = getBoundaryRectForView(currentTab);

      let boundary = canvas.getObjects().find((o: any) => o.name === 'boundary');
      if (!boundary) {
        boundary = new fabric.Rect({
          left: rectInfo.x,
          top: rectInfo.y,
          width: rectInfo.width,
          height: rectInfo.height,
          fill: 'transparent',
          stroke: 'transparent',
          strokeWidth: 1,
          selectable: false,
          evented: false,
          name: 'boundary',
          opacity: 0,
        });
        canvas.add(boundary);
      } else {
        boundary.set({
          left: rectInfo.x,
          top: rectInfo.y,
          width: rectInfo.width,
          height: rectInfo.height,
        });
      }

      // Apply strict Fabric.js clipPath to print box while keeping controls interactive outside edges
      const clipRect = new fabric.Rect({
        left: rectInfo.x,
        top: rectInfo.y,
        width: rectInfo.width,
        height: rectInfo.height,
        absolutePositioned: true,
      });
      canvas.clipPath = clipRect;
      canvas.controlsAboveOverlay = true;
      boundary.bringToFront();
      canvas.requestRenderAll();
    },
    [getBoundaryRectForView]
  );

  const clampObject = useCallback((obj: any, canvas: any): boolean => {
    const boundary = canvas.getObjects().find((o: any) => o.name === 'boundary');
    if (!boundary || !obj) return false;
    obj.setCoords();
    const bound = boundary.getBoundingRect();
    const objBound = obj.getBoundingRect();

    let offsetLeft = 0;
    let offsetTop = 0;
    let isOutside = false;

    if (objBound.left < bound.left) {
      offsetLeft = bound.left - objBound.left;
      isOutside = true;
    } else if (objBound.left + objBound.width > bound.left + bound.width) {
      offsetLeft = bound.left + bound.width - (objBound.left + objBound.width);
      isOutside = true;
    }

    if (objBound.top < bound.top) {
      offsetTop = bound.top - objBound.top;
      isOutside = true;
    } else if (objBound.top + objBound.height > bound.top + bound.height) {
      offsetTop = bound.top + bound.height - (objBound.top + objBound.height);
      isOutside = true;
    }

    if (isOutside) {
      const currentPos = obj.getCenterPoint();
      obj.setPositionByOrigin(
        new fabric.Point(currentPos.x + offsetLeft, currentPos.y + offsetTop),
        'center',
        'center'
      );
      obj.setCoords();
    }
    return isOutside;
  }, []);

  useEffect(() => {
    fabric.Object.prototype.padding = 0;
    fabric.Object.prototype.cornerColor = '#4a493e';
    fabric.Object.prototype.cornerSize = 6;
    fabric.Object.prototype.transparentCorners = false;
    fabric.Object.prototype.borderColor = '#4a493e';

    const canvas = new fabric.Canvas(canvasRef.current, {
      width: STAGE_WIDTH,
      height: STAGE_HEIGHT,
      backgroundColor: 'transparent',
      preserveObjectStacking: true,
      imageSmoothingEnabled: true,
      enableRetinaScaling: true,
      controlsAboveOverlay: true,
    });

    fabricRef.current = canvas;
    setupBoundary(canvas);

    const initialJSON = JSON.stringify(canvas.toJSON(SERIALIZED_PROPS));
    setHistory({
      front: [initialJSON],
      back: [initialJSON],
      sleeve_left: [initialJSON],
      sleeve_right: [initialJSON],
      neck: [initialJSON],
    });
    setHistoryIndex({
      front: 0,
      back: 0,
      sleeve_left: 0,
      sleeve_right: 0,
      neck: 0,
    });

    canvas.on({
      'object:moving': (e: any) => {
        const obj = e.target;
        const rectInfo = getBoundaryRectForView(activeTabRef.current);
        const threshold = 6;
        const currentPos = obj.getCenterPoint();

        if (Math.abs(currentPos.x - rectInfo.centerX) < threshold) {
          obj.setPositionByOrigin(
            new fabric.Point(rectInfo.centerX, currentPos.y),
            'center',
            'center'
          );
          if (!lastXWasCentered.current) {
            handlersRef.current.playBeep(660);
            lastXWasCentered.current = true;
          }
          showVerticalLine.current = true;
        } else {
          showVerticalLine.current = false;
          lastXWasCentered.current = false;
        }

        if (Math.abs(currentPos.y - rectInfo.centerY) < threshold) {
          obj.setPositionByOrigin(
            new fabric.Point(obj.getCenterPoint().x, rectInfo.centerY),
            'center',
            'center'
          );
          if (!lastYWasCentered.current) {
            handlersRef.current.playBeep(660);
            lastYWasCentered.current = true;
          }
          showHorizontalLine.current = true;
        } else {
          showHorizontalLine.current = false;
          lastYWasCentered.current = false;
        }

        obj.setCoords();
        const isOutside = clampObject(obj, canvas);
        setShowWarning(isOutside);
        handlersRef.current.updateStats(canvas);
      },
      'object:rotating': (e: any) => {
        const obj = e.target;
        const angle = obj.angle % 360;
        const snapThreshold = 3;

        if (Math.abs(angle) < snapThreshold || Math.abs(angle - 360) < snapThreshold) {
          if (!lastAngleWasZero.current) {
            obj.set('angle', 0);
            handlersRef.current.playBeep(880);
            obj.set('borderColor', '#10b981');
            setTimeout(() => obj.set('borderColor', '#4a493e'), 300);
            lastAngleWasZero.current = true;
          }
        } else {
          lastAngleWasZero.current = false;
        }
        handlersRef.current.updateStats(canvas);
      },
      'object:scaling': (e: any) => {
        const isOutside = clampObject(e.target, canvas);
        setShowWarning(isOutside);
        handlersRef.current.updateStats(canvas);
      },
      'selection:created': () => {
        setHasSelection(true);
        handlersRef.current.updateStats(canvas);
      },
      'selection:updated': () => {
        setHasSelection(true);
        handlersRef.current.updateStats(canvas);
      },
      'selection:cleared': () => {
        setHasSelection(false);
        setSelectedType(null);
        setInputW('0');
        setInputH('0');
        setInputR('0');
        setShowWarning(false);
        showVerticalLine.current = false;
        showHorizontalLine.current = false;
        handlersRef.current.updateLayers(canvas);
      },
      'object:modified': () => {
        showVerticalLine.current = false;
        showHorizontalLine.current = false;
        handlersRef.current.updateStats(canvas);
        handlersRef.current.saveToHistory();
      },
      'after:render': () => {
        const ctx = canvas.getContext();
        drawAlignmentLines(ctx);
      },
      'drag:end': () => {
        showVerticalLine.current = false;
        showHorizontalLine.current = false;
        canvas.requestRenderAll();
      },
      'object:added': () => {
        handlersRef.current.updateStats(canvas);
        handlersRef.current.saveToHistory();
      },
      'object:removed': () => {
        handlersRef.current.updateStats(canvas);
        handlersRef.current.saveToHistory();
      },
    });

    return () => {
      canvas.dispose();
      fabricRef.current = null;
    };
  }, [clampObject, drawAlignmentLines, getBoundaryRectForView, setupBoundary]);

  useEffect(() => {
    if (!fabricRef.current) return;
    setIsLoading(true);
    const canvas = fabricRef.current;
    const targetJSON = viewJSONRef.current[activeTab];
    isInternalChange.current = true;

    canvas.discardActiveObject();
    canvas.getObjects().forEach((o: any) => {
      if (o.name !== 'boundary') canvas.remove(o);
    });

    if (targetJSON) {
      canvas.loadFromJSON(targetJSON, () => {
        setupBoundary(canvas);
        canvas.requestRenderAll();
        updateStats(canvas);
        setIsLoading(false);
        isInternalChange.current = false;
      });
    } else {
      setupBoundary(canvas);
      updateStats(canvas);
      setIsLoading(false);
      isInternalChange.current = false;
    }
  }, [activeTab, setupBoundary, updateStats]);

  useEffect(() => {
    if (fabricRef.current && activeTab === 'neck') {
      setupBoundary(fabricRef.current);
    }
  }, [neckBoundaryWidth, neckBoundaryHeight, activeTab, setupBoundary]);

  useEffect(() => {
    if (!fabricRef.current) return;
    const boundary = fabricRef.current.getObjects().find((o: any) => o.name === 'boundary');
    if (!boundary) return;

    if (showWarning) {
      boundary.set({
        stroke: '#ef4444',
        strokeWidth: 1.5,
        strokeDashArray: [4, 4],
        opacity: 1,
      });
      handlersRef.current.playBeep(440);
    } else {
      boundary.set({
        stroke: 'transparent',
        strokeWidth: 1,
        opacity: 0,
      });
    }
    fabricRef.current.requestRenderAll();
  }, [showWarning]);

  const switchTab = (tab: GarmentViewId) => {
    if (tab === activeTab) return;
    if (fabricRef.current) {
      const currentJSON = JSON.stringify(fabricRef.current.toJSON(SERIALIZED_PROPS));
      setViewJSON((prev) => ({ ...prev, [activeTab]: currentJSON }));
      syncNormalizedForActiveView(fabricRef.current, activeTab);
    }
    setActiveTab(tab);
  };

  const toggleDesignerMode = (nextMode: DesignerMode) => {
    if (nextMode === designerMode) return;
    if (fabricRef.current) {
      const currentJSON = JSON.stringify(fabricRef.current.toJSON(SERIALIZED_PROPS));
      setViewJSON((prev) => ({ ...prev, [activeTab]: currentJSON }));
      syncNormalizedForActiveView(fabricRef.current, activeTab);
      if (nextMode === 'preview') {
        fabricRef.current.discardActiveObject();
        fabricRef.current.requestRenderAll();
      }
    }
    setDesignerMode(nextMode);
  };

  const undo = () => {
    const idx = historyIndex[activeTab];
    if (idx <= 0) return;
    isInternalChange.current = true;
    fabricRef.current.loadFromJSON(history[activeTab][idx - 1], () => {
      setupBoundary(fabricRef.current);
      fabricRef.current.requestRenderAll();
      updateStats(fabricRef.current);
      setHistoryIndex((prev) => ({ ...prev, [activeTab]: idx - 1 }));
      isInternalChange.current = false;
    });
  };

  const redo = () => {
    const idx = historyIndex[activeTab];
    const stack = history[activeTab];
    if (idx >= stack.length - 1) return;
    isInternalChange.current = true;
    fabricRef.current.loadFromJSON(stack[idx + 1], () => {
      setupBoundary(fabricRef.current);
      fabricRef.current.requestRenderAll();
      updateStats(fabricRef.current);
      setHistoryIndex((prev) => ({ ...prev, [activeTab]: idx + 1 }));
      isInternalChange.current = false;
    });
  };

  const handleManualResize = (dimension: 'width' | 'height' | 'rotation', valStr: string) => {
    const canvas = fabricRef.current;
    if (!canvas) return;
    const activeObject = canvas.getActiveObject();

    if (dimension === 'width') setInputW(valStr);
    else if (dimension === 'height') setInputH(valStr);
    else setInputR(valStr);

    if (!activeObject || valStr === '' || valStr === '.' || (valStr === '0' && dimension !== 'rotation'))
      return;

    const value = parseFloat(valStr);
    if (Number.isNaN(value)) return;

    if (dimension === 'rotation') {
      const angle = value % 360;
      activeObject.set('angle', angle);
      activeObject.setCoords();
      canvas.requestRenderAll();
      updateStats(canvas);
      return;
    }

    const rectInfo = getBoundaryRectForView(activeTabRef.current);
    const pxPerInch = rectInfo.pxPerInch;

    if (value <= 0) return;
    if (dimension === 'width' && value > rectInfo.maxWidthInch) {
      setShowWarning(true);
      return;
    }
    if (dimension === 'height' && value > rectInfo.maxHeightInch) {
      setShowWarning(true);
      return;
    }

    setShowWarning(false);
    const targetPx = value * pxPerInch;
    const currentW = activeObject.getScaledWidth();
    const currentH = activeObject.getScaledHeight();

    if (currentW === 0 || currentH === 0) return;

    if (dimension === 'width') {
      const scaleFactor = targetPx / currentW;
      activeObject.set('scaleX', activeObject.scaleX * scaleFactor);
      if (isLocked) {
        activeObject.set('scaleY', activeObject.scaleY * scaleFactor);
        setInputH((activeObject.getScaledHeight() / pxPerInch).toFixed(2));
      }
    } else {
      const scaleFactor = targetPx / currentH;
      activeObject.set('scaleY', activeObject.scaleY * scaleFactor);
      if (isLocked) {
        activeObject.set('scaleX', activeObject.scaleX * scaleFactor);
        setInputW((activeObject.getScaledWidth() / pxPerInch).toFixed(2));
      }
    }

    activeObject.setCoords();
    clampObject(activeObject, canvas);
    canvas.requestRenderAll();
    updateStats(canvas);
  };

  const handleTextUpdate = (
    type: 'content' | 'size' | 'family' | 'bold' | 'italic' | 'color',
    value: any
  ) => {
    const canvas = fabricRef.current;
    if (!canvas) return;
    const activeObject = canvas.getActiveObject();
    if (!activeObject || activeObject.type !== 'i-text') return;

    switch (type) {
      case 'content':
        setInputText(value);
        activeObject.set('text', value);
        break;
      case 'size': {
        const numSize = parseInt(value, 10);
        if (!Number.isNaN(numSize)) {
          setFontSize(numSize);
          activeObject.set('fontSize', numSize);
          activeObject.set({ scaleX: 1, scaleY: 1 });
        }
        break;
      }
      case 'family':
        setFontFamily(value);
        activeObject.set('fontFamily', value);
        break;
      case 'bold':
        setIsBold(value);
        activeObject.set('fontWeight', value ? 'bold' : 'normal');
        break;
      case 'italic':
        setIsItalic(value);
        activeObject.set('fontStyle', value ? 'italic' : 'normal');
        break;
      case 'color':
        setTextColor(value);
        activeObject.set('fill', value);
        break;
    }

    activeObject.setCoords();
    clampObject(activeObject, canvas);
    canvas.requestRenderAll();
    updateStats(canvas);
    saveToHistory();
  };

  const handleAddText = () => {
    if (designerMode !== 'edit') setDesignerMode('edit');
    const canvas = fabricRef.current;
    if (!canvas) return;
    const rectInfo = getBoundaryRectForView(activeTabRef.current);

    const text = new fabric.IText('Your Text', {
      id: `text-${Date.now()}`,
      left: rectInfo.centerX,
      top: rectInfo.centerY,
      fontFamily: 'Inter',
      fontSize: 22,
      fill:
        selectedColor.hex.toLowerCase() === '#141414' ||
        selectedColor.hex.toLowerCase() === '#1f2a44'
          ? '#FFFFFF'
          : '#141414',
      originX: 'center',
      originY: 'center',
      cornerColor: '#4a493e',
      cornerSize: 6,
      transparentCorners: false,
      borderColor: '#4a493e',
      padding: 0,
    });

    canvas.add(text);
    canvas.setActiveObject(text);
    text.setCoords();
    clampObject(text, canvas);
    canvas.requestRenderAll();
    updateStats(canvas);
  };

  const alignObject = (alignment: string) => {
    const canvas = fabricRef.current;
    const activeObject = canvas?.getActiveObject();
    const boundary = canvas?.getObjects().find((o: any) => o.name === 'boundary');
    if (!activeObject || !boundary) return;

    activeObject.setCoords();
    const bRect = boundary.getBoundingRect();
    const oRect = activeObject.getBoundingRect();
    const centerX = bRect.left + bRect.width / 2;
    const centerY = bRect.top + bRect.height / 2;

    switch (alignment) {
      case 'left':
        activeObject.setPositionByOrigin(
          new fabric.Point(bRect.left, oRect.top + oRect.height / 2),
          'left',
          'center'
        );
        break;
      case 'centerH':
        activeObject.setPositionByOrigin(
          new fabric.Point(centerX, activeObject.getCenterPoint().y),
          'center',
          'center'
        );
        break;
      case 'right':
        activeObject.setPositionByOrigin(
          new fabric.Point(bRect.left + bRect.width, oRect.top + oRect.height / 2),
          'right',
          'center'
        );
        break;
      case 'top':
        activeObject.setPositionByOrigin(
          new fabric.Point(oRect.left + oRect.width / 2, bRect.top),
          'center',
          'top'
        );
        break;
      case 'centerV':
        activeObject.setPositionByOrigin(
          new fabric.Point(activeObject.getCenterPoint().x, centerY),
          'center',
          'center'
        );
        break;
      case 'bottom':
        activeObject.setPositionByOrigin(
          new fabric.Point(oRect.left + oRect.width / 2, bRect.top + bRect.height),
          'center',
          'bottom'
        );
        break;
    }

    activeObject.setCoords();
    canvas.requestRenderAll();
    updateStats(canvas);
    saveToHistory();
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (designerMode !== 'edit') setDesignerMode('edit');

    const reader = new FileReader();
    reader.onload = (f) => {
      fabric.Image.fromURL(f.target?.result as string, (img: any) => {
        const canvas = fabricRef.current;
        if (!canvas) return;
        const rectInfo = getBoundaryRectForView(activeTabRef.current);

        img.set({
          id: `img-${Date.now()}`,
          originX: 'center',
          originY: 'center',
          cornerColor: '#4a493e',
          cornerSize: 6,
          transparentCorners: false,
          borderColor: '#4a493e',
          padding: 0,
        });

        const maxInitW = rectInfo.width * 0.72;
        const maxInitH = rectInfo.height * 0.72;
        const scale = Math.min(maxInitW / img.width, maxInitH / img.height, 1);
        img.scale(scale);
        img.set({ left: rectInfo.centerX, top: rectInfo.centerY });
        img.setCoords();
        canvas.add(img);
        canvas.setActiveObject(img);
        img.bringToFront();
        setupBoundary(canvas);
        updateStats(canvas);
        canvas.renderAll();
      });
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleDeleteSelected = () => {
    const canvas = fabricRef.current;
    if (!canvas) return;
    const activeObj = canvas.getActiveObject();
    if (!activeObj) return;
    canvas.remove(activeObj);
    canvas.discardActiveObject();
    canvas.requestRenderAll();
    updateStats(canvas);
  };

  const reorderLayer = (
    layer: CanvasLayer,
    action: 'front' | 'back' | 'forward' | 'backward'
  ) => {
    const canvas = fabricRef.current;
    if (!canvas || !layer.ref) return;
    switch (action) {
      case 'front':
        layer.ref.bringToFront();
        break;
      case 'back':
        layer.ref.sendToBack();
        break;
      case 'forward':
        layer.ref.bringForward();
        break;
      case 'backward':
        layer.ref.sendBackwards();
        break;
    }
    setupBoundary(canvas);
    canvas.requestRenderAll();
    updateLayers(canvas);
    saveToHistory();
  };

  const toggleLayerProperty = (layer: CanvasLayer, prop: 'visible' | 'locked') => {
    const canvas = fabricRef.current;
    if (!canvas || !layer.ref) return;
    if (prop === 'visible') {
      layer.ref.set('visible', !layer.ref.visible);
    } else {
      const nextLocked = !layer.ref.lockMovementX;
      layer.ref.set({
        lockMovementX: nextLocked,
        lockMovementY: nextLocked,
        lockScalingX: nextLocked,
        lockScalingY: nextLocked,
        lockRotation: nextLocked,
        hasControls: !nextLocked,
        selectable: !nextLocked,
      });
      if (nextLocked) canvas.discardActiveObject();
    }
    canvas.requestRenderAll();
    updateStats(canvas);
  };

  const renameLayer = (layer: CanvasLayer, newName: string) => {
    if (!layer.ref) return;
    layer.ref.set('customName', newName);
    updateLayers(fabricRef.current);
    saveToHistory();
  };

  // Multi-view DTF cost breakdown across all 5 areas
  const frontCost = printStats.front.width * printStats.front.height * DTF_PRICE_PER_SQ_INCH;
  const backCost = printStats.back.width * printStats.back.height * DTF_PRICE_PER_SQ_INCH;
  const sleeveLeftCost =
    printStats.sleeve_left.width * printStats.sleeve_left.height * DTF_PRICE_PER_SQ_INCH;
  const sleeveRightCost =
    printStats.sleeve_right.width * printStats.sleeve_right.height * DTF_PRICE_PER_SQ_INCH;
  const neckCost = printStats.neck.width * printStats.neck.height * DTF_PRICE_PER_SQ_INCH;
  const totalPrintCost = frontCost + backCost + sleeveLeftCost + sleeveRightCost + neckCost;
  const grandTotal = ((onlyPrint ? 0 : selectedProduct.basePrice) + totalPrintCost) * quantity;

  const handleAddToCartClick = () => {
    const latestJsonByView: ViewRecord<string | null> = { ...viewJSONRef.current };
    const latestNormalized: ViewRecord<NormalizedArtworkItem[]> = { ...normalizedArtRef.current };

    if (fabricRef.current) {
      const currentJSON = JSON.stringify(fabricRef.current.toJSON(SERIALIZED_PROPS));
      latestJsonByView[activeTab] = currentJSON;
      latestNormalized[activeTab] = extractNormalizedArtwork(fabricRef.current, activeTab);
    }

    onAddToCart({
      id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      productName: onlyPrint ? 'DTF Roll Print' : `${selectedProduct.type}`,
      quantity,
      unitPrice: grandTotal / quantity,
      total: grandTotal,
      color: onlyPrint ? undefined : selectedColor.name,
      colorHex: onlyPrint ? undefined : selectedColor.hex,
      size: onlyPrint ? undefined : selectedSize,
      isOnlyPrint: onlyPrint,
      frontCanvas: latestJsonByView.front || undefined,
      backCanvas: latestJsonByView.back || undefined,
      sleeveLeftCanvas: latestJsonByView.sleeve_left || undefined,
      sleeveRightCanvas: latestJsonByView.sleeve_right || undefined,
      neckCanvas: latestJsonByView.neck || undefined,
      normalizedArt: latestNormalized,
      stats: {
        frontW: printStats.front.width,
        frontH: printStats.front.height,
        backW: printStats.back.width,
        backH: printStats.back.height,
        sleeveLeftW: printStats.sleeve_left.width,
        sleeveLeftH: printStats.sleeve_left.height,
        sleeveRightW: printStats.sleeve_right.width,
        sleeveRightH: printStats.sleeve_right.height,
        neckW: printStats.neck.width,
        neckH: printStats.neck.height,
      },
    });
  };

  if (onlyPrint) {
    return (
      <DtfRollSection
        onAddToCart={onAddToCart}
        onBack={() => setOnlyPrint(false)}
      />
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-4 animate-in fade-in duration-300">
      {/* Studio Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="p-2 hover:bg-white rounded-xl transition-all text-slate-600 border border-slate-200/70 cursor-pointer"
            title="Back"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
            <button
              onClick={() => setOnlyPrint(false)}
              className={`px-3.5 py-1.5 text-xs font-black rounded-lg transition cursor-pointer ${
                !onlyPrint
                  ? 'bg-white text-[#4a493e] shadow-xs'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              T-Shirt Studio
            </button>
            <button
              onClick={() => setOnlyPrint(true)}
              className={`px-3.5 py-1.5 text-xs font-black rounded-lg transition cursor-pointer ${
                onlyPrint
                  ? 'bg-white text-indigo-600 shadow-xs'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              DTF Roll & Drive Upload
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {designerMode === 'edit' && (
            <div className="flex bg-slate-100 p-0.5 rounded-lg mr-1">
              <button
                onClick={undo}
                disabled={historyIndex[activeTab] <= 0}
                className="p-1.5 hover:bg-white rounded shadow-sm disabled:opacity-30 transition-all text-slate-600 cursor-pointer"
                title="Undo"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={redo}
                disabled={historyIndex[activeTab] >= history[activeTab].length - 1}
                className="p-1.5 hover:bg-white rounded shadow-sm disabled:opacity-30 transition-all text-slate-600 cursor-pointer"
                title="Redo"
              >
                <RotateCw className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
          <div className="text-[#4a493e] font-bold text-[11px] uppercase tracking-wider px-3 py-1.5 bg-[#f6f5f0] rounded-lg border border-[#e3e0d6]">
            {activeSpec.label} • {activeSpec.widthInch}" × {activeSpec.heightInch}" Area
          </div>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-4 items-start">
        {/* MAIN DESIGNER CANVAS AREA */}
        <div className="flex-1 w-full flex flex-col items-center gap-3">
          <div className="flex flex-col xl:flex-row gap-3 w-full">
            {/* PRINTFUL STUDIO CARD (#f6f5f0) */}
            <div
              className="rounded-2xl shadow-sm border border-[#e6e4dc] overflow-hidden flex-1 relative flex flex-col"
              style={{ backgroundColor: GARMENT_STUDIO_BG }}
            >
              {/* TOP BAR: View Pills + Edit / Preview Toggle */}
              <div className="flex flex-wrap items-center justify-between gap-2 px-4 pt-3.5 pb-2 border-b border-[#ebe8df]">
                <div className="flex flex-wrap items-center gap-1.5">
                  {PRINTFUL_VIEWS.map((viewId) => {
                    const isActive = activeTab === viewId;
                    const hasArt = (normalizedArtByView[viewId]?.length || 0) > 0;
                    return (
                      <button
                        key={viewId}
                        onClick={() => switchTab(viewId)}
                        className={`px-3.5 py-1.5 text-[11px] font-semibold rounded-full transition-all border cursor-pointer flex items-center gap-1.5 ${
                          isActive
                            ? 'bg-[#4a493e] text-white border-[#4a493e] shadow-xs'
                            : 'bg-white text-[#4a493e] border-[#e2dfd6] hover:border-[#b7b4a8]'
                        }`}
                      >
                        <span>{VIEW_SPECS[viewId].label}</span>
                        {hasArt && (
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              isActive ? 'bg-emerald-300' : 'bg-emerald-500'
                            }`}
                          />
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Edit | Preview Switch */}
                <div className="flex items-center bg-white border border-[#e2dfd6] p-0.5 rounded-full shadow-2xs">
                  <button
                    onClick={() => toggleDesignerMode('edit')}
                    className={`px-3.5 py-1 text-[11px] font-semibold rounded-full transition-all cursor-pointer ${
                      designerMode === 'edit'
                        ? 'bg-[#4a493e] text-white'
                        : 'text-[#66645a] hover:text-[#2b2a23]'
                    }`}
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => toggleDesignerMode('preview')}
                    className={`px-3.5 py-1 text-[11px] font-semibold rounded-full transition-all cursor-pointer ${
                      designerMode === 'preview'
                        ? 'bg-[#4a493e] text-white'
                        : 'text-[#66645a] hover:text-[#2b2a23]'
                    }`}
                  >
                    Preview
                  </button>
                </div>
              </div>

              {/* CENTER STAGE (#f6f5f0) */}
              <div
                className={`relative flex justify-center items-center min-h-[520px] overflow-hidden transition-all duration-300 ${
                  showWarning ? 'animate-flash-red' : ''
                }`}
                style={{ backgroundColor: GARMENT_STUDIO_BG }}
              >
                {isLoading && (
                  <div className="absolute inset-0 z-[100] bg-[#f6f5f0]/75 backdrop-blur-xs flex items-center justify-center font-bold text-[#4a493e] text-xs uppercase tracking-widest">
                    Loading {activeSpec.label}...
                  </div>
                )}

                {/* Right-side Edit Controls: Zoom (+, -, 100%) + ↑ ART / T TEXT / Delete in Edit mode ONLY */}
                {designerMode === 'edit' && (
                  <div className="absolute top-4 right-4 z-[110] flex flex-col gap-2">
                    <div className="flex flex-col gap-1.5 bg-white/90 backdrop-blur-sm border border-[#e2dfd6] p-1.5 rounded-2xl shadow-sm">
                      <button
                        onClick={() => setZoom((prev) => Math.min(prev + 0.15, 2))}
                        className="p-1.5 rounded-xl hover:bg-[#f6f5f0] transition active:scale-95 text-[#4a493e] cursor-pointer flex items-center justify-center"
                        title="Zoom In"
                      >
                        <ZoomIn className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setZoom((prev) => Math.max(prev - 0.15, 0.6))}
                        className="p-1.5 rounded-xl hover:bg-[#f6f5f0] transition active:scale-95 text-[#4a493e] cursor-pointer flex items-center justify-center"
                        title="Zoom Out"
                      >
                        <ZoomOut className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setZoom(1)}
                        className="px-1.5 py-1 rounded-xl hover:bg-[#f6f5f0] transition active:scale-95 text-[10px] font-bold text-[#4a493e] cursor-pointer"
                        title="Reset Zoom"
                      >
                        {Math.round(zoom * 100)}%
                      </button>
                    </div>

                    <div className="flex flex-col gap-1.5 bg-white/90 backdrop-blur-sm border border-[#e2dfd6] p-1.5 rounded-2xl shadow-sm">
                      <label
                        className="px-2 py-2 bg-[#4a493e] text-white rounded-xl font-bold text-[10px] cursor-pointer hover:bg-[#37362d] transition active:scale-95 flex flex-col items-center gap-0.5"
                        title="Upload Artwork"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        <span>ART</span>
                        <input
                          type="file"
                          className="hidden"
                          accept=".png,.jpg,.jpeg,.svg,.webp"
                          onChange={handleFileUpload}
                        />
                      </label>
                      <button
                        onClick={handleAddText}
                        className="px-2 py-2 bg-white border border-[#e2dfd6] text-[#4a493e] rounded-xl font-bold text-[10px] hover:bg-[#f6f5f0] transition active:scale-95 flex flex-col items-center gap-0.5 cursor-pointer"
                        title="Add Custom Text"
                      >
                        <TypeIcon className="w-3.5 h-3.5" />
                        <span>TEXT</span>
                      </button>
                      <button
                        disabled={!hasSelection}
                        onClick={handleDeleteSelected}
                        className={`p-2 rounded-xl transition active:scale-95 flex items-center justify-center ${
                          hasSelection
                            ? 'bg-red-50 text-red-600 hover:bg-red-100 cursor-pointer'
                            : 'bg-slate-50 text-slate-300 cursor-not-allowed'
                        }`}
                        title="Delete Selected"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}

                {designerMode === 'preview' && (
                  <div className="absolute top-3 left-4 z-[90] px-3 py-1 bg-white/85 backdrop-blur-xs border border-[#e2dfd6] rounded-full text-[10px] font-semibold text-[#4a493e]">
                    On-Body Studio Preview
                  </div>
                )}

                <div
                  className="relative w-[450px] h-[520px] flex items-center justify-center transition-transform duration-200 ease-out"
                  style={{ transform: `scale(${zoom})` }}
                >
                  {showWarning && designerMode === 'edit' && (
                    <div className="absolute top-3 left-1/2 -translate-x-1/2 z-[110] bg-red-600 text-white px-3 py-1 rounded-full text-[10px] font-black flex items-center gap-2 shadow-lg">
                      <AlertTriangle className="w-3 h-3" />
                      OUTSIDE PRINT AREA
                    </div>
                  )}

                  {/* 3-Layer Garment Engine (Layers 1 & 2 + Preview Layer 3) */}
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <TShirtMockup
                      colorHex={selectedColor.hex}
                      activeTab={activeTab}
                      mode={designerMode}
                      normalizedArt={normalizedArtByView[activeTab] || []}
                      neckBoundaryWidth={neckBoundaryWidth}
                      neckBoundaryHeight={neckBoundaryHeight}
                    />
                  </div>

                  {/* Interactive Fabric.js Layer 3 (Active in Edit mode only) */}
                  <div
                    className={`absolute inset-0 z-20 ${
                      designerMode === 'edit'
                        ? 'opacity-100 pointer-events-auto'
                        : 'opacity-0 pointer-events-none'
                    }`}
                  >
                    <canvas ref={canvasRef} />
                  </div>
                </div>
              </div>

              {/* BOTTOM PRINTFUL-STYLE VIEW PILLS MIRROR + COLOR SWATCH STRIP */}
              <div className="px-4 pb-3.5 pt-2 border-t border-[#ebe8df] space-y-3">
                {/* Centered Quick View Pills (Matching reference screenshot) */}
                <div className="flex flex-wrap items-center justify-center gap-2">
                  {PRINTFUL_VIEWS.map((viewId) => {
                    const isActive = activeTab === viewId;
                    return (
                      <button
                        key={`bottom-${viewId}`}
                        onClick={() => switchTab(viewId)}
                        className={`px-4 py-1.5 text-[11px] font-medium rounded-full transition-all border cursor-pointer ${
                          isActive
                            ? 'bg-[#4a493e] text-white border-[#4a493e] shadow-xs'
                            : 'bg-white text-[#4a493e] border-[#e2dfd6] hover:border-[#b7b4a8]'
                        }`}
                      >
                        {VIEW_SPECS[viewId].label}
                      </button>
                    );
                  })}
                </div>

                {/* Horizontal Scrollable Circular Color Swatch Strip */}
                <div className="flex items-center justify-between gap-3 bg-white/80 border border-[#e2dfd6] rounded-2xl px-3.5 py-2.5">
                  <div className="flex items-center gap-2.5 overflow-x-auto py-1 flex-1">
                    {productSwatches.map((color: { name: string; hex: string }) => {
                      const isSelected =
                        selectedColor.hex.toLowerCase() === color.hex.toLowerCase();
                      const isWhite =
                        color.hex.toLowerCase() === '#ffffff' ||
                        color.hex.toLowerCase() === '#f4f1ea';
                      return (
                        <button
                          key={color.name + color.hex}
                          onClick={() => setSelectedColor(color)}
                          title={color.name}
                          aria-label={`Select color ${color.name}`}
                          className={`relative flex-shrink-0 w-7 h-7 rounded-full transition-all cursor-pointer flex items-center justify-center ${
                            isSelected
                              ? 'ring-2 ring-[#4a493e] ring-offset-2 ring-offset-white scale-110'
                              : 'hover:scale-105'
                          } ${isWhite ? 'border border-slate-300' : 'border border-black/10'}`}
                          style={{ backgroundColor: color.hex }}
                        >
                          {isSelected && (
                            <Check
                              className={`w-3.5 h-3.5 ${
                                isWhite ? 'text-[#4a493e]' : 'text-white'
                              }`}
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                  <div className="hidden sm:flex flex-col items-end flex-shrink-0 pl-2 border-l border-[#e6e4dc]">
                    <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
                      Fabric Color
                    </span>
                    <span className="text-xs font-bold text-[#4a493e] whitespace-nowrap">
                      {selectedColor.name}
                    </span>
                  </div>
                </div>
              </div>

              {/* Edit Mode Alignment & Quick Action Bar */}
              {designerMode === 'edit' && (
                <div className="p-3 flex flex-col gap-2 bg-white border-t border-slate-100">
                  <div className="flex gap-2">
                    <label className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-[#4a493e] text-white rounded-lg font-black text-[10px] cursor-pointer hover:bg-[#3a3930] transition active:scale-95">
                      <Upload className="w-3.5 h-3.5" /> UPLOAD ARTWORK
                      <input
                        type="file"
                        className="hidden"
                        accept=".png,.jpg,.jpeg,.svg,.webp"
                        onChange={handleFileUpload}
                      />
                    </label>
                    <button
                      onClick={handleAddText}
                      className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-indigo-600 text-white rounded-lg font-black text-[10px] hover:bg-indigo-700 transition active:scale-95 cursor-pointer"
                    >
                      <TypeIcon className="w-3.5 h-3.5" /> ADD TEXT
                    </button>
                    <button
                      disabled={!hasSelection}
                      onClick={handleDeleteSelected}
                      className={`px-3 py-2 rounded-lg transition active:scale-95 ${
                        hasSelection
                          ? 'bg-red-50 text-red-600 hover:bg-red-100 cursor-pointer'
                          : 'bg-slate-50 text-slate-300 cursor-not-allowed'
                      }`}
                      title="Delete Selected"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="grid grid-cols-6 gap-1 bg-slate-50 p-1 rounded-lg border border-slate-100">
                    <button
                      disabled={!hasSelection}
                      onClick={() => alignObject('left')}
                      className="p-1.5 bg-white text-slate-500 hover:text-[#4a493e] rounded shadow-2xs flex justify-center disabled:opacity-40 cursor-pointer"
                      title="Align Left"
                    >
                      <AlignLeft className="w-3.5 h-3.5" />
                    </button>
                    <button
                      disabled={!hasSelection}
                      onClick={() => alignObject('centerH')}
                      className="p-1.5 bg-white text-slate-500 hover:text-[#4a493e] rounded shadow-2xs flex justify-center disabled:opacity-40 cursor-pointer"
                      title="Align Center Horizontal"
                    >
                      <AlignCenter className="w-3.5 h-3.5" />
                    </button>
                    <button
                      disabled={!hasSelection}
                      onClick={() => alignObject('right')}
                      className="p-1.5 bg-white text-slate-500 hover:text-[#4a493e] rounded shadow-2xs flex justify-center disabled:opacity-40 cursor-pointer"
                      title="Align Right"
                    >
                      <AlignRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      disabled={!hasSelection}
                      onClick={() => alignObject('top')}
                      className="p-1.5 bg-white text-slate-500 hover:text-[#4a493e] rounded shadow-2xs flex justify-center disabled:opacity-40 cursor-pointer"
                      title="Align Top"
                    >
                      <AlignStartVertical className="w-3.5 h-3.5" />
                    </button>
                    <button
                      disabled={!hasSelection}
                      onClick={() => alignObject('centerV')}
                      className="p-1.5 bg-white text-slate-500 hover:text-[#4a493e] rounded shadow-2xs flex justify-center disabled:opacity-40 cursor-pointer"
                      title="Align Center Vertical"
                    >
                      <AlignCenterVertical className="w-3.5 h-3.5" />
                    </button>
                    <button
                      disabled={!hasSelection}
                      onClick={() => alignObject('bottom')}
                      className="p-1.5 bg-white text-slate-500 hover:text-[#4a493e] rounded shadow-2xs flex justify-center disabled:opacity-40 cursor-pointer"
                      title="Align Bottom"
                    >
                      <AlignEndVertical className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* LAYERS PANEL (Edit mode only) */}
            {designerMode === 'edit' && (
              <div className="w-full xl:w-[220px] bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
                <div className="bg-slate-50 border-b border-slate-100 p-3 flex items-center justify-between">
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 flex items-center gap-1.5">
                    <LayersIcon className="w-3.5 h-3.5" /> Layers
                  </span>
                  <span className="text-[10px] font-black text-[#4a493e]">
                    {layers.length} items
                  </span>
                </div>
                <div className="flex-1 overflow-y-auto max-h-[480px] p-2 space-y-1.5">
                  {layers.length === 0 ? (
                    <div className="py-12 text-center">
                      <LayersIcon className="w-6 h-6 text-slate-200 mx-auto mb-2" />
                      <p className="text-[10px] font-bold text-slate-400 uppercase">
                        No Layers On {activeSpec.label}
                      </p>
                    </div>
                  ) : (
                    layers.map((layer) => (
                      <div
                        key={layer.id}
                        onClick={() => {
                          fabricRef.current.setActiveObject(layer.ref);
                          fabricRef.current.requestRenderAll();
                          updateStats(fabricRef.current);
                        }}
                        className={`group p-2 rounded-xl border transition-all cursor-pointer ${
                          layer.active
                            ? 'bg-[#f6f5f0] border-[#4a493e]/40'
                            : 'bg-slate-50 border-slate-100 hover:bg-white hover:border-slate-200'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1.5">
                          <input
                            type="text"
                            value={layer.name}
                            onChange={(e) => renameLayer(layer, e.target.value)}
                            className="bg-transparent border-none text-[10px] font-black text-slate-700 outline-none w-[110px] focus:text-[#4a493e]"
                          />
                          <div className="flex items-center gap-1">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleLayerProperty(layer, 'visible');
                              }}
                              className={`p-1 rounded ${
                                layer.visible
                                  ? 'text-slate-400 hover:text-[#4a493e]'
                                  : 'text-red-400 bg-red-50'
                              }`}
                            >
                              {layer.visible ? (
                                <Eye className="w-3 h-3" />
                              ) : (
                                <EyeOff className="w-3 h-3" />
                              )}
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleLayerProperty(layer, 'locked');
                              }}
                              className={`p-1 rounded ${
                                !layer.locked
                                  ? 'text-slate-400 hover:text-[#4a493e]'
                                  : 'text-amber-500 bg-amber-50'
                              }`}
                            >
                              {!layer.locked ? (
                                <Unlock className="w-3 h-3" />
                              ) : (
                                <Lock className="w-3 h-3" />
                              )}
                            </button>
                          </div>
                        </div>
                        <div className="flex items-center justify-between mt-1">
                          <span className="text-[8px] font-bold text-slate-400 uppercase tracking-tight">
                            {layer.type.replace('i-text', 'Text')}
                          </span>
                          <div className="flex items-center gap-0.5">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                reorderLayer(layer, 'forward');
                              }}
                              className="p-0.5 text-slate-400 hover:text-[#4a493e]"
                              title="Move Forward"
                            >
                              <ChevronUp className="w-3 h-3" />
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                reorderLayer(layer, 'backward');
                              }}
                              className="p-0.5 text-slate-400 hover:text-[#4a493e]"
                              title="Move Backward"
                            >
                              <ChevronDown className="w-3 h-3" />
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                reorderLayer(layer, 'front');
                              }}
                              className="p-0.5 text-slate-400 hover:text-[#4a493e]"
                              title="Bring to Front"
                            >
                              <ArrowUp className="w-3 h-3" />
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                reorderLayer(layer, 'back');
                              }}
                              className="p-0.5 text-slate-400 hover:text-[#4a493e]"
                              title="Send to Back"
                            >
                              <ArrowDown className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* TRANSFORM & TEXT CONTROLS */}
          {designerMode === 'edit' && (
            <div className="p-3 bg-slate-900 rounded-xl flex flex-col w-full gap-2 transition-all shadow-inner">
              <div className="flex justify-between items-center text-white text-[9px] font-bold">
                <div className="flex items-center gap-1.5 uppercase tracking-widest text-indigo-300">
                  <AlertCircle className="w-3 h-3" /> Transform Controls ({activeSpec.label})
                </div>
                {showWarning && (
                  <div className="flex items-center gap-1 text-red-400 animate-pulse font-black">
                    <AlertTriangle className="w-3 h-3" />
                    SIZE EXCEEDS {activeSpec.widthInch}" × {activeSpec.heightInch}" LIMIT
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-2 items-center justify-center py-1">
                <div className="flex items-center gap-1.5">
                  <span className="text-slate-400 uppercase text-[9px] font-black">W (in):</span>
                  <input
                    type="text"
                    value={inputW}
                    disabled={!hasSelection}
                    placeholder="0.00"
                    onFocus={() => setFocusedField('width')}
                    onBlur={() => {
                      setFocusedField(null);
                      updateStats(fabricRef.current);
                    }}
                    onChange={(e) => handleManualResize('width', e.target.value)}
                    className="w-16 bg-slate-800 border border-transparent rounded px-2 py-1 text-center text-white text-xs font-black focus:ring-1 focus:ring-indigo-500 disabled:opacity-30 transition-all"
                  />
                </div>

                <button
                  onClick={() => setIsLocked(!isLocked)}
                  className={`p-1.5 rounded-lg transition-all border cursor-pointer ${
                    isLocked
                      ? 'bg-indigo-600/20 border-indigo-500/50 text-indigo-400'
                      : 'bg-slate-800 border-slate-700 text-slate-500 hover:text-slate-300'
                  }`}
                  title={isLocked ? 'Unlock Aspect Ratio' : 'Lock Aspect Ratio'}
                >
                  {isLocked ? (
                    <LinkIcon className="w-3.5 h-3.5" />
                  ) : (
                    <Link2Off className="w-3.5 h-3.5" />
                  )}
                </button>

                <div className="flex items-center gap-1.5">
                  <span className="text-slate-400 uppercase text-[9px] font-black">H (in):</span>
                  <input
                    type="text"
                    value={inputH}
                    disabled={!hasSelection}
                    placeholder="0.00"
                    onFocus={() => setFocusedField('height')}
                    onBlur={() => {
                      setFocusedField(null);
                      updateStats(fabricRef.current);
                    }}
                    onChange={(e) => handleManualResize('height', e.target.value)}
                    className="w-16 bg-slate-800 border border-transparent rounded px-2 py-1 text-center text-white text-xs font-black focus:ring-1 focus:ring-indigo-500 disabled:opacity-30 transition-all"
                  />
                </div>

                <div className="w-px h-4 bg-slate-700 mx-1" />

                <div className="flex items-center gap-1.5">
                  <span className="text-slate-400 uppercase text-[9px] font-black flex items-center gap-1">
                    <RotateIcon className="w-2.5 h-2.5" /> R°:
                  </span>
                  <input
                    type="text"
                    value={inputR}
                    disabled={!hasSelection}
                    placeholder="0"
                    onFocus={() => setFocusedField('rotation')}
                    onBlur={() => {
                      setFocusedField(null);
                      updateStats(fabricRef.current);
                    }}
                    onChange={(e) => handleManualResize('rotation', e.target.value)}
                    className="w-14 bg-slate-800 border border-transparent rounded px-2 py-1 text-center text-white text-xs font-black focus:ring-1 focus:ring-indigo-500 disabled:opacity-30 transition-all"
                  />
                </div>
              </div>

              {selectedType === 'i-text' && (
                <div className="mt-2 pt-2 border-t border-slate-800 space-y-2">
                  <input
                    type="text"
                    value={inputText}
                    onFocus={() => setFocusedField('text')}
                    onBlur={() => setFocusedField(null)}
                    onChange={(e) => handleTextUpdate('content', e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded px-3 py-1.5 text-white text-xs font-medium focus:ring-1 focus:ring-indigo-500 outline-none"
                    placeholder="Enter text..."
                  />
                  <div className="flex gap-2 items-center">
                    <select
                      value={fontFamily}
                      onChange={(e) => handleTextUpdate('family', e.target.value)}
                      className="flex-1 bg-slate-800 border border-slate-700 rounded px-2 py-1.5 text-white text-xs font-black focus:ring-1 focus:ring-indigo-500 outline-none cursor-pointer"
                      style={{ fontFamily }}
                    >
                      {FONT_CATEGORIES.map((cat) => (
                        <optgroup
                          key={cat.label}
                          label={cat.label}
                          className="bg-slate-900 text-indigo-400 font-bold text-[10px] uppercase"
                        >
                          {cat.fonts.map((f) => (
                            <option
                              key={f.value}
                              value={f.value}
                              style={{ fontFamily: f.value }}
                              className="bg-slate-800 text-white"
                            >
                              {f.name}
                            </option>
                          ))}
                        </optgroup>
                      ))}
                    </select>
                    <input
                      type="number"
                      value={fontSize}
                      onChange={(e) => handleTextUpdate('size', e.target.value)}
                      className="w-14 bg-slate-800 border border-slate-700 rounded px-1.5 py-1 text-white text-xs font-black text-center outline-none"
                    />
                    <div className="flex gap-1">
                      <button
                        onClick={() => handleTextUpdate('bold', !isBold)}
                        className={`p-1.5 rounded border cursor-pointer ${
                          isBold
                            ? 'bg-indigo-600 text-white border-indigo-500'
                            : 'bg-slate-800 text-slate-400 border-slate-700'
                        }`}
                      >
                        <Bold className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleTextUpdate('italic', !isItalic)}
                        className={`p-1.5 rounded border cursor-pointer ${
                          isItalic
                            ? 'bg-indigo-600 text-white border-indigo-500'
                            : 'bg-slate-800 text-slate-400 border-slate-700'
                        }`}
                      >
                        <Italic className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5 py-1 items-center">
                    {APPAREL_COLORS.map((color) => (
                      <button
                        key={color.name}
                        onClick={() => handleTextUpdate('color', color.hex)}
                        className={`w-4 h-4 rounded-full border transition-all cursor-pointer ${
                          textColor === color.hex
                            ? 'ring-1 ring-white ring-offset-1 ring-offset-slate-900 scale-110'
                            : 'border-slate-700 hover:scale-110'
                        }`}
                        style={{ backgroundColor: color.hex }}
                        title={color.name}
                      />
                    ))}
                    <div className="w-px h-4 bg-slate-700 mx-0.5" />
                    <input
                      type="color"
                      value={textColor}
                      onChange={(e) => handleTextUpdate('color', e.target.value)}
                      className="w-5 h-5 rounded-full bg-transparent border-none p-0 cursor-pointer"
                    />
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* RIGHT PRODUCT SIDEBAR */}
        <div className="lg:w-[270px] w-full flex flex-col gap-3">
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 space-y-4">
            <div>
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 block">
                Studio Mode
              </label>
              <div className="grid grid-cols-2 gap-1 bg-slate-100 p-1 rounded-xl">
                <button
                  onClick={() => setOnlyPrint(false)}
                  className={`py-1.5 text-[10px] rounded-lg font-black uppercase cursor-pointer ${
                    !onlyPrint ? 'bg-white text-[#4a493e] shadow-xs' : 'text-slate-400'
                  }`}
                >
                  T-Shirt
                </button>
                <button
                  onClick={() => setOnlyPrint(true)}
                  className={`py-1.5 text-[10px] rounded-lg font-black uppercase cursor-pointer ${
                    onlyPrint ? 'bg-white text-indigo-600 shadow-xs' : 'text-slate-400'
                  }`}
                >
                  DTF Roll
                </button>
              </div>
            </div>

            {activeTab === 'neck' && (
              <div className="p-2.5 bg-[#f6f5f0] rounded-xl border border-[#e2dfd6] space-y-2">
                <label className="text-[9px] font-black text-[#4a493e] uppercase tracking-widest block">
                  Neck Label Area (Inches)
                </label>
                <div className="flex gap-2">
                  <div className="flex-1">
                    <span className="text-[8px] text-slate-500 font-bold block mb-0.5">Width</span>
                    <input
                      type="number"
                      value={neckBoundaryWidth}
                      onChange={(e) =>
                        setNeckBoundaryWidth(Math.min(4, Math.max(1, parseFloat(e.target.value) || 3)))
                      }
                      className="w-full bg-white border border-slate-200 rounded-lg px-2 py-1 text-xs font-black outline-none"
                      min="1"
                      max="4"
                      step="0.5"
                    />
                  </div>
                  <div className="flex-1">
                    <span className="text-[8px] text-slate-500 font-bold block mb-0.5">Height</span>
                    <input
                      type="number"
                      value={neckBoundaryHeight}
                      onChange={(e) =>
                        setNeckBoundaryHeight(Math.min(4, Math.max(1, parseFloat(e.target.value) || 3)))
                      }
                      className="w-full bg-white border border-slate-200 rounded-lg px-2 py-1 text-xs font-black outline-none"
                      min="1"
                      max="4"
                      step="0.5"
                    />
                  </div>
                </div>
              </div>
            )}

            <div>
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 block">
                Apparel Blank
              </label>
              <div className="space-y-1">
                {availableProducts.slice(0, 5).map((p) => (
                  <button
                    key={p.id}
                    onClick={() => {
                      setSelectedProduct(p);
                      const pColors =
                        p.colors && p.colors.length > 0 ? p.colors : APPAREL_COLORS;
                      if (
                        !pColors.some(
                          (c: any) => c.hex.toLowerCase() === selectedColor.hex.toLowerCase()
                        )
                      ) {
                        setSelectedColor(pColors[0]);
                      }
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl border transition-all cursor-pointer ${
                      selectedProduct.id === p.id
                        ? 'border-[#4a493e] bg-[#f6f5f0]'
                        : 'border-slate-100 hover:border-slate-200'
                    }`}
                  >
                    <div className="text-left leading-tight truncate mr-2">
                      <p className="font-black text-[11px] text-slate-900 truncate">{p.type}</p>
                      <p className="text-[9px] font-bold text-slate-400 truncate">{p.gsm}</p>
                    </div>
                    <span className="font-black text-xs text-[#4a493e] flex-shrink-0">
                      ৳{p.basePrice}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">
                  Size
                </label>
                <span className="text-[10px] font-bold text-[#4a493e]">{selectedColor.name}</span>
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {APPAREL_SIZES.map((size) => (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={`py-1.5 rounded-lg font-black text-xs border transition-colors cursor-pointer ${
                      selectedSize === size
                        ? 'border-[#4a493e] bg-[#4a493e] text-white'
                        : 'border-slate-200 text-slate-500 hover:bg-slate-50'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 block">
                Quantity
              </label>
              <div className="flex items-center gap-1 bg-slate-100 rounded-xl p-1 w-full">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-8 h-8 flex items-center justify-center bg-white rounded-lg shadow-2xs font-black text-slate-600 cursor-pointer"
                >
                  -
                </button>
                <span className="flex-grow text-center font-black text-sm text-slate-900">
                  {quantity}
                </span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="w-8 h-8 flex items-center justify-center bg-white rounded-lg shadow-2xs font-black text-slate-600 cursor-pointer"
                >
                  +
                </button>
              </div>
            </div>

            {/* Print Area Breakdown */}
            <div className="pt-2 border-t border-slate-100 space-y-1 text-[10px]">
              <p className="font-black uppercase tracking-wider text-slate-400 mb-1">
                Active Print Areas
              </p>
              {PRINTFUL_VIEWS.map((v) => {
                const st = printStats[v];
                if (st.width === 0 || st.height === 0) return null;
                return (
                  <div key={v} className="flex justify-between font-bold text-slate-700">
                    <span>{VIEW_SPECS[v].label}</span>
                    <span className="font-mono text-[#4a493e]">
                      {st.width}" × {st.height}"
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* PRICE & ADD TO CART */}
          <div className="bg-[#4a493e] p-4 rounded-2xl shadow-md text-white">
            <div className="space-y-1 font-bold text-xs">
              <div className="flex justify-between opacity-80">
                <span>Apparel Blank</span>
                <span>৳{onlyPrint ? 0 : selectedProduct.basePrice}</span>
              </div>
              <div className="flex justify-between opacity-80">
                <span>DTF Print (All Views)</span>
                <span>৳{totalPrintCost.toFixed(2)}</span>
              </div>
              <div className="h-px bg-white/15 my-2" />
              <div className="flex justify-between items-end">
                <div>
                  <p className="text-[9px] font-black uppercase text-stone-300">Total BDT</p>
                  <p className="text-2xl font-black tracking-tighter">
                    ৳{Math.round(grandTotal).toLocaleString()}
                  </p>
                </div>
              </div>
              <button
                onClick={handleAddToCartClick}
                className="w-full py-3 bg-white text-[#4a493e] rounded-xl font-black text-xs hover:bg-[#f6f5f0] transition-all flex items-center justify-center gap-2 mt-3 shadow-sm active:scale-95 cursor-pointer"
              >
                <ShoppingCart className="w-4 h-4" /> ADD TO CART
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CanvasBuilder;
