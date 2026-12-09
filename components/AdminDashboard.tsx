import React, { useState, useEffect } from 'react';
import { User, Order, Product, SystemSettings, PayoutRequest } from '../types';
import { StoreService, ActivityLog } from '../services/store';
import { AdminOverviewTab } from './admin/AdminOverviewTab';
import { AdminOrdersTab } from './admin/AdminOrdersTab';
import { AdminCatalogTab } from './admin/AdminCatalogTab';
import { AdminPricingSettingsTab } from './admin/AdminPricingSettingsTab';
import { AdminUsersTab } from './admin/AdminUsersTab';
import { AdminPayoutsTab } from './admin/AdminPayoutsTab';
import { AdminJobSheetModal } from './admin/AdminJobSheetModal';
import { 
  LayoutDashboard, 
  ShoppingBag, 
  Layers, 
  Sliders, 
  Users, 
  DollarSign, 
  History, 
  Download, 
  RotateCcw, 
  CheckCircle2, 
  AlertCircle,
  Bell
} from 'lucide-react';

type AdminTab = 'overview' | 'orders' | 'catalog' | 'pricing' | 'users' | 'payouts' | 'logs';

export const AdminDashboard: React.FC<{ user: User }> = ({ user }) => {
  const [currentTab, setCurrentTab] = useState<AdminTab>('overview');
  
  // Real Reactive State from StoreService
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [payouts, setPayouts] = useState<PayoutRequest[]>([]);
  const [settings, setSettings] = useState<SystemSettings>(StoreService.getSettings());
  const [logs, setLogs] = useState<ActivityLog[]>([]);

  // Selected Order for Job Sheet Modal
  const [jobSheetOrder, setJobSheetOrder] = useState<Order | null>(null);

  // Toast Notification State
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  // Sync with StoreService
  const refreshAll = () => {
    setOrders(StoreService.getOrders());
    setProducts(StoreService.getProducts());
    setUsers(StoreService.getUsers());
    setPayouts(StoreService.getPayouts());
    setSettings(StoreService.getSettings());
    setLogs(StoreService.getLogs());
  };

  useEffect(() => {
    refreshAll();
    const handleStoreUpdate = () => {
      refreshAll();
    };

    window.addEventListener('sellpoint_store_update', handleStoreUpdate);
    return () => window.removeEventListener('sellpoint_store_update', handleStoreUpdate);
  }, []);

  // Order Handlers
  const handleUpdateOrderStatus = (orderId: string, status: Order['orderStatus'], notes?: string) => {
    StoreService.updateOrderStatus(orderId, status, notes);
    showToast(`Order #${orderId} status updated to "${status.toUpperCase()}".`);
    // update modal if open
    if (jobSheetOrder && jobSheetOrder.id === orderId) {
      setJobSheetOrder({ ...jobSheetOrder, orderStatus: status });
    }
  };

  const handleUpdatePaymentStatus = (orderId: string, paymentStatus: Order['paymentStatus']) => {
    StoreService.updatePaymentStatus(orderId, paymentStatus);
    showToast(`Order #${orderId} payment marked as "${paymentStatus.toUpperCase()}".`);
  };

  const handleUpdateCourier = (orderId: string, courierName: string, trackingCode: string) => {
    StoreService.updateCourierTracking(orderId, courierName, trackingCode);
    showToast(`Courier ${courierName} (${trackingCode}) assigned to #${orderId}.`);
  };

  const handleBatchUpdateStatus = (orderIds: string[], status: Order['orderStatus']) => {
    orderIds.forEach(id => StoreService.updateOrderStatus(id, status));
    showToast(`Batch updated ${orderIds.length} orders to "${status.toUpperCase()}".`);
  };

  const handleDeleteOrder = (orderId: string) => {
    StoreService.deleteOrder(orderId);
    showToast(`Order #${orderId} deleted.`);
  };

  // Catalog Handlers
  const handleSaveProduct = (product: Product) => {
    StoreService.saveProduct(product);
    showToast(`Garment blank "${product.type}" saved to catalog.`);
  };

  const handleDeleteProduct = (productId: string) => {
    StoreService.deleteProduct(productId);
    showToast(`Product blank removed from catalog.`);
  };

  const handleToggleProductStatus = (productId: string) => {
    const p = products.find(prod => prod.id === productId);
    if (p) {
      StoreService.saveProduct({
        ...p,
        activeStatus: !p.activeStatus
      });
      showToast(`Product status toggled.`);
    }
  };

  // Pricing & Settings Handlers
  const handleSaveSettings = (newSettings: SystemSettings) => {
    StoreService.saveSettings(newSettings);
    showToast(`Global DTF pricing and system settings published.`);
  };

  // User & Reseller Handlers
  const handleSaveUser = (newUser: User) => {
    StoreService.saveUser(newUser);
    showToast(`User account "${newUser.name}" saved.`);
  };

  const handleToggleUserStatus = (userId: string) => {
    const u = users.find(user => user.id === userId);
    if (u) {
      StoreService.saveUser({
        ...u,
        status: u.status === 'active' ? 'suspended' : 'active'
      });
      showToast(`User "${u.name}" status updated.`);
    }
  };

  const handleAdjustWallet = (userId: string, amount: number, reason: string) => {
    StoreService.adjustUserWallet(userId, amount, reason);
    showToast(`Reseller wallet adjusted by ৳${amount.toLocaleString()}.`);
  };

  // Payout Handlers
  const handleApprovePayout = (payoutId: string, transactionId: string) => {
    StoreService.approvePayout(payoutId, transactionId);
    showToast(`Payout request #${payoutId} approved & settled.`);
  };

  const handleRejectPayout = (payoutId: string, reason: string) => {
    StoreService.rejectPayout(payoutId, reason);
    showToast(`Payout request #${payoutId} rejected and refunded to wallet.`);
  };

  // Backup & Reset Handlers
  const handleDownloadBackup = () => {
    const data = StoreService.exportAllDataJSON();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sellpoint_full_backup_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('Database exported successfully.');
  };

  const handleResetToDemo = () => {
    if (window.confirm('Reset all orders, products, users and settings back to factory sample defaults? All custom changes will be overwritten.')) {
      StoreService.resetToDefaults();
      showToast('Store reset to factory demo state.');
    }
  };

  const pendingOrdersCount = orders.filter(o => o.orderStatus === 'pending').length;
  const pendingPayoutsCount = payouts.filter(p => p.status === 'pending').length;

  return (
    <div className="min-h-screen bg-slate-50/50 pb-16">
      
      {/* Toast Floating Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-5 py-3.5 rounded-2xl shadow-2xl flex items-center gap-3 border border-slate-700 animate-in fade-in slide-in-from-bottom-3 duration-200">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
          <span className="text-xs font-bold">{toastMessage}</span>
        </div>
      )}

      {/* Main Top Navigation Header */}
      <div className="bg-white border-b border-slate-200 sticky top-16 z-30 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          
          <div className="flex flex-col md:flex-row md:items-center justify-between py-4 gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl font-black text-slate-900 tracking-tight">Sell Point Admin Center</span>
                <span className="px-2.5 py-0.5 bg-indigo-50 text-indigo-700 border border-indigo-200 rounded-full text-[10px] font-black uppercase">
                  Production Master
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Logged in as <strong className="text-slate-800">{user.name}</strong> ({user.email})
              </p>
            </div>

            {/* Top Toolbar Actions */}
            <div className="flex items-center gap-2">
              <button
                onClick={handleDownloadBackup}
                className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-black flex items-center gap-1.5 transition cursor-pointer"
                title="Download JSON Database"
              >
                <Download className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Backup DB</span>
              </button>

              <button
                onClick={handleResetToDemo}
                className="px-3.5 py-2 bg-slate-100 hover:bg-rose-50 hover:text-rose-600 text-slate-700 rounded-xl text-xs font-black flex items-center gap-1.5 transition cursor-pointer"
                title="Reset Store to Sample Defaults"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Reset Demo</span>
              </button>
            </div>
          </div>

          {/* Navigation Tabs Bar */}
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar border-t border-slate-100 pt-1 pb-1">
            {[
              { id: 'overview', label: 'Overview', icon: LayoutDashboard },
              { 
                id: 'orders', 
                label: 'Production Orders', 
                icon: ShoppingBag, 
                badge: pendingOrdersCount > 0 ? pendingOrdersCount : null 
              },
              { id: 'catalog', label: 'Apparel Catalog', icon: Layers },
              { id: 'pricing', label: 'DTF Pricing Engine', icon: Sliders },
              { id: 'users', label: 'Users & Resellers', icon: Users },
              { 
                id: 'payouts', 
                label: 'Reseller Payouts', 
                icon: DollarSign, 
                badge: pendingPayoutsCount > 0 ? pendingPayoutsCount : null 
              },
              { id: 'logs', label: 'Audit Trail', icon: History }
            ].map(tab => {
              const Icon = tab.icon;
              const isActive = currentTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setCurrentTab(tab.id as AdminTab)}
                  className={`px-4 py-3 text-xs font-black rounded-xl flex items-center gap-2 transition cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-500/20'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                  {tab.badge && (
                    <span className={`px-1.5 py-0.5 rounded-full text-[9px] font-black ${
                      isActive ? 'bg-white text-indigo-600' : 'bg-amber-100 text-amber-800'
                    }`}>
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

        </div>
      </div>

      {/* Main Tab Content Body */}
      <main className="max-w-7xl mx-auto px-4 md:px-8 pt-8">
        
        {currentTab === 'overview' && (
          <AdminOverviewTab
            orders={orders}
            products={products}
            users={users}
            logs={logs}
            settings={settings}
            onNavigateTab={tab => setCurrentTab(tab)}
            onViewOrder={order => setJobSheetOrder(order)}
          />
        )}

        {currentTab === 'orders' && (
          <AdminOrdersTab
            orders={orders}
            settings={settings}
            onUpdateStatus={handleUpdateOrderStatus}
            onUpdatePayment={handleUpdatePaymentStatus}
            onUpdateCourier={handleUpdateCourier}
            onBatchUpdateStatus={handleBatchUpdateStatus}
            onDeleteOrder={handleDeleteOrder}
            onOpenJobSheet={order => setJobSheetOrder(order)}
          />
        )}

        {currentTab === 'catalog' && (
          <AdminCatalogTab
            products={products}
            onSaveProduct={handleSaveProduct}
            onDeleteProduct={handleDeleteProduct}
            onToggleStatus={handleToggleProductStatus}
          />
        )}

        {currentTab === 'pricing' && (
          <AdminPricingSettingsTab
            settings={settings}
            products={products}
            onSaveSettings={handleSaveSettings}
          />
        )}

        {currentTab === 'users' && (
          <AdminUsersTab
            users={users}
            onSaveUser={handleSaveUser}
            onToggleStatus={handleToggleUserStatus}
            onAdjustWallet={handleAdjustWallet}
          />
        )}

        {currentTab === 'payouts' && (
          <AdminPayoutsTab
            payouts={payouts}
            onApprovePayout={handleApprovePayout}
            onRejectPayout={handleRejectPayout}
          />
        )}

        {currentTab === 'logs' && (
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-6">
            <div className="flex justify-between items-center pb-4 border-b border-slate-100">
              <div>
                <h3 className="font-black text-slate-900 text-lg flex items-center gap-2">
                  <History className="w-5 h-5 text-indigo-600" />
                  Workshop Activity & Security Audit Trail
                </h3>
                <p className="text-xs text-slate-500">Chronological history of all production updates, orders, and financial adjustments.</p>
              </div>

              <span className="text-xs font-mono font-bold text-slate-400">{logs.length} Total Logs</span>
            </div>

            <div className="divide-y divide-slate-100">
              {logs.length === 0 ? (
                <p className="text-sm text-slate-400 py-8 text-center">No activity recorded yet.</p>
              ) : (
                logs.map(l => (
                  <div key={l.id} className="py-3 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 text-xs">
                    <div>
                      <span className="font-black text-slate-900 uppercase tracking-wider text-[11px] mr-2">
                        {l.action}
                      </span>
                      <span className="text-slate-600">{l.details}</span>
                      {l.targetId && (
                        <span className="ml-2 font-mono text-[10px] text-indigo-600 font-bold">
                          [ID: {l.targetId}]
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] text-slate-400 font-mono flex-shrink-0">
                      {new Date(l.timestamp).toLocaleString()}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

      </main>

      {/* Production Job Sheet Printable Modal */}
      {jobSheetOrder && (
        <AdminJobSheetModal
          order={jobSheetOrder}
          settings={settings}
          onClose={() => setJobSheetOrder(null)}
          onUpdateStatus={status => handleUpdateOrderStatus(jobSheetOrder.id, status)}
        />
      )}

    </div>
  );
};

export default AdminDashboard;
