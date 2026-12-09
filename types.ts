
export enum UserRole {
  CUSTOMER = 'customer',
  RESELLER = 'reseller',
  ADMIN = 'admin'
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  status: 'active' | 'suspended';
  walletBalance: number;
  totalOrders?: number;
  totalSales?: number;
  joinedDate?: string;
  resellerStoreName?: string;
}

export interface Product {
  id: string;
  type: string;
  gsm: string;
  basePrice: number;
  activeStatus: boolean;
  stock?: number;
  category?: string;
  colors?: { name: string; hex: string }[];
  description?: string;
}

export type GarmentViewId = 'front' | 'back' | 'sleeve_left' | 'sleeve_right' | 'neck';

export type DesignerMode = 'edit' | 'preview';

export interface NormalizedArtworkItem {
  id: string;
  type: 'image' | 'text';
  nx: number; // center X normalized to print box (0..1)
  ny: number; // center Y normalized to print box (0..1)
  nw: number; // width normalized to print box (0..1)
  nh: number; // height normalized to print box (0..1)
  angle: number;
  opacity?: number;
  src?: string;
  text?: string;
  fill?: string;
  fontFamily?: string;
  fontWeight?: string | number;
  fontStyle?: string;
  fontSizeRatio?: number;
}

export interface CustomViewExport {
  view: GarmentViewId;
  viewLabel: string;
  widthInch: number;
  heightInch: number;
  dpi: number;
  pixelWidth: number;
  pixelHeight: number;
  compositeMockupUrl: string;
  printReadyPngUrl: string;
  compositeMockupPreview?: string;
  storageProvider: 'supabase' | 'indexeddb';
  exportedAt: string;
}

export interface DesignData {
  id: string;
  frontImage?: string;
  backImage?: string;
  frontCanvasData?: any;
  backCanvasData?: any;
  frontHeightInch: number;
  backHeightInch: number;
  frontWidthInch: number;
  backWidthInch: number;
}

export interface CartItem {
  id: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  total: number;
  color?: string;
  colorHex?: string;
  size?: string;
  isOnlyPrint: boolean;
  frontCanvas?: string;
  backCanvas?: string;
  sleeveLeftCanvas?: string;
  sleeveRightCanvas?: string;
  neckCanvas?: string;
  normalizedArt?: Partial<Record<GarmentViewId, NormalizedArtworkItem[]>>;
  viewExports?: Partial<Record<GarmentViewId, CustomViewExport>>;
  stats: {
    frontW: number;
    frontH: number;
    backW: number;
    backH: number;
    sleeveLeftW?: number;
    sleeveLeftH?: number;
    sleeveRightW?: number;
    sleeveRightH?: number;
    neckW: number;
    neckH: number;
  };
  driveFolderUrl?: string;
  driveFolderName?: string;
  driveFiles?: { name: string; id: string; viewUrl: string; downloadUrl?: string; size?: number }[];
  rollDetails?: {
    rollWidthInch: number;
    rollLengthMeter: number;
    filmType: string;
    customerName: string;
    customerPhone?: string;
    notes?: string;
    totalSqIn?: number;
  };
}

export interface Order {
  id: string;
  userId?: string;
  resellerId?: string;
  resellerName?: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  city: string;
  items: CartItem[];
  subtotal: number;
  shippingFee: number;
  totalAmount: number;
  orderType: 'direct' | 'reseller_link' | 'manual';
  paymentMethod: 'bkash' | 'nagad' | 'rocket' | 'ssl' | 'cod' | 'upay' | 'cellfin';
  paymentStatus: 'pending' | 'paid' | 'failed' | 'refunded';
  orderStatus: 'pending' | 'processing' | 'printed' | 'shipped' | 'delivered' | 'cancelled';
  deliveryStatus?: 'in_transit' | 'delivered' | 'returned' | 'ready_for_pickup';
  courierName?: string;
  courierTrackingCode?: string;
  notes?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface WalletTransaction {
  id: string;
  resellerId: string;
  resellerName?: string;
  orderId?: string;
  amount: number;
  type: 'credit' | 'debit';
  status: 'pending' | 'completed' | 'rejected';
  paymentMethod?: string;
  method?: string;
  accountNumber?: string;
  transactionId?: string;
  transactionRef?: string;
  rejectionReason?: string;
  createdAt: string;
  processedAt?: string;
}

export type PayoutRequest = WalletTransaction;

export interface SystemSettings {
  dtfPricePerSqInch: number;
  neckLabelPrice: number;
  shippingInsideDhaka: number;
  shippingOutsideDhaka: number;
  freeShippingThreshold: number;
  resellerCommissionPercent: number;
  minWithdrawalAmount: number;
  vatTaxPercent: number;
  companyName: string;
  contactPhone: string;
  contactEmail: string;
  workshopAddress: string;
  enableAutoPrintQueue: boolean;
  courierApiKey?: string;
  courierProvider?: 'steadfast' | 'pathao' | 'redx';
}
