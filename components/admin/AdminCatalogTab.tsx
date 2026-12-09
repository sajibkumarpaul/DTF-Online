import React, { useState } from 'react';
import { Product } from '../../types';
import { APPAREL_COLORS } from '../../constants';
import { 
  Plus, 
  Search, 
  Edit3, 
  Trash2, 
  Package, 
  Check, 
  X, 
  AlertCircle, 
  Layers, 
  DollarSign,
  TrendingUp,
  Tag,
  Palette,
  Copy,
  Download,
  Filter,
  Sparkles,
  RefreshCw,
  SlidersHorizontal,
  CheckCircle2
} from 'lucide-react';

interface AdminCatalogTabProps {
  products: Product[];
  onSaveProduct: (product: Product) => void;
  onDeleteProduct: (productId: string) => void;
  onToggleStatus: (productId: string) => void;
}

// Preset color collections for 1-click batch addition
const COLOR_PRESETS = [
  {
    name: 'Essentials 7-Pack',
    colors: [
      { name: 'White', hex: '#FFFFFF' },
      { name: 'Black', hex: '#1A1A1A' },
      { name: 'Navy Blue', hex: '#1e293b' },
      { name: 'Maroon', hex: '#450a0a' },
      { name: 'Red', hex: '#ef4444' },
      { name: 'Royal Blue', hex: '#2563eb' },
      { name: 'Heather Grey', hex: '#cbd5e1' }
    ]
  },
  {
    name: 'Streetwear & Dark Tones',
    colors: [
      { name: 'Pitch Black', hex: '#111827' },
      { name: 'Charcoal Wash', hex: '#374151' },
      { name: 'Dark Olive', hex: '#365314' },
      { name: 'Coffee Brown', hex: '#451a03' },
      { name: 'Slate Steel', hex: '#475569' },
      { name: 'Deep Plum', hex: '#4a044e' }
    ]
  },
  {
    name: 'Pastels & Summer',
    colors: [
      { name: 'Sage Green', hex: '#84a98c' },
      { name: 'Butter Cream', hex: '#fef08a' },
      { name: 'Baby Blue', hex: '#93c5fd' },
      { name: 'Lavender Mist', hex: '#e9d5ff' },
      { name: 'Soft Peach', hex: '#fed7aa' },
      { name: 'Dusty Rose', hex: '#f472b6' }
    ]
  },
  {
    name: 'Earth & Neutral Tones',
    colors: [
      { name: 'Desert Sand', hex: '#d6c7a1' },
      { name: 'Khaki Beige', hex: '#c2b280' },
      { name: 'Terracotta', hex: '#c86442' },
      { name: 'Forest Green', hex: '#1b4332' },
      { name: 'Oatmeal Heather', hex: '#e5e5e5' }
    ]
  }
];

