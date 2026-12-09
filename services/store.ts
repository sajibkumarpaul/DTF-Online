import { Order, Product, User, UserRole, WalletTransaction, SystemSettings, CartItem } from '../types';
import { APPAREL_DATA, APPAREL_COLORS } from '../constants';

const STORAGE_KEYS = {
  ORDERS: 'sellpoint_orders',
  PRODUCTS: 'sellpoint_products',
  SETTINGS: 'sellpoint_settings',
  USERS: 'sellpoint_users',
  PAYOUTS: 'sellpoint_payouts',
  LOGS: 'sellpoint_activity_logs',
};

export interface ActivityLog {
  id: string;
  adminName: string;
  action: string;
  targetType: 'order' | 'product' | 'user' | 'payout' | 'settings';
  targetId?: string;
  details: string;
  timestamp: string;
}

// Initial default settings
export const DEFAULT_SETTINGS: SystemSettings = {
  dtfPricePerSqInch: 0.40,
  neckLabelPrice: 15.00,
  shippingInsideDhaka: 70,
  shippingOutsideDhaka: 130,
  freeShippingThreshold: 5000,
  resellerCommissionPercent: 15,
  minWithdrawalAmount: 500,
  vatTaxPercent: 0,
  companyName: 'Sell Point DTF & Apparel Hub',
  contactPhone: '+880 1800-000000',
  contactEmail: 'admin@sellpoint.com',
  workshopAddress: 'Plot 42, Tejgaon Industrial Area, Dhaka-1208, Bangladesh',
  enableAutoPrintQueue: true,
  courierProvider: 'steadfast',
  courierApiKey: 'sf_live_demo_key_9981',
};

// Initial default products
export const DEFAULT_PRODUCTS: Product[] = [
  {
    id: 'prod-1',
    type: 'Drop Shoulder Streetwear Tee',
    gsm: '220 GSM Combed Cotton',
    basePrice: 190,
    activeStatus: true,
    stock: 240,
    category: 'T-Shirts',
    colors: APPAREL_COLORS,
    description: 'Heavyweight 100% combed compact cotton with premium oversized silhouette and drop shoulder cut.'
  },
  {
    id: 'prod-2',
    type: 'Regular Fit Crewneck Tee',
    gsm: '180 GSM Single Jersey',
    basePrice: 160,
    activeStatus: true,
    stock: 450,
    category: 'T-Shirts',
    colors: APPAREL_COLORS,
    description: 'Standard classic fit everyday basic t-shirt with ribbed 1x1 crewneck collar.'
  },
  {
    id: 'prod-3',
    type: 'Drop Shoulder Mid-Weight Tee',
    gsm: '190-200 GSM Cotton',
    basePrice: 175,
    activeStatus: true,
    stock: 180,
    category: 'T-Shirts',
    colors: APPAREL_COLORS,
    description: 'Ultra-soft breathable drop shoulder tee suitable for summer drops and brand merchandising.'
  },
  {
    id: 'prod-4',
    type: 'Interlock Luxury Heavy Tee',
    gsm: '250-270 GSM Heavy Cotton',
    basePrice: 230,
    activeStatus: true,
    stock: 95,
    category: 'T-Shirts',
    colors: [
      { name: 'White', hex: '#FFFFFF' },
      { name: 'Black', hex: '#1A1A1A' },
      { name: 'Navy Blue', hex: '#1e293b' }
    ],
    description: 'Double-knit interlock construction with ultra-smooth surface for razor-sharp DTF prints.'
  },
  {
    id: 'prod-5',
    type: 'Premium Fleece Pullover Hoodie',
    gsm: '320 GSM CVC Fleece',
    basePrice: 420,
    activeStatus: true,
    stock: 65,
    category: 'Hoodies',
    colors: [
      { name: 'Black', hex: '#1A1A1A' },
      { name: 'Heather Grey', hex: '#cbd5e1' },
      { name: 'Maroon', hex: '#450a0a' }
    ],
    description: 'Brushed interior fleece with double-layer hood and kangaroo pocket.'
  },
  {
    id: 'prod-6',
    type: 'Women Boxy Crop Tee',
    gsm: '180 GSM Combed Cotton',
    basePrice: 165,
    activeStatus: true,
    stock: 120,
    category: 'Crop Tops',
    colors: APPAREL_COLORS,
    description: 'Relaxed modern boxy crop cut with reinforced neck tape.'
  }
];

