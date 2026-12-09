import React, { useState, useEffect, useRef } from 'react';
import { 
  Upload, 
  Folder, 
  FolderCheck, 
  CheckCircle2, 
  AlertCircle, 
  ExternalLink, 
  FileCheck, 
  Layers, 
  Ruler, 
  DollarSign, 
  ShoppingCart, 
  Sparkles, 
  RefreshCw, 
  X, 
  FileText, 
  HelpCircle, 
  ShieldCheck, 
  ArrowRight,
  Eye
} from 'lucide-react';
import { CartItem } from '../types';
import { StoreService } from '../services/store';
import { 
  googleDriveSignIn, 
  getDriveAccessToken, 
  findOrCreateCustomerFolder, 
  uploadFileToCustomerFolder, 
  ensureMasterFolder,
  googleDriveSignOut,
  driveAuth
} from '../services/googleDrive';
import { MAX_PRINT_WIDTH_INCH } from '../constants';

interface DtfRollSectionProps {
  onAddToCart?: (item: CartItem) => void;
  onBack?: () => void;
}

interface UploadedFilePreview {
  file: File;
  previewUrl: string;
  widthPx?: number;
  heightPx?: number;
  widthInch?: number;
  heightInch?: number;
  sizeMb: string;
  isImage: boolean;
}

