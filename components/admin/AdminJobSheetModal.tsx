import React from 'react';
import { CustomViewExport, GarmentViewId, Order, SystemSettings } from '../../types';
import { downloadCustomOrderPng } from '../../src/lib/customOrderStorage';
import { 
  Printer, 
  X, 
  Phone, 
  Layers, 
  Download,
  Image as ImageIcon
} from 'lucide-react';

interface AdminJobSheetModalProps {
  order: Order;
  settings: SystemSettings;
  onClose: () => void;
  onUpdateStatus?: (status: Order['orderStatus']) => void;
}

export const AdminJobSheetModal: React.FC<AdminJobSheetModalProps> = ({
  order,
  settings,
  onClose,
  onUpdateStatus
}) => {
  const handlePrint = () => {
    window.print();
  };

  // Calculate total DTF film area in sq inches (Front, Back, Left Sleeve, Right Sleeve, Neck)
  const totalFilmSqInches = order.items.reduce((acc, item) => {
    const frontArea = (item.stats?.frontW || 0) * (item.stats?.frontH || 0);
    const backArea = (item.stats?.backW || 0) * (item.stats?.backH || 0);
    const slArea = (item.stats?.sleeveLeftW || 0) * (item.stats?.sleeveLeftH || 0);
    const srArea = (item.stats?.sleeveRightW || 0) * (item.stats?.sleeveRightH || 0);
    const neckArea = (item.stats?.neckW || 0) * (item.stats?.neckH || 0);
    return acc + (frontArea + backArea + slArea + srArea + neckArea) * item.quantity;
  }, 0);

  const estimatedFilmCost = totalFilmSqInches * settings.dtfPricePerSqInch;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white w-full max-w-4xl rounded-3xl shadow-2xl overflow-hidden my-8 border border-slate-200 animate-in fade-in zoom-in duration-200">
        
        {/* Modal Header (Hidden during actual print) */}
        <div className="p-6 bg-slate-900 text-white flex justify-between items-center print:hidden">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-black">
              SP
            </div>
            <div>
              <h2 className="text-lg font-black tracking-tight">DTF Production Job Sheet</h2>
              <p className="text-xs text-slate-400">Order #{order.id} • Workshop & Rip Tech Slip</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handlePrint}
              className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-black rounded-xl flex items-center gap-2 transition shadow-lg shadow-indigo-500/20 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              Print Job Sheet
            </button>
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Job Sheet Body */}
        <div className="p-8 space-y-6 text-slate-800 printable-job-sheet bg-white">
          {/* Header Bar */}
          <div className="border-b-2 border-slate-900 pb-6 flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-2xl font-black text-slate-900 tracking-tight">{settings.companyName}</span>
                <span className="text-xs px-2 py-0.5 bg-slate-900 text-white font-bold rounded">WORKSHOP RIP SLIP</span>
              </div>
              <p className="text-xs text-slate-500">{settings.workshopAddress}</p>
              <p className="text-xs text-slate-500">Helpline: {settings.contactPhone} • {settings.contactEmail}</p>
            </div>

            <div className="text-right flex flex-col items-end">
              <div className="font-mono text-2xl font-black text-indigo-600">#{order.id}</div>
              <div className="text-xs font-bold text-slate-500">
                Created: {new Date(order.createdAt).toLocaleDateString()} {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </div>
              {order.resellerName && (
                <div className="text-xs font-black text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded mt-1">
                  Reseller: {order.resellerName}
                </div>
              )}
            </div>
          </div>

          {/* Customer & Shipping Summary Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-200 text-sm">
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block mb-1">Customer / Recipient</span>
              <p className="font-black text-slate-900">{order.customerName}</p>
              <p className="text-xs text-slate-600 flex items-center gap-1 mt-0.5"><Phone className="w-3 h-3 text-slate-400" /> {order.customerPhone}</p>
              <p className="text-xs text-slate-600 truncate">{order.customerEmail}</p>
            </div>

            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block mb-1">Delivery Destination</span>
              <p className="text-xs font-bold text-slate-800">{order.shippingAddress}</p>
              <p className="text-xs font-black text-indigo-600 mt-1">City: {order.city}</p>
              {order.courierTrackingCode && (
                <p className="text-xs font-bold text-slate-600 mt-0.5">
                  Courier: {order.courierName} ({order.courierTrackingCode})
                </p>
              )}
            </div>

            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block mb-1">Order Status & Payment</span>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 bg-slate-900 text-white rounded-lg text-xs font-black uppercase tracking-wider">
                  {order.orderStatus}
                </span>
                <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 rounded-lg text-xs font-bold capitalize">
                  {order.paymentStatus} ({order.paymentMethod})
                </span>
              </div>
              <p className="text-xs font-black text-slate-900 mt-2">
                Total Amount: ৳{order.totalAmount.toLocaleString()}
              </p>
            </div>
          </div>

          {/* Items & DTF Print Spec Table */}
          <div>
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-indigo-600" />
              Garment & DTF Print Dimensions Table (For Rip Operator)
            </h3>
            
            <div className="border border-slate-200 rounded-2xl overflow-hidden">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-slate-100 text-slate-700 font-black uppercase text-[10px] border-b border-slate-200">
                  <tr>
                    <th className="p-3">#</th>
                    <th className="p-3">Apparel Product</th>
                    <th className="p-3">Color / Size</th>
                    <th className="p-3">Qty</th>
                    <th className="p-3">Front Print (WxH)</th>
                    <th className="p-3">Back Print (WxH)</th>
                    <th className="p-3">Neck Print</th>
                    <th className="p-3 text-right">Total Film</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {order.items.map((item, idx) => {
                    const frontSqIn = (item.stats?.frontW || 0) * (item.stats?.frontH || 0);
                    const backSqIn = (item.stats?.backW || 0) * (item.stats?.backH || 0);
                    const slSqIn = (item.stats?.sleeveLeftW || 0) * (item.stats?.sleeveLeftH || 0);
                    const srSqIn = (item.stats?.sleeveRightW || 0) * (item.stats?.sleeveRightH || 0);
                    const neckSqIn = (item.stats?.neckW || 0) * (item.stats?.neckH || 0);
                    const itemTotalFilm = (frontSqIn + backSqIn + slSqIn + srSqIn + neckSqIn) * item.quantity;

                    return (
                      <tr key={idx} className="hover:bg-slate-50">
                        <td className="p-3 font-bold text-slate-400">{idx + 1}</td>
                        <td className="p-3">
                          <p className="font-black text-slate-900">{item.productName}</p>
                          <span className="text-[10px] text-slate-500 font-mono">ID: {item.id}</span>
                          {item.driveFolderUrl && (
                            <div className="mt-1 flex flex-wrap gap-1">
                              <a
                                href={item.driveFolderUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded text-[10px] font-black hover:bg-emerald-100"
                              >
                                📁 Drive Folder: {item.driveFolderName || 'Open'} ↗
                              </a>
                            </div>
                          )}
                        </td>
                        <td className="p-3">
                          <div className="flex items-center gap-1.5 font-bold">
                            <span 
                              className="w-3.5 h-3.5 rounded-full border border-slate-300 shadow-inner flex-shrink-0"
                              style={{ backgroundColor: item.colorHex || item.color || '#141414' }}
                            />
                            <span>{item.color || ''} {item.size || 'L'}</span>
                          </div>
                        </td>
                        <td className="p-3 font-black text-slate-900">{item.quantity} pcs</td>
                        <td className="p-3">
                          {frontSqIn > 0 ? (
                            <div>
                              <span className="font-black text-indigo-600">{item.stats.frontW}" × {item.stats.frontH}"</span>
                              <span className="text-[10px] text-slate-400 block">({frontSqIn.toFixed(1)} sq in)</span>
                            </div>
                          ) : (
                            <span className="text-slate-300 font-bold">None</span>
                          )}
                        </td>
                        <td className="p-3">
                          {backSqIn > 0 ? (
                            <div>
                              <span className="font-black text-indigo-600">{item.stats.backW}" × {item.stats.backH}"</span>
                              <span className="text-[10px] text-slate-400 block">({backSqIn.toFixed(1)} sq in)</span>
                            </div>
                          ) : (
                            <span className="text-slate-300 font-bold">None</span>
                          )}
                        </td>
                        <td className="p-3">
                          {neckSqIn > 0 || slSqIn > 0 || srSqIn > 0 ? (
                            <div className="space-y-0.5 text-[10px]">
                              {slSqIn > 0 && (
                                <div className="font-black text-indigo-600">L-Slv: {item.stats.sleeveLeftW}" × {item.stats.sleeveLeftH}"</div>
                              )}
                              {srSqIn > 0 && (
                                <div className="font-black text-indigo-600">R-Slv: {item.stats.sleeveRightW}" × {item.stats.sleeveRightH}"</div>
                              )}
                              {neckSqIn > 0 && (
                                <div className="font-black text-indigo-600">Neck: {item.stats.neckW}" × {item.stats.neckH}"</div>
                              )}
                            </div>
                          ) : (
                            <span className="text-slate-300 font-bold">None</span>
                          )}
                        </td>
                        <td className="p-3 text-right font-mono font-black text-slate-900">
                          {itemTotalFilm.toFixed(1)} in²
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Dual PNG Exports per Customized View (Mockup Preview + 300-DPI DTF Print PNG) */}
          {order.items.some((it) => it.viewExports && Object.keys(it.viewExports).length > 0) && (
            <div className="space-y-3 print:hidden">
              <h3 className="text-xs font-black uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <ImageIcon className="w-4 h-4 text-indigo-600" />
                Custom Order Dual PNG Exports (Composite Mockup + 300-DPI Print-Ready)
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {order.items.map((item) => {
                  const exportsMap = item.viewExports || {};
                  return (Object.entries(exportsMap) as [GarmentViewId, CustomViewExport][]).map(
                    ([viewKey, exp]) => (
                      <div
                        key={`${item.id}-${viewKey}`}
                        className="p-3 bg-[#f6f5f0] rounded-2xl border border-[#e3e0d6] flex items-center gap-4"
                      >
                        {exp.compositeMockupPreview ? (
                          <img
                            src={exp.compositeMockupPreview}
                            alt={`${item.productName} ${exp.viewLabel}`}
                            className="w-20 h-24 object-contain rounded-xl bg-white border border-slate-200 flex-shrink-0"
                          />
                        ) : (
                          <div className="w-20 h-24 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-300 flex-shrink-0">
                            <ImageIcon className="w-6 h-6" />
                          </div>
                        )}
                        <div className="flex-1 min-w-0 space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-black text-xs text-slate-900 truncate">
                              {exp.viewLabel}
                            </span>
                            <span className="px-2 py-0.5 bg-white border border-slate-200 rounded text-[9px] font-mono font-bold text-slate-600">
                              {exp.pixelWidth}×{exp.pixelHeight} • {exp.dpi} DPI
                            </span>
                          </div>
                          <p className="text-[10px] font-bold text-slate-500 truncate">
                            {item.productName} • {exp.widthInch}" × {exp.heightInch}"
                          </p>
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            <button
                              type="button"
                              onClick={() =>
                                downloadCustomOrderPng({
                                  url: exp.compositeMockupUrl,
                                  filename: `${order.id}_${item.id}_${viewKey}_mockup.png`,
                                  fallbackItem: item,
                                  view: viewKey,
                                  kind: 'mockup',
                                })
                              }
                              className="px-2.5 py-1 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg text-[10px] font-black text-slate-700 flex items-center gap-1 cursor-pointer"
                            >
                              <Download className="w-3 h-3" /> Mockup PNG
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                downloadCustomOrderPng({
                                  url: exp.printReadyPngUrl,
                                  filename: `${order.id}_${item.id}_${viewKey}_DTF_300DPI.png`,
                                  fallbackItem: item,
                                  view: viewKey,
                                  kind: 'print_300dpi',
                                })
                              }
                              className="px-2.5 py-1 bg-[#4a493e] hover:bg-[#37362d] text-white rounded-lg text-[10px] font-black flex items-center gap-1 cursor-pointer"
                            >
                              <Download className="w-3 h-3" /> 300-DPI Print PNG
                            </button>
                          </div>
                        </div>
                      </div>
                    )
                  );
                })}
              </div>
            </div>
          )}

          {/* Workshop Operator & Rip Specs Box */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200">
              <h4 className="text-xs font-black uppercase tracking-wider text-slate-500 mb-2">DTF Technical Parameters</h4>
              <ul className="text-xs space-y-1.5 text-slate-700">
                <li>• <strong>Color Profile:</strong> CMYK + W (Double Pass Underbase 100%)</li>
                <li>• <strong>Resolution:</strong> 1440 × 1440 DPI DTF RIP</li>
                <li>• <strong>Curing Temp:</strong> 160°C for 20 seconds (Hot/Cold Peel Film)</li>
                <li>• <strong>Heat Press 2nd Press:</strong> 160°C for 8s with Teflon Sheet</li>
                <li>• <strong>Total Film Consumed:</strong> <span className="font-mono font-black text-indigo-600">{totalFilmSqInches.toFixed(1)} sq. inches</span></li>
              </ul>
            </div>

            <div className="p-4 bg-amber-50/70 rounded-2xl border border-amber-200">
              <h4 className="text-xs font-black uppercase tracking-wider text-amber-800 mb-2">Operator Notes & Inspection</h4>
              <p className="text-xs text-amber-900 font-bold leading-relaxed mb-3">
                {order.notes || 'Standard high-density DTF curing. Check garment color matching before heat pressing.'}
              </p>
              <div className="pt-2 border-t border-amber-200 grid grid-cols-2 text-xs font-bold text-slate-600">
                <div>RIP Operator: ____________</div>
                <div>QC Passed: [  ] YES</div>
              </div>
            </div>
          </div>

          {/* Footer Bar */}
          <div className="pt-4 border-t border-slate-200 flex justify-between items-center text-xs text-slate-400">
            <span>Sell Point Automated Production Engine • Job Sheet #{order.id}</span>
            <span className="font-mono">Generated: {new Date().toISOString()}</span>
          </div>
        </div>

        {/* Modal Bottom Actions (Hidden on Print) */}
        {onUpdateStatus && (
          <div className="p-6 bg-slate-50 border-t border-slate-200 flex flex-wrap justify-between items-center gap-4 print:hidden">
            <div className="flex items-center gap-2">
              <span className="text-xs font-black uppercase text-slate-500">Quick Update Status:</span>
              <div className="flex flex-wrap gap-1.5">
                {(['processing', 'printed', 'shipped', 'delivered'] as const).map(st => (
                  <button
                    key={st}
                    onClick={() => onUpdateStatus(st)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-black uppercase transition cursor-pointer ${
                      order.orderStatus === st
                        ? 'bg-indigo-600 text-white'
                        : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={onClose}
              className="px-6 py-2.5 bg-slate-200 hover:bg-slate-300 text-slate-700 font-black rounded-xl text-xs transition cursor-pointer"
            >
              Close Window
            </button>
          </div>
        )}

      </div>
    </div>
  );
};