// Initial default users
export const DEFAULT_USERS: User[] = [
  {
    id: 'u-admin',
    name: 'Super Admin',
    email: 'admin@sellpoint.com',
    phone: '01800000000',
    role: UserRole.ADMIN,
    status: 'active',
    walletBalance: 0,
    joinedDate: '2024-01-10'
  },
  {
    id: 'u-reseller-1',
    name: 'Tanvir Hossain (HypeDrop BD)',
    email: 'tanvir@hypedrop.com',
    phone: '01711223344',
    role: UserRole.RESELLER,
    status: 'active',
    walletBalance: 4850,
    totalOrders: 42,
    totalSales: 34500,
    resellerStoreName: 'HypeDrop BD',
    joinedDate: '2024-02-14'
  },
  {
    id: 'u-reseller-2',
    name: 'Saima Akter (Velvet Canvas)',
    email: 'saima@velvetcanvas.com',
    phone: '01988776655',
    role: UserRole.RESELLER,
    status: 'active',
    walletBalance: 2100,
    totalOrders: 19,
    totalSales: 18200,
    resellerStoreName: 'Velvet Canvas Studio',
    joinedDate: '2024-03-01'
  },
  {
    id: 'u-customer-1',
    name: 'Asif Rahman',
    email: 'asif.rahman@gmail.com',
    phone: '01822334455',
    role: UserRole.CUSTOMER,
    status: 'active',
    walletBalance: 0,
    totalOrders: 3,
    totalSales: 2450,
    joinedDate: '2024-03-12'
  },
  {
    id: 'u-customer-2',
    name: 'Nusrat Jahan',
    email: 'nusrat.jahan@yahoo.com',
    phone: '01633445566',
    role: UserRole.CUSTOMER,
    status: 'active',
    walletBalance: 0,
    totalOrders: 1,
    totalSales: 1250,
    joinedDate: '2024-03-20'
  }
];

