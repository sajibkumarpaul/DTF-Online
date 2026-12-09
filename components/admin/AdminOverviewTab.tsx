import React from 'react';
import { Order, Product, User, SystemSettings } from '../../types';
import { ActivityLog } from '../../services/store';
import { 
  TrendingUp, 
  Package, 
  Clock, 
  DollarSign, 
  Users, 
  Layers, 
  Truck, 
  CheckCircle2, 
  AlertCircle, 
  ArrowUpRight, 
  Sparkles,
  ShoppingBag,
  ExternalLink
} from 'lucide-react';

interface AdminOverviewTabProps {
  orders: Order[];
  products: Product[];
  users: User[];
  logs: ActivityLog[];
  settings: SystemSettings;
  onNavigateTab: (tab: 'orders' | 'catalog' | 'pricing' | 'users' | 'payouts' | 'logs') => void;
  onViewOrder: (order: Order) => void;
}

export const AdminOverviewTab: React.FC<AdminOverviewTabProps> = ({
  orders,
  products,
  users,
  logs,
  settings,
  onNavigateTab,
  onViewOrder
}) => {
  // Compute Key Metrics
  const totalRevenue = orders.reduce((sum, o) => sum + (o.paymentStatus === 'paid' ? o.totalAmount : 0), 0);
  const pendingOrders = orders.filter(o => o.orderStatus === 'pending');
  const processingOrders = orders.filter(o => o.orderStatus === 'processing');
  const printedOrders = orders.filter(o => o.orderStatus === 'printed');
  const shippedOrders = orders.filter(o => o.orderStatus === 'shipped');
  const deliveredOrders = orders.filter(o => o.orderStatus === 'delivered');

  const resellers = users.filter(u => u.role === 'reseller');
  const customers = users.filter(u => u.role === 'customer');

  const totalSqInchesPrinted = orders.reduce((acc, order) => {
    return acc + order.items.reduce((itemAcc, item) => {
      const w1 = (item.stats?.frontW || 0) * (item.stats?.frontH || 0);
      const w2 = (item.stats?.backW || 0) * (item.stats?.backH || 0);
      const w3 = (item.stats?.sleeveLeftW || 0) * (item.stats?.sleeveLeftH || 0);
      const w4 = (item.stats?.sleeveRightW || 0) * (item.stats?.sleeveRightH || 0);
      const w5 = (item.stats?.neckW || 0) * (item.stats?.neckH || 0);
      return itemAcc + (w1 + w2 + w3 + w4 + w5) * item.quantity;
    }, 0);
  }, 0);

  return (
    <div className="space-y-8">
      {/* Top Welcome / Status Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-3xl p-8 text-white shadow-xl flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 border border-slate-800">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="px-3 py-1 bg-indigo-500/20 text-indigo-300 border border-indigo-400/30 rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              Live Workshop Engine
            </span>
            <span className="text-xs text-slate-400">Tejgaon Industrial Workshop</span>
          </div>
          <h1 className="text-3xl font-black tracking-tight">Sell Point Admin Center</h1>
          <p className="text-slate-300 text-sm mt-1">
            Real-time DTF print queue, apparel inventory, reseller settlements, and dynamic rate engine.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => onNavigateTab('orders')}
            className="px-5 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-black text-sm rounded-2xl shadow-lg shadow-indigo-600/30 transition flex items-center gap-2 cursor-pointer"
          >
            <Package className="w-4 h-4" />
            Manage Orders ({orders.length})
          </button>
          <button
            onClick={() => onNavigateTab('pricing')}
            className="px-5 py-3 bg-white/10 hover:bg-white/20 text-white font-black text-sm rounded-2xl border border-white/10 transition flex items-center gap-2 cursor-pointer"
          >
            <Layers className="w-4 h-4" />
            DTF Rate: ৳{settings.dtfPricePerSqInch.toFixed(2)}/in²
          </button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Total Sales */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm hover:shadow-md transition">
          <div className="flex justify-between items-start mb-4">
            <span className="text-xs font-black text-slate-400 uppercase tracking-wider">Gross Paid Revenue</span>
            <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-xl">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-black text-slate-900 tracking-tight">৳{totalRevenue.toLocaleString()}</div>
          <div className="flex items-center gap-1.5 mt-2 text-xs font-bold text-emerald-600">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>{orders.length} total orders recorded</span>
          </div>
        </div>

        {/* Pending Queue */}
        <div 
          onClick={() => onNavigateTab('orders')} 
          className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm hover:shadow-md transition cursor-pointer group"
        >
          <div className="flex justify-between items-start mb-4">
            <span className="text-xs font-black text-slate-400 uppercase tracking-wider">Pending Orders</span>
            <div className="p-2.5 bg-amber-50 text-amber-600 rounded-xl group-hover:scale-110 transition">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-black text-slate-900 tracking-tight">{pendingOrders.length}</div>
          <div className="text-xs font-bold text-amber-600 mt-2 flex items-center gap-1">
            <span>Requires workshop approval</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </div>
        </div>

        {/* Resellers Network */}
        <div 
          onClick={() => onNavigateTab('users')} 
          className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm hover:shadow-md transition cursor-pointer group"
        >
          <div className="flex justify-between items-start mb-4">
            <span className="text-xs font-black text-slate-400 uppercase tracking-wider">Resellers / Hubs</span>
            <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl group-hover:scale-110 transition">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-black text-slate-900 tracking-tight">{resellers.length} Active</div>
          <div className="text-xs font-bold text-slate-500 mt-2">
            + {customers.length} Direct retail customers
          </div>
        </div>

        {/* DTF Film Consumed */}
        <div 
          onClick={() => onNavigateTab('pricing')} 
          className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm hover:shadow-md transition cursor-pointer group"
        >
          <div className="flex justify-between items-start mb-4">
            <span className="text-xs font-black text-slate-400 uppercase tracking-wider">Total Film Consumed</span>
            <div className="p-2.5 bg-purple-50 text-purple-600 rounded-xl group-hover:scale-110 transition">
              <Layers className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-black text-slate-900 tracking-tight">{Math.round(totalSqInchesPrinted).toLocaleString()} in²</div>
          <div className="text-xs font-bold text-purple-600 mt-2">
            Rate: ৳{settings.dtfPricePerSqInch}/sq inch
          </div>
        </div>
      </div>

      {/* Production Pipeline Progress Bar */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-base font-black text-slate-900">Production & Dispatch Pipeline</h2>
            <p className="text-xs text-slate-500">Live order status distribution across all apparel lines</p>
          </div>
          <button
            onClick={() => onNavigateTab('orders')}
            className="text-xs font-black text-indigo-600 hover:text-indigo-700 flex items-center gap-1 cursor-pointer"
          >
            View All Pipeline <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          <div className="p-4 bg-amber-50 rounded-2xl border border-amber-200 text-center">
            <span className="text-[10px] font-black text-amber-700 uppercase block mb-1">1. Pending</span>
            <span className="text-2xl font-black text-amber-900">{pendingOrders.length}</span>
          </div>

          <div className="p-4 bg-blue-50 rounded-2xl border border-blue-200 text-center">
            <span className="text-[10px] font-black text-blue-700 uppercase block mb-1">2. In Production</span>
            <span className="text-2xl font-black text-blue-900">{processingOrders.length}</span>
          </div>

          <div className="p-4 bg-purple-50 rounded-2xl border border-purple-200 text-center">
            <span className="text-[10px] font-black text-purple-700 uppercase block mb-1">3. Printed & Cured</span>
            <span className="text-2xl font-black text-purple-900">{printedOrders.length}</span>
          </div>

          <div className="p-4 bg-indigo-50 rounded-2xl border border-indigo-200 text-center">
            <span className="text-[10px] font-black text-indigo-700 uppercase block mb-1">4. Shipped</span>
            <span className="text-2xl font-black text-indigo-900">{shippedOrders.length}</span>
          </div>

          <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200 text-center col-span-2 sm:col-span-1">
            <span className="text-[10px] font-black text-emerald-700 uppercase block mb-1">5. Delivered</span>
            <span className="text-2xl font-black text-emerald-900">{deliveredOrders.length}</span>
          </div>
        </div>
      </div>

      {/* Two Column Layout: Active Orders Queue + Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left 2 Cols: High Priority Active Orders */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <div>
                <h3 className="font-black text-slate-900 text-lg flex items-center gap-2">
                  <ShoppingBag className="w-5 h-5 text-indigo-600" />
                  Recent Production Orders
                </h3>
                <p className="text-xs text-slate-400">Top incoming apparel and DTF print requests</p>
              </div>
              <button
                onClick={() => onNavigateTab('orders')}
                className="text-xs font-black text-indigo-600 hover:text-indigo-800 flex items-center gap-1 cursor-pointer"
              >
                Full Orders Queue <ExternalLink className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="divide-y divide-slate-100">
              {orders.slice(0, 4).map(order => (
                <div 
                  key={order.id}
                  onClick={() => onViewOrder(order)}
                  className="p-5 hover:bg-slate-50 transition cursor-pointer flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center flex-shrink-0 text-indigo-600 font-mono font-black text-xs">
                      #{order.id.replace('SP-', '')}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-black text-slate-900 text-sm">{order.customerName}</h4>
                        <span className="text-xs text-slate-400 font-bold">• {order.city}</span>
                        {order.resellerName && (
                          <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 rounded text-[10px] font-black">
                            {order.resellerName}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 mt-1">
                        {order.items.length} item(s) • {order.items.map(i => `${i.quantity}x ${i.productName}`).join(', ')}
                      </p>
                    </div>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto gap-2">
                    <span className="text-sm font-black text-indigo-600">৳{order.totalAmount.toLocaleString()}</span>
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase ${
                      order.orderStatus === 'pending' ? 'bg-amber-100 text-amber-800' :
                      order.orderStatus === 'processing' ? 'bg-blue-100 text-blue-800' :
                      order.orderStatus === 'printed' ? 'bg-purple-100 text-purple-800' :
                      order.orderStatus === 'shipped' ? 'bg-indigo-100 text-indigo-800' :
                      'bg-emerald-100 text-emerald-800'
                    }`}>
                      {order.orderStatus}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Garment Catalog Peek */}
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6">
            <div className="flex justify-between items-center mb-4">
              <div>
                <h3 className="font-black text-slate-900 text-base flex items-center gap-2">
                  <Package className="w-5 h-5 text-indigo-600" />
                  Active Apparel Blanks Catalog
                </h3>
                <p className="text-xs text-slate-400">Available GSM fabrics and base wholesale pricing</p>
              </div>
              <button
                onClick={() => onNavigateTab('catalog')}
                className="text-xs font-black text-indigo-600 hover:text-indigo-800 cursor-pointer"
              >
                Manage All Blanks
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {products.slice(0, 3).map(prod => (
                <div key={prod.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-200">
                  <span className="text-[10px] font-black text-indigo-600 uppercase block mb-0.5">{prod.gsm}</span>
                  <h4 className="font-black text-slate-800 text-xs truncate">{prod.type}</h4>
                  <div className="flex justify-between items-center mt-3 pt-2 border-t border-slate-200 text-xs">
                    <span className="text-slate-400 font-bold">Base Cost</span>
                    <span className="font-black text-slate-900">৳{prod.basePrice}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right 1 Col: Live Audit Log & System Actions */}
        <div className="space-y-6">
          
          {/* Quick Shortcuts */}
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-4">
            <h3 className="font-black text-slate-900 text-base">Quick Operator Shortcuts</h3>
            <div className="space-y-2">
              <button
                onClick={() => onNavigateTab('orders')}
                className="w-full p-3 bg-slate-50 hover:bg-indigo-50 hover:border-indigo-200 rounded-2xl border border-slate-200 text-left transition flex items-center justify-between group cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-indigo-600 text-white rounded-xl">
                    <ShoppingBag className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-black text-slate-800">Print Production List</p>
                    <p className="text-[10px] text-slate-400">Generate RIP batch slips</p>
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 transition" />
              </button>

              <button
                onClick={() => onNavigateTab('payouts')}
                className="w-full p-3 bg-slate-50 hover:bg-indigo-50 hover:border-indigo-200 rounded-2xl border border-slate-200 text-left transition flex items-center justify-between group cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-emerald-600 text-white rounded-xl">
                    <DollarSign className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-black text-slate-800">Reseller Payouts</p>
                    <p className="text-[10px] text-slate-400">bKash / Nagad settlements</p>
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 transition" />
              </button>

              <button
                onClick={() => onNavigateTab('pricing')}
                className="w-full p-3 bg-slate-50 hover:bg-indigo-50 hover:border-indigo-200 rounded-2xl border border-slate-200 text-left transition flex items-center justify-between group cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-purple-600 text-white rounded-xl">
                    <Layers className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-black text-slate-800">DTF Rate Calculator</p>
                    <p className="text-[10px] text-slate-400">Simulate pricing & margins</p>
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 transition" />
              </button>
            </div>
          </div>

          {/* Activity Log Stream */}
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-black text-slate-900 text-base">Workshop Audit Trail</h3>
              <span className="text-[10px] font-bold text-slate-400 uppercase">Live Logs</span>
            </div>

            <div className="space-y-4 max-h-[360px] overflow-y-auto pr-1">
              {logs.slice(0, 6).map(log => (
                <div key={log.id} className="text-xs border-l-2 border-indigo-500 pl-3 py-1 space-y-0.5">
                  <div className="flex justify-between items-center text-[10px]">
                    <span className="font-black text-slate-900">{log.action}</span>
                    <span className="text-slate-400">
                      {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-slate-600 text-[11px] leading-relaxed">{log.details}</p>
                  {log.targetId && (
                    <span className="font-mono text-[9px] text-indigo-600 font-bold">Ref: {log.targetId}</span>
                  )}
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
