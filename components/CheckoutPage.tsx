import React, { useState } from 'react';
import { GoogleGenAI } from "@google/genai";
import { CartItem } from '../types';
import { StoreService } from '../services/store';
import { exportCartItemsDualPngs } from '../src/lib/customOrderStorage';
import { 
  CreditCard, 
  Truck, 
  ShieldCheck, 
  ChevronRight, 
  MapPin, 
  Phone, 
  Mail, 
  User,
  ArrowLeft,
  CheckCircle2,
  Lock,
  ShoppingBag,
  Loader2
} from 'lucide-react';

interface CheckoutPageProps {
  cart: CartItem[];
  onBack: () => void;
  onComplete: () => void;
}

const CheckoutPage: React.FC<CheckoutPageProps> = ({ cart, onBack, onComplete }) => {
  const [step, setStep] = useState<'shipping' | 'payment' | 'success'>('shipping');
  const [createdOrderId, setCreatedOrderId] = useState<string>('');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    city: 'Dhaka',
    paymentMethod: 'cod'
  });
  const [isLocating, setIsLocating] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [locationSource, setLocationSource] = useState<{ uri: string; title: string } | null>(null);

  const cartTotal = cart.reduce((sum, item) => sum + item.total, 0);
  const settings = StoreService.getSettings();
  const shippingFee = cartTotal >= settings.freeShippingThreshold ? 0 : (formData.city === 'Dhaka' ? settings.shippingInsideDhaka : settings.shippingOutsideDhaka);
  const grandTotal = cartTotal + shippingFee;

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleUseLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser");
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          
          const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
          const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: "You are a precise location assistant. Based on the provided coordinates in Bangladesh, identify the exact detailed address (House, Road, Area) and the nearest major city. \n\nIMPORTANT: Respond ONLY with a JSON object in this format: {\"address\": \"detailed address here\", \"city\": \"city name here\"}. \n\nThe city name MUST be one of: Dhaka, Chittagong, Sylhet, Rajshahi, Khulna, Barisal, Rangpur, Mymensingh, Comilla, Gazipur, Narayanganj, Brahmanbaria, Dinajpur, Jessore, Cox's Bazar, Tangail, Feni, Noakhali.",
            config: {
              tools: [{ googleMaps: {} }],
              toolConfig: {
                retrievalConfig: {
                  latLng: {
                    latitude,
                    longitude
                  }
                }
              },
              responseMimeType: "application/json"
            },
          });

          const text = response.text || "";
          console.log("Gemini Location Response:", text);

          let fullAddress = "";
          let matchedCity = "Dhaka";

          try {
            const result = JSON.parse(text);
            fullAddress = result.address || "";
            const detectedCity = result.city || "Dhaka";
            
            const cityOptions = ["Dhaka", "Chittagong", "Sylhet", "Rajshahi", "Khulna", "Barisal", "Rangpur", "Mymensingh", "Comilla", "Gazipur", "Narayanganj", "Brahmanbaria", "Dinajpur", "Jessore", "Cox's Bazar", "Tangail", "Feni", "Noakhali"];
            matchedCity = cityOptions.find(c => detectedCity.toLowerCase().includes(c.toLowerCase())) || 'Dhaka';
          } catch (e) {
            console.error("Failed to parse Gemini response as JSON:", e);
            // Fallback to regex if JSON parsing fails
            const addressMatch = text.match(/address["']?\s*:\s*["'](.*?)(?=["'])/i);
            const cityMatch = text.match(/city["']?\s*:\s*["'](\w+)/i);
            fullAddress = addressMatch ? addressMatch[1] : "";
            const detectedCity = cityMatch ? cityMatch[1] : "Dhaka";
            const cityOptions = ["Dhaka", "Chittagong", "Sylhet", "Rajshahi", "Khulna", "Barisal", "Rangpur", "Mymensingh", "Comilla", "Gazipur", "Narayanganj", "Brahmanbaria", "Dinajpur", "Jessore", "Cox's Bazar", "Tangail", "Feni", "Noakhali"];
            matchedCity = cityOptions.find(c => detectedCity.toLowerCase().includes(c.toLowerCase())) || 'Dhaka';
          }

          // Extract grounding URL for compliance
          const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
          if (chunks && chunks.length > 0 && chunks[0].maps && chunks[0].maps.uri) {
            setLocationSource({
              uri: chunks[0].maps.uri,
              title: chunks[0].maps.title || "Google Maps"
            });
          }

          setFormData(prev => ({
            ...prev,
            address: fullAddress || prev.address,
            city: matchedCity
          }));
        } catch (error) {
          console.error("Error fetching location details:", error);
          alert("Could not fetch address details. Please enter manually.");
        } finally {
          setIsLocating(false);
        }
      },
      (error) => {
        console.error("Geolocation error:", error);
        let msg = "Could not get your location.";
        if (error.code === 1) msg = "Location access denied. Please enable it in your browser settings.";
        alert(msg);
        setIsLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (step === 'shipping') {
      setStep('payment');
    } else if (step === 'payment') {
      setIsSubmitting(true);
      try {
        const exportBatchId = `ord-${Date.now()}`;
        const itemsWithExports = await exportCartItemsDualPngs(cart, exportBatchId);

        const order = StoreService.saveNewOrder({
          customerName: formData.name || 'Anonymous Customer',
          customerEmail: formData.email || 'customer@example.com',
          customerPhone: formData.phone || '01700000000',
          shippingAddress: formData.address || 'Address not specified',
          city: formData.city || 'Dhaka',
          items: itemsWithExports,
          subtotal: cartTotal,
          shippingFee: shippingFee,
          totalAmount: grandTotal,
          orderType: 'direct',
          paymentMethod: (formData.paymentMethod as any) || 'cod',
          paymentStatus: formData.paymentMethod === 'cod' ? 'pending' : 'paid',
          orderStatus: 'pending',
          notes: 'Placed via web checkout (includes composite mockup & 300-DPI DTF PNG exports)',
        });
        setCreatedOrderId(order.id);
        setStep('success');
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  if (step === 'success') {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center p-6 text-center animate-in fade-in zoom-in duration-500">
        <div className="w-24 h-24 bg-emerald-100 rounded-full flex items-center justify-center mb-8 animate-bounce">
          <CheckCircle2 className="w-12 h-12 text-emerald-600" />
        </div>
        <h1 className="text-4xl font-black text-slate-900 mb-4 tracking-tight">Order Confirmed!</h1>
        <p className="text-slate-500 text-lg max-w-md mb-10 leading-relaxed">
          Thank you for your order, <span className="text-indigo-600 font-bold">{formData.name}</span>! We've registered your order in our DTF production queue.
        </p>
        <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100 w-full max-w-sm mb-10 text-left">
          <div className="flex justify-between mb-2">
            <span className="text-slate-400 font-bold uppercase text-[10px] tracking-widest">Order ID</span>
            <span className="font-mono font-black text-indigo-600">#{createdOrderId || 'SP-10483'}</span>
          </div>
          <div className="flex justify-between mb-2">
            <span className="text-slate-400 font-bold uppercase text-[10px] tracking-widest">Payment</span>
            <span className="font-bold text-slate-700 capitalize">{formData.paymentMethod}</span>
          </div>
          <div className="flex justify-between mb-2">
            <span className="text-slate-400 font-bold uppercase text-[10px] tracking-widest">Total Paid</span>
            <span className="font-black text-slate-900">৳{Math.round(grandTotal).toLocaleString()}</span>
          </div>
          <div className="flex justify-between pt-2 border-t border-slate-200">
            <span className="text-slate-400 font-bold uppercase text-[10px] tracking-widest">Estimated Delivery</span>
            <span className="font-bold text-slate-900">3-5 Business Days</span>
          </div>
        </div>
        <button 
          onClick={onComplete}
          className="px-10 py-4 bg-indigo-600 text-white rounded-2xl font-black text-lg hover:bg-indigo-700 transition shadow-xl shadow-indigo-100"
        >
          Back to Home
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/50 py-12 px-6 lg:px-10">
      <div className="max-w-7xl mx-auto">
        <button 
          onClick={onBack}
          className="flex items-center gap-2 text-slate-400 hover:text-indigo-600 font-bold transition mb-8 group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition" />
          Back to Designer
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Left Column: Form */}
          <div className="lg:col-span-7 space-y-8">
            <div className="flex items-center gap-6 mb-10">
              <div className={`flex items-center gap-3 ${step === 'shipping' ? 'text-indigo-600' : 'text-slate-400'}`}>
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-black border-2 ${step === 'shipping' ? 'bg-indigo-600 text-white border-indigo-600' : 'border-slate-200'}`}>1</div>
                <span className="font-black uppercase tracking-widest text-xs">Shipping</span>
              </div>
              <div className="h-px w-12 bg-slate-200" />
              <div className={`flex items-center gap-3 ${step === 'payment' ? 'text-indigo-600' : 'text-slate-400'}`}>
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-black border-2 ${step === 'payment' ? 'bg-indigo-600 text-white border-indigo-600' : 'border-slate-200'}`}>2</div>
                <span className="font-black uppercase tracking-widest text-xs">Payment</span>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 space-y-6">
              {step === 'shipping' ? (
                <>
                  <h2 className="text-2xl font-black text-slate-900 mb-6 flex items-center gap-3">
                    <Truck className="w-6 h-6 text-indigo-600" />
                    Shipping Information
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Full Name</label>
                      <div className="relative">
                        <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
                        <input 
                          required
                          name="name"
                          value={formData.name}
                          onChange={handleInputChange}
                          className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition font-bold text-slate-700"
                          placeholder="John Doe"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Email Address</label>
                      <div className="relative">
                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
                        <input 
                          required
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleInputChange}
                          className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition font-bold text-slate-700"
                          placeholder="john@example.com"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Phone Number</label>
                      <div className="relative">
                        <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
                        <input 
                          required
                          name="phone"
                          value={formData.phone}
                          onChange={handleInputChange}
                          className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition font-bold text-slate-700"
                          placeholder="017XXXXXXXX"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">City</label>
                      <div className="relative">
                        <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
                        <select 
                          name="city"
                          value={formData.city}
                          onChange={handleInputChange}
                          className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition font-bold text-slate-700 appearance-none"
                        >
                          <option value="Dhaka">Dhaka</option>
                          <option value="Chittagong">Chittagong</option>
                          <option value="Sylhet">Sylhet</option>
                          <option value="Rajshahi">Rajshahi</option>
                          <option value="Khulna">Khulna</option>
                          <option value="Barisal">Barisal</option>
                          <option value="Rangpur">Rangpur</option>
                          <option value="Mymensingh">Mymensingh</option>
                          <option value="Comilla">Comilla</option>
                          <option value="Gazipur">Gazipur</option>
                          <option value="Narayanganj">Narayanganj</option>
                          <option value="Brahmanbaria">Brahmanbaria</option>
                          <option value="Dinajpur">Dinajpur</option>
                          <option value="Jessore">Jessore</option>
                          <option value="Cox's Bazar">Cox's Bazar</option>
                          <option value="Tangail">Tangail</option>
                          <option value="Feni">Feni</option>
                          <option value="Noakhali">Noakhali</option>
                        </select>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between items-end mb-1">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Detailed Address</label>
                      <button 
                        type="button"
                        onClick={handleUseLocation}
                        disabled={isLocating}
                        className="text-[10px] font-black text-indigo-600 uppercase tracking-widest flex items-center gap-1 hover:text-indigo-700 transition disabled:opacity-50"
                      >
                        {isLocating ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : (
                          <MapPin className="w-3 h-3" />
                        )}
                        Use Current Location
                      </button>
                    </div>
                    <textarea 
                      required
                      name="address"
                      value={formData.address}
                      onChange={handleInputChange}
                      rows={3}
                      className="w-full px-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition font-bold text-slate-700"
                      placeholder="House #, Road #, Area..."
                    />
                    {locationSource && (
                      <div className="mt-1 px-1">
                        <a 
                          href={locationSource.uri} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-[9px] font-bold text-slate-400 hover:text-indigo-600 transition flex items-center gap-1"
                        >
                          <MapPin className="w-2 h-2" />
                          Verified via {locationSource.title}
                        </a>
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <>
                  <h2 className="text-2xl font-black text-slate-900 mb-6 flex items-center gap-3">
                    <CreditCard className="w-6 h-6 text-indigo-600" />
                    Payment Method
                  </h2>
                  <div className="space-y-4">
                    <label className={`flex items-center justify-between p-6 rounded-3xl border-2 cursor-pointer transition-all ${formData.paymentMethod === 'cod' ? 'border-indigo-600 bg-indigo-50/50' : 'border-slate-100 hover:border-slate-200'}`}>
                      <div className="flex items-center gap-4">
                        <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${formData.paymentMethod === 'cod' ? 'border-indigo-600' : 'border-slate-300'}`}>
                          {formData.paymentMethod === 'cod' && <div className="w-3 h-3 bg-indigo-600 rounded-full" />}
                        </div>
                        <div>
                          <p className="font-black text-slate-900">Cash on Delivery</p>
                          <p className="text-xs text-slate-500 font-bold">Pay when you receive the package</p>
                        </div>
                      </div>
                      <input 
                        type="radio" 
                        name="paymentMethod" 
                        value="cod" 
                        checked={formData.paymentMethod === 'cod'} 
                        onChange={handleInputChange}
                        className="hidden"
                      />
                      <Truck className="w-6 h-6 text-slate-300" />
                    </label>

                    <label className={`flex items-center justify-between p-6 rounded-3xl border-2 cursor-pointer transition-all ${formData.paymentMethod === 'bkash' ? 'border-indigo-600 bg-indigo-50/50' : 'border-slate-100 hover:border-slate-200'}`}>
                      <div className="flex items-center gap-4">
                        <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${formData.paymentMethod === 'bkash' ? 'border-indigo-600' : 'border-slate-300'}`}>
                          {formData.paymentMethod === 'bkash' && <div className="w-3 h-3 bg-indigo-600 rounded-full" />}
                        </div>
                        <div>
                          <p className="font-black text-slate-900">bKash</p>
                          <p className="text-xs text-slate-500 font-bold">Pay instantly via bKash gateway</p>
                        </div>
                      </div>
                      <input 
                        type="radio" 
                        name="paymentMethod" 
                        value="bkash" 
                        checked={formData.paymentMethod === 'bkash'} 
                        onChange={handleInputChange}
                        className="hidden"
                      />
                      <div className="w-12 h-8 bg-[#D12053] rounded-lg flex items-center justify-center shadow-sm overflow-hidden">
                        <svg viewBox="0 0 100 60" className="w-full h-full p-1">
                          <text x="50%" y="55%" dominantBaseline="middle" textAnchor="middle" fill="white" fontSize="24" fontWeight="900" fontFamily="sans-serif">bKash</text>
                        </svg>
                      </div>
                    </label>

                    <label className={`flex items-center justify-between p-6 rounded-3xl border-2 cursor-pointer transition-all ${formData.paymentMethod === 'nagad' ? 'border-indigo-600 bg-indigo-50/50' : 'border-slate-100 hover:border-slate-200'}`}>
                      <div className="flex items-center gap-4">
                        <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${formData.paymentMethod === 'nagad' ? 'border-indigo-600' : 'border-slate-300'}`}>
                          {formData.paymentMethod === 'nagad' && <div className="w-3 h-3 bg-indigo-600 rounded-full" />}
                        </div>
                        <div>
                          <p className="font-black text-slate-900">Nagad</p>
                          <p className="text-xs text-slate-500 font-bold">Pay via Nagad mobile wallet</p>
                        </div>
                      </div>
                      <input 
                        type="radio" 
                        name="paymentMethod" 
                        value="nagad" 
                        checked={formData.paymentMethod === 'nagad'} 
                        onChange={handleInputChange}
                        className="hidden"
                      />
                      <div className="w-12 h-8 bg-[#F7941D] rounded-lg flex items-center justify-center shadow-sm overflow-hidden">
                        <svg viewBox="0 0 100 60" className="w-full h-full p-1">
                          <text x="50%" y="55%" dominantBaseline="middle" textAnchor="middle" fill="white" fontSize="24" fontWeight="900" fontFamily="sans-serif">Nagad</text>
                        </svg>
                      </div>
                    </label>

                    <label className={`flex items-center justify-between p-6 rounded-3xl border-2 cursor-pointer transition-all ${formData.paymentMethod === 'rocket' ? 'border-indigo-600 bg-indigo-50/50' : 'border-slate-100 hover:border-slate-200'}`}>
                      <div className="flex items-center gap-4">
                        <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${formData.paymentMethod === 'rocket' ? 'border-indigo-600' : 'border-slate-300'}`}>
                          {formData.paymentMethod === 'rocket' && <div className="w-3 h-3 bg-indigo-600 rounded-full" />}
                        </div>
                        <div>
                          <p className="font-black text-slate-900">Rocket</p>
                          <p className="text-xs text-slate-500 font-bold">Pay via DBBL Rocket</p>
                        </div>
                      </div>
                      <input 
                        type="radio" 
                        name="paymentMethod" 
                        value="rocket" 
                        checked={formData.paymentMethod === 'rocket'} 
                        onChange={handleInputChange}
                        className="hidden"
                      />
                      <div className="w-12 h-8 bg-[#8C3494] rounded-lg flex items-center justify-center shadow-sm overflow-hidden">
                        <svg viewBox="0 0 100 60" className="w-full h-full p-1">
                          <text x="50%" y="55%" dominantBaseline="middle" textAnchor="middle" fill="white" fontSize="24" fontWeight="900" fontFamily="sans-serif">Rocket</text>
                        </svg>
                      </div>
                    </label>

                    <label className={`flex items-center justify-between p-6 rounded-3xl border-2 cursor-pointer transition-all ${formData.paymentMethod === 'online' ? 'border-indigo-600 bg-indigo-50/50' : 'border-slate-100 hover:border-slate-200'}`}>
                      <div className="flex items-center gap-4">
                        <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${formData.paymentMethod === 'online' ? 'border-indigo-600' : 'border-slate-300'}`}>
                          {formData.paymentMethod === 'online' && <div className="w-3 h-3 bg-indigo-600 rounded-full" />}
                        </div>
                        <div>
                          <p className="font-black text-slate-900">Online Payment</p>
                          <p className="text-xs text-slate-500 font-bold">Visa, Mastercard, Net Banking</p>
                        </div>
                      </div>
                      <input 
                        type="radio" 
                        name="paymentMethod" 
                        value="online" 
                        checked={formData.paymentMethod === 'online'} 
                        onChange={handleInputChange}
                        className="hidden"
                      />
                      <div className="flex gap-1.5">
                        <div className="w-10 h-7 bg-white rounded border border-slate-200 flex items-center justify-center shadow-xs">
                          <svg viewBox="0 0 48 48" className="w-6 h-6">
                            <path fill="#1565C0" d="M45,35c0,2.209-1.791,4-4,4H7c-2.209,0-4-1.791-4-4V13c0-2.209,1.791-4,4-4h34c2.209,0,4,1.791,4,4V35z"/>
                            <path fill="#FFF" d="M15.186,19h-2.593l-4.068,10h2.592L15.186,19z M27.307,19.125c-0.999-0.311-2.331-0.311-3.491,0.125l-0.235,1.114c1.149-0.469,2.426-0.469,3.419,0c0.327,0.153,0.439,0.353,0.352,0.6c-0.134,0.447-0.431,0.574-0.79,0.574c-1.322,0-3.938,0-3.938,0l-0.212,1c0,0,2.257,0,3.39,0c1.013,0,1.544-0.23,1.821-1.117C27.813,20.326,27.739,19.251,27.307,19.125z M35.08,19l-3.481,10h2.256l0.732-2.129h3.135L38.05,29h2.257L37.08,19H35.08z M35.307,25.135l0.794-2.322l0.794,2.322H35.307z M19.04,19l-1.778,5.926L16.262,19h-2.222l1.778,10h2.222L20.818,19H19.04z"/>
                          </svg>
                        </div>
                        <div className="w-10 h-7 bg-white rounded border border-slate-200 flex items-center justify-center shadow-xs">
                          <svg viewBox="0 0 48 48" className="w-6 h-6">
                            <circle fill="#F44336" cx="19" cy="24" r="15"/>
                            <circle fill="#FF9800" cx="29" cy="24" r="15"/>
                            <path fill="#FFEB3B" d="M24,11.3c-2.8,3.2-4.5,7.4-4.5,12c0,4.6,1.7,8.8,4.5,12c2.8-3.2,4.5-7.4,4.5-12C28.5,18.7,26.8,14.5,24,11.3z"/>
                          </svg>
                        </div>
                      </div>
                    </label>

                    <label className={`flex items-center justify-between p-6 rounded-3xl border-2 cursor-pointer transition-all ${formData.paymentMethod === 'upay' ? 'border-indigo-600 bg-indigo-50/50' : 'border-slate-100 hover:border-slate-200'}`}>
                      <div className="flex items-center gap-4">
                        <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${formData.paymentMethod === 'upay' ? 'border-indigo-600' : 'border-slate-300'}`}>
                          {formData.paymentMethod === 'upay' && <div className="w-3 h-3 bg-indigo-600 rounded-full" />}
                        </div>
                        <div>
                          <p className="font-black text-slate-900">Upay</p>
                          <p className="text-xs text-slate-500 font-bold">Pay via Upay mobile wallet</p>
                        </div>
                      </div>
                      <input 
                        type="radio" 
                        name="paymentMethod" 
                        value="upay" 
                        checked={formData.paymentMethod === 'upay'} 
                        onChange={handleInputChange}
                        className="hidden"
                      />
                      <div className="w-12 h-8 bg-[#00AEEF] rounded-lg flex items-center justify-center shadow-sm overflow-hidden">
                        <svg viewBox="0 0 100 60" className="w-full h-full p-1">
                          <text x="50%" y="55%" dominantBaseline="middle" textAnchor="middle" fill="white" fontSize="24" fontWeight="900" fontFamily="sans-serif">Upay</text>
                        </svg>
                      </div>
                    </label>

                    <label className={`flex items-center justify-between p-6 rounded-3xl border-2 cursor-pointer transition-all ${formData.paymentMethod === 'cellfin' ? 'border-indigo-600 bg-indigo-50/50' : 'border-slate-100 hover:border-slate-200'}`}>
                      <div className="flex items-center gap-4">
                        <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${formData.paymentMethod === 'cellfin' ? 'border-indigo-600' : 'border-slate-300'}`}>
                          {formData.paymentMethod === 'cellfin' && <div className="w-3 h-3 bg-indigo-600 rounded-full" />}
                        </div>
                        <div>
                          <p className="font-black text-slate-900">Cellfin</p>
                          <p className="text-xs text-slate-500 font-bold">Pay via IBBL Cellfin</p>
                        </div>
                      </div>
                      <input 
                        type="radio" 
                        name="paymentMethod" 
                        value="cellfin" 
                        checked={formData.paymentMethod === 'cellfin'} 
                        onChange={handleInputChange}
                        className="hidden"
                      />
                      <div className="w-12 h-8 bg-[#00693E] rounded-lg flex items-center justify-center shadow-sm overflow-hidden">
                        <svg viewBox="0 0 100 60" className="w-full h-full p-1">
                          <text x="50%" y="55%" dominantBaseline="middle" textAnchor="middle" fill="white" fontSize="24" fontWeight="900" fontFamily="sans-serif">Cellfin</text>
                        </svg>
                      </div>
                    </label>
                  </div>

                  <div className="mt-8 p-6 bg-amber-50 rounded-3xl border border-amber-100 flex gap-4">
                    <ShieldCheck className="w-6 h-6 text-amber-600 flex-shrink-0" />
                    <div>
                      <p className="text-sm font-black text-amber-900">Secure Checkout</p>
                      <p className="text-xs text-amber-700 font-bold leading-relaxed">Your data is encrypted and protected. We never store your sensitive payment information.</p>
                    </div>
                  </div>
                </>
              )}

              <button 
                type="submit"
                disabled={isSubmitting}
                className="w-full py-5 bg-indigo-600 text-white rounded-2xl font-black text-lg hover:bg-indigo-700 transition shadow-xl shadow-indigo-100 flex items-center justify-center gap-2 group mt-8 disabled:opacity-60 cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Generating 300-DPI Print Files & Saving Order...
                  </>
                ) : (
                  <>
                    {step === 'shipping' ? 'Continue to Payment' : 'Complete Order'}
                    <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition" />
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Right Column: Summary */}
          <div className="lg:col-span-5">
            <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 sticky top-32">
              <h2 className="text-xl font-black text-slate-900 mb-8 flex items-center gap-3">
                <ShoppingBag className="w-5 h-5 text-indigo-600" />
                Order Summary
              </h2>

              <div className="space-y-4 mb-8 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                {cart.map((item) => (
                  <div key={item.id} className="flex gap-4 p-3 rounded-2xl hover:bg-slate-50 transition">
                    <div className="w-16 h-16 bg-slate-100 rounded-xl flex-shrink-0 flex items-center justify-center">
                      <CreditCard className="w-6 h-6 text-slate-300" />
                    </div>
                    <div className="flex-grow">
                      <h3 className="font-black text-slate-900 text-sm">{item.productName}</h3>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">
                        {item.size} • {item.color} • Qty: {item.quantity}
                      </p>
                      <p className="font-black text-indigo-600 text-sm mt-1">৳{Math.round(item.total).toLocaleString()}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-4 pt-6 border-t border-slate-100">
                <div className="flex justify-between text-slate-500 font-bold text-sm">
                  <span>Subtotal</span>
                  <span>৳{Math.round(cartTotal).toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-slate-500 font-bold text-sm">
                  <span>Shipping</span>
                  <span>{shippingFee === 0 ? 'FREE' : `৳${shippingFee}`}</span>
                </div>
                <div className="flex justify-between items-center pt-4 border-t border-slate-100">
                  <span className="text-slate-900 font-black text-lg uppercase tracking-tight">Total</span>
                  <span className="text-3xl font-black text-indigo-600">৳{Math.round(grandTotal).toLocaleString()}</span>
                </div>
              </div>

              <div className="mt-8 flex items-center justify-center gap-2 text-slate-400">
                <Lock className="w-3 h-3" />
                <span className="text-[10px] font-black uppercase tracking-widest">SSL Secured Payment</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;