// Initial default orders
export const DEFAULT_ORDERS: Order[] = [
  {
    id: 'SP-10482',
    userId: 'u-customer-1',
    customerName: 'Asif Rahman',
    customerEmail: 'asif.rahman@gmail.com',
    customerPhone: '01822334455',
    shippingAddress: 'House 24, Road 7, Block D, Banani',
    city: 'Dhaka',
    orderType: 'direct',
    paymentMethod: 'bkash',
    paymentStatus: 'paid',
    orderStatus: 'processing',
    deliveryStatus: 'in_transit',
    courierName: 'Steadfast Courier',
    courierTrackingCode: 'SF-8890124',
    subtotal: 1180,
    shippingFee: 70,
    totalAmount: 1250,
    notes: 'Urgent print for weekend event. Double pass white underbase.',
    createdAt: new Date(Date.now() - 3600000 * 5).toISOString(),
    items: [
      {
        id: 'cart-item-1',
        productName: 'Drop Shoulder Streetwear Tee',
        quantity: 2,
        unitPrice: 590,
        total: 1180,
        color: '#1A1A1A',
        size: 'L',
        isOnlyPrint: false,
        stats: {
          frontW: 10.5,
          frontH: 14.0,
          backW: 4.0,
          backH: 3.5,
          neckW: 3.0,
          neckH: 2.5
        }
      }
    ]
  },
  {
    id: 'SP-10481',
    userId: 'u-reseller-1',
    resellerId: 'u-reseller-1',
    resellerName: 'HypeDrop BD',
    customerName: 'Kamrul Hasan',
    customerEmail: 'kamrul.hasan@outlook.com',
    customerPhone: '01733445566',
    shippingAddress: 'Flat B3, Nasirabad Housing Society, GEC Circle',
    city: 'Chittagong',
    orderType: 'reseller_link',
    paymentMethod: 'cod',
    paymentStatus: 'pending',
    orderStatus: 'pending',
    subtotal: 1950,
    shippingFee: 130,
    totalAmount: 2080,
    notes: 'Reseller custom order. Include HypeDrop branded neck tape.',
    createdAt: new Date(Date.now() - 3600000 * 14).toISOString(),
    items: [
      {
        id: 'cart-item-2',
        productName: 'Premium Fleece Pullover Hoodie',
        quantity: 1,
        unitPrice: 950,
        total: 950,
        color: '#1A1A1A',
        size: 'XL',
        isOnlyPrint: false,
        stats: {
          frontW: 11.2,
          frontH: 12.0,
          backW: 11.0,
          backH: 15.0,
          neckW: 0,
          neckH: 0
        }
      },
      {
        id: 'cart-item-3',
        productName: 'Drop Shoulder Streetwear Tee',
        quantity: 2,
        unitPrice: 500,
        total: 1000,
        color: '#FFFFFF',
        size: 'M',
        isOnlyPrint: false,
        stats: {
          frontW: 8.5,
          frontH: 10.0,
          backW: 0,
          backH: 0,
          neckW: 3.0,
          neckH: 3.0
        }
      }
    ]
  },
  {
    id: 'SP-10480',
    userId: 'u-customer-2',
    customerName: 'Nusrat Jahan',
    customerEmail: 'nusrat.jahan@yahoo.com',
    customerPhone: '01633445566',
    shippingAddress: 'House 12, Road 4, Sector 7, Uttara',
    city: 'Dhaka',
    orderType: 'direct',
    paymentMethod: 'nagad',
    paymentStatus: 'paid',
    orderStatus: 'printed',
    deliveryStatus: 'ready_for_pickup',
    courierName: 'Pathao Express',
    courierTrackingCode: 'PT-998811',
    subtotal: 620,
    shippingFee: 70,
    totalAmount: 690,
    notes: 'Printed on cold peel film. Ready in packaging bay.',
    createdAt: new Date(Date.now() - 3600000 * 28).toISOString(),
    items: [
      {
        id: 'cart-item-4',
        productName: 'Women Boxy Crop Tee',
        quantity: 1,
        unitPrice: 620,
        total: 620,
        color: '#FFFFFF',
        size: 'S',
        isOnlyPrint: false,
        stats: {
          frontW: 9.0,
          frontH: 11.0,
          backW: 0,
          backH: 0,
          neckW: 2.5,
          neckH: 2.5
        }
      }
    ]
  },
  {
    id: 'SP-10479',
    userId: 'u-reseller-2',
    resellerId: 'u-reseller-2',
    resellerName: 'Velvet Canvas Studio',
    customerName: 'Mehedi Zaman',
    customerEmail: 'mehedi.z@gmail.com',
    customerPhone: '01511223344',
    shippingAddress: 'Zindabazar Point, Subidbazar',
    city: 'Sylhet',
    orderType: 'reseller_link',
    paymentMethod: 'ssl',
    paymentStatus: 'paid',
    orderStatus: 'shipped',
    deliveryStatus: 'in_transit',
    courierName: 'Steadfast Courier',
    courierTrackingCode: 'SF-774412',
    subtotal: 2450,
    shippingFee: 130,
    totalAmount: 2580,
    notes: 'Shipped via Express dispatch. Tracking sent to customer.',
    createdAt: new Date(Date.now() - 3600000 * 48).toISOString(),
    items: [
      {
        id: 'cart-item-5',
        productName: 'Interlock Luxury Heavy Tee',
        quantity: 4,
        unitPrice: 612.5,
        total: 2450,
        color: '#1e293b',
        size: 'L',
        isOnlyPrint: false,
        stats: {
          frontW: 11.5,
          frontH: 15.5,
          backW: 10.0,
          backH: 12.0,
          neckW: 3.5,
          neckH: 2.5
        }
      }
    ]
  },
  {
    id: 'SP-10478',
    customerName: 'Fahim Shahriar',
    customerEmail: 'fahim@designdrop.co',
    customerPhone: '01799887766',
    shippingAddress: 'Mirpur DOHS, Road 9, House 140',
    city: 'Dhaka',
    orderType: 'direct',
    paymentMethod: 'bkash',
    paymentStatus: 'paid',
    orderStatus: 'delivered',
    deliveryStatus: 'delivered',
    courierName: 'RedX Delivery',
    courierTrackingCode: 'RX-554433',
    subtotal: 1550,
    shippingFee: 70,
    totalAmount: 1620,
    notes: 'Delivered successfully and signed by recipient.',
    createdAt: new Date(Date.now() - 3600000 * 96).toISOString(),
    items: [
      {
        id: 'cart-item-6',
        productName: 'Drop Shoulder Streetwear Tee',
        quantity: 3,
        unitPrice: 516.66,
        total: 1550,
        color: '#1A1A1A',
        size: 'XL',
        isOnlyPrint: false,
        stats: {
          frontW: 10.0,
          frontH: 12.0,
          backW: 11.5,
          backH: 14.0,
          neckW: 0,
          neckH: 0
        }
      }
    ]
  }
];