export const DtfRollSection: React.FC<DtfRollSectionProps> = ({ onAddToCart, onBack }) => {
  const settings = StoreService.getSettings();
  const dtfPricePerSqIn = settings.dtfPricePerSqInch || 0.40;

  // File Upload State
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFilePreview[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Right Side Box State: Customer Name (Used for Google Drive Folder Name)
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [orderNotes, setOrderNotes] = useState('');
  
  // DTF Roll Specs
  const [rollWidthInch, setRollWidthInch] = useState<number>(MAX_PRINT_WIDTH_INCH); // 11.3" standard
  const [filmType, setFilmType] = useState<'cold_peel' | 'hot_peel'>('cold_peel');
  const [whiteUnderbase, setWhiteUnderbase] = useState<'100_solid' | '80_soft' | 'auto'>('100_solid');
  const [quantity, setQuantity] = useState<number>(1);

  // Google Drive & Upload Status State
  const [isDriveConnected, setIsDriveConnected] = useState(false);
  const [googleUserEmail, setGoogleUserEmail] = useState<string | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'authorizing' | 'creating_folder' | 'uploading' | 'success' | 'error'>('idle');
  const [statusMessage, setStatusMessage] = useState('');
  const [uploadProgress, setUploadProgress] = useState(0);

  // Results from Google Drive Upload
  const [driveFolderResult, setDriveFolderResult] = useState<{ id: string; name: string; webViewLink: string } | null>(null);
  const [uploadedDriveFiles, setUploadedDriveFiles] = useState<{ id: string; name: string; webViewLink: string; size?: number }[]>([]);

  // Check initial token
  useEffect(() => {
    const token = getDriveAccessToken();
    if (token) {
      setIsDriveConnected(true);
      if (driveAuth.currentUser?.email) {
        setGoogleUserEmail(driveAuth.currentUser.email);
      }
    }
  }, []);

  // Handle Drag & Drop
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFiles(Array.from(e.dataTransfer.files));
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processFiles(Array.from(e.target.files));
    }
  };

  const processFiles = (files: File[]) => {
    const newPreviews: UploadedFilePreview[] = [];

    files.forEach(file => {
      const isImg = file.type.startsWith('image/');
      const sizeMb = (file.size / (1024 * 1024)).toFixed(2);
      const previewUrl = isImg ? URL.createObjectURL(file) : '';

      const item: UploadedFilePreview = {
        file,
        previewUrl,
        sizeMb,
        isImage: isImg
      };

      if (isImg) {
        const img = new Image();
        img.src = previewUrl;
        img.onload = () => {
          item.widthPx = img.naturalWidth;
          item.heightPx = img.naturalHeight;
          // Calculate inches at standard 300 DPI
          item.widthInch = parseFloat((img.naturalWidth / 300).toFixed(2));
          item.heightInch = parseFloat((img.naturalHeight / 300).toFixed(2));
          setUploadedFiles(prev => [...prev]);
        };
      }

      newPreviews.push(item);
    });

    setUploadedFiles(prev => [...prev, ...newPreviews]);
    // Reset any previous uploaded drive files state when new file is added
    setUploadStatus('idle');
  };

  const handleRemoveFile = (index: number) => {
    setUploadedFiles(prev => {
      const target = prev[index];
      if (target?.previewUrl) {
        URL.revokeObjectURL(target.previewUrl);
      }
      return prev.filter((_, i) => i !== index);
    });
  };

  // Dimension & Price Calculations
  // Total linear height in inches: calculate from uploaded images or fallback to 1 meter (39.37")
  const calculatedHeightInch = uploadedFiles.reduce((acc, f) => {
    return acc + (f.heightInch || 16.5);
  }, 0) || 16.5;

  const totalSqInches = Math.max(20, (rollWidthInch * calculatedHeightInch));
  const unitPriceBDT = Math.round(totalSqInches * dtfPricePerSqIn);
  const grandTotalBDT = unitPriceBDT * quantity;

  // Google Drive Connect Handler
  const handleConnectGoogleDrive = async () => {
    setIsSigningIn(true);
    try {
      const signinResult = await googleDriveSignIn();
      if (signinResult.cancelled) {
        setStatusMessage('Google Sign-In popup was closed. Click whenever you are ready to connect.');
        return;
      }

      if (signinResult.accessToken && signinResult.user) {
        setIsDriveConnected(true);
        setGoogleUserEmail(signinResult.user.email);
        setStatusMessage('Connected to Google Drive successfully!');
      } else if (signinResult.error) {
        setStatusMessage(signinResult.error);
      }
    } catch (err: any) {
      console.warn('Google Drive auth notice:', err);
      setStatusMessage('Google Drive connection was not completed.');
    } finally {
      setIsSigningIn(false);
    }
  };

  // Main Action: Upload & Save to Google Drive
  const handleUploadAndSaveToDrive = async () => {
    if (!customerName.trim()) {
      alert('Please enter your Customer / Brand Name in the box on the right. This name will be used to create your folder in Google Drive.');
      return;
    }

    if (uploadedFiles.length === 0) {
      alert('Please select or drag-and-drop your DTF print or gang sheet file(s) first.');
      return;
    }

    let token = getDriveAccessToken();

    // If not connected, prompt Google Sign-In popup
    if (!token) {
      setUploadStatus('authorizing');
      setStatusMessage('Opening Google Drive connection...');
      try {
        const signinResult = await googleDriveSignIn();
        if (signinResult.cancelled) {
          setUploadStatus('idle');
          setStatusMessage('Google Drive sign-in popup was closed. You can click "Authorize Google Drive" to retry, or add your order directly to the cart.');
          return;
        }

        if (!signinResult.accessToken) {
          setUploadStatus('error');
          setStatusMessage(signinResult.error || 'Google Drive authorization was not completed.');
          return;
        }

        token = signinResult.accessToken;
        setIsDriveConnected(true);
        if (signinResult.user) {
          setGoogleUserEmail(signinResult.user.email);
        }
      } catch (err) {
        setUploadStatus('idle');
        setStatusMessage('Google Drive authorization was closed.');
        return;
      }
    }

    try {
      setUploadStatus('creating_folder');
      setStatusMessage(`Creating Google Drive folder for "${customerName.trim()}"...`);
      setUploadProgress(15);

      // 1. Ensure master folder 'SellPoint DTF Orders'
      const masterFolder = await ensureMasterFolder(token, 'SellPoint DTF Orders');
      setUploadProgress(35);

      // 2. Create customer folder inside master folder
      const folderName = customerName.trim();
      const customerFolder = await findOrCreateCustomerFolder(token, folderName, masterFolder.id);
      setDriveFolderResult(customerFolder);
      setUploadProgress(50);

      // 3. Upload all files into the customer folder
      setUploadStatus('uploading');
      setStatusMessage(`Uploading ${uploadedFiles.length} file(s) into "${folderName}" folder...`);

      const uploadedResults: { id: string; name: string; webViewLink: string; size?: number }[] = [];

      for (let i = 0; i < uploadedFiles.length; i++) {
        const f = uploadedFiles[i];
        setStatusMessage(`Uploading (${i + 1}/${uploadedFiles.length}): ${f.file.name}...`);
        
        const res = await uploadFileToCustomerFolder(
          token,
          f.file,
          f.file.name,
          customerFolder.id,
          f.file.type || 'application/octet-stream'
        );

        uploadedResults.push({
          id: res.id,
          name: res.name,
          webViewLink: res.webViewLink || `https://drive.google.com/file/d/${res.id}/view`,
          size: res.size || f.file.size
        });

        const progressVal = 50 + Math.round(((i + 1) / uploadedFiles.length) * 45);
        setUploadProgress(progressVal);
      }

      setUploadedDriveFiles(uploadedResults);
      setUploadProgress(100);
      setUploadStatus('success');
      setStatusMessage(`All files successfully uploaded to Google Drive folder "${folderName}"!`);

    } catch (error: any) {
      console.warn('Error during Google Drive save:', error);
      setUploadStatus('error');
      setStatusMessage(error.message || 'Failed to upload files to Google Drive.');
    }
  };

  // Add DTF Roll Order to Cart
  const handleAddToCart = () => {
    if (!customerName.trim()) {
      alert('Please enter your Customer / Brand Name.');
      return;
    }

    if (uploadedFiles.length === 0) {
      alert('Please upload your DTF print file.');
      return;
    }

    // Build Cart Item
    const rollItem: CartItem = {
      id: `roll-${Date.now()}`,
      productName: `DTF Roll Print (${rollWidthInch}" × ${calculatedHeightInch.toFixed(1)}")`,
      quantity: quantity,
      unitPrice: unitPriceBDT,
      total: grandTotalBDT,
      isOnlyPrint: true,
      frontCanvas: uploadedFiles[0]?.previewUrl || '',
      stats: {
        frontW: rollWidthInch,
        frontH: calculatedHeightInch,
        backW: 0,
        backH: 0,
        neckW: 0,
        neckH: 0
      },
      driveFolderUrl: driveFolderResult?.webViewLink || (customerName ? `https://drive.google.com/drive/u/0/search?q=${encodeURIComponent(customerName)}` : undefined),
      driveFolderName: customerName.trim(),
      driveFiles: uploadedDriveFiles.length > 0 ? uploadedDriveFiles.map(f => ({
        id: f.id,
        name: f.name,
        viewUrl: f.webViewLink,
        size: f.size
      })) : uploadedFiles.map(f => ({
        id: `local-${Date.now()}`,
        name: f.file.name,
        viewUrl: f.previewUrl,
        size: f.file.size
      })),
      rollDetails: {
        rollWidthInch: rollWidthInch,
        rollLengthMeter: parseFloat((calculatedHeightInch / 39.37).toFixed(2)),
        filmType: filmType === 'cold_peel' ? 'Cold Peel Premium Matte' : 'Instant Hot Peel Gloss',
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        notes: orderNotes.trim(),
        totalSqIn: totalSqInches
      }
    };

    if (onAddToCart) {
      onAddToCart(rollItem);
    }
  };

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-6 lg:p-8 space-y-6">
      
      {/* Header Banner */}
      <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 relative overflow-hidden shadow-xl border border-slate-800">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-500/20 text-indigo-300 rounded-full text-xs font-black uppercase tracking-wider border border-indigo-500/30">
              <Layers className="w-3.5 h-3.5" />
              Direct-to-Film Gang Sheet & Roll Service
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-white">
              DTF Roll Print Studio
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl font-medium leading-relaxed">
              Upload your high-resolution print files or full gang sheets. Your files are automatically organized and saved into a dedicated customer folder in our Google Drive for commercial printing.
            </p>
          </div>

          {onBack && (
            <button 
              onClick={onBack}
              className="self-start md:self-center px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold rounded-2xl transition border border-slate-700 cursor-pointer"
            >
              ← Back to Designer
            </button>
          )}
        </div>

        {/* Decorative background glow */}
        <div className="absolute -right-20 -top-20 w-80 h-80 bg-indigo-600/20 rounded-full blur-3xl pointer-events-none" />
      </div>

      {/* Main Two-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* LEFT COLUMN (8 cols): File Upload & Print Specs */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Upload Zone Card */}
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
            <div className="flex justify-between items-center pb-3 border-b border-slate-100">
              <div>
                <h3 className="font-black text-slate-900 text-base flex items-center gap-2">
                  <Upload className="w-5 h-5 text-indigo-600" />
                  1. Upload DTF Print File / Gang Sheet
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Supports PNG (recommended transparent background), TIFF, PDF, PSD, AI, EPS, ZIP.
                </p>
              </div>

              <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-1 bg-emerald-50 text-emerald-700 rounded-full border border-emerald-200">
                300 DPI High-Res
              </span>
            </div>

            {/* Drag & Drop Area */}
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-3xl p-8 sm:p-12 text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-4 ${
                isDragging 
                  ? 'border-indigo-600 bg-indigo-50/50 scale-[1.01]' 
                  : 'border-slate-300 hover:border-indigo-400 hover:bg-slate-50/50 bg-slate-50/30'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/png,image/jpeg,image/tiff,image/webp,application/pdf,image/x-eps,.ai,.psd,.zip"
                onChange={handleFileInputChange}
                className="hidden"
              />

              <div className="w-16 h-16 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center shadow-xs">
                <Upload className="w-8 h-8" />
              </div>

              <div className="space-y-1">
                <p className="font-black text-slate-900 text-sm sm:text-base">
                  Drag & drop your gang sheet or design file here
                </p>
                <p className="text-xs text-slate-500 font-medium">
                  or <span className="text-indigo-600 font-bold underline">browse files</span> from your computer
                </p>
              </div>

              <div className="flex flex-wrap gap-2 justify-center text-[10px] font-bold text-slate-400">
                <span className="px-2 py-1 bg-white rounded-lg border border-slate-200">PNG (Transparent)</span>
                <span className="px-2 py-1 bg-white rounded-lg border border-slate-200">TIFF (300 DPI)</span>
                <span className="px-2 py-1 bg-white rounded-lg border border-slate-200">Vector PDF / AI</span>
                <span className="px-2 py-1 bg-white rounded-lg border border-slate-200">ZIP Gang Sheets</span>
              </div>
            </div>

            {/* File List Previews */}
            {uploadedFiles.length > 0 && (
              <div className="space-y-3 pt-2">
                <div className="flex justify-between items-center text-xs font-black text-slate-700">
                  <span>Uploaded Files ({uploadedFiles.length})</span>
                  <button 
                    onClick={() => setUploadedFiles([])}
                    className="text-rose-500 hover:text-rose-700 text-[11px] font-bold cursor-pointer"
                  >
                    Clear All
                  </button>
                </div>

                <div className="space-y-2">
                  {uploadedFiles.map((fileItem, idx) => (
                    <div 
                      key={idx}
                      className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-between gap-3 group hover:border-indigo-200 transition"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {fileItem.isImage && fileItem.previewUrl ? (
                          <img 
                            src={fileItem.previewUrl} 
                            alt={fileItem.file.name} 
                            className="w-12 h-12 object-contain bg-slate-900/5 rounded-xl border border-slate-200 flex-shrink-0"
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center font-black text-xs flex-shrink-0">
                            FILE
                          </div>
                        )}

                        <div className="min-w-0">
                          <p className="text-xs font-black text-slate-900 truncate">{fileItem.file.name}</p>
                          <div className="flex items-center gap-2 mt-0.5 text-[10px] text-slate-500 font-medium">
                            <span>{fileItem.sizeMb} MB</span>
                            {fileItem.widthInch && fileItem.heightInch && (
                              <>
                                <span>•</span>
                                <span className="font-bold text-indigo-600">
                                  {fileItem.widthInch}" × {fileItem.heightInch}" ({fileItem.widthPx}×{fileItem.heightPx} px @ 300 DPI)
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      <button
                        onClick={() => handleRemoveFile(idx)}
                        className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition cursor-pointer"
                        title="Remove file"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>

          {/* Roll Print Specifications */}
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-5">
            <h3 className="font-black text-slate-900 text-base flex items-center gap-2 pb-3 border-b border-slate-100">
              <Ruler className="w-5 h-5 text-indigo-600" />
              2. Roll Specifications & Film Settings
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              
              {/* Roll Width */}
              <div>
                <label className="text-xs font-black uppercase text-slate-400 block mb-1.5">
                  Print Width
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setRollWidthInch(MAX_PRINT_WIDTH_INCH)}
                    className={`py-3 px-3 rounded-2xl border text-xs font-black transition cursor-pointer text-left ${
                      rollWidthInch === MAX_PRINT_WIDTH_INCH 
                        ? 'border-indigo-600 bg-indigo-50/40 text-indigo-700 shadow-xs' 
                        : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <p className="font-black text-sm">11.3" (28.7 cm)</p>
                    <span className="text-[10px] font-bold text-slate-400">Standard A3+ Width</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setRollWidthInch(22.5)}
                    className={`py-3 px-3 rounded-2xl border text-xs font-black transition cursor-pointer text-left ${
                      rollWidthInch === 22.5 
                        ? 'border-indigo-600 bg-indigo-50/40 text-indigo-700 shadow-xs' 
                        : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <p className="font-black text-sm">22.5" (57 cm)</p>
                    <span className="text-[10px] font-bold text-slate-400">Commercial Gang Width</span>
                  </button>
                </div>
              </div>

              {/* Film Type */}
              <div>
                <label className="text-xs font-black uppercase text-slate-400 block mb-1.5">
                  DTF PET Film Type
                </label>
                <select
                  value={filmType}
                  onChange={e => setFilmType(e.target.value as any)}
                  className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-black text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
                >
                  <option value="cold_peel">Premium Matte Double-Side (Cold Peel)</option>
                  <option value="hot_peel">Instant High-Speed Gloss (Hot Peel)</option>
                </select>
              </div>

            </div>

            {/* White Underbase & Quality */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              <div>
                <label className="text-xs font-black uppercase text-slate-400 block mb-1.5">
                  White Ink Underbase
                </label>
                <select
                  value={whiteUnderbase}
                  onChange={e => setWhiteUnderbase(e.target.value as any)}
                  className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-black text-slate-800 focus:outline-none cursor-pointer"
                >
                  <option value="100_solid">100% Solid White (Best for Dark/Black garments)</option>
                  <option value="80_soft">80% Soft-Hand Underbase (Breathable, soft feel)</option>
                  <option value="auto">Auto Gradient White Density</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-black uppercase text-slate-400 block mb-1.5">
                  Estimated Roll Length
                </label>
                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl flex justify-between items-center text-xs font-black text-slate-800">
                  <span>{calculatedHeightInch.toFixed(1)}" linear</span>
                  <span className="text-indigo-600 font-mono font-bold">{(calculatedHeightInch / 39.37).toFixed(2)} Meters</span>
                </div>
              </div>
            </div>

          </div>

        </div>

        {/* RIGHT COLUMN (5 cols): Customer Name, Google Drive Box & Order Action */}
        <div className="lg:col-span-5 space-y-6">
          
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-md space-y-6">
            
            {/* Box Header */}
            <div className="pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Folder className="w-5 h-5 text-indigo-600" />
                <h3 className="font-black text-slate-900 text-base">
                  3. Customer & Google Drive Folder
                </h3>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Your input below will automatically become the folder name in Google Drive.
              </p>
            </div>

            {/* Customer Name Input Box (REQUIRED FOR DRIVE FOLDER) */}
            <div className="space-y-2">
              <label className="text-xs font-black uppercase text-slate-700 flex items-center justify-between">
                <span>Customer / Brand Name *</span>
                <span className="text-[10px] font-bold text-indigo-600">Used as Folder Name</span>
              </label>
              
              <div className="relative">
                <input
                  type="text"
                  required
                  placeholder="e.g. Sajib Paul / UrbanWear Clothing"
                  value={customerName}
                  onChange={e => setCustomerName(e.target.value)}
                  className="w-full pl-4 pr-4 py-3.5 bg-indigo-50/30 border-2 border-indigo-200 focus:border-indigo-600 rounded-2xl text-sm font-black text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white transition"
                />
              </div>

              {/* Dynamic Google Drive Destination Folder Preview */}
              <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200/80 flex items-center gap-2.5 text-xs text-slate-600">
                <FolderCheck className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                <div className="min-w-0 font-medium text-[11px] truncate">
                  <span className="text-slate-400">Target Folder: </span>
                  <span className="font-bold text-slate-900">
                    📁 SellPoint DTF Orders / {customerName.trim() || '[Your Name Here]'}
                  </span>
                </div>
              </div>
            </div>

            {/* Optional Customer Phone & Notes */}
            <div className="space-y-4">
              <div>
                <label className="text-xs font-black uppercase text-slate-400 block mb-1">
                  Contact Phone / WhatsApp
                </label>
                <input
                  type="tel"
                  placeholder="e.g. 01700000000"
                  value={customerPhone}
                  onChange={e => setCustomerPhone(e.target.value)}
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="text-xs font-black uppercase text-slate-400 block mb-1">
                  Print Instructions / Color Notes
                </label>
                <textarea
                  rows={2}
                  placeholder="e.g. Do not mirror print, keep 100% CMYK vibrancy, deliver tomorrow..."
                  value={orderNotes}
                  onChange={e => setOrderNotes(e.target.value)}
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            {/* Google Drive Status & Connection Card */}
            <div className="p-4 rounded-2xl border transition-all space-y-3 bg-slate-50 border-slate-200">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <svg className="w-5 h-5" viewBox="0 0 87.3 78" xmlns="http://www.w3.org/2000/svg">
                    <path d="m6.6 66.85 3.85 6.65c.8 1.4 1.95 2.5 3.3 3.3l13.75-23.8h-27.5c0 1.55.4 3.1 1.2 4.5z" fill="#0066da"/>
                    <path d="m43.65 25-13.75-23.8c-1.35.8-2.5 1.9-3.3 3.3l-25.4 44c-.8 1.4-1.2 2.95-1.2 4.5h27.5z" fill="#00ac47"/>
                    <path d="m73.55 76.8c1.35-.8 2.5-1.9 3.3-3.3l1.6-2.75 7.65-13.25c.8-1.4 1.2-2.95 1.2-4.5h-27.502l5.852 11.5z" fill="#ea4335"/>
                    <path d="m43.65 25 13.75-23.8c-1.35-.8-2.9-1.2-4.5-1.2h-18.5c-1.6 0-3.15.45-4.5 1.2z" fill="#00832d"/>
                    <path d="m59.8 53h-32.3l-13.75 23.8c1.35.8 2.9 1.2 4.5 1.2h50.8c1.6 0 3.15-.45 4.5-1.2z" fill="#2684fc"/>
                    <path d="m73.4 26.5-12.7-22c-.8-1.4-1.95-2.5-3.3-3.3l-13.75 23.8 16.15 28h27.45c0-1.55-.4-3.1-1.2-4.5z" fill="#ffba00"/>
                  </svg>
                  <span className="text-xs font-black text-slate-800">Google Drive Integration</span>
                </div>

                {isDriveConnected ? (
                  <span className="flex items-center gap-1 text-[10px] font-black text-emerald-600 bg-emerald-100 px-2 py-0.5 rounded-full">
                    <CheckCircle2 className="w-3 h-3" /> Connected
                  </span>
                ) : (
                  <span className="text-[10px] font-bold text-amber-600 bg-amber-100 px-2 py-0.5 rounded-full">
                    Ready to Connect
                  </span>
                )}
              </div>

              {isDriveConnected && googleUserEmail ? (
                <div className="text-[11px] text-slate-600 flex justify-between items-center">
                  <span className="truncate">{googleUserEmail}</span>
                  <button 
                    onClick={async () => {
                      await googleDriveSignOut();
                      setIsDriveConnected(false);
                      setGoogleUserEmail(null);
                    }}
                    className="text-slate-400 hover:text-rose-600 text-[10px] font-bold ml-2 underline"
                  >
                    Disconnect
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={handleConnectGoogleDrive}
                  disabled={isSigningIn}
                  className="w-full py-2.5 bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 rounded-xl text-xs font-black flex items-center justify-center gap-2 transition cursor-pointer shadow-xs"
                >
                  <svg className="w-4 h-4" viewBox="0 0 48 48">
                    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
                    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
                    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
                    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
                  </svg>
                  {isSigningIn ? 'Connecting...' : 'Authorize Google Drive'}
                </button>
              )}
            </div>

            {/* Pricing Summary Card */}
            <div className="p-5 bg-indigo-50/50 rounded-2xl border border-indigo-100 space-y-3">
              <div className="flex justify-between items-center text-xs font-bold text-slate-600">
                <span>Print Area</span>
                <span>{rollWidthInch}" × {calculatedHeightInch.toFixed(1)}" ({totalSqInches.toFixed(1)} in²)</span>
              </div>
              <div className="flex justify-between items-center text-xs font-bold text-slate-600">
                <span>Rate per Sq. Inch</span>
                <span>৳{dtfPricePerSqIn.toFixed(2)}</span>
              </div>

              {/* Quantity Counter */}
              <div className="flex justify-between items-center pt-2 border-t border-indigo-100">
                <span className="text-xs font-black text-slate-800">Roll Copies</span>
                <div className="flex items-center gap-2 bg-white px-2 py-1 rounded-xl border border-indigo-200">
                  <button 
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="w-6 h-6 rounded bg-slate-100 font-black text-slate-700 hover:bg-slate-200"
                  >
                    -
                  </button>
                  <span className="font-black text-xs px-2">{quantity}</span>
                  <button 
                    onClick={() => setQuantity(quantity + 1)}
                    className="w-6 h-6 rounded bg-slate-100 font-black text-slate-700 hover:bg-slate-200"
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="pt-2 border-t border-indigo-200 flex justify-between items-end">
                <div>
                  <span className="text-[10px] font-black uppercase tracking-wider text-indigo-700 block">Total Print Cost</span>
                  <p className="text-2xl font-black text-slate-900">৳{grandTotalBDT.toLocaleString()}</p>
                </div>
              </div>
            </div>

            {/* Uploading Status / Progress / Success Links */}
            {uploadStatus !== 'idle' && (
              <div className={`p-4 rounded-2xl border text-xs space-y-3 ${
                uploadStatus === 'success' 
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : uploadStatus === 'error'
                  ? 'bg-rose-50 border-rose-200 text-rose-800'
                  : 'bg-indigo-50 border-indigo-200 text-indigo-800'
              }`}>
                
                <div className="flex items-center gap-2 font-black">
                  {uploadStatus === 'uploading' || uploadStatus === 'creating_folder' || uploadStatus === 'authorizing' ? (
                    <RefreshCw className="w-4 h-4 animate-spin text-indigo-600 flex-shrink-0" />
                  ) : uploadStatus === 'success' ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
                  )}
                  <span>{statusMessage}</span>
                </div>

                {/* Progress Bar */}
                {(uploadStatus === 'uploading' || uploadStatus === 'creating_folder') && (
                  <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                    <div 
                      className="bg-indigo-600 h-full transition-all duration-300 rounded-full"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                )}

                {/* Success Links to Google Drive */}
                {uploadStatus === 'success' && driveFolderResult && (
                  <div className="pt-2 border-t border-emerald-200 space-y-2">
                    <a
                      href={driveFolderResult.webViewLink}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-black text-xs shadow-xs transition"
                    >
                      <Folder className="w-3.5 h-3.5" />
                      Open "{driveFolderResult.name}" in Google Drive ↗
                    </a>

                    {uploadedDriveFiles.length > 0 && (
                      <div className="space-y-1 pt-1">
                        <span className="text-[10px] font-bold text-emerald-700 block">Uploaded Files:</span>
                        {uploadedDriveFiles.map((df, i) => (
                          <a
                            key={i}
                            href={df.webViewLink}
                            target="_blank"
                            rel="noreferrer"
                            className="text-[11px] font-bold text-indigo-700 hover:underline flex items-center gap-1 truncate"
                          >
                            <ExternalLink className="w-3 h-3 flex-shrink-0" />
                            {df.name}
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* ACTION BUTTONS */}
            <div className="space-y-2.5 pt-2">
              
              {/* PRIMARY: Upload & Save to Google Drive */}
              <button
                type="button"
                onClick={handleUploadAndSaveToDrive}
                disabled={uploadStatus === 'uploading' || uploadStatus === 'creating_folder'}
                className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-black text-xs transition shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <Upload className="w-4 h-4" />
                {uploadStatus === 'uploading' ? 'Uploading to Drive...' : 'Save & Upload to Google Drive'}
              </button>

              {/* SECONDARY: Add to Cart & Checkout */}
              <button
                type="button"
                onClick={handleAddToCart}
                className="w-full py-3.5 bg-slate-900 hover:bg-slate-800 text-white rounded-2xl font-black text-xs transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <ShoppingCart className="w-4 h-4" />
                Add DTF Roll to Cart (৳{grandTotalBDT.toLocaleString()})
              </button>
            </div>

          </div>

        </div>

      </div>

    </div>
  );
};

export default DtfRollSection;
