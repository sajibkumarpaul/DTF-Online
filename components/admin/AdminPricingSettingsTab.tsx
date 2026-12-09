import React, { useState } from 'react';
import { SystemSettings, Product } from '../../types';
import { 
  Sliders, 
  Save, 
  Calculator, 
  CheckCircle2, 
  Layers, 
  DollarSign, 
  Truck, 
  Building2, 
  Sparkles,
  RefreshCw
} from 'lucide-react';

interface AdminPricingSettingsTabProps {
  settings: SystemSettings;
  products: Product[];
  onSaveSettings: (newSettings: SystemSettings) => void;
}

export const AdminPricingSettingsTab: React.FC<AdminPricingSettingsTabProps> = ({
  settings,
  products,
  onSaveSettings
}) => {
  const [formData, setFormData] = useState<SystemSettings>({ ...settings });
  const [savedSuccess, setSavedSuccess] = useState(false);

  // DTF Simulator Test State
  const [simFrontW, setSimFrontW] = useState(10.5);
  const [simFrontH, setSimFrontH] = useState(14.0);
  const [simBackW, setSimBackW] = useState(4.0);
  const [simBackH, setSimBackH] = useState(3.5);
  const [simNeckW, setSimNeckW] = useState(3.0);
  const [simNeckH, setSimNeckH] = useState(2.5);
  const [simSelectedProductId, setSimSelectedProductId] = useState<string>(products[0]?.id || 'prod-1');

  const selectedProduct = products.find(p => p.id === simSelectedProductId) || products[0];

  // Simulator Calculations
  const simFrontSqIn = simFrontW * simFrontH;
  const simBackSqIn = simBackW * simBackH;
  const simNeckSqIn = simNeckW * simNeckH;
  const simTotalSqIn = simFrontSqIn + simBackSqIn + simNeckSqIn;

  const simDtfCost = simTotalSqIn * formData.dtfPricePerSqInch;
  const simBaseBlankCost = selectedProduct ? selectedProduct.basePrice : 170;
  const simTotalCost = simDtfCost + simBaseBlankCost;
  const simSuggestedRetail = Math.round(simTotalCost * 1.55);
  const simResellerProfit = simSuggestedRetail - simTotalCost;

  const handleInputChange = (field: keyof SystemSettings, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSettings(formData);
    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
    }, 3000);
  };

  return (
    <div className="space-y-8">
      
      {/* Top Banner */}
      <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-900 flex items-center gap-2">
            <Sliders className="w-6 h-6 text-indigo-600" />
            DTF Pricing Engine & Global Configuration
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Configure dynamic square-inch print rate formulas, courier delivery rates, and workshop metadata.
          </p>
        </div>

        {savedSuccess && (
          <div className="px-4 py-2 bg-emerald-100 text-emerald-800 rounded-2xl text-xs font-black flex items-center gap-2 animate-in fade-in duration-200">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            Settings saved and live across platform!
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column (7 cols): System Form */}
        <form onSubmit={handleSave} className="lg:col-span-7 space-y-6">
          
          {/* Section 1: DTF Print Formula */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
              <Layers className="w-5 h-5 text-indigo-600" />
              <h3 className="font-black text-slate-900 text-sm">DTF Printing & RIP Rate Formulas</h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-black uppercase text-slate-400 block mb-1">
                  DTF Rate (BDT / Sq. Inch)
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-xs">৳</span>
                  <input
                    type="number"
                    step="0.01"
                    min="0.05"
                    required
                    value={formData.dtfPricePerSqInch}
                    onChange={e => handleInputChange('dtfPricePerSqInch', parseFloat(e.target.value) || 0)}
                    className="w-full pl-8 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-black focus:bg-white transition"
                  />
                </div>
                <p className="text-[10px] text-slate-400 mt-1">Applied automatically to Front, Back & Custom canvases.</p>
              </div>

              <div>
                <label className="text-xs font-black uppercase text-slate-400 block mb-1">
                  Neck Label Flat Surcharge (BDT)
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-xs">৳</span>
                  <input
                    type="number"
                    step="1"
                    min="0"
                    required
                    value={formData.neckLabelPrice}
                    onChange={e => handleInputChange('neckLabelPrice', parseFloat(e.target.value) || 0)}
                    className="w-full pl-8 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-black focus:bg-white transition"
                  />
                </div>
                <p className="text-[10px] text-slate-400 mt-1">Base setup & heat press surcharge for inside neck prints.</p>
              </div>
            </div>
          </div>

          {/* Section 2: Logistics & Shipping Rates */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
              <Truck className="w-5 h-5 text-indigo-600" />
              <h3 className="font-black text-slate-900 text-sm">Logistics & Shipping Fees</h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="text-xs font-black uppercase text-slate-400 block mb-1">Inside Dhaka</label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-xs">৳</span>
                  <input
                    type="number"
                    step="1"
                    min="0"
                    value={formData.shippingInsideDhaka}
                    onChange={e => handleInputChange('shippingInsideDhaka', parseInt(e.target.value) || 0)}
                    className="w-full pl-8 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-black"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-black uppercase text-slate-400 block mb-1">Outside Dhaka</label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-xs">৳</span>
                  <input
                    type="number"
                    step="1"
                    min="0"
                    value={formData.shippingOutsideDhaka}
                    onChange={e => handleInputChange('shippingOutsideDhaka', parseInt(e.target.value) || 0)}
                    className="w-full pl-8 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-black"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-black uppercase text-slate-400 block mb-1">Free Delivery Over</label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-xs">৳</span>
                  <input
                    type="number"
                    step="100"
                    min="0"
                    value={formData.freeShippingThreshold}
                    onChange={e => handleInputChange('freeShippingThreshold', parseInt(e.target.value) || 0)}
                    className="w-full pl-8 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-black"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Section 3: Reseller & Financial Policies */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
              <DollarSign className="w-5 h-5 text-indigo-600" />
              <h3 className="font-black text-slate-900 text-sm">Reseller Hub & Payout Thresholds</h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-black uppercase text-slate-400 block mb-1">Min. Payout Threshold (BDT)</label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-xs">৳</span>
                  <input
                    type="number"
                    step="100"
                    min="100"
                    value={formData.minWithdrawalAmount}
                    onChange={e => handleInputChange('minWithdrawalAmount', parseInt(e.target.value) || 500)}
                    className="w-full pl-8 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-black"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-black uppercase text-slate-400 block mb-1">Default Reseller Margin %</label>
                <div className="relative">
                  <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-xs">%</span>
                  <input
                    type="number"
                    step="1"
                    min="5"
                    max="80"
                    value={formData.resellerCommissionPercent}
                    onChange={e => handleInputChange('resellerCommissionPercent', parseInt(e.target.value) || 15)}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-black"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Section 4: Workshop Metadata */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
              <Building2 className="w-5 h-5 text-indigo-600" />
              <h3 className="font-black text-slate-900 text-sm">Workshop Identity & Contact</h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-black uppercase text-slate-400 block mb-1">Company / Hub Name</label>
                <input
                  type="text"
                  value={formData.companyName}
                  onChange={e => handleInputChange('companyName', e.target.value)}
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                />
              </div>

              <div>
                <label className="text-xs font-black uppercase text-slate-400 block mb-1">Helpline Phone</label>
                <input
                  type="text"
                  value={formData.contactPhone}
                  onChange={e => handleInputChange('contactPhone', e.target.value)}
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-black uppercase text-slate-400 block mb-1">Workshop Physical Address</label>
              <input
                type="text"
                value={formData.workshopAddress}
                onChange={e => handleInputChange('workshopAddress', e.target.value)}
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
              />
            </div>
          </div>

          {/* Save Button */}
          <button
            type="submit"
            className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-black text-sm transition shadow-xl shadow-indigo-600/30 flex items-center justify-center gap-2 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            Save & Publish System Pricing
          </button>
        </form>

        {/* Right Column (5 cols): Interactive DTF Simulator */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-gradient-to-br from-slate-900 to-indigo-950 text-white p-6 rounded-3xl shadow-xl border border-slate-800 sticky top-28 space-y-6">
            
            <div className="flex justify-between items-center pb-4 border-b border-white/10">
              <div className="flex items-center gap-2">
                <Calculator className="w-5 h-5 text-indigo-400" />
                <h3 className="font-black text-sm tracking-tight">Live DTF Cost Simulator</h3>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 bg-indigo-500/20 text-indigo-300 rounded border border-indigo-500/30">
                Formula Test
              </span>
            </div>

            {/* Select Apparel Fabric */}
            <div>
              <label className="text-[10px] font-black uppercase text-slate-400 block mb-1">Select Garment Blank</label>
              <select
                value={simSelectedProductId}
                onChange={e => setSimSelectedProductId(e.target.value)}
                className="w-full p-2.5 bg-white/10 border border-white/10 rounded-xl text-xs font-bold text-white focus:outline-none"
              >
                {products.map(p => (
                  <option key={p.id} value={p.id} className="bg-slate-900 text-white">
                    {p.type} ({p.gsm}) — ৳{p.basePrice}
                  </option>
                ))}
              </select>
            </div>

            {/* Print Dimensions Sliders */}
            <div className="space-y-4 text-xs">
              <div>
                <div className="flex justify-between text-[11px] mb-1 font-bold">
                  <span>Front Print Dimensions (Max 11.3" × 16.5")</span>
                  <span className="text-indigo-300">{simFrontW}" × {simFrontH}" ({simFrontSqIn.toFixed(1)} in²)</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="range"
                    min="0"
                    max="11.3"
                    step="0.1"
                    value={simFrontW}
                    onChange={e => setSimFrontW(parseFloat(e.target.value))}
                    className="accent-indigo-500 cursor-pointer"
                  />
                  <input
                    type="range"
                    min="0"
                    max="16.5"
                    step="0.1"
                    value={simFrontH}
                    onChange={e => setSimFrontH(parseFloat(e.target.value))}
                    className="accent-indigo-500 cursor-pointer"
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-[11px] mb-1 font-bold">
                  <span>Back Print Dimensions (Max 11.3" × 16.5")</span>
                  <span className="text-indigo-300">{simBackW}" × {simBackH}" ({simBackSqIn.toFixed(1)} in²)</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="range"
                    min="0"
                    max="11.3"
                    step="0.1"
                    value={simBackW}
                    onChange={e => setSimBackW(parseFloat(e.target.value))}
                    className="accent-indigo-500 cursor-pointer"
                  />
                  <input
                    type="range"
                    min="0"
                    max="16.5"
                    step="0.1"
                    value={simBackH}
                    onChange={e => setSimBackH(parseFloat(e.target.value))}
                    className="accent-indigo-500 cursor-pointer"
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-[11px] mb-1 font-bold">
                  <span>Neck Label Dimensions</span>
                  <span className="text-indigo-300">{simNeckW}" × {simNeckH}" ({simNeckSqIn.toFixed(1)} in²)</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="range"
                    min="0"
                    max="4"
                    step="0.5"
                    value={simNeckW}
                    onChange={e => setSimNeckW(parseFloat(e.target.value))}
                    className="accent-indigo-500 cursor-pointer"
                  />
                  <input
                    type="range"
                    min="0"
                    max="4"
                    step="0.5"
                    value={simNeckH}
                    onChange={e => setSimNeckH(parseFloat(e.target.value))}
                    className="accent-indigo-500 cursor-pointer"
                  />
                </div>
              </div>
            </div>

            {/* Calculated Breakdown Card */}
            <div className="p-4 bg-white/5 rounded-2xl border border-white/10 space-y-2.5 text-xs">
              <div className="flex justify-between text-slate-300">
                <span>Total Film Area:</span>
                <span className="font-mono font-bold text-white">{simTotalSqIn.toFixed(1)} sq. in.</span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>DTF Film Printing Cost:</span>
                <span className="font-bold text-indigo-300">৳{simDtfCost.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>Blank Garment Base:</span>
                <span className="font-bold text-white">৳{simBaseBlankCost}</span>
              </div>
              <div className="pt-2 border-t border-white/10 flex justify-between items-center text-sm font-black">
                <span>Total Manufacturing Cost:</span>
                <span className="text-emerald-400 text-base">৳{Math.round(simTotalCost)}</span>
              </div>
            </div>

            {/* Reseller Margin Insight */}
            <div className="p-4 bg-indigo-500/10 rounded-2xl border border-indigo-400/20 text-xs space-y-1">
              <div className="flex justify-between text-slate-300">
                <span>Suggested Reseller Retail:</span>
                <span className="font-black text-white">৳{simSuggestedRetail}</span>
              </div>
              <div className="flex justify-between text-emerald-400 font-bold">
                <span>Reseller Net Profit:</span>
                <span>৳{Math.round(simResellerProfit)} / unit</span>
              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
};