export const AdminCatalogTab: React.FC<AdminCatalogTabProps> = ({
  products,
  onSaveProduct,
  onDeleteProduct,
  onToggleStatus
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [stockFilter, setStockFilter] = useState<'all' | 'active' | 'disabled' | 'low_stock' | 'out_of_stock'>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Quick Color Manager Modal for a specific product
  const [colorModalProduct, setColorModalProduct] = useState<Product | null>(null);

  // Form State for Add / Edit
  const [formData, setFormData] = useState<Partial<Product>>({
    type: '',
    gsm: '',
    basePrice: 180,
    activeStatus: true,
    stock: 100,
    category: 'T-Shirts',
    colors: [...APPAREL_COLORS],
    description: '',
  });

  // New Color Custom Input state inside Modal
  const [newColorName, setNewColorName] = useState('');
  const [newColorHex, setNewColorHex] = useState('#2563eb');

  const categories = ['all', 'T-Shirts', 'Hoodies', 'Crop Tops', 'Polo', 'Sweatshirts'];

  // Filtering
  const filteredProducts = products.filter(p => {
    const matchesSearch = 
      p.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.gsm.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (p.colors && p.colors.some(c => c.name.toLowerCase().includes(searchTerm.toLowerCase())));
      
    const matchesCategory = categoryFilter === 'all' || p.category === categoryFilter;

    let matchesStock = true;
    if (stockFilter === 'active') matchesStock = p.activeStatus === true;
    if (stockFilter === 'disabled') matchesStock = p.activeStatus === false;
    if (stockFilter === 'low_stock') matchesStock = (p.stock || 0) > 0 && (p.stock || 0) < 50;
    if (stockFilter === 'out_of_stock') matchesStock = (p.stock || 0) === 0;

    return matchesSearch && matchesCategory && matchesStock;
  });

  // Calculate Catalog KPIs
  const totalStockUnits = products.reduce((acc, p) => acc + (p.stock || 0), 0);
  const lowStockCount = products.filter(p => (p.stock || 0) < 50 && (p.stock || 0) > 0).length;
  const outOfStockCount = products.filter(p => (p.stock || 0) === 0).length;
  const avgBasePrice = products.length > 0 ? Math.round(products.reduce((acc, p) => acc + p.basePrice, 0) / products.length) : 0;

  const handleOpenAdd = () => {
    setEditingProduct(null);
    setFormData({
      id: `prod-${Date.now()}`,
      type: '',
      gsm: '180 GSM 100% Combed Cotton',
      basePrice: 180,
      activeStatus: true,
      stock: 150,
      category: 'T-Shirts',
      colors: [...APPAREL_COLORS],
      description: 'Heavyweight compact cotton blank with durable ribbed crew neck.'
    });
    setNewColorName('');
    setNewColorHex('#2563eb');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (product: Product) => {
    setEditingProduct(product);
    setFormData({ 
      ...product,
      colors: product.colors && product.colors.length > 0 ? [...product.colors] : [...APPAREL_COLORS]
    });
    setNewColorName('');
    setNewColorHex('#2563eb');
    setIsModalOpen(true);
  };

  const handleDuplicateProduct = (product: Product) => {
    const duplicated: Product = {
      ...product,
      id: `prod-${Date.now()}`,
      type: `${product.type} (Copy)`,
      colors: product.colors ? [...product.colors] : [...APPAREL_COLORS],
      stock: product.stock || 100,
      activeStatus: true
    };
    onSaveProduct(duplicated);
  };

  // Color Manipulation Handlers for the Edit Modal
  const handleAddColorToForm = () => {
    if (!newColorName.trim()) {
      alert('Please enter a name for the color (e.g. "Charcoal", "Sage Green").');
      return;
    }

    const currentColors = formData.colors || [];
    // Check if color hex or name already exists
    if (currentColors.some(c => c.hex.toLowerCase() === newColorHex.toLowerCase())) {
      alert(`A color with HEX ${newColorHex} already exists in this blank.`);
      return;
    }

    const updated = [...currentColors, { name: newColorName.trim(), hex: newColorHex }];
    setFormData(prev => ({ ...prev, colors: updated }));
    setNewColorName('');
  };

  const handleRemoveColorFromForm = (hexToRemove: string) => {
    const currentColors = formData.colors || [];
    if (currentColors.length <= 1) {
      alert('A product must have at least one color blank available.');
      return;
    }
    const updated = currentColors.filter(c => c.hex.toLowerCase() !== hexToRemove.toLowerCase());
    setFormData(prev => ({ ...prev, colors: updated }));
  };

  const handleApplyColorPreset = (presetColors: { name: string; hex: string }[]) => {
    const currentColors = formData.colors || [];
    const merged = [...currentColors];

    presetColors.forEach(pColor => {
      if (!merged.some(c => c.hex.toLowerCase() === pColor.hex.toLowerCase())) {
        merged.push(pColor);
      }
    });

    setFormData(prev => ({ ...prev, colors: merged }));
  };

  const handleClearAllColors = () => {
    setFormData(prev => ({
      ...prev,
      colors: [{ name: 'Black', hex: '#1A1A1A' }]
    }));
  };

  const handleResetDefaultColors = () => {
    setFormData(prev => ({
      ...prev,
      colors: [...APPAREL_COLORS]
    }));
  };

  // Form Submit
  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.type || !formData.gsm || !formData.basePrice) {
      alert('Please fill in product type, GSM specification, and base price.');
      return;
    }

    const finalColors = formData.colors && formData.colors.length > 0 ? formData.colors : APPAREL_COLORS;

    const finalProduct: Product = {
      id: editingProduct ? editingProduct.id : (formData.id || `prod-${Date.now()}`),
      type: formData.type || 'Apparel Blank',
      gsm: formData.gsm || '180 GSM',
      basePrice: Number(formData.basePrice) || 150,
      activeStatus: formData.activeStatus !== undefined ? formData.activeStatus : true,
      stock: Number(formData.stock) || 100,
      category: formData.category || 'T-Shirts',
      colors: finalColors,
      description: formData.description || ''
    };

    onSaveProduct(finalProduct);
    setIsModalOpen(false);
  };

  const handleAdjustStock = (productId: string, delta: number) => {
    const prod = products.find(p => p.id === productId);
    if (prod) {
      onSaveProduct({
        ...prod,
        stock: Math.max(0, (prod.stock || 0) + delta)
      });
    }
  };

  // Quick Color Manager Modal Handlers
  const handleSaveColorModal = (updatedColors: { name: string; hex: string }[]) => {
    if (colorModalProduct) {
      onSaveProduct({
        ...colorModalProduct,
        colors: updatedColors
      });
      setColorModalProduct(null);
    }
  };

  // Export Catalog to CSV
  const handleExportCSV = () => {
    const headers = ['Product ID', 'Category', 'Product Title', 'GSM & Fabric', 'Base Price (BDT)', 'Stock Units', 'Status', 'Color Count', 'Colors List'];
    const rows = filteredProducts.map(p => [
      p.id,
      `"${p.category || 'T-Shirts'}"`,
      `"${p.type}"`,
      `"${p.gsm}"`,
      p.basePrice,
      p.stock || 0,
      p.activeStatus ? 'Active' : 'Disabled',
      p.colors?.length || 0,
      `"${(p.colors || []).map(c => `${c.name} (${c.hex})`).join('; ')}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `sellpoint_catalog_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      
      {/* Top Overview KPI Banner */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs">
          <div className="flex justify-between items-center text-slate-400 mb-1">
            <span className="text-[10px] font-black uppercase tracking-wider">Garment Blanks</span>
            <Package className="w-4 h-4 text-indigo-600" />
          </div>
          <p className="text-2xl font-black text-slate-900">{products.length} Models</p>
          <span className="text-[10px] font-bold text-slate-400">
            {products.filter(p => p.activeStatus).length} Active in store
          </span>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs">
          <div className="flex justify-between items-center text-slate-400 mb-1">
            <span className="text-[10px] font-black uppercase tracking-wider">Warehouse Inventory</span>
            <Layers className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-black text-slate-900">{totalStockUnits.toLocaleString()} pcs</p>
          <span className="text-[10px] font-bold text-emerald-600">
            Ready for DTF printing
          </span>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs">
          <div className="flex justify-between items-center text-slate-400 mb-1">
            <span className="text-[10px] font-black uppercase tracking-wider">Avg Base Blank Cost</span>
            <DollarSign className="w-4 h-4 text-indigo-600" />
          </div>
          <p className="text-2xl font-black text-slate-900">৳{avgBasePrice}</p>
          <span className="text-[10px] font-bold text-slate-400">
            Wholesale manufacturing rate
          </span>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs">
          <div className="flex justify-between items-center text-slate-400 mb-1">
            <span className="text-[10px] font-black uppercase tracking-wider">Inventory Alerts</span>
            <AlertCircle className={`w-4 h-4 ${lowStockCount + outOfStockCount > 0 ? 'text-amber-500' : 'text-slate-300'}`} />
          </div>
          <p className="text-2xl font-black text-slate-900">{lowStockCount + outOfStockCount}</p>
          <span className="text-[10px] font-bold text-amber-600">
            {outOfStockCount > 0 ? `${outOfStockCount} Out of stock` : `${lowStockCount} Low stock alerts`}
          </span>
        </div>
      </div>

      {/* Filter and Actions Bar */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col lg:flex-row justify-between items-stretch lg:items-center gap-4">
        
        {/* Search Input */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by garment title, GSM, fabric, or color name (e.g. Maroon, Sage)..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        {/* Filters & Actions */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Category Filter */}
          <select
            value={categoryFilter}
            onChange={e => setCategoryFilter(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-3 text-xs font-bold focus:outline-none cursor-pointer"
          >
            {categories.map(cat => (
              <option key={cat} value={cat}>
                {cat === 'all' ? 'All Categories' : cat}
              </option>
            ))}
          </select>

          {/* Stock Filter */}
          <select
            value={stockFilter}
            onChange={e => setStockFilter(e.target.value as any)}
            className="bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-3 text-xs font-bold focus:outline-none cursor-pointer"
          >
            <option value="all">All Inventory Status</option>
            <option value="active">Active Only</option>
            <option value="disabled">Disabled Only</option>
            <option value="low_stock">Low Stock (&lt;50 pcs)</option>
            <option value="out_of_stock">Out of Stock (0 pcs)</option>
          </select>

          {/* Export CSV */}
          <button
            onClick={handleExportCSV}
            className="px-3.5 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-2xl text-xs font-black flex items-center gap-1.5 transition cursor-pointer"
            title="Export Garment Catalog CSV"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Export</span>
          </button>

          {/* Add Product Button */}
          <button
            onClick={handleOpenAdd}
            className="px-5 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl text-xs font-black flex items-center gap-2 transition shadow-lg shadow-indigo-600/20 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Garment Blank
          </button>
        </div>
      </div>

      {/* Products Grid */}
      {filteredProducts.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-16 text-center shadow-xs">
          <Package className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="font-black text-slate-800 text-base">No Garment Blanks Found</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
            Try adjusting your search criteria, category filters, or click "Add Garment Blank" to introduce a new t-shirt or hoodie line.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.map(product => {
            const productColors = product.colors && product.colors.length > 0 ? product.colors : APPAREL_COLORS;
            const isLowStock = (product.stock || 0) < 50 && (product.stock || 0) > 0;
            const isOutOfStock = (product.stock || 0) === 0;

            return (
              <div 
                key={product.id}
                className={`bg-white rounded-3xl border transition-all duration-200 shadow-sm hover:shadow-md overflow-hidden flex flex-col justify-between ${
                  !product.activeStatus 
                    ? 'border-rose-200 bg-rose-50/20 opacity-85' 
                    : isOutOfStock 
                    ? 'border-amber-200' 
                    : 'border-slate-200 hover:border-indigo-300'
                }`}
              >
                <div className="p-6 space-y-4">
                  
                  {/* Card Header: Category Tag & Status Switch */}
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-2">
                      <span className="px-3 py-1 bg-slate-100 text-slate-700 rounded-full text-[10px] font-black uppercase tracking-wider">
                        {product.category || 'T-Shirts'}
                      </span>
                      {isOutOfStock && (
                        <span className="px-2.5 py-0.5 bg-rose-100 text-rose-700 rounded-full text-[9px] font-black uppercase">
                          Out of Stock
                        </span>
                      )}
                      {isLowStock && (
                        <span className="px-2.5 py-0.5 bg-amber-100 text-amber-800 rounded-full text-[9px] font-black uppercase">
                          Low Stock
                        </span>
                      )}
                    </div>
                    
                    <button
                      onClick={() => onToggleStatus(product.id)}
                      className={`px-3 py-1 rounded-full text-[10px] font-black uppercase transition cursor-pointer ${
                        product.activeStatus 
                          ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200' 
                          : 'bg-rose-100 text-rose-800 hover:bg-rose-200'
                      }`}
                    >
                      {product.activeStatus ? 'Active' : 'Disabled'}
                    </button>
                  </div>

                  {/* Title & GSM */}
                  <div>
                    <h3 className="font-black text-slate-900 text-base leading-snug">{product.type}</h3>
                    <p className="text-xs font-bold text-indigo-600 mt-0.5">{product.gsm}</p>
                    {product.description && (
                      <p className="text-xs text-slate-500 mt-2 line-clamp-2 leading-relaxed">{product.description}</p>
                    )}
                  </div>

                  {/* Price & Stock Stats Card */}
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 flex justify-between items-center">
                    <div>
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">Base Blank Cost</span>
                      <span className="text-xl font-black text-slate-900">৳{product.basePrice}</span>
                    </div>

                    <div className="text-right">
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">Workshop Stock</span>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <button
                          onClick={() => handleAdjustStock(product.id, -10)}
                          className="w-5 h-5 bg-white border border-slate-300 rounded text-slate-600 hover:bg-slate-100 flex items-center justify-center text-xs font-bold cursor-pointer"
                          title="-10 pcs"
                        >
                          -
                        </button>
                        <span className={`text-xs font-black font-mono px-1.5 ${isOutOfStock ? 'text-rose-600' : isLowStock ? 'text-amber-700' : 'text-slate-900'}`}>
                          {product.stock ?? 100} pcs
                        </span>
                        <button
                          onClick={() => handleAdjustStock(product.id, 10)}
                          className="w-5 h-5 bg-white border border-slate-300 rounded text-slate-600 hover:bg-slate-100 flex items-center justify-center text-xs font-bold cursor-pointer"
                          title="+10 pcs"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Available Colors Palette Section */}
                  <div className="pt-1">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 flex items-center gap-1">
                        <Palette className="w-3 h-3 text-indigo-600" />
                        Colors ({productColors.length})
                      </span>
                      <button
                        onClick={() => handleOpenEdit(product)}
                        className="text-[10px] font-black text-indigo-600 hover:text-indigo-800 transition flex items-center gap-0.5 cursor-pointer"
                      >
                        <Plus className="w-3 h-3" /> Manage Colors
                      </button>
                    </div>

                    <div className="flex flex-wrap gap-1.5 items-center">
                      {productColors.map((c, i) => (
                        <div 
                          key={i} 
                          className="group/color relative"
                        >
                          <span
                            className="w-5 h-5 rounded-full border border-slate-300 shadow-inner flex items-center justify-center transition-transform hover:scale-125 cursor-pointer"
                            style={{ backgroundColor: c.hex }}
                          />
                          {/* Tooltip */}
                          <div className="opacity-0 group-hover/color:opacity-100 pointer-events-none transition-opacity absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 z-20 bg-slate-900 text-white text-[9px] font-bold px-2 py-0.5 rounded shadow whitespace-nowrap">
                            {c.name} ({c.hex})
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>

                {/* Card Footer Actions */}
                <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-between items-center">
                  <span className="text-[10px] font-mono text-slate-400 font-bold">ID: {product.id}</span>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => handleDuplicateProduct(product)}
                      className="p-2 bg-white hover:bg-slate-100 text-slate-600 rounded-xl text-xs border border-slate-200 transition cursor-pointer"
                      title="Clone/Duplicate Blank"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleOpenEdit(product)}
                      className="px-3 py-1.5 bg-white hover:bg-indigo-50 hover:text-indigo-600 text-slate-700 rounded-xl text-xs font-bold border border-slate-200 flex items-center gap-1 transition cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      Edit & Colors
                    </button>
                    <button
                      onClick={() => {
                        if (window.confirm(`Delete garment "${product.type}" from catalog?`)) {
                          onDeleteProduct(product.id);
                        }
                      }}
                      className="p-2 text-rose-500 hover:bg-rose-50 rounded-xl transition cursor-pointer"
                      title="Delete Product"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Comprehensive Add / Edit Product Blank & Color Manager Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-2xl w-full shadow-2xl border border-slate-200 my-8 animate-in fade-in zoom-in duration-150">
            
            {/* Modal Header */}
            <div className="flex justify-between items-start pb-4 border-b border-slate-100 mb-6">
              <div>
                <h3 className="font-black text-slate-900 text-xl flex items-center gap-2">
                  <Package className="w-6 h-6 text-indigo-600" />
                  {editingProduct ? 'Edit Garment Blank & Color Palette' : 'Add New Garment Blank'}
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Configure wholesale price, fabric specifications, inventory, and customize available colors.
                </p>
              </div>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1.5 rounded-xl hover:bg-slate-100 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-6">
              
              {/* Product Info Fields */}
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-black uppercase text-slate-400 block mb-1">Product Title / Cut Type</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Drop Shoulder Streetwear Heavyweight Tee"
                    value={formData.type || ''}
                    onChange={e => setFormData(prev => ({ ...prev, type: e.target.value }))}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-black uppercase text-slate-400 block mb-1">GSM & Fabric Composition</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. 220 GSM 100% Combed Cotton"
                      value={formData.gsm || ''}
                      onChange={e => setFormData(prev => ({ ...prev, gsm: e.target.value }))}
                      className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold focus:bg-white"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-black uppercase text-slate-400 block mb-1">Category</label>
                    <select
                      value={formData.category || 'T-Shirts'}
                      onChange={e => setFormData(prev => ({ ...prev, category: e.target.value }))}
                      className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold focus:bg-white cursor-pointer"
                    >
                      <option value="T-Shirts">T-Shirts</option>
                      <option value="Hoodies">Hoodies</option>
                      <option value="Crop Tops">Crop Tops</option>
                      <option value="Polo">Polo Shirts</option>
                      <option value="Sweatshirts">Sweatshirts</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-black uppercase text-slate-400 block mb-1">Base Wholesale Price (BDT ৳)</label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-xs">৳</span>
                      <input
                        type="number"
                        required
                        min="10"
                        step="1"
                        value={formData.basePrice || ''}
                        onChange={e => setFormData(prev => ({ ...prev, basePrice: Number(e.target.value) }))}
                        className="w-full pl-8 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-black focus:bg-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-black uppercase text-slate-400 block mb-1">Workshop Inventory Stock (pcs)</label>
                    <input
                      type="number"
                      min="0"
                      value={formData.stock || ''}
                      onChange={e => setFormData(prev => ({ ...prev, stock: Number(e.target.value) }))}
                      className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold focus:bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-black uppercase text-slate-400 block mb-1">Fabric & Fit Description</label>
                  <textarea
                    rows={2}
                    placeholder="Provide cut, stitch, collar ribbing, and fabric softness details..."
                    value={formData.description || ''}
                    onChange={e => setFormData(prev => ({ ...prev, description: e.target.value }))}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold focus:bg-white"
                  />
                </div>
              </div>

              {/* DEDICATED T-SHIRT COLOR PALETTE MANAGER */}
              <div className="p-5 bg-slate-50 rounded-2xl border border-slate-200 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-200">
                  <div className="flex items-center gap-2">
                    <Palette className="w-5 h-5 text-indigo-600" />
                    <div>
                      <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider">Garment Color Palette Management</h4>
                      <p className="text-[10px] text-slate-500">Add, remove, or import preset colorways available for this blank.</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleResetDefaultColors}
                      className="text-[10px] font-black text-indigo-600 hover:text-indigo-800 bg-white px-2.5 py-1 rounded-lg border border-slate-200 transition cursor-pointer"
                    >
                      Reset Default (7)
                    </button>
                    <button
                      type="button"
                      onClick={handleClearAllColors}
                      className="text-[10px] font-black text-rose-600 hover:text-rose-800 bg-white px-2.5 py-1 rounded-lg border border-slate-200 transition cursor-pointer"
                    >
                      Clear All
                    </button>
                  </div>
                </div>

                {/* Current Colors Swatch List with Remove X buttons */}
                <div>
                  <span className="text-[10px] font-black uppercase text-slate-400 block mb-2">
                    Active Colors for this Product ({(formData.colors || []).length} Total):
                  </span>
                  
                  <div className="flex flex-wrap gap-2">
                    {(formData.colors || []).map((color, index) => (
                      <div
                        key={index}
                        className="flex items-center gap-1.5 bg-white pl-2 pr-1 py-1 rounded-xl border border-slate-200 shadow-xs group"
                      >
                        <span 
                          className="w-3.5 h-3.5 rounded-full border border-slate-300 shadow-inner flex-shrink-0"
                          style={{ backgroundColor: color.hex }}
                        />
                        <span className="text-[11px] font-black text-slate-800">{color.name}</span>
                        <span className="text-[9px] font-mono text-slate-400">({color.hex})</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveColorFromForm(color.hex)}
                          className="w-4 h-4 rounded-full text-slate-400 hover:text-rose-600 hover:bg-rose-50 flex items-center justify-center ml-1 transition cursor-pointer"
                          title={`Remove ${color.name}`}
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Add New Custom Color Form Row */}
                <div className="pt-3 border-t border-slate-200">
                  <span className="text-[10px] font-black uppercase text-slate-400 block mb-2">
                    Add New Custom Color to this Garment:
                  </span>
                  
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                    {/* Color Picker Box */}
                    <div className="flex items-center gap-2 bg-white px-3 py-2 border border-slate-200 rounded-xl">
                      <input
                        type="color"
                        value={newColorHex}
                        onChange={e => setNewColorHex(e.target.value)}
                        className="w-6 h-6 rounded border-0 bg-transparent cursor-pointer"
                      />
                      <input
                        type="text"
                        value={newColorHex}
                        onChange={e => setNewColorHex(e.target.value)}
                        className="w-20 text-[11px] font-mono font-bold uppercase bg-transparent outline-none text-slate-700"
                        placeholder="#HEX"
                      />
                    </div>

                    {/* Color Name Input */}
                    <input
                      type="text"
                      placeholder="Color Name (e.g. Sage Green, Charcoal, Sand, Maroon)..."
                      value={newColorName}
                      onChange={e => setNewColorName(e.target.value)}
                      className="flex-1 px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />

                    {/* Add Color Button */}
                    <button
                      type="button"
                      onClick={handleAddColorToForm}
                      className="px-4 py-2 bg-slate-900 hover:bg-indigo-600 text-white rounded-xl text-xs font-black transition flex items-center justify-center gap-1 cursor-pointer flex-shrink-0"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add Color
                    </button>
                  </div>
                </div>

                {/* Quick 1-Click Preset Palettes */}
                <div className="pt-3 border-t border-slate-200">
                  <span className="text-[10px] font-black uppercase text-slate-400 block mb-2">
                    Quick 1-Click Preset Colorway Packs:
                  </span>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {COLOR_PRESETS.map((preset, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleApplyColorPreset(preset.colors)}
                        className="p-2 bg-white hover:bg-indigo-50 hover:border-indigo-200 border border-slate-200 rounded-xl text-left transition flex items-center justify-between group cursor-pointer"
                      >
                        <div>
                          <p className="text-[11px] font-black text-slate-800 group-hover:text-indigo-600">{preset.name}</p>
                          <div className="flex gap-1 mt-1">
                            {preset.colors.map((c, i) => (
                              <span
                                key={i}
                                className="w-2.5 h-2.5 rounded-full border border-slate-300"
                                style={{ backgroundColor: c.hex }}
                              />
                            ))}
                          </div>
                        </div>
                        <span className="text-[10px] font-black text-indigo-600 bg-indigo-50 group-hover:bg-indigo-600 group-hover:text-white px-2 py-0.5 rounded transition">
                          + Add Set
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

              </div>

              {/* Active Switch Checkbox */}
              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="activeStatusCheck"
                  checked={formData.activeStatus}
                  onChange={e => setFormData(prev => ({ ...prev, activeStatus: e.target.checked }))}
                  className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                />
                <label htmlFor="activeStatusCheck" className="text-xs font-bold text-slate-700 cursor-pointer">
                  Publish active in Customer Canvas Builder and Reseller Store
                </label>
              </div>

              {/* Modal Bottom Actions */}
              <div className="flex gap-3 pt-4 border-t border-slate-100">
                <button
                  type="submit"
                  className="flex-1 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl text-xs font-black transition shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  {editingProduct ? 'Save Blank & Color Changes' : 'Create Garment Blank'}
                </button>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-6 py-3.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-2xl text-xs font-bold cursor-pointer"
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

export default AdminCatalogTab;
