import { GarmentViewId, NormalizedArtworkItem } from '../../types';

export interface PrintAreaSpec {
  view: GarmentViewId;
  label: string;
  widthInch: number;
  heightInch: number;
  /** Pixels per inch on the 450x520 studio stage */
  stagePxPerInch: number;
  /** Print box geometry on the 450x520 stage */
  box: {
    x: number;
    y: number;
    width: number;
    height: number;
    centerX: number;
    centerY: number;
  };
  /** Print box center/size when projected onto the on-body Preview mode */
  previewBox: {
    x: number;
    y: number;
    width: number;
    height: number;
    skewYDeg?: number;
    rotateDeg?: number;
  };
}

export const STAGE_WIDTH = 450;
export const STAGE_HEIGHT = 520;
export const STUDIO_BG_HEX = '#f6f5f0';
export const ACTIVE_PILL_HEX = '#4a493e';
export const PRINT_BOX_STROKE_HEX = '#8c8a84';
export const EXPORT_DPI = 300;

export const PRINTFUL_VIEWS: GarmentViewId[] = [
  'front',
  'back',
  'sleeve_left',
  'sleeve_right',
  'neck',
];

export const VIEW_SPECS: Record<GarmentViewId, PrintAreaSpec> = {
  front: {
    view: 'front',
    label: 'Front side',
    widthInch: 11.3,
    heightInch: 16.5,
    stagePxPerInch: 14,
    box: {
      x: (STAGE_WIDTH - 11.3 * 14) / 2,
      y: 116,
      width: 11.3 * 14,
      height: 16.5 * 14,
      centerX: STAGE_WIDTH / 2,
      centerY: 116 + (16.5 * 14) / 2,
    },
    previewBox: {
      x: (STAGE_WIDTH - 11.3 * 13.4) / 2,
      y: 124,
      width: 11.3 * 13.4,
      height: 16.5 * 13.4,
    },
  },
  back: {
    view: 'back',
    label: 'Back side',
    widthInch: 11.3,
    heightInch: 16.5,
    stagePxPerInch: 14,
    box: {
      x: (STAGE_WIDTH - 11.3 * 14) / 2,
      y: 116,
      width: 11.3 * 14,
      height: 16.5 * 14,
      centerX: STAGE_WIDTH / 2,
      centerY: 116 + (16.5 * 14) / 2,
    },
    previewBox: {
      x: (STAGE_WIDTH - 11.3 * 13.4) / 2,
      y: 118,
      width: 11.3 * 13.4,
      height: 16.5 * 13.4,
    },
  },
  sleeve_left: {
    view: 'sleeve_left',
    label: 'Sleeve left',
    widthInch: 3.5,
    heightInch: 3.5,
    stagePxPerInch: 38,
    box: {
      x: (STAGE_WIDTH - 3.5 * 38) / 2,
      y: 205,
      width: 3.5 * 38,
      height: 3.5 * 38,
      centerX: STAGE_WIDTH / 2,
      centerY: 205 + (3.5 * 38) / 2,
    },
    previewBox: {
      x: 158,
      y: 215,
      width: 128,
      height: 128,
      rotateDeg: -4,
    },
  },
  sleeve_right: {
    view: 'sleeve_right',
    label: 'Sleeve right',
    widthInch: 3.5,
    heightInch: 3.5,
    stagePxPerInch: 38,
    box: {
      x: (STAGE_WIDTH - 3.5 * 38) / 2,
      y: 205,
      width: 3.5 * 38,
      height: 3.5 * 38,
      centerX: STAGE_WIDTH / 2,
      centerY: 205 + (3.5 * 38) / 2,
    },
    previewBox: {
      x: 164,
      y: 215,
      width: 128,
      height: 128,
      rotateDeg: 4,
    },
  },
  neck: {
    view: 'neck',
    label: 'Neck label inner',
    widthInch: 3,
    heightInch: 3,
    stagePxPerInch: 48,
    box: {
      x: (STAGE_WIDTH - 3 * 48) / 2,
      y: 206,
      width: 3 * 48,
      height: 3 * 48,
      centerX: STAGE_WIDTH / 2,
      centerY: 206 + (3 * 48) / 2,
    },
    previewBox: {
      x: (STAGE_WIDTH - 3 * 46) / 2,
      y: 208,
      width: 3 * 46,
      height: 3 * 46,
    },
  },
};

