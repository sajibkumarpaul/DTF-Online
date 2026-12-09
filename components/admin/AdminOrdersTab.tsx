import React, { useState } from 'react';
import { Order, SystemSettings } from '../../types';
import { 
  Search, 
  Filter, 
  Download, 
  Printer, 
  Check, 
  Trash2, 
  Truck, 
  Eye, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  Layers, 
  ChevronDown,
  X,
  ExternalLink
} from 'lucide-react';

interface AdminOrdersTabProps {
  orders: Order[];
  settings: SystemSettings;
  onUpdateStatus: (orderId: string, status: Order['orderStatus'], notes?: string) => void;
  onUpdatePayment: (orderId: string, status: Order['paymentStatus']) => void;
  onUpdateCourier: (orderId: string, courierName: string, trackingCode: string) => void;
  onBatchUpdateStatus: (orderIds: string[], status: Order['orderStatus']) => void;
  onDeleteOrder: (orderId: string) => void;
  onOpenJobSheet: (order: Order) => void;
}

export const AdminOrdersTab: React.FC<AdminOrdersTabProps> = ({
  orders,
  settings,
  onUpdateStatus,
  onUpdatePayment,
  onUpdateCourier,
  onBatchUpdateStatus,
  onDeleteOrder,
  onOpenJobSheet
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [paymentFilter, setPaymentFilter] = useState<string>('all');
  const [selectedOrderIds, setSelectedOrderIds] = useState<string[]>([]);
  
  // Courier Modal State
  const [courierModalOrder, setCourierModalOrder] = useState<Order | null>(null);
  const [courierName, setCourierName] = useState('Steadfast Courier');
  const [trackingCode, setTrackingCode] = useState('');

  // Filtering
  const filteredOrders = orders.filter(order => {
    const matchesSearch = 
      order.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.customerPhone.includes(searchTerm) ||
      order.city.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (order.resellerName && order.resellerName.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesStatus = statusFilter === 'all' || order.orderStatus === statusFilter;
    const matchesPayment = paymentFilter === 'all' || order.paymentStatus === paymentFilter;

    return matchesSearch && matchesStatus && matchesPayment;
  });

  // Select all handler
  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedOrderIds(filteredOrders.map(o => o.id));
    } else {
      setSelectedOrderIds([]);
    }
  };

  const handleToggleSelect = (id: string) => {
    setSelectedOrderIds(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const handleOpenCourierModal = (order: Order) => {
    setCourierModalOrder(order);
    setCourierName(order.courierName || 'Steadfast Courier');
    setTrackingCode(order.courierTrackingCode || `SF-${Math.floor(Math.random() * 899999 + 100000)}`);
  };

  const handleSaveCourier = () => {
    if (courierModalOrder) {
      onUpdateCourier(courierModalOrder.id, courierName, trackingCode);
      setCourierModalOrder(null);
    }
  };

  // CSV Export Function
  const handleExportCSV = () => {
    const headers = ['Order ID', 'Date', 'Customer Name', 'Phone', 'Email', 'Address', 'City', 'Reseller', 'Total (BDT)', 'Payment Status', 'Payment Method', 'Order Status', 'Courier', 'Tracking Code'];
    const rows = filteredOrders.map(o => [
      o.id,
      new Date(o.createdAt).toLocaleDateString(),
      `"${o.customerName}"`,
      o.customerPhone,
      o.customerEmail,
      `"${o.shippingAddress}"`,
      o.city,
      `"${o.resellerName || 'Direct'}"`,
      o.totalAmount,
      o.paymentStatus,
      o.paymentMethod,
      o.orderStatus,
      `"${o.courierName || ''}"`,
      `"${o.courierTrackingCode || ''}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `sellpoint_orders_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      
      {/* Top Filter & Search Controls */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row justify-between items-stretch md:items-center gap-4">
          
          {/* Search Bar */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by Order ID (#SP-10482), Customer Name, Phone, City, Reseller..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition"
            />
            {searchTerm && (
              <button 
                onClick={() => setSearchTerm('')} 
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Quick Actions */}
          <div className="flex items-center gap-3">
            <button
              onClick={handleExportCSV}
              className="px-4 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-black rounded-2xl flex items-center gap-2 transition cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Export CSV
            </button>
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-black uppercase text-slate-400 mr-1 flex items-center gap-1">
              <Filter className="w-3 h-3" /> Status:
            </span>
            {[
              { id: 'all', label: 'All Orders' },
              { id: 'pending', label: 'Pending' },
              { id: 'processing', label: 'Processing' },
              { id: 'printed', label: 'Printed' },
              { id: 'shipped', label: 'Shipped' },
              { id: 'delivered', label: 'Delivered' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setStatusFilter(tab.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-black transition cursor-pointer ${
                  statusFilter === tab.id
                    ? 'bg-slate-900 text-white shadow'
                    : 'bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-black uppercase text-slate-400">Payment:</span>
            <select
              value={paymentFilter}
              onChange={e => setPaymentFilter(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-bold focus:outline-none"
            >
              <option value="all">All Payments</option>
              <option value="paid">Paid Only</option>
              <option value="pending">Pending Only</option>
              <option value="failed">Failed Only</option>
            </select>
          </div>
        </div>

        {/* Batch Operations Bar (when items selected) */}
        {selectedOrderIds.length > 0 && (
          <div className="bg-indigo-50 border border-indigo-200 p-4 rounded-2xl flex flex-wrap items-center justify-between gap-3 animate-in fade-in duration-200">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-indigo-600 animate-pulse"></span>
              <span className="text-xs font-black text-indigo-900">
                {selectedOrderIds.length} order(s) selected
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-indigo-700">Batch Change Status:</span>
              {(['processing', 'printed', 'shipped', 'delivered'] as const).map(st => (
                <button
                  key={st}
                  onClick={() => {
                    onBatchUpdateStatus(selectedOrderIds, st);
                    setSelectedOrderIds([]);
                  }}
                  className="px-3 py-1 bg-white hover:bg-indigo-600 hover:text-white border border-indigo-200 text-indigo-900 text-xs font-black rounded-lg transition uppercase cursor-pointer"
                >
                  Mark {st}
                </button>
              ))}
              <button
                onClick={() => setSelectedOrderIds([])}
                className="px-2 py-1 text-slate-400 hover:text-slate-600 text-xs font-bold"
              >
                Deselect
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-400 uppercase text-[10px] font-black tracking-wider">
              <tr>
                <th className="p-4 w-10 text-center">
                  <input
                    type="checkbox"
                    checked={selectedOrderIds.length === filteredOrders.length && filteredOrders.length > 0}
                    onChange={handleSelectAll}
                    className="rounded text-indigo-600 focus:ring-indigo-500 w-4 h-4 cursor-pointer"
                  />
                </th>
                <th className="p-4">Order ID & Date</th>
                <th className="p-4">Customer & City</th>
                <th className="p-4">Garments & DTF Specs</th>
                <th className="p-4">Payment</th>
                <th className="p-4">Production Status</th>
                <th className="p-4">Courier Dispatch</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-12 text-center text-slate-400">
                    <AlertCircle className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                    <p className="text-sm font-bold text-slate-700">No orders match your search or filter</p>
                    <p className="text-xs text-slate-400 mt-1">Try resetting the search keyword or status filters.</p>
                  </td>
                </tr>
              ) : (
                filteredOrders.map(order => {
                  const isSelected = selectedOrderIds.includes(order.id);
                  const totalPrintSqIn = order.items.reduce((acc, it) => {
                    const fw = (it.stats?.frontW || 0) * (it.stats?.frontH || 0);
                    const bw = (it.stats?.backW || 0) * (it.stats?.backH || 0);
                    const slw = (it.stats?.sleeveLeftW || 0) * (it.stats?.sleeveLeftH || 0);
                    const srw = (it.stats?.sleeveRightW || 0) * (it.stats?.sleeveRightH || 0);
                    const nw = (it.stats?.neckW || 0) * (it.stats?.neckH || 0);
                    return acc + (fw + bw + slw + srw + nw) * it.quantity;
                  }, 0);

                  return (
                    <tr 
                      key={order.id} 
                      className={`hover:bg-slate-50/80 transition ${isSelected ? 'bg-indigo-50/30' : ''}`}
                    >
                      {/* Checkbox */}
                      <td className="p-4 text-center">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handleToggleSelect(order.id)}
                          className="rounded text-indigo-600 focus:ring-indigo-500 w-4 h-4 cursor-pointer"
                        />
                      </td>

                      {/* Order ID & Date */}
                      <td className="p-4">
                        <div className="font-mono font-black text-indigo-600 text-sm">{order.id}</div>
                        <div className="text-[10px] text-slate-400 font-bold mt-0.5">
                          {new Date(order.createdAt).toLocaleDateString()}
                        </div>
                        {order.resellerName ? (
                          <span className="inline-block mt-1 px-2 py-0.5 bg-emerald-50 text-emerald-700 rounded text-[9px] font-black uppercase">
                            {order.resellerName}
                          </span>
                        ) : (
                          <span className="inline-block mt-1 px-2 py-0.5 bg-slate-100 text-slate-500 rounded text-[9px] font-bold">
                            Direct Retail
                          </span>
                        )}
                      </td>

                      {/* Customer & City */}
                      <td className="p-4">
                        <p className="font-black text-slate-900 text-xs">{order.customerName}</p>
                        <p className="text-[11px] text-slate-500 font-mono mt-0.5">{order.customerPhone}</p>
                        <p className="text-[10px] text-slate-400 truncate max-w-[150px]">{order.city} • {order.shippingAddress}</p>
                      </td>

                      {/* Garment Details & DTF Specs */}
                      <td className="p-4">
                        <div className="space-y-1">
                          {order.items.map((it, i) => {
                            const exportCount = it.viewExports ? Object.keys(it.viewExports).length : 0;
                            return (
                              <div key={i} className="flex items-center gap-1.5 text-xs">
                                <span 
                                  className="w-3 h-3 rounded-full border border-slate-300 flex-shrink-0"
                                  style={{ backgroundColor: it.colorHex || it.color || '#141414' }}
                                  title={it.color}
                                />
                                <span className="font-black text-slate-800">{it.quantity}x {it.productName}</span>
                                <span className="text-[10px] text-slate-400 font-bold">({it.size})</span>
                                {exportCount > 0 && (
                                  <span className="px-1.5 py-0.5 bg-indigo-50 text-indigo-700 border border-indigo-200 rounded text-[9px] font-black">
                                    {exportCount}× Dual PNG
                                  </span>
                                )}
                              </div>
                            );
                          })}
                          <div className="flex items-center gap-2 pt-1 text-[10px] font-mono text-purple-700 font-bold">
                            <Layers className="w-3 h-3 text-purple-500" />
                            <span>Film Area: {totalPrintSqIn.toFixed(1)} in²</span>
                          </div>
                        </div>
                      </td>

                      {/* Payment */}
                      <td className="p-4">
                        <p className="font-black text-slate-900 text-xs">৳{order.totalAmount.toLocaleString()}</p>
                        <div className="mt-1 flex items-center gap-1">
                          <button
                            onClick={() => onUpdatePayment(order.id, order.paymentStatus === 'paid' ? 'pending' : 'paid')}
                            className={`px-2 py-0.5 rounded text-[10px] font-black uppercase cursor-pointer transition ${
                              order.paymentStatus === 'paid' 
                                ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                                : 'bg-amber-100 text-amber-800 hover:bg-amber-200'
                            }`}
                            title="Click to toggle payment status"
                          >
                            {order.paymentStatus}
                          </button>
                          <span className="text-[9px] text-slate-400 font-bold capitalize">({order.paymentMethod})</span>
                        </div>
                      </td>

                      {/* Status Dropdown */}
                      <td className="p-4">
                        <select
                          value={order.orderStatus}
                          onChange={e => onUpdateStatus(order.id, e.target.value as Order['orderStatus'])}
                          className={`text-xs font-black uppercase rounded-xl px-2.5 py-1.5 border focus:outline-none cursor-pointer ${
                            order.orderStatus === 'pending' ? 'bg-amber-50 text-amber-800 border-amber-200' :
                            order.orderStatus === 'processing' ? 'bg-blue-50 text-blue-800 border-blue-200' :
                            order.orderStatus === 'printed' ? 'bg-purple-50 text-purple-800 border-purple-200' :
                            order.orderStatus === 'shipped' ? 'bg-indigo-50 text-indigo-800 border-indigo-200' :
                            order.orderStatus === 'delivered' ? 'bg-emerald-50 text-emerald-800 border-emerald-200' :
                            'bg-rose-50 text-rose-800 border-rose-200'
                          }`}
                        >
                          <option value="pending">Pending</option>
                          <option value="processing">In Production</option>
                          <option value="printed">Printed</option>
                          <option value="shipped">Shipped</option>
                          <option value="delivered">Delivered</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </td>

                      {/* Courier Dispatch */}
                      <td className="p-4">
                        {order.courierTrackingCode ? (
                          <div 
                            onClick={() => handleOpenCourierModal(order)}
                            className="cursor-pointer group"
                          >
                            <p className="text-[11px] font-black text-slate-800 group-hover:text-indigo-600 flex items-center gap-1">
                              <Truck className="w-3 h-3 text-indigo-600" />
                              {order.courierName}
                            </p>
                            <p className="text-[10px] font-mono text-indigo-600 font-bold">{order.courierTrackingCode}</p>
                          </div>
                        ) : (
                          <button
                            onClick={() => handleOpenCourierModal(order)}
                            className="px-2.5 py-1 bg-slate-100 hover:bg-indigo-50 hover:text-indigo-600 text-slate-600 rounded-lg text-[10px] font-black flex items-center gap-1 transition cursor-pointer"
                          >
                            <Truck className="w-3 h-3" />
                            Assign Courier
                          </button>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="p-4 text-right space-x-1 whitespace-nowrap">
                        <button
                          onClick={() => onOpenJobSheet(order)}
                          className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-xl transition cursor-pointer"
                          title="View & Print Production Job Sheet"
                        >
                          <Printer className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            if (window.confirm(`Are you sure you want to delete order ${order.id}?`)) {
                              onDeleteOrder(order.id);
                            }
                          }}
                          className="p-2 text-rose-500 hover:bg-rose-50 rounded-xl transition cursor-pointer"
                          title="Delete Order"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Footer info */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-between items-center text-xs text-slate-500">
          <span>Showing {filteredOrders.length} of {orders.length} orders</span>
          <span className="font-bold">Sell Point Production Queue Engine</span>
        </div>
      </div>

      {/* Courier Assignment Modal */}
      {courierModalOrder && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl border border-slate-200 animate-in fade-in zoom-in duration-150">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-black text-slate-900 text-base flex items-center gap-2">
                <Truck className="w-5 h-5 text-indigo-600" />
                Assign Courier Tracking
              </h3>
              <button 
                onClick={() => setCourierModalOrder(null)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-500 mb-4">
              Dispatch order <strong className="text-slate-800 font-mono">#{courierModalOrder.id}</strong> to customer {courierModalOrder.customerName} in {courierModalOrder.city}.
            </p>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-black uppercase text-slate-400 block mb-1">Courier Partner</label>
                <select
                  value={courierName}
                  onChange={e => setCourierName(e.target.value)}
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                >
                  <option value="Steadfast Courier">Steadfast Courier (Fastest BD)</option>
                  <option value="Pathao Express">Pathao Express</option>
                  <option value="RedX Delivery">RedX Delivery</option>
                  <option value="Sundarban Courier Service">Sundarban Courier Service</option>
                  <option value="Paperfly Logistics">Paperfly Logistics</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-black uppercase text-slate-400 block mb-1">Tracking ID / Consignment Code</label>
                <input
                  type="text"
                  value={trackingCode}
                  onChange={e => setTrackingCode(e.target.value)}
                  placeholder="e.g. SF-9988112 or PT-445566"
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-bold"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  onClick={handleSaveCourier}
                  className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-black transition cursor-pointer"
                >
                  Confirm & Mark Shipped
                </button>
                <button
                  onClick={() => setCourierModalOrder(null)}
                  className="px-4 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
