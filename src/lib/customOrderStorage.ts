import { CartItem, CustomViewExport, GarmentViewId, NormalizedArtworkItem } from '../../types';
import {
  PRINTFUL_VIEWS,
  VIEW_SPECS,
  extractNormalizedArtwork,
  generateDualViewPngs,
} from './printfulGarmentEngine';

const DB_NAME = 'sellpoint_custom_exports';
const STORE_NAME = 'png_assets';

function openExportDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveExportBlob(key: string, blob: Blob): Promise<void> {
  try {
    const db = await openExportDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(blob, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch (err) {
    console.warn('Could not save export blob to IndexedDB:', err);
  }
}

export async function getExportBlob(key: string): Promise<Blob | null> {
  try {
    const cleanKey = key.replace(/^idb:\/\//, '');
    const db = await openExportDb();
    return await new Promise<Blob | null>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(cleanKey);
      req.onsuccess = () => resolve((req.result as Blob) || null);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return null;
  }
}

async function tryUploadToSupabaseStorage(path: string, blob: Blob): Promise<string | null> {
  const supabaseUrl = (import.meta as any).env?.VITE_SUPABASE_URL;
  const supabaseKey = (import.meta as any).env?.VITE_SUPABASE_ANON_KEY;
  if (!supabaseUrl || !supabaseKey) return null;

  const bucket = (import.meta as any).env?.VITE_SUPABASE_BUCKET || 'custom-orders';
  const cleanUrl = String(supabaseUrl).replace(/\/$/, '');
  const uploadEndpoint = `${cleanUrl}/storage/v1/object/${bucket}/${path}`;

  try {
    const res = await fetch(uploadEndpoint, {
      method: 'POST',
      headers: {
        apikey: supabaseKey,
        Authorization: `Bearer ${supabaseKey}`,
        'Content-Type': 'image/png',
        'x-upsert': 'true',
      },
      body: blob,
    });
    if (!res.ok) return null;
    return `${cleanUrl}/storage/v1/object/public/${bucket}/${path}`;
  } catch {
    return null;
  }
}

function getCanvasJsonForView(item: CartItem, view: GarmentViewId): string | undefined {
  switch (view) {
    case 'front':
      return item.frontCanvas;
    case 'back':
      return item.backCanvas;
    case 'sleeve_left':
      return item.sleeveLeftCanvas;
    case 'sleeve_right':
      return item.sleeveRightCanvas;
    case 'neck':
      return item.neckCanvas;
  }
}

/**
 * Exports two PNGs (1. Composite mockup preview PNG, 2. Raw unblended 300-DPI transparent PNG
 * cropped strictly to the print box) for every customized view on each garment item.
 */
export async function exportCartItemsDualPngs(
  items: CartItem[],
  orderBatchId: string
): Promise<CartItem[]> {
  const enrichedItems: CartItem[] = [];

  for (const item of items) {
    if (item.isOnlyPrint) {
      enrichedItems.push(item);
      continue;
    }

    const colorHex = item.colorHex || '#FFFFFF';
    const existingNormalized = item.normalizedArt || {};
    const viewExports: Partial<Record<GarmentViewId, CustomViewExport>> = {
      ...(item.viewExports || {}),
    };

    for (const view of PRINTFUL_VIEWS) {
      const normalizedFromState = existingNormalized[view];
      const canvasJson = getCanvasJsonForView(item, view);
      const artItems: NormalizedArtworkItem[] =
        normalizedFromState && normalizedFromState.length > 0
          ? normalizedFromState
          : extractNormalizedArtwork(canvasJson, view);

      if (artItems.length === 0) continue;

      const exported = await generateDualViewPngs({
        view,
        colorHex,
        items: artItems,
      });

      const mockupKey = `${orderBatchId}/${item.id}/${view}_composite_mockup.png`;
      const printKey = `${orderBatchId}/${item.id}/${view}_dtf_300dpi.png`;

      await Promise.all([
        saveExportBlob(mockupKey, exported.compositeMockupBlob),
        saveExportBlob(printKey, exported.printReadyPngBlob),
      ]);

      const [sbMockupUrl, sbPrintUrl] = await Promise.all([
        tryUploadToSupabaseStorage(mockupKey, exported.compositeMockupBlob),
        tryUploadToSupabaseStorage(printKey, exported.printReadyPngBlob),
      ]);

      viewExports[view] = {
        view,
        viewLabel: VIEW_SPECS[view].label,
        widthInch: exported.widthInch,
        heightInch: exported.heightInch,
        dpi: exported.dpi,
        pixelWidth: exported.pixelWidth,
        pixelHeight: exported.pixelHeight,
        compositeMockupUrl: sbMockupUrl || `idb://${mockupKey}`,
        printReadyPngUrl: sbPrintUrl || `idb://${printKey}`,
        compositeMockupPreview: exported.compositeMockupPreview,
        storageProvider: sbMockupUrl && sbPrintUrl ? 'supabase' : 'indexeddb',
        exportedAt: new Date().toISOString(),
      };
    }

    // Strip heavy base64 JSONs after dual PNGs are captured if needed, while preserving normalizedArt
    enrichedItems.push({
      ...item,
      viewExports,
    });
  }

  return enrichedItems;
}

/**
 * Triggers a clean browser file download for either a remote URL (Supabase) or local IndexedDB PNG asset,
 * with on-the-fly fallback regeneration from normalizedArt if an older order lacks cached blobs.
 */
export async function downloadCustomOrderPng(options: {
  url?: string;
  filename: string;
  fallbackItem?: CartItem;
  view?: GarmentViewId;
  kind: 'mockup' | 'print_300dpi';
}): Promise<void> {
  const { url, filename, fallbackItem, view, kind } = options;

  let blob: Blob | null = null;
  if (url && url.startsWith('idb://')) {
    blob = await getExportBlob(url);
  } else if (url && (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:'))) {
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.target = '_blank';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    return;
  }

  if (!blob && fallbackItem && view) {
    const art =
      fallbackItem.normalizedArt?.[view] ||
      extractNormalizedArtwork(
        view === 'front'
          ? fallbackItem.frontCanvas
          : view === 'back'
          ? fallbackItem.backCanvas
          : view === 'sleeve_left'
          ? fallbackItem.sleeveLeftCanvas
          : view === 'sleeve_right'
          ? fallbackItem.sleeveRightCanvas
          : fallbackItem.neckCanvas,
        view
      );
    if (art.length > 0) {
      const regen = await generateDualViewPngs({
        view,
        colorHex: fallbackItem.colorHex || '#FFFFFF',
        items: art,
      });
      blob = kind === 'mockup' ? regen.compositeMockupBlob : regen.printReadyPngBlob;
    }
  }

  if (!blob) return;

  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = objectUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
}
