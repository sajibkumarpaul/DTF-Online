import React, { useState } from 'react';
import { PayoutRequest } from '../../types';
import { 
  DollarSign, 
  Search, 
  Check, 
  X, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  Download, 
  CreditCard,
  Building2,
  Phone
} from 'lucide-react';

interface AdminPayoutsTabProps {
  payouts: PayoutRequest[];
  onApprovePayout: (payoutId: string, transactionId: string) => void;
  onRejectPayout: (payoutId: string, reason: string) => void;
}

export const AdminPayoutsTab: React.FC<AdminPayoutsTabProps> = ({
  payouts,
  onApprovePayout,
  onRejectPayout
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  // Approval Modal State
  const [approvePayoutTarget, setApprovePayoutTarget] = useState<PayoutRequest | null>(null);
  const [transactionRef, setTransactionRef] = useState('');

  // Rejection Modal State
  const [rejectPayoutTarget, setRejectPayoutTarget] = useState<PayoutRequest | null>(null);
  const [rejectReason, setRejectReason] = useState('Account details incorrect or unverified.');

  const filteredPayouts = payouts.filter(p => {
    const reseller = (p.resellerName || '').toLowerCase();
    const account = p.accountNumber || '';
    const matchesSearch = 
      reseller.includes(searchTerm.toLowerCase()) ||
      account.includes(searchTerm) ||
      p.id.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'all' || p.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const totalPendingAmount = payouts
    .filter(p => p.status === 'pending')
    .reduce((sum, p) => sum + p.amount, 0);

  const totalCompletedAmount = payouts
    .filter(p => p.status === 'completed')
    .reduce((sum, p) => sum + p.amount, 0);

  const handleConfirmApproval = (e: React.FormEvent) => {
    e.preventDefault();
    if (!approvePayoutTarget) return;
    const finalTx = transactionRef.trim() || `BKASH-TX-${Math.floor(Math.random() * 899999 + 100000)}`;
    onApprovePayout(approvePayoutTarget.id, finalTx);
    setApprovePayoutTarget(null);
    setTransactionRef('');
  };

  const handleConfirmRejection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectPayoutTarget) return;
    onRejectPayout(rejectPayoutTarget.id, rejectReason);
    setRejectPayoutTarget(null);
  };

  const handleExportCSV = () => {
    const headers = ['Payout ID', 'Requested Date', 'Reseller Name', 'Method', 'Account Number', 'Amount (BDT)', 'Status', 'Transaction ID'];
    const rows = filteredPayouts.map(p => [
      p.id,
      new Date(p.createdAt).toLocaleDateString(),
      `"${p.resellerName}"`,
      p.method,
      `"${p.accountNumber}"`,
      p.amount,
      p.status,
      `"${p.transactionId || ''}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `sellpoint_payouts_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      
      {/* Payout Metric Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
          <span className="text-xs font-black uppercase text-slate-400 tracking-wider">Pending Payout Requests</span>
          <div className="text-2xl font-black text-amber-600 mt-2">৳{totalPendingAmount.toLocaleString()}</div>
          <p className="text-xs text-slate-500 mt-1">
            {payouts.filter(p => p.status === 'pending').length} requests awaiting transfer
          </p>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
          <span className="text-xs font-black uppercase text-slate-400 tracking-wider">Settled & Completed</span>
          <div className="text-2xl font-black text-emerald-600 mt-2">৳{totalCompletedAmount.toLocaleString()}</div>
          <p className="text-xs text-slate-500 mt-1">
            {payouts.filter(p => p.status === 'completed').length} completed disbursements
          </p>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <span className="text-xs font-black uppercase text-slate-400 tracking-wider">Disbursement Channels</span>
          <div className="flex items-center gap-2 mt-2">
            <span className="px-2.5 py-1 bg-pink-100 text-pink-800 rounded-lg text-xs font-black">bKash</span>
            <span className="px-2.5 py-1 bg-orange-100 text-orange-800 rounded-lg text-xs font-black">Nagad</span>
            <span className="px-2.5 py-1 bg-purple-100 text-purple-800 rounded-lg text-xs font-black">Rocket</span>
            <span className="px-2.5 py-1 bg-blue-100 text-blue-800 rounded-lg text-xs font-black">Bank</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-2">Instant MFS payout settlements</p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col md:flex-row justify-between items-stretch md:items-center gap-4">
        
        {/* Search */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by reseller name, account number, or payout ID..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        {/* Status Filters & Export */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5">
            {(['all', 'pending', 'completed', 'rejected'] as const).map(tab => (
              <button
                key={tab}
                onClick={() => setStatusFilter(tab)}
                className={`px-3 py-2 rounded-xl text-xs font-black capitalize transition cursor-pointer ${
                  statusFilter === tab
                    ? 'bg-slate-900 text-white shadow'
                    : 'bg-slate-50 text-slate-600 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <button
            onClick={handleExportCSV}
            className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-black rounded-xl flex items-center gap-2 transition cursor-pointer"
          >
            <Download className="w-4 h-4" />
            CSV
          </button>
        </div>
      </div>

      {/* Payouts Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-400 uppercase text-[10px] font-black tracking-wider">
              <tr>
                <th className="p-4">Payout ID & Date</th>
                <th className="p-4">Reseller</th>
                <th className="p-4">Payment Method</th>
                <th className="p-4">Account / Number</th>
                <th className="p-4">Amount</th>
                <th className="p-4">Status & Tx Ref</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {filteredPayouts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-12 text-center text-slate-400">
                    <DollarSign className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                    <p className="text-sm font-bold text-slate-700">No payout requests found</p>
                  </td>
                </tr>
              ) : (
                filteredPayouts.map(payout => (
                  <tr key={payout.id} className="hover:bg-slate-50/80 transition">
                    <td className="p-4">
                      <span className="font-mono font-black text-indigo-600 text-xs">{payout.id}</span>
                      <p className="text-[10px] text-slate-400 font-bold mt-0.5">
                        {new Date(payout.createdAt).toLocaleDateString()}
                      </p>
                    </td>

                    <td className="p-4">
                      <p className="font-black text-slate-900 text-xs">{payout.resellerName}</p>
                      <span className="text-[10px] text-slate-400 font-mono">ID: {payout.resellerId}</span>
                    </td>

                    <td className="p-4">
                      <span className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase ${
                        payout.method === 'bkash' ? 'bg-pink-100 text-pink-800' :
                        payout.method === 'nagad' ? 'bg-orange-100 text-orange-800' :
                        payout.method === 'rocket' ? 'bg-purple-100 text-purple-800' :
                        'bg-blue-100 text-blue-800'
                      }`}>
                        {payout.method}
                      </span>
                    </td>

                    <td className="p-4">
                      <span className="font-mono font-black text-slate-800 text-xs">{payout.accountNumber}</span>
                    </td>

                    <td className="p-4">
                      <span className="text-sm font-black text-slate-900">৳{payout.amount.toLocaleString()}</span>
                    </td>

                    <td className="p-4">
                      <span className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-black uppercase ${
                        payout.status === 'completed' ? 'bg-emerald-100 text-emerald-800' :
                        payout.status === 'pending' ? 'bg-amber-100 text-amber-800' :
                        'bg-rose-100 text-rose-800'
                      }`}>
                        {payout.status}
                      </span>
                      {payout.transactionId && (
                        <p className="font-mono text-[9px] text-slate-500 font-bold mt-1">
                          Tx: {payout.transactionId}
                        </p>
                      )}
                    </td>

                    <td className="p-4 text-right space-x-2 whitespace-nowrap">
                      {payout.status === 'pending' ? (
                        <>
                          <button
                            onClick={() => {
                              setApprovePayoutTarget(payout);
                              setTransactionRef(`BKASH-${Math.floor(Math.random() * 899999 + 100000)}`);
                            }}
                            className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black transition cursor-pointer"
                          >
                            Approve & Pay
                          </button>
                          <button
                            onClick={() => setRejectPayoutTarget(payout)}
                            className="px-3 py-1.5 bg-slate-100 hover:bg-rose-50 hover:text-rose-600 text-slate-700 rounded-xl text-xs font-bold transition cursor-pointer"
                          >
                            Reject
                          </button>
                        </>
                      ) : (
                        <span className="text-slate-400 text-xs font-bold">Processed</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Approval Modal */}
      {approvePayoutTarget && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl border border-slate-200 animate-in fade-in zoom-in duration-150">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-black text-slate-900 text-base flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                Approve Reseller Payout
              </h3>
              <button 
                onClick={() => setApprovePayoutTarget(null)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200 mb-4 text-xs space-y-1">
              <p className="font-black text-slate-900">{approvePayoutTarget.resellerName}</p>
              <p className="text-slate-600">
                Amount: <strong className="text-emerald-700 text-sm">৳{approvePayoutTarget.amount.toLocaleString()}</strong>
              </p>
              <p className="text-slate-600">
                Transfer via <strong className="uppercase">{approvePayoutTarget.method}</strong> to{' '}
                <strong className="font-mono">{approvePayoutTarget.accountNumber}</strong>
              </p>
            </div>

            <form onSubmit={handleConfirmApproval} className="space-y-4">
              <div>
                <label className="text-xs font-black uppercase text-slate-400 block mb-1">
                  MFS / Bank Transaction ID Reference
                </label>
                <input
                  type="text"
                  required
                  value={transactionRef}
                  onChange={e => setTransactionRef(e.target.value)}
                  placeholder="e.g. 9B8C7D6E or BKASH-TX-998811"
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-bold"
                />
                <p className="text-[10px] text-slate-400 mt-1">This reference will be visible to the reseller in their payout logs.</p>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black transition cursor-pointer"
                >
                  Mark as Paid & Completed
                </button>
                <button
                  type="button"
                  onClick={() => setApprovePayoutTarget(null)}
                  className="px-4 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reject Modal */}
      {rejectPayoutTarget && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl border border-slate-200 animate-in fade-in zoom-in duration-150">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-black text-rose-700 text-base flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-rose-600" />
                Reject Payout Request
              </h3>
              <button 
                onClick={() => setRejectPayoutTarget(null)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-600 mb-4">
              Rejecting will refund ৳{rejectPayoutTarget.amount.toLocaleString()} back to {rejectPayoutTarget.resellerName}'s wallet balance.
            </p>

            <form onSubmit={handleConfirmRejection} className="space-y-4">
              <div>
                <label className="text-xs font-black uppercase text-slate-400 block mb-1">Rejection Reason</label>
                <textarea
                  rows={3}
                  required
                  value={rejectReason}
                  onChange={e => setRejectReason(e.target.value)}
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  className="flex-1 py-3 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-black transition cursor-pointer"
                >
                  Confirm Rejection
                </button>
                <button
                  type="button"
                  onClick={() => setRejectPayoutTarget(null)}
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
