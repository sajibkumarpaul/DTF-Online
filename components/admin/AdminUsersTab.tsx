import React, { useState } from 'react';
import { User, UserRole } from '../../types';
import { 
  Users, 
  Search, 
  Plus, 
  DollarSign, 
  ShieldCheck, 
  UserCheck, 
  UserX, 
  CreditCard, 
  Download,
  X,
  Phone,
  Mail,
  Building2,
  TrendingUp,
  AlertCircle
} from 'lucide-react';

interface AdminUsersTabProps {
  users: User[];
  onSaveUser: (user: User) => void;
  onToggleStatus: (userId: string) => void;
  onAdjustWallet: (userId: string, amount: number, reason: string) => void;
}

export const AdminUsersTab: React.FC<AdminUsersTabProps> = ({
  users,
  onSaveUser,
  onToggleStatus,
  onAdjustWallet
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  
  // Wallet Adjustment Modal State
  const [walletModalUser, setWalletModalUser] = useState<User | null>(null);
  const [adjustAmount, setAdjustAmount] = useState<number>(500);
  const [adjustType, setAdjustType] = useState<'credit' | 'debit'>('credit');
  const [adjustReason, setAdjustReason] = useState('Manual bonus / settlement adjustment');

  // Add User Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newUserData, setNewUserData] = useState<Partial<User>>({
    name: '',
    email: '',
    phone: '',
    role: UserRole.RESELLER,
    status: 'active',
    walletBalance: 0,
    resellerStoreName: '',
  });

  const filteredUsers = users.filter(user => {
    const matchesSearch = 
      user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.phone.includes(searchTerm) ||
      (user.resellerStoreName && user.resellerStoreName.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesRole = roleFilter === 'all' || user.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  const handleWalletSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!walletModalUser) return;
    const finalAmount = adjustType === 'credit' ? Math.abs(adjustAmount) : -Math.abs(adjustAmount);
    onAdjustWallet(walletModalUser.id, finalAmount, adjustReason);
    setWalletModalUser(null);
  };

  const handleAddUserSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserData.name || !newUserData.email || !newUserData.phone) {
      alert('Please fill name, email and phone.');
      return;
    }

    const newUser: User = {
      id: `u-${Date.now()}`,
      name: newUserData.name || '',
      email: newUserData.email || '',
      phone: newUserData.phone || '',
      role: newUserData.role || UserRole.RESELLER,
      status: 'active',
      walletBalance: Number(newUserData.walletBalance) || 0,
      totalOrders: 0,
      totalSales: 0,
      resellerStoreName: newUserData.resellerStoreName || `${newUserData.name} Store`,
      joinedDate: new Date().toISOString().slice(0, 10)
    };

    onSaveUser(newUser);
    setIsAddModalOpen(false);
  };

  return (
    <div className="space-y-6">
      
      {/* Top Filter Bar */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col md:flex-row justify-between items-stretch md:items-center gap-4">
        
        {/* Search */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by user name, phone, email, or reseller brand..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        {/* Filters and Add User */}
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={roleFilter}
            onChange={e => setRoleFilter(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-xs font-bold focus:outline-none"
          >
            <option value="all">All Roles</option>
            <option value={UserRole.RESELLER}>Resellers Only</option>
            <option value={UserRole.CUSTOMER}>Customers Only</option>
            <option value={UserRole.ADMIN}>Admins Only</option>
          </select>

          <button
            onClick={() => setIsAddModalOpen(true)}
            className="px-5 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl text-xs font-black flex items-center gap-2 transition shadow-lg shadow-indigo-600/20 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add User / Reseller
          </button>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-400 uppercase text-[10px] font-black tracking-wider">
              <tr>
                <th className="p-4">User Details</th>
                <th className="p-4">Role & Store</th>
                <th className="p-4">Orders & Volume</th>
                <th className="p-4">Wallet Balance</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-12 text-center text-slate-400">
                    <Users className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                    <p className="text-sm font-bold text-slate-700">No users found</p>
                  </td>
                </tr>
              ) : (
                filteredUsers.map(u => (
                  <tr key={u.id} className="hover:bg-slate-50/80 transition">
                    {/* User info */}
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-2xl bg-slate-100 flex items-center justify-center font-black text-indigo-600 flex-shrink-0 text-sm">
                          {u.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-black text-slate-900 text-xs">{u.name}</p>
                          <p className="text-[11px] text-slate-500 font-mono mt-0.5">{u.phone}</p>
                          <p className="text-[10px] text-slate-400">{u.email}</p>
                        </div>
                      </div>
                    </td>

                    {/* Role & Store */}
                    <td className="p-4">
                      <span className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-black uppercase ${
                        u.role === UserRole.ADMIN ? 'bg-purple-100 text-purple-800' :
                        u.role === UserRole.RESELLER ? 'bg-indigo-100 text-indigo-800' :
                        'bg-slate-100 text-slate-700'
                      }`}>
                        {u.role}
                      </span>
                      {u.resellerStoreName && (
                        <p className="text-xs font-bold text-slate-700 mt-1 flex items-center gap-1">
                          <Building2 className="w-3 h-3 text-slate-400" />
                          {u.resellerStoreName}
                        </p>
                      )}
                    </td>

                    {/* Orders & Volume */}
                    <td className="p-4">
                      <p className="font-black text-slate-900 text-xs">{u.totalOrders ?? 0} orders</p>
                      <p className="text-[11px] font-bold text-emerald-600 mt-0.5">৳{(u.totalSales ?? 0).toLocaleString()} volume</p>
                    </td>

                    {/* Wallet Balance */}
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-black text-sm text-slate-900">৳{u.walletBalance.toLocaleString()}</span>
                        {u.role === UserRole.RESELLER && (
                          <button
                            onClick={() => setWalletModalUser(u)}
                            className="px-2 py-0.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded text-[10px] font-black transition cursor-pointer"
                            title="Adjust wallet balance"
                          >
                            ± Adjust
                          </button>
                        )}
                      </div>
                    </td>

                    {/* Status */}
                    <td className="p-4">
                      <button
                        onClick={() => onToggleStatus(u.id)}
                        className={`px-3 py-1 rounded-full text-[10px] font-black uppercase transition cursor-pointer ${
                          u.status === 'active' 
                            ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200' 
                            : 'bg-rose-100 text-rose-800 hover:bg-rose-200'
                        }`}
                      >
                        {u.status}
                      </button>
                    </td>

                    {/* Actions */}
                    <td className="p-4 text-right space-x-1">
                      {u.role === UserRole.RESELLER && (
                        <button
                          onClick={() => setWalletModalUser(u)}
                          className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-xl transition cursor-pointer"
                          title="Wallet Settlement"
                        >
                          <CreditCard className="w-4 h-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Wallet Adjustment Modal */}
      {walletModalUser && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl border border-slate-200 animate-in fade-in zoom-in duration-150">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-black text-slate-900 text-base flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-indigo-600" />
                Adjust Reseller Wallet
              </h3>
              <button 
                onClick={() => setWalletModalUser(null)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 mb-4 text-xs">
              <p className="font-black text-slate-900">{walletModalUser.name}</p>
              <p className="text-slate-500">{walletModalUser.email} • {walletModalUser.phone}</p>
              <p className="mt-2 text-xs font-black text-indigo-600">
                Current Balance: ৳{walletModalUser.walletBalance.toLocaleString()}
              </p>
            </div>

            <form onSubmit={handleWalletSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setAdjustType('credit')}
                  className={`py-2.5 rounded-xl text-xs font-black transition cursor-pointer ${
                    adjustType === 'credit' 
                      ? 'bg-emerald-600 text-white shadow' 
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  + Credit (Add ৳)
                </button>
                <button
                  type="button"
                  onClick={() => setAdjustType('debit')}
                  className={`py-2.5 rounded-xl text-xs font-black transition cursor-pointer ${
                    adjustType === 'debit' 
                      ? 'bg-rose-600 text-white shadow' 
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  - Debit (Deduct ৳)
                </button>
              </div>

              <div>
                <label className="text-xs font-black uppercase text-slate-400 block mb-1">Adjustment Amount (BDT)</label>
                <input
                  type="number"
                  required
                  min="1"
                  step="1"
                  value={adjustAmount}
                  onChange={e => setAdjustAmount(Math.max(1, parseInt(e.target.value) || 0))}
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-black"
                />
              </div>

              <div>
                <label className="text-xs font-black uppercase text-slate-400 block mb-1">Reason / Audit Memo</label>
                <input
                  type="text"
                  required
                  value={adjustReason}
                  onChange={e => setAdjustReason(e.target.value)}
                  placeholder="e.g. Sales performance bonus, manual correction"
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-black transition cursor-pointer"
                >
                  Confirm Adjustment
                </button>
                <button
                  type="button"
                  onClick={() => setWalletModalUser(null)}
                  className="px-4 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add User Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl border border-slate-200 animate-in fade-in zoom-in duration-150">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-black text-slate-900 text-lg">Create New Account</h3>
              <button 
                onClick={() => setIsAddModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddUserSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-black uppercase text-slate-400 block mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Rafiqul Islam"
                  value={newUserData.name}
                  onChange={e => setNewUserData(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                />
              </div>

              <div>
                <label className="text-xs font-black uppercase text-slate-400 block mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  placeholder="e.g. rafiq@reseller.com"
                  value={newUserData.email}
                  onChange={e => setNewUserData(prev => ({ ...prev, email: e.target.value }))}
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                />
              </div>

              <div>
                <label className="text-xs font-black uppercase text-slate-400 block mb-1">Phone Number</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 01711223344"
                  value={newUserData.phone}
                  onChange={e => setNewUserData(prev => ({ ...prev, phone: e.target.value }))}
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-black uppercase text-slate-400 block mb-1">Role</label>
                  <select
                    value={newUserData.role}
                    onChange={e => setNewUserData(prev => ({ ...prev, role: e.target.value as UserRole }))}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                  >
                    <option value={UserRole.RESELLER}>Reseller</option>
                    <option value={UserRole.CUSTOMER}>Customer</option>
                    <option value={UserRole.ADMIN}>Admin</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-black uppercase text-slate-400 block mb-1">Initial Wallet (৳)</label>
                  <input
                    type="number"
                    min="0"
                    value={newUserData.walletBalance}
                    onChange={e => setNewUserData(prev => ({ ...prev, walletBalance: Number(e.target.value) }))}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                  />
                </div>
              </div>

              {newUserData.role === UserRole.RESELLER && (
                <div>
                  <label className="text-xs font-black uppercase text-slate-400 block mb-1">Reseller Brand / Store Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Urban Drop Apparel"
                    value={newUserData.resellerStoreName}
                    onChange={e => setNewUserData(prev => ({ ...prev, resellerStoreName: e.target.value }))}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                  />
                </div>
              )}

              <div className="flex gap-3 pt-4 border-t border-slate-100">
                <button
                  type="submit"
                  className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-black transition cursor-pointer"
                >
                  Create Account
                </button>
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-5 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold cursor-pointer"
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