// Initial default payout requests
export const DEFAULT_PAYOUTS: WalletTransaction[] = [
  {
    id: 'po-101',
    resellerId: 'u-reseller-1',
    resellerName: 'Tanvir Hossain (HypeDrop BD)',
    amount: 3500,
    type: 'debit',
    status: 'pending',
    paymentMethod: 'bKash Personal',
    accountNumber: '01711223344',
    createdAt: new Date(Date.now() - 3600000 * 10).toISOString(),
  },
  {
    id: 'po-102',
    resellerId: 'u-reseller-2',
    resellerName: 'Saima Akter (Velvet Canvas)',
    amount: 1500,
    type: 'debit',
    status: 'completed',
    paymentMethod: 'Nagad Merchant',
    accountNumber: '01988776655',
    transactionRef: 'NGD-99881122',
    createdAt: new Date(Date.now() - 3600000 * 72).toISOString(),
    processedAt: new Date(Date.now() - 3600000 * 48).toISOString(),
  },
  {
    id: 'po-103',
    resellerId: 'u-reseller-1',
    resellerName: 'Tanvir Hossain (HypeDrop BD)',
    amount: 2000,
    type: 'debit',
    status: 'completed',
    paymentMethod: 'City Bank Ltd',
    accountNumber: '110293848101',
    transactionRef: 'CBL-EFT-44910',
    createdAt: new Date(Date.now() - 3600000 * 140).toISOString(),
    processedAt: new Date(Date.now() - 3600000 * 120).toISOString(),
  }
];

// Initial default activity logs
export const DEFAULT_LOGS: ActivityLog[] = [
  {
    id: 'log-1',
    adminName: 'Super Admin',
    action: 'Updated Order Status',
    targetType: 'order',
    targetId: 'SP-10480',
    details: 'Changed status from Processing to Printed',
    timestamp: new Date(Date.now() - 3600000 * 2).toISOString()
  },
  {
    id: 'log-2',
    adminName: 'Super Admin',
    action: 'Approved Payout',
    targetType: 'payout',
    targetId: 'po-102',
    details: 'Dispatched ৳1,500 via Nagad to Saima Akter',
    timestamp: new Date(Date.now() - 3600000 * 48).toISOString()
  }
];

// Helper to safely load from local storage or initialize
function getStored<T>(key: string, fallback: T): T {
  try {
    const item = localStorage.getItem(key);
    if (!item) {
      localStorage.setItem(key, JSON.stringify(fallback));
      return fallback;
    }
    return JSON.parse(item);
  } catch (e) {
    console.error(`Error reading ${key} from storage:`, e);
    return fallback;
  }
}

function setStored<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    // Dispatch custom event for cross-component live sync in the same window
    window.dispatchEvent(new CustomEvent('sellpoint_store_update', { detail: { key } }));
  } catch (e) {
    console.error(`Error saving ${key} to storage:`, e);
  }
}

