import React, { useState, useEffect } from 'react';
import { User, WalletTransaction, PayoutRequest } from '../types';
import { StoreService } from '../services/store';
import { 
  DollarSign, 
  Package, 
  Link, 
  Download, 
  Plus, 
  ArrowUpRight, 
  Clock, 
  ExternalLink, 
  TrendingUp,
  CheckCircle2,
  X,
  CreditCard,
  Building2,
  Copy,
  Check
} from 'lucide-react';

const ResellerDashboard: React.FC<{ user: User }> = ({ user }) => {
  const [currentUser, setCurrentUser] = useState<User>(user);
  const [payouts, setPayouts] = useState<PayoutRequest[]>([]);
  const [showLinkModal, setShowLinkModal] = useState(false);
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);
  const [sellingPrice, setSellingPrice] = useState(480);
  const [copiedLink, setCopiedLink] = useState(false);

  // Withdraw form state
  const [withdrawAmount, setWithdrawAmount] = useState(500);
  const [withdrawMethod, setWithdrawMethod] = useState<'bkash' | 'nagad' | 'rocket' | 'bank'>('bkash');
  const [accountNumber, setAccountNumber] = useState(user.phone || '01700000000');
  const [withdrawSuccess, setWithdrawSuccess] = useState<string | null>(null);

  const baseCost = 280;
  const profit = sellingPrice - baseCost;

  const refreshData = () => {
    const allUsers = StoreService.getUsers();
    const found = allUsers.find(u => u.id === user.id) || user;
    setCurrentUser(found);
    const userPayouts = StoreService.getPayouts().filter(p => p.resellerId === user.id);
    setPayouts(userPayouts);
  };

  useEffect(() => {
    refreshData();
    const handleSync = () => refreshData();
    window.addEventListener('sellpoint_store_update', handleSync);
    return () => window.removeEventListener('sellpoint_store_update', handleSync);
  }, [user.id]);

  const pendingPayoutTotal = payouts
    .filter(p => p.status === 'pending')
    .reduce((sum, p) => sum + p.amount, 0);

  const handleWithdrawSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (withdrawAmount > currentUser.walletBalance) {
      alert(`Withdrawal amount cannot exceed available balance of ৳${currentUser.walletBalance.toLocaleString()}`);
      return;
    }

    if (withdrawAmount < 500) {
      alert('Minimum payout withdrawal threshold is ৳500.');
      return;
    }

    StoreService.requestPayout({
      resellerId: currentUser.id,
      resellerName: currentUser.name,
      amount: withdrawAmount,
      method: withdrawMethod,
      accountNumber: accountNumber
    });

    setShowWithdrawModal(false);
    setWithdrawSuccess(`Payout request for ৳${withdrawAmount.toLocaleString()} submitted to admin.`);
    setTimeout(() => setWithdrawSuccess(null), 4000);
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(`https://sellpoint.app/store/${currentUser.id}`);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-10 space-y-10">
      
      {withdrawSuccess && (
        <div className="p-4 bg-emerald-100 border border-emerald-300 text-emerald-800 rounded-2xl flex items-center gap-3 animate-in fade-in duration-200">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
          <span className="text-xs font-black">{withdrawSuccess}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 bg-indigo-50 text-indigo-700 rounded-full text-xs font-black uppercase">
              {currentUser.resellerStoreName || 'Reseller Hub'}
            </span>
          </div>
          <h1 className="text-4xl font-black text-slate-900 mt-1">Reseller Command Center</h1>
          <p className="text-slate-500 text-sm">Automated print-on-demand drop shipping, link generator and payouts.</p>
        </div>
        <button 
          onClick={() => setShowLinkModal(true)}
          className="flex items-center gap-2 px-6 py-3.5 bg-indigo-600 text-white rounded-2xl font-black hover:bg-indigo-700 transition shadow-xl shadow-indigo-200 text-sm cursor-pointer"
        >
          <Plus className="w-5 h-5" />
          Create Direct Sales Link
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Balance Card */}
        <div className="bg-indigo-600 p-8 rounded-3xl text-white shadow-xl flex flex-col justify-between">
          <div>
            <p className="text-indigo-200 font-black uppercase tracking-wider text-xs mb-1">Available Wallet Balance</p>
            <p className="text-4xl font-black">৳{currentUser.walletBalance.toLocaleString()}</p>
          </div>
          <button 
            onClick={() => setShowWithdrawModal(true)}
            className="mt-6 py-3 bg-white/20 hover:bg-white/30 rounded-xl text-xs font-black transition flex items-center justify-center gap-2 cursor-pointer"
          >
            Withdraw to bKash / Nagad <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>
        
        {/* Orders Card */}
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-slate-400 font-black uppercase tracking-wider text-xs mb-1">Total Sales Volume</p>
              <p className="text-4xl font-black text-slate-900">{currentUser.totalOrders || 42} orders</p>
            </div>
            <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl"><TrendingUp className="w-5 h-5" /></div>
          </div>
          <p className="text-emerald-600 font-bold text-xs mt-4">৳{(currentUser.totalSales || 34500).toLocaleString()} gross sales generated</p>
        </div>

        {/* Pending Payouts Card */}
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-slate-400 font-black uppercase tracking-wider text-xs mb-1">Pending Payouts</p>
              <p className="text-4xl font-black text-slate-900">৳{pendingPayoutTotal.toLocaleString()}</p>
            </div>
            <div className="p-3 bg-amber-50 text-amber-600 rounded-2xl"><Clock className="w-5 h-5" /></div>
          </div>
          <p className="text-slate-400 text-xs mt-4 font-bold">Admin auto-disbursement via MFS</p>
        </div>
      </div>

      {/* Two Column Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Products */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex justify-between items-center">
            <h2 className="text-lg font-black text-slate-800">Your Active Merch Drops</h2>
            <span className="text-xs font-bold text-indigo-600">DTF Ready</span>
          </div>
          <div className="divide-y divide-slate-100">
            {[1, 2, 3].map(i => (
              <div key={i} className="p-5 flex items-center justify-between gap-4 hover:bg-slate-50 transition">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-slate-100 rounded-2xl flex items-center justify-center border border-slate-200 flex-shrink-0">
                    <Package className="w-6 h-6 text-indigo-600" />
                  </div>
                  <div>
                    <h3 className="font-black text-slate-800 text-sm">Drop-Shoulder Streetwear #{i}</h3>
                    <div className="flex gap-2 mt-1">
                      <span className="text-[10px] font-black text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">Margin: +৳180</span>
                      <span className="text-[10px] font-bold text-slate-400">100% Combed Cotton</span>
                    </div>
                  </div>
                </div>
                <button 
                  onClick={handleCopyLink}
                  className="px-3 py-1.5 bg-slate-100 hover:bg-indigo-50 hover:text-indigo-600 text-slate-600 text-xs font-bold rounded-xl flex items-center gap-1 transition cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  Link
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Payout & Settlement History */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex justify-between items-center">
            <h2 className="text-lg font-black text-slate-800">Payout Requests & Settlements</h2>
            <button 
              onClick={() => setShowWithdrawModal(true)}
              className="text-xs font-black text-indigo-600 hover:underline cursor-pointer"
            >
              + Request Payout
            </button>
          </div>
          <div className="divide-y divide-slate-100">
            {payouts.length === 0 ? (
              <div className="p-8 text-center text-slate-400 text-xs">
                No payout requests submitted yet.
              </div>
            ) : (
              payouts.map(p => (
                <div key={p.id} className="p-5 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 flex items-center justify-center rounded-2xl ${
                      p.status === 'completed' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'
                    }`}>
                      <DollarSign className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="font-black text-slate-800 text-xs uppercase">{p.method} • {p.accountNumber}</p>
                      <p className="text-[10px] text-slate-400">{new Date(p.createdAt).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-black text-slate-900">৳{p.amount.toLocaleString()}</p>
                    <span className={`text-[9px] uppercase font-black px-2 py-0.5 rounded-full ${
                      p.status === 'completed' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                    }`}>
                      {p.status}
                    </span>
                    {p.transactionId && (
                      <p className="text-[9px] font-mono text-slate-400 mt-0.5">Tx: {p.transactionId}</p>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

      {/* Sales Link Modal */}
      {showLinkModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl p-8 border border-slate-200">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-black text-slate-900">Configure Merch Sales Link</h2>
              <button onClick={() => setShowLinkModal(false)} className="p-1 text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-6">
              <div className="p-5 bg-slate-50 rounded-2xl border border-slate-200 space-y-3 text-xs">
                <div className="flex justify-between font-bold">
                  <span className="text-slate-500">Base Manufacturing & Blank Cost</span>
                  <span className="text-slate-900">৳{baseCost}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 font-bold">Customer Retail Price</span>
                  <div className="relative">
                     <span className="absolute left-3 top-1/2 -translate-y-1/2 font-bold text-slate-400">৳</span>
                     <input 
                      type="number" 
                      value={sellingPrice}
                      onChange={(e) => setSellingPrice(Number(e.target.value))}
                      className="bg-white border border-indigo-200 rounded-xl py-2 pl-7 pr-3 w-28 font-black text-indigo-600 outline-none"
                     />
                  </div>
                </div>
                <div className="h-px bg-slate-200 my-2"></div>
                <div className="flex justify-between items-center text-emerald-600">
                  <span className="font-black text-sm">Your Reseller Margin</span>
                  <span className="text-xl font-black">৳{profit} / sale</span>
                </div>
              </div>

              <div className="flex gap-3">
                <button 
                  onClick={handleCopyLink}
                  className="flex-1 py-3.5 bg-indigo-600 text-white rounded-xl font-black hover:bg-indigo-700 transition flex items-center justify-center gap-2 cursor-pointer text-xs"
                >
                  {copiedLink ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  {copiedLink ? 'Link Copied to Clipboard!' : 'Copy Direct Sales Link'}
                </button>
                <button 
                  onClick={() => setShowLinkModal(false)} 
                  className="px-4 py-3.5 bg-slate-100 text-slate-700 rounded-xl font-bold hover:bg-slate-200 transition text-xs cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Request Payout Modal */}
      {showWithdrawModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl p-8 border border-slate-200">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-black text-slate-900">Request Wallet Withdrawal</h2>
              <button onClick={() => setShowWithdrawModal(false)} className="p-1 text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 bg-indigo-50 rounded-2xl border border-indigo-100 text-xs mb-4">
              <span className="text-indigo-600 font-bold block">Available Balance</span>
              <span className="text-2xl font-black text-indigo-900">৳{currentUser.walletBalance.toLocaleString()}</span>
            </div>

            <form onSubmit={handleWithdrawSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-black uppercase text-slate-400 block mb-1">Withdrawal Method</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['bkash', 'nagad', 'rocket'] as const).map(m => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setWithdrawMethod(m)}
                      className={`py-2.5 rounded-xl text-xs font-black uppercase transition cursor-pointer ${
                        withdrawMethod === m
                          ? 'bg-slate-900 text-white shadow'
                          : 'bg-slate-50 text-slate-600 border border-slate-200'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-black uppercase text-slate-400 block mb-1">Account Number (Personal/Merchant)</label>
                <input
                  type="text"
                  required
                  value={accountNumber}
                  onChange={e => setAccountNumber(e.target.value)}
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold font-mono"
                />
              </div>

              <div>
                <label className="text-xs font-black uppercase text-slate-400 block mb-1">Withdrawal Amount (BDT)</label>
                <input
                  type="number"
                  min="500"
                  max={currentUser.walletBalance}
                  step="50"
                  required
                  value={withdrawAmount}
                  onChange={e => setWithdrawAmount(Number(e.target.value))}
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-black"
                />
                <p className="text-[10px] text-slate-400 mt-1">Minimum withdrawal: ৳500</p>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-black transition cursor-pointer"
                >
                  Submit Payout Request
                </button>
                <button
                  type="button"
                  onClick={() => setShowWithdrawModal(false)}
                  className="px-4 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default ResellerDashboard;
