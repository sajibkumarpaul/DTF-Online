
import React, { useState, useEffect } from 'react';
import { User, Order } from '../types';
import { StoreService } from '../services/store';
import { Package, Truck, Calendar, CheckCircle2, Clock, Eye, AlertCircle } from 'lucide-react';

const CustomerDashboard: React.FC<{ user: User }> = ({ user }) => {
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    const all = StoreService.getOrders();
    setOrders(all);

    const handleSync = () => {
      setOrders(StoreService.getOrders());
    };
    window.addEventListener('sellpoint_store_update', handleSync);
    return () => window.removeEventListener('sellpoint_store_update', handleSync);
  }, [user.id]);

  const getStatusBadge = (status: Order['orderStatus']) => {
    switch (status) {
      case 'pending':
        return <span className="px-3 py-1 bg-amber-50 text-amber-700 border border-amber-200 rounded-full text-xs font-black uppercase">Pending Approval</span>;
      case 'processing':
        return <span className="px-3 py-1 bg-blue-50 text-blue-700 border border-blue-200 rounded-full text-xs font-black uppercase">In Production</span>;
      case 'printed':
        return <span className="px-3 py-1 bg-purple-50 text-purple-700 border border-purple-200 rounded-full text-xs font-black uppercase">Printed & Cured</span>;
      case 'shipped':
        return <span className="px-3 py-1 bg-indigo-50 text-indigo-700 border border-indigo-200 rounded-full text-xs font-black uppercase">Shipped Out</span>;
      case 'delivered':
        return <span className="px-3 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full text-xs font-black uppercase">Delivered</span>;
      case 'cancelled':
        return <span className="px-3 py-1 bg-rose-50 text-rose-700 border border-rose-200 rounded-full text-xs font-black uppercase">Cancelled</span>;
      default:
        return null;
    }
  };

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-black text-slate-900">My Orders</h1>
        <p className="text-slate-500 text-lg">Track your custom apparel status and DTF production pipeline</p>
      </div>

      {orders.length === 0 ? (
        <div className="bg-white p-12 rounded-3xl border border-slate-200 text-center">
          <Package className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-black text-slate-800">No orders placed yet</h3>
          <p className="text-slate-400 text-sm mt-1">Design a custom shirt in the Canvas Studio to see your order pipeline here.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map(order => (
            <div key={order.id} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6 hover:border-indigo-200 transition">
              <div className="flex items-start gap-4">
                <div className="w-16 h-16 bg-slate-100 rounded-2xl flex-shrink-0 flex items-center justify-center border border-slate-200">
                  <Package className="w-8 h-8 text-indigo-600" />
                </div>
                <div>
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase mb-1">
                    <Calendar className="w-3.5 h-3.5" />
                    Ordered on {new Date(order.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </div>
                  <h3 className="text-xl font-black text-slate-800 mb-2 font-mono">Order #{order.id}</h3>
                  <div className="flex flex-wrap gap-4 text-sm">
                    <div className="text-slate-600">
                      {order.items.length} item(s) • {order.items.map(it => `${it.quantity}x ${it.productName}`).join(', ')}
                    </div>
                    <div className="text-indigo-600 font-black">
                      Total: ৳{order.totalAmount.toLocaleString()} ({order.paymentMethod.toUpperCase()})
                    </div>
                  </div>
                  {order.courierTrackingCode && (
                    <div className="mt-2 text-xs font-bold text-slate-500 bg-slate-50 px-3 py-1.5 rounded-lg inline-flex items-center gap-2">
                      <Truck className="w-3.5 h-3.5 text-indigo-600" />
                      Courier: <span className="text-slate-900">{order.courierName || 'Courier'}</span> — Tracking: <span className="font-mono text-indigo-600">{order.courierTrackingCode}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex flex-col items-end justify-center gap-2">
                {getStatusBadge(order.orderStatus)}
                <span className="text-xs font-bold text-slate-400">Payment: <span className="capitalize text-slate-700 font-black">{order.paymentStatus}</span></span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default CustomerDashboard;