export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = (hex || '#ffffff').replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.padEnd(6, 'f').slice(0, 6);
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return { r: 255, g: 255, b: 255 };
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

export function rgbToHsl(r: number, g: number, b: number): { h: number; s: number; l: number } {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      case bn:
        h = (rn - gn) / d + 4;
        break;
    }
    h /= 6;
  }

  return { h: h * 360, s: s * 100, l: l * 100 };
}

export function hslToHex(h: number, s: number, l: number): string {
  const hn = ((h % 360) + 360) % 360;
  const sn = Math.max(0, Math.min(100, s)) / 100;
  const ln = Math.max(0, Math.min(100, l)) / 100;

  const c = (1 - Math.abs(2 * ln - 1)) * sn;
  const x = c * (1 - Math.abs(((hn / 60) % 2) - 1));
  const m = ln - c / 2;
  let r = 0;
  let g = 0;
  let b = 0;

  if (hn < 60) {
    r = c;
    g = x;
  } else if (hn < 120) {
    r = x;
    g = c;
  } else if (hn < 180) {
    g = c;
    b = x;
  } else if (hn < 240) {
    g = x;
    b = c;
  } else if (hn < 300) {
    r = x;
    b = c;
  } else {
    r = c;
    b = x;
  }

  const toHex = (v: number) =>
    Math.round((v + m) * 255)
      .toString(16)
      .padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

/**
 * Adjusts HSL lightness by deltaPercent (e.g. -22 for the inner back-neck crescent).
 */
export function adjustLightness(hex: string, deltaPercent: number): string {
  const { r, g, b } = hexToRgb(hex);
  const { h, s, l } = rgbToHsl(r, g, b);
  const nextL = Math.max(2, Math.min(98, l + deltaPercent));
  return hslToHex(h, s, nextL);
}

export function getPerceivedBrightness(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  return (r * 299 + g * 587 + b * 114) / 1000;
}

export function isLightFabric(hex: string): boolean {
  return getPerceivedBrightness(hex) > 135;
}

export function isDarkFabric(hex: string): boolean {
  return getPerceivedBrightness(hex) <= 95;
}

/**
 * Generates normalized artwork items (nx, ny, nw, nh in 0..1) from a Fabric canvas instance or JSON.
 */
export function extractNormalizedArtwork(
  canvasOrJson: any,
  view: GarmentViewId
): NormalizedArtworkItem[] {
  if (!canvasOrJson) return [];
  const spec = VIEW_SPECS[view];
  const { box } = spec;

  let objects: any[] = [];
  if (typeof canvasOrJson === 'string') {
    try {
      const parsed = JSON.parse(canvasOrJson);
      objects = Array.isArray(parsed.objects) ? parsed.objects : [];
    } catch {
      return [];
    }
  } else if (typeof canvasOrJson.getObjects === 'function') {
    objects = canvasOrJson.getObjects();
  } else if (Array.isArray(canvasOrJson.objects)) {
    objects = canvasOrJson.objects;
  }

  return objects
    .filter((obj) => obj && obj.name !== 'boundary' && obj.visible !== false)
    .map((obj, idx) => {
      const isFabricInstance = typeof obj.getScaledWidth === 'function';
      const scaledW = isFabricInstance
        ? obj.getScaledWidth()
        : (obj.width || 0) * (obj.scaleX || 1);
      const scaledH = isFabricInstance
        ? obj.getScaledHeight()
        : (obj.height || 0) * (obj.scaleY || 1);

      let centerX = obj.left || 0;
      let centerY = obj.top || 0;
      if (isFabricInstance && typeof obj.getCenterPoint === 'function') {
        const pt = obj.getCenterPoint();
        centerX = pt.x;
        centerY = pt.y;
      } else {
        if (obj.originX === 'left') centerX += scaledW / 2;
        if (obj.originY === 'top') centerY += scaledH / 2;
      }

      const nx = (centerX - box.x) / box.width;
      const ny = (centerY - box.y) / box.height;
      const nw = scaledW / box.width;
      const nh = scaledH / box.height;

      const isText = obj.type === 'i-text' || obj.type === 'text' || obj.type === 'textbox';

      return {
        id: obj.id || `art-${view}-${idx}`,
        type: isText ? 'text' : 'image',
        nx,
        ny,
        nw,
        nh,
        angle: obj.angle || 0,
        opacity: obj.opacity ?? 1,
        src: !isText ? obj.src : undefined,
        text: isText ? obj.text : undefined,
        fill: isText ? obj.fill : undefined,
        fontFamily: isText ? obj.fontFamily : undefined,
        fontWeight: isText ? obj.fontWeight : undefined,
        fontStyle: isText ? obj.fontStyle : undefined,
        fontSizeRatio: isText ? ((obj.fontSize || 20) * (obj.scaleY || 1)) / box.height : undefined,
      };
    });
}

// ============================================================================
// CRYSTAL-SHARP GARMENT SILHOUETTE PATHS (450 x 520 Coordinate Space)
// Exact geometry matching user's high-resolution studio replica reference
// ============================================================================

export const SILHOUETTE_PATHS = {
  /**
   * Front view: Crisp boxy drop-shoulder silhouette with scooped U-collar & clean angled sleeves
   */
  torsoFrontSilhouette: `
    M 176,26
    Q 225,52 274,26
    L 284,30
    L 346,52
    L 432,121
    L 394,189
    L 354,178
    L 358,448
    L 92,448
    L 96,178
    L 56,189
    L 18,121
    L 104,52
    L 166,30
    Z
  `,
  /**
   * Front view: inner back-neck crescent exposed inside the scooped front collar (-22% lightness)
   */
  frontInnerNeckCrescent: `
    M 176,26
    Q 225,52 274,26
    C 264,86 186,86 176,26
    Z
  `,
  /**
   * Front view: clean ribbed crew collar band
   */
  frontCollarBand: `
    M 176,26
    C 186,86 264,86 274,26
    L 284,30
    C 273,99 177,99 166,30
    Z
  `,
  /**
   * Back view: higher, straighter back neckline (NO inner front collar cavity)
   */
  backOuterSilhouette: `
    M 176,26
    Q 225,18 274,26
    L 284,30
    L 346,52
    L 432,121
    L 394,189
    L 354,178
    L 358,448
    L 92,448
    L 96,178
    L 56,189
    L 18,121
    L 104,52
    L 166,30
    Z
  `,
  backCollarBand: `
    M 176,26
    Q 225,18 274,26
    L 284,30
    Q 225,52 166,30
    Z
  `,
  /**
   * Zoomed Sleeve Left panel (dropped shoulder seam at top, wide twin-needle hem at bottom)
   */
  sleeveLeftSilhouette: `
    M 140,76
    C 195,58 265,58 314,82
    L 372,418
    C 278,434 172,434 78,418
    L 140,76
    Z
  `,
  /**
   * Zoomed Sleeve Right panel (mirrored anatomy)
   */
  sleeveRightSilhouette: `
    M 136,82
    C 185,58 255,58 310,76
    L 372,418
    C 278,434 172,434 78,418
    L 136,82
    Z
  `,
  /**
   * Macro Neck Label Inner view: ONLY inner back collar band, ribbed trim & herringbone neck-tape
   */
  neckMacroBody: `
    M 54,52
    C 120,86 330,86 396,52
    L 404,424
    C 404,444 388,460 368,460
    L 82,460
    C 62,460 46,444 46,424
    Z
  `,
  neckMacroCollarRib: `
    M 54,52
    C 120,86 330,86 396,52
    L 397.2,108
    C 324,142 126,142 52.8,108
    Z
  `,
  neckMacroHerringboneTape: `
    M 52.8,108
    C 126,142 324,142 397.2,108
    L 397.9,140
    C 324,174 126,174 52.1,140
    Z
  `,
};

/**
 * Generates an inline pure-SVG string of Layer 1 + Layer 2 (+ optional mannequin studio silhouette
 * in Preview mode) so both React UI and Offscreen HTML5 Canvas composite exporter use the exact
 * same single source of truth with ZERO external PNG/JPG garment assets.
 */
export function buildGarmentLayersSvgString(options: {
  view: GarmentViewId;
  colorHex: string;
  mode: 'edit' | 'preview';
}): string {
  const { view, colorHex, mode } = options;
  const innerCrescentHex = adjustLightness(colorHex, -22);
  const lightFabric = isLightFabric(colorHex);

  const contourStroke = lightFabric ? '#1c1c19' : '#141412';
  const seamLine = lightFabric ? 'rgba(28, 28, 25, 0.84)' : 'rgba(255, 255, 255, 0.54)';
  const stitchStroke = lightFabric ? 'rgba(28, 28, 25, 0.46)' : 'rgba(255, 255, 255, 0.45)';

  const mannequinBodySvg = mode === 'preview' ? buildMannequinTorsoSvg(view) : '';

  let layer1Svg = '';
  let layer2ShadingSvg = '';
  let layer2SeamSvg = '';

  if (view === 'front') {
    layer1Svg = `
      <path d="${SILHOUETTE_PATHS.torsoFrontSilhouette}" fill="${colorHex}" />
      <path d="${SILHOUETTE_PATHS.frontInnerNeckCrescent}" fill="${innerCrescentHex}" />
      <path d="${SILHOUETTE_PATHS.frontCollarBand}" fill="${colorHex}" />
    `;
    layer2ShadingSvg = `
      <path d="${SILHOUETTE_PATHS.frontCollarBand}" fill="${lightFabric ? 'url(#collarRibVertical)' : 'url(#collarRibDark)'}" opacity="0.78" />
      <path d="${SILHOUETTE_PATHS.frontInnerNeckCrescent}" fill="url(#neckCavityAO)" opacity="0.4" />
    `;
    layer2SeamSvg = `
      <path d="${SILHOUETTE_PATHS.torsoFrontSilhouette}" fill="none" stroke="${contourStroke}" stroke-width="1.35" stroke-linejoin="round" />
      <path d="M 176,26 C 186,86 264,86 274,26" fill="none" stroke="${seamLine}" stroke-width="1.05" />
      <path d="M 166,30 C 177,99 273,99 284,30" fill="none" stroke="${seamLine}" stroke-width="1.05" />
      <g clip-path="url(#frontInnerNeckClip)">
        <path d="M 176,29.5 Q 225,55.5 274,29.5" fill="none" stroke="${stitchStroke}" stroke-width="0.8" stroke-dasharray="2.5,2" />
        <path d="M 176,35 Q 225,61 274,35" fill="none" stroke="${seamLine}" stroke-width="0.95" />
        <path d="M 176,38.5 Q 225,64.5 274,38.5" fill="none" stroke="${stitchStroke}" stroke-width="0.8" stroke-dasharray="2.5,2" />
      </g>
      <path d="M 104,52 C 107,94 106,136 96,178" fill="none" stroke="${seamLine}" stroke-width="1.05" />
      <path d="M 346,52 C 343,94 344,136 354,178" fill="none" stroke="${seamLine}" stroke-width="1.05" />
      <path d="M 26.7,114 L 66.9,186" fill="none" stroke="${stitchStroke}" stroke-width="0.9" stroke-dasharray="3,2.5" />
      <path d="M 29.1,112.1 L 69.9,185.2" fill="none" stroke="${stitchStroke}" stroke-width="0.9" stroke-dasharray="3,2.5" />
      <path d="M 423.3,114 L 383.1,186" fill="none" stroke="${stitchStroke}" stroke-width="0.9" stroke-dasharray="3,2.5" />
      <path d="M 420.9,112.1 L 380.1,185.2" fill="none" stroke="${stitchStroke}" stroke-width="0.9" stroke-dasharray="3,2.5" />
      <path d="M 92,437 L 358,437" fill="none" stroke="${stitchStroke}" stroke-width="0.9" stroke-dasharray="3,2.5" />
      <path d="M 92,433 L 358,433" fill="none" stroke="${stitchStroke}" stroke-width="0.9" stroke-dasharray="3,2.5" />
    `;
  } else if (view === 'back') {
    layer1Svg = `
      <path d="${SILHOUETTE_PATHS.backOuterSilhouette}" fill="${colorHex}" />
      <path d="${SILHOUETTE_PATHS.backCollarBand}" fill="${colorHex}" />
    `;
    layer2ShadingSvg = `
      <path d="${SILHOUETTE_PATHS.backCollarBand}" fill="${lightFabric ? 'url(#collarRibVertical)' : 'url(#collarRibDark)'}" opacity="0.78" />
    `;
    layer2SeamSvg = `
      <path d="${SILHOUETTE_PATHS.backOuterSilhouette}" fill="none" stroke="${contourStroke}" stroke-width="1.35" stroke-linejoin="round" />
      <path d="M 166,30 Q 225,52 284,30" fill="none" stroke="${seamLine}" stroke-width="1.05" />
      <path d="M 163,33.5 Q 225,56.5 287,33.5" fill="none" stroke="${stitchStroke}" stroke-width="0.85" stroke-dasharray="2.5,2" />
      <path d="M 104,52 C 107,94 106,136 96,178" fill="none" stroke="${seamLine}" stroke-width="1.05" />
      <path d="M 346,52 C 343,94 344,136 354,178" fill="none" stroke="${seamLine}" stroke-width="1.05" />
      <path d="M 26.7,114 L 66.9,186" fill="none" stroke="${stitchStroke}" stroke-width="0.9" stroke-dasharray="3,2.5" />
      <path d="M 29.1,112.1 L 69.9,185.2" fill="none" stroke="${stitchStroke}" stroke-width="0.9" stroke-dasharray="3,2.5" />
      <path d="M 423.3,114 L 383.1,186" fill="none" stroke="${stitchStroke}" stroke-width="0.9" stroke-dasharray="3,2.5" />
      <path d="M 420.9,112.1 L 380.1,185.2" fill="none" stroke="${stitchStroke}" stroke-width="0.9" stroke-dasharray="3,2.5" />
      <path d="M 92,437 L 358,437" fill="none" stroke="${stitchStroke}" stroke-width="0.9" stroke-dasharray="3,2.5" />
      <path d="M 92,433 L 358,433" fill="none" stroke="${stitchStroke}" stroke-width="0.9" stroke-dasharray="3,2.5" />
    `;
  } else if (view === 'sleeve_left' || view === 'sleeve_right') {
    const pathD =
      view === 'sleeve_left'
        ? SILHOUETTE_PATHS.sleeveLeftSilhouette
        : SILHOUETTE_PATHS.sleeveRightSilhouette;
    layer1Svg = `<path d="${pathD}" fill="${colorHex}" />`;
    layer2SeamSvg = `
      <g clip-path="url(#sleeveActiveClip)">
        <path d="M 122,128 C 190,104 260,104 328,128" fill="none" stroke="${seamLine}" stroke-width="1.15" />
        <path d="M 120,134 C 190,110 260,110 330,134" fill="none" stroke="${stitchStroke}" stroke-width="0.9" stroke-dasharray="3,2.5" />
        <path d="M 124,122 C 190,98 260,98 326,122" fill="none" stroke="${stitchStroke}" stroke-width="0.9" stroke-dasharray="3,2.5" />
        <path d="M 82,395 C 174,410 276,410 368,395" fill="none" stroke="${stitchStroke}" stroke-width="0.95" stroke-dasharray="3.5,2.5" />
        <path d="M 81,401 C 174,416 276,416 369,401" fill="none" stroke="${stitchStroke}" stroke-width="0.95" stroke-dasharray="3.5,2.5" />
      </g>
      <path d="${pathD}" fill="none" stroke="${contourStroke}" stroke-width="1.35" stroke-linejoin="round" />
    `;
  } else {
    layer1Svg = `
      <path d="${SILHOUETTE_PATHS.neckMacroBody}" fill="${colorHex}" />
      <path d="${SILHOUETTE_PATHS.neckMacroCollarRib}" fill="${innerCrescentHex}" />
      <path d="${SILHOUETTE_PATHS.neckMacroHerringboneTape}" fill="${adjustLightness(colorHex, -10)}" />
    `;
    layer2ShadingSvg = `
      <g clip-path="url(#neckMacroClip)">
        <path d="${SILHOUETTE_PATHS.neckMacroCollarRib}" fill="url(#macroCollarRib)" />
        <path d="${SILHOUETTE_PATHS.neckMacroHerringboneTape}" fill="url(#herringboneTapePattern)" />
      </g>
    `;
    layer2SeamSvg = `
      <g clip-path="url(#neckMacroClip)">
        <path d="M 52.8,108 C 126,142 324,142 397.2,108" fill="none" stroke="${seamLine}" stroke-width="1.1" />
        <path d="M 52.1,140 C 126,174 324,174 397.9,140" fill="none" stroke="${seamLine}" stroke-width="1.1" />
        <path d="M 52,145 C 126,179 324,179 398,145" fill="none" stroke="${stitchStroke}" stroke-width="0.95" stroke-dasharray="3,2.5" />
        <path d="M 52.7,112 C 126,146 324,146 397.3,112" fill="none" stroke="${stitchStroke}" stroke-width="0.95" stroke-dasharray="3,2.5" />
      </g>
      <path d="${SILHOUETTE_PATHS.neckMacroBody}" fill="none" stroke="${contourStroke}" stroke-width="1.35" />
    `;
  }

  const activeSleevePath =
    view === 'sleeve_left' ? SILHOUETTE_PATHS.sleeveLeftSilhouette : SILHOUETTE_PATHS.sleeveRightSilhouette;

  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${STAGE_WIDTH} ${STAGE_HEIGHT}" width="${STAGE_WIDTH}" height="${STAGE_HEIGHT}">
      <defs>
        <pattern id="collarRibVertical" width="3.2" height="14" patternUnits="userSpaceOnUse">
          <line x1="1" y1="0" x2="1" y2="14" stroke="rgba(25,24,20,0.2)" stroke-width="0.7" />
          <line x1="2.4" y1="0" x2="2.4" y2="14" stroke="rgba(255,255,255,0.22)" stroke-width="0.55" />
        </pattern>
        <pattern id="collarRibDark" width="3.2" height="14" patternUnits="userSpaceOnUse">
          <line x1="1" y1="0" x2="1" y2="14" stroke="rgba(255,255,255,0.18)" stroke-width="0.65" />
        </pattern>
        <pattern id="macroCollarRib" width="6" height="24" patternUnits="userSpaceOnUse">
          <line x1="2" y1="0" x2="2" y2="24" stroke="rgba(25,24,20,0.22)" stroke-width="1.5" />
          <line x1="4.5" y1="0" x2="4.5" y2="24" stroke="rgba(255,255,255,0.2)" stroke-width="0.8" />
        </pattern>
        <pattern id="herringboneTapePattern" width="12" height="10" patternUnits="userSpaceOnUse">
          <path d="M 0,5 L 6,1 L 12,5 M 0,10 L 6,6 L 12,10" fill="none" stroke="rgba(30,28,24,0.18)" stroke-width="1" />
        </pattern>
        <clipPath id="frontInnerNeckClip">
          <path d="${SILHOUETTE_PATHS.frontInnerNeckCrescent}" />
        </clipPath>
        <clipPath id="sleeveActiveClip">
          <path d="${activeSleevePath}" />
        </clipPath>
        <clipPath id="neckMacroClip">
          <path d="${SILHOUETTE_PATHS.neckMacroBody}" />
        </clipPath>
        <linearGradient id="neckCavityAO" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="rgba(0,0,0,0.12)" />
          <stop offset="65%" stop-color="rgba(0,0,0,0.03)" />
          <stop offset="100%" stop-color="rgba(0,0,0,0)" />
        </linearGradient>
        <linearGradient id="mannequinTone" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#DDD8CF" />
          <stop offset="100%" stop-color="#C9C3B8" />
        </linearGradient>
      </defs>
      ${mannequinBodySvg}
      <g id="layer1-silhouette">${layer1Svg}</g>
      ${layer2ShadingSvg ? `<g id="layer2-shading" style="mix-blend-mode: ${lightFabric ? 'multiply' : 'normal'}">${layer2ShadingSvg}</g>` : ''}
      <g id="layer2-seam-linework">${layer2SeamSvg}</g>
    </svg>
  `;
}

export function buildMannequinTorsoSvg(view: GarmentViewId): string {
  if (view === 'front') {
    return `
      <g id="studioMannequinFront">
        <path d="M 192,4 L 258,4 L 264,34 Q 225,56 186,34 Z" fill="url(#mannequinTone)" stroke="#C2BBB0" stroke-width="0.8" />
        <path d="M 32,140 L 66,184 L 54,232 L 26,220 Z" fill="url(#mannequinTone)" />
        <path d="M 418,140 L 384,184 L 396,232 L 424,220 Z" fill="url(#mannequinTone)" />
        <ellipse cx="225" cy="466" rx="120" ry="10" fill="rgba(74,73,62,0.08)" />
      </g>
    `;
  }
  if (view === 'back') {
    return `
      <g id="studioMannequinBack">
        <path d="M 190,4 L 260,4 L 268,28 Q 225,20 182,28 Z" fill="url(#mannequinTone)" stroke="#C2BBB0" stroke-width="0.8" />
        <path d="M 32,140 L 66,184 L 54,232 L 26,220 Z" fill="url(#mannequinTone)" />
        <path d="M 418,140 L 384,184 L 396,232 L 424,220 Z" fill="url(#mannequinTone)" />
        <ellipse cx="225" cy="466" rx="120" ry="10" fill="rgba(74,73,62,0.08)" />
      </g>
    `;
  }
  if (view === 'sleeve_left' || view === 'sleeve_right') {
    return `
      <g id="studioMannequinSleeve">
        <path d="M 116,418 L 334,418 L 316,482 L 134,482 Z" fill="url(#mannequinTone)" />
        <ellipse cx="225" cy="492" rx="95" ry="8" fill="rgba(74,73,62,0.07)" />
      </g>
    `;
  }
  return `
    <g id="studioMannequinNeckForm">
      <rect x="40" y="34" width="370" height="438" rx="22" fill="rgba(74,73,62,0.06)" />
    </g>
  `;
}

// ============================================================================
// PNG pHYs (300 DPI) CHUNK INJECTOR + DUAL EXPORT GENERATOR
// ============================================================================

function crc32(bytes: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    c ^= bytes[i];
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
  }
  return (c ^ 0xffffffff) >>> 0;
}

/**
 * Stamps PNG pHYs chunk to 300 DPI (11811 pixels per meter) so RIP print software detects exact inches.
 */
async function stampPng300Dpi(blob: Blob): Promise<Blob> {
  const buffer = await blob.arrayBuffer();
  const data = new Uint8Array(buffer);
  // PNG signature is 8 bytes, IHDR is 25 bytes => insert pHYs right after IHDR (offset 33)
  if (data.length < 33) return blob;

  const ppm = 11811; // Math.round(300 / 0.0254)
  const chunk = new Uint8Array(21);
  const dv = new DataView(chunk.buffer);
  dv.setUint32(0, 9); // chunk length
  chunk[4] = 0x70; // 'p'
  chunk[5] = 0x48; // 'H'
  chunk[6] = 0x59; // 'Y'
  chunk[7] = 0x73; // 's'
  dv.setUint32(8, ppm);
  dv.setUint32(12, ppm);
  chunk[16] = 1; // unit = meter
  const crc = crc32(chunk.slice(4, 17));
  dv.setUint32(17, crc);

  const out = new Uint8Array(data.length + chunk.length);
  out.set(data.slice(0, 33), 0);
  out.set(chunk, 33);
  out.set(data.slice(33), 33 + chunk.length);
  return new Blob([out], { type: 'image/png' });
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

async function drawNormalizedItemsToContext(
  ctx: CanvasRenderingContext2D,
  items: NormalizedArtworkItem[],
  boxX: number,
  boxY: number,
  boxW: number,
  boxH: number,
  applyFabricBlend = false
): Promise<void> {
  ctx.save();
  ctx.beginPath();
  ctx.rect(boxX, boxY, boxW, boxH);
  ctx.clip();

  for (const item of items) {
    const cx = boxX + item.nx * boxW;
    const cy = boxY + item.ny * boxH;
    const w = Math.max(1, item.nw * boxW);
    const h = Math.max(1, item.nh * boxH);

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(((item.angle || 0) * Math.PI) / 180);
    ctx.globalAlpha = item.opacity ?? 1;
    if (applyFabricBlend) {
      ctx.globalCompositeOperation = 'source-over';
    }

    if (item.type === 'image' && item.src) {
      try {
        const img = await loadImageElement(item.src);
        ctx.drawImage(img, -w / 2, -h / 2, w, h);
      } catch {
        // Ignore broken image gracefully
      }
    } else if (item.type === 'text' && item.text) {
      const targetFontPx = Math.max(10, (item.fontSizeRatio || 0.08) * boxH);
      const weight = item.fontWeight === 'bold' ? '700' : String(item.fontWeight || '600');
      const style = item.fontStyle === 'italic' ? 'italic' : 'normal';
      const family = item.fontFamily || 'Inter, sans-serif';
      ctx.font = `${style} ${weight} ${targetFontPx}px ${family}`;
      ctx.fillStyle = item.fill || '#000000';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      const lines = item.text.split('\n');
      const lineHeight = targetFontPx * 1.15;
      const totalTextH = lines.length * lineHeight;
      lines.forEach((line, idx) => {
        const ly = -totalTextH / 2 + lineHeight * (idx + 0.5);
        ctx.fillText(line, 0, ly);
      });
    }

    ctx.restore();
  }

  ctx.restore();
}

export interface DualPngExportResult {
  view: GarmentViewId;
  viewLabel: string;
  widthInch: number;
  heightInch: number;
  dpi: number;
  pixelWidth: number;
  pixelHeight: number;
  compositeMockupBlob: Blob;
  printReadyPngBlob: Blob;
  compositeMockupPreview: string;
}

/**
 * Generates BOTH:
 * 1) Composite mockup preview PNG (garment color + shading + artwork for admin reference)
 * 2) Raw unblended transparent 300-DPI PNG cropped strictly to the print box (ready for DTF printing)
 */
export async function generateDualViewPngs(options: {
  view: GarmentViewId;
  colorHex: string;
  items: NormalizedArtworkItem[];
}): Promise<DualPngExportResult> {
  const { view, colorHex, items } = options;
  const spec = VIEW_SPECS[view];
  const pixelWidth = Math.round(spec.widthInch * EXPORT_DPI);
  const pixelHeight = Math.round(spec.heightInch * EXPORT_DPI);

  // 1) Raw unblended transparent 300-DPI Print-Ready PNG
  const rawCanvas = document.createElement('canvas');
  rawCanvas.width = pixelWidth;
  rawCanvas.height = pixelHeight;
  const rawCtx = rawCanvas.getContext('2d')!;
  rawCtx.clearRect(0, 0, pixelWidth, pixelHeight);
  await drawNormalizedItemsToContext(rawCtx, items, 0, 0, pixelWidth, pixelHeight, false);

  const rawBlobUnstamped = await new Promise<Blob>((resolve) =>
    rawCanvas.toBlob((b) => resolve(b || new Blob([], { type: 'image/png' })), 'image/png')
  );
  const printReadyPngBlob = await stampPng300Dpi(rawBlobUnstamped);

  // 2) Composite Mockup Preview PNG (2x studio resolution = 900x1040)
  const scale = 2;
  const compCanvas = document.createElement('canvas');
  compCanvas.width = STAGE_WIDTH * scale;
  compCanvas.height = STAGE_HEIGHT * scale;
  const compCtx = compCanvas.getContext('2d')!;
  compCtx.fillStyle = STUDIO_BG_HEX;
  compCtx.fillRect(0, 0, compCanvas.width, compCanvas.height);

  const svgStr = buildGarmentLayersSvgString({ view, colorHex, mode: 'edit' });
  const svgBlob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
  const svgUrl = URL.createObjectURL(svgBlob);
  try {
    const garmentImg = await loadImageElement(svgUrl);
    compCtx.drawImage(garmentImg, 0, 0, compCanvas.width, compCanvas.height);
  } finally {
    URL.revokeObjectURL(svgUrl);
  }

  await drawNormalizedItemsToContext(
    compCtx,
    items,
    spec.box.x * scale,
    spec.box.y * scale,
    spec.box.width * scale,
    spec.box.height * scale,
    true
  );

  const compositeMockupBlob = await new Promise<Blob>((resolve) =>
    compCanvas.toBlob((b) => resolve(b || new Blob([], { type: 'image/png' })), 'image/png')
  );

  // Lightweight preview thumbnail (~360x416) for immediate display in Admin & Checkout without quota bloat
  const thumbCanvas = document.createElement('canvas');
  thumbCanvas.width = 270;
  thumbCanvas.height = 312;
  const thumbCtx = thumbCanvas.getContext('2d')!;
  thumbCtx.drawImage(compCanvas, 0, 0, thumbCanvas.width, thumbCanvas.height);
  const compositeMockupPreview = thumbCanvas.toDataURL('image/jpeg', 0.82);

  return {
    view,
    viewLabel: spec.label,
    widthInch: spec.widthInch,
    heightInch: spec.heightInch,
    dpi: EXPORT_DPI,
    pixelWidth,
    pixelHeight,
    compositeMockupBlob,
    printReadyPngBlob,
    compositeMockupPreview,
  };
}