export const StoreService = {
  // Activity Logging
  logActivity(action: string, targetType: ActivityLog['targetType'], targetId?: string, details: string = '') {
    const logs = getStored<ActivityLog[]>(STORAGE_KEYS.LOGS, DEFAULT_LOGS);
    const newLog: ActivityLog = {
      id: `log-${Date.now()}`,
      adminName: 'Super Admin',
      action,
      targetType,
      targetId,
      details,
      timestamp: new Date().toISOString()
    };
    setStored(STORAGE_KEYS.LOGS, [newLog, ...logs.slice(0, 99)]);
  },

  getLogs(): ActivityLog[] {
    return getStored<ActivityLog[]>(STORAGE_KEYS.LOGS, DEFAULT_LOGS);
  },

  // Orders
  getOrders(): Order[] {
    return getStored<Order[]>(STORAGE_KEYS.ORDERS, DEFAULT_ORDERS);
  },

  getOrderById(id: string): Order | undefined {
    return this.getOrders().find(o => o.id === id);
  },

  saveNewOrder(orderData: Omit<Order, 'id' | 'createdAt'>): Order {
    const orders = this.getOrders();
    const newId = `SP-${Math.floor(Math.random() * 90000) + 10000}`;
    const newOrder: Order = {
      ...orderData,
      id: newId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setStored(STORAGE_KEYS.ORDERS, [newOrder, ...orders]);
    this.logActivity('Created New Order', 'order', newId, `Order placed for ${newOrder.customerName} - ৳${newOrder.totalAmount}`);
    return newOrder;
  },

  updateOrderStatus(orderId: string, status: Order['orderStatus'], notes?: string): boolean {
    const orders = this.getOrders();
    const index = orders.findIndex(o => o.id === orderId);
    if (index === -1) return false;

    orders[index].orderStatus = status;
    orders[index].updatedAt = new Date().toISOString();
    if (notes) {
      orders[index].notes = notes;
    }
    setStored(STORAGE_KEYS.ORDERS, orders);
    this.logActivity('Updated Order Status', 'order', orderId, `Status updated to ${status.toUpperCase()}`);
    return true;
  },

  updateOrderPayment(orderId: string, paymentStatus: Order['paymentStatus']): boolean {
    const orders = this.getOrders();
    const index = orders.findIndex(o => o.id === orderId);
    if (index === -1) return false;

    orders[index].paymentStatus = paymentStatus;
    orders[index].updatedAt = new Date().toISOString();
    setStored(STORAGE_KEYS.ORDERS, orders);
    this.logActivity('Updated Payment Status', 'order', orderId, `Payment status set to ${paymentStatus.toUpperCase()}`);
    return true;
  },

  updateOrderCourier(orderId: string, courierName: string, trackingCode: string): boolean {
    const orders = this.getOrders();
    const index = orders.findIndex(o => o.id === orderId);
    if (index === -1) return false;

    orders[index].courierName = courierName;
    orders[index].courierTrackingCode = trackingCode;
    orders[index].deliveryStatus = 'in_transit';
    if (orders[index].orderStatus === 'printed' || orders[index].orderStatus === 'processing') {
      orders[index].orderStatus = 'shipped';
    }
    orders[index].updatedAt = new Date().toISOString();
    setStored(STORAGE_KEYS.ORDERS, orders);
    this.logActivity('Assigned Courier', 'order', orderId, `Assigned ${courierName} (${trackingCode})`);
    return true;
  },

  batchUpdateOrderStatus(orderIds: string[], status: Order['orderStatus']): void {
    const orders = this.getOrders();
    const updated = orders.map(o => {
      if (orderIds.includes(o.id)) {
        return {
          ...o,
          orderStatus: status,
          updatedAt: new Date().toISOString()
        };
      }
      return o;
    });
    setStored(STORAGE_KEYS.ORDERS, updated);
    this.logActivity('Batch Updated Orders', 'order', undefined, `Updated ${orderIds.length} orders to ${status.toUpperCase()}`);
  },

  deleteOrder(orderId: string): boolean {
    const orders = this.getOrders();
    const filtered = orders.filter(o => o.id !== orderId);
    if (filtered.length === orders.length) return false;
    setStored(STORAGE_KEYS.ORDERS, filtered);
    this.logActivity('Deleted Order', 'order', orderId, `Order permanently removed`);
    return true;
  },

  // Products Catalog
  getProducts(): Product[] {
    const stored = getStored<Product[]>(STORAGE_KEYS.PRODUCTS, DEFAULT_PRODUCTS);
    const legacyHexSignature = '#ffffff,#1a1a1a,#1e293b,#450a0a,#ef4444,#2563eb,#cbd5e1';
    return stored.map((p) => {
      if (
        p.colors &&
        p.colors.length === 7 &&
        p.colors.map((c) => c.hex.toLowerCase()).join(',') === legacyHexSignature
      ) {
        return { ...p, colors: APPAREL_COLORS };
      }
      return p;
    });
  },

  saveProduct(product: Product): void {
    const products = this.getProducts();
    const index = products.findIndex(p => p.id === product.id);
    if (index >= 0) {
      products[index] = product;
      this.logActivity('Updated Product', 'product', product.id, `Modified ${product.type} (${product.gsm})`);
    } else {
      products.unshift(product);
      this.logActivity('Added Product', 'product', product.id, `Created ${product.type} (${product.gsm})`);
    }
    setStored(STORAGE_KEYS.PRODUCTS, products);
  },

  deleteProduct(productId: string): boolean {
    const products = this.getProducts();
    const filtered = products.filter(p => p.id !== productId);
    if (filtered.length === products.length) return false;
    setStored(STORAGE_KEYS.PRODUCTS, filtered);
    this.logActivity('Deleted Product', 'product', productId, `Removed product from catalog`);
    return true;
  },

  toggleProductStatus(productId: string): boolean {
    const products = this.getProducts();
    const index = products.findIndex(p => p.id === productId);
    if (index === -1) return false;
    products[index].activeStatus = !products[index].activeStatus;
    setStored(STORAGE_KEYS.PRODUCTS, products);
    this.logActivity('Toggled Product Status', 'product', productId, `Status set to ${products[index].activeStatus ? 'Active' : 'Inactive'}`);
    return true;
  },

  // Users & Resellers
  getUsers(): User[] {
    return getStored<User[]>(STORAGE_KEYS.USERS, DEFAULT_USERS);
  },

  saveUser(user: User): void {
    const users = this.getUsers();
    const index = users.findIndex(u => u.id === user.id);
    if (index >= 0) {
      users[index] = user;
      this.logActivity('Updated User', 'user', user.id, `Updated ${user.name}`);
    } else {
      users.unshift(user);
      this.logActivity('Created User', 'user', user.id, `Added new user ${user.name} (${user.role})`);
    }
    setStored(STORAGE_KEYS.USERS, users);
  },

  toggleUserStatus(userId: string): boolean {
    const users = this.getUsers();
    const index = users.findIndex(u => u.id === userId);
    if (index === -1) return false;
    users[index].status = users[index].status === 'active' ? 'suspended' : 'active';
    setStored(STORAGE_KEYS.USERS, users);
    this.logActivity('Toggled User Status', 'user', userId, `User status set to ${users[index].status}`);
    return true;
  },

  adjustUserWallet(userId: string, amount: number, reason: string): boolean {
    const users = this.getUsers();
    const index = users.findIndex(u => u.id === userId);
    if (index === -1) return false;
    users[index].walletBalance = Math.max(0, users[index].walletBalance + amount);
    setStored(STORAGE_KEYS.USERS, users);
    this.logActivity('Adjusted Wallet', 'user', userId, `${amount >= 0 ? 'Credited' : 'Debited'} ৳${Math.abs(amount)} (${reason})`);
    return true;
  },

  // Payout Requests
  getPayouts(): WalletTransaction[] {
    return getStored<WalletTransaction[]>(STORAGE_KEYS.PAYOUTS, DEFAULT_PAYOUTS);
  },

  approvePayout(payoutId: string, transactionRef: string): boolean {
    const payouts = this.getPayouts();
    const index = payouts.findIndex(p => p.id === payoutId);
    if (index === -1) return false;

    payouts[index].status = 'completed';
    payouts[index].transactionRef = transactionRef;
    payouts[index].processedAt = new Date().toISOString();
    setStored(STORAGE_KEYS.PAYOUTS, payouts);

    // Deduct user wallet if not already done
    const resellerId = payouts[index].resellerId;
    this.adjustUserWallet(resellerId, -payouts[index].amount, `Payout completed ref: ${transactionRef}`);

    this.logActivity('Approved Payout', 'payout', payoutId, `Processed ৳${payouts[index].amount} (Ref: ${transactionRef})`);
    return true;
  },

  rejectPayout(payoutId: string, reason: string): boolean {
    const payouts = this.getPayouts();
    const index = payouts.findIndex(p => p.id === payoutId);
    if (index === -1) return false;

    payouts[index].status = 'rejected';
    payouts[index].rejectionReason = reason;
    payouts[index].processedAt = new Date().toISOString();
    setStored(STORAGE_KEYS.PAYOUTS, payouts);
    this.logActivity('Rejected Payout', 'payout', payoutId, `Rejected request: ${reason}`);
    return true;
  },

  createPayoutRequest(resellerId: string, amount: number, paymentMethod: string, accountNumber: string): WalletTransaction {
    const payouts = this.getPayouts();
    const user = this.getUsers().find(u => u.id === resellerId);
    const newPayout: WalletTransaction = {
      id: `po-${Date.now().toString().slice(-5)}`,
      resellerId,
      resellerName: user?.name || 'Reseller',
      amount,
      type: 'debit',
      status: 'pending',
      paymentMethod,
      accountNumber,
      createdAt: new Date().toISOString()
    };
    setStored(STORAGE_KEYS.PAYOUTS, [newPayout, ...payouts]);
    this.logActivity('New Payout Request', 'payout', newPayout.id, `Requested ৳${amount} via ${paymentMethod}`);
    return newPayout;
  },

  // Settings
  getSettings(): SystemSettings {
    return getStored<SystemSettings>(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);
  },

  saveSettings(newSettings: SystemSettings): void {
    setStored(STORAGE_KEYS.SETTINGS, newSettings);
    this.logActivity('Updated Global Settings', 'settings', undefined, `DTF rate: ৳${newSettings.dtfPricePerSqInch}/sq in, Inside Dhaka: ৳${newSettings.shippingInsideDhaka}`);
  },

  updatePaymentStatus(orderId: string, paymentStatus: Order['paymentStatus']): boolean {
    return this.updateOrderPayment(orderId, paymentStatus);
  },

  updateCourierTracking(orderId: string, courierName: string, trackingCode: string): boolean {
    return this.updateOrderCourier(orderId, courierName, trackingCode);
  },

  requestPayout(req: { resellerId: string; resellerName?: string; amount: number; method: string; accountNumber: string }): WalletTransaction {
    return this.createPayoutRequest(req.resellerId, req.amount, req.method, req.accountNumber);
  },

  exportAllDataJSON(): string {
    const backup = {
      orders: this.getOrders(),
      products: this.getProducts(),
      users: this.getUsers(),
      payouts: this.getPayouts(),
      settings: this.getSettings(),
      logs: this.getLogs(),
      exportedAt: new Date().toISOString()
    };
    return JSON.stringify(backup, null, 2);
  },

  resetToDefaults(): void {
    this.resetAllData();
  },

  // Reset to Factory Defaults
  resetAllData(): void {
    localStorage.removeItem(STORAGE_KEYS.ORDERS);
    localStorage.removeItem(STORAGE_KEYS.PRODUCTS);
    localStorage.removeItem(STORAGE_KEYS.SETTINGS);
    localStorage.removeItem(STORAGE_KEYS.USERS);
    localStorage.removeItem(STORAGE_KEYS.PAYOUTS);
    localStorage.removeItem(STORAGE_KEYS.LOGS);
    window.location.reload();
  }
};
