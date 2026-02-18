
import React, { useState } from 'react';
import { MOCK_PRODUCTS } from '../constants';
import { Product } from '../types';

const EmployeeKiosk: React.FC = () => {
  const [skuInput, setSkuInput] = useState('');
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState(0);
  const [mode, setMode] = useState<'IN' | 'OUT'>('IN');

  const handleSearch = () => {
    const found = MOCK_PRODUCTS.find(p => p.sku.toLowerCase() === skuInput.toLowerCase());
    if (found) {
      setActiveProduct(found);
      setQuantity(0);
    } else {
      alert("SKU not found");
    }
  };

  const handleConfirm = () => {
    if (!activeProduct) return;
    const updateMsg = `Successfully updated ${activeProduct.name}: ${mode} ${quantity} units`;
    alert(updateMsg);
    setActiveProduct(null);
    setSkuInput('');
  };

  return (
    <div className="max-w-2xl mx-auto flex flex-col gap-6">
      <div className="flex flex-col gap-4 bg-white dark:bg-slate-900 p-8 rounded-2xl shadow-xl border border-primary/5">
        <div className="flex flex-col gap-1 mb-4">
          <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">Quick Update</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">Scan product barcode or enter SKU to begin stock movement.</p>
        </div>
        <div className="relative group">
          <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none text-primary">
            <span className="material-symbols-outlined text-2xl">barcode_scanner</span>
          </div>
          <input 
            autoFocus
            className="block w-full pl-12 pr-4 py-5 bg-slate-50 dark:bg-slate-800 border-2 border-transparent focus:border-primary focus:ring-0 rounded-2xl text-xl font-black placeholder:text-slate-400 dark:text-white transition-all shadow-inner"
            placeholder="Scan Barcode or Type SKU" 
            type="text"
            value={skuInput}
            onChange={(e) => setSkuInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          />
          <div className="absolute inset-y-0 right-3 flex items-center">
            <button 
              onClick={handleSearch}
              className="px-4 py-2 bg-primary text-white text-xs font-black rounded-lg hover:bg-primary/90 transition-all uppercase tracking-widest"
            >
              Enter
            </button>
          </div>
        </div>
      </div>

      {activeProduct && (
        <div className="grid grid-cols-1 md:grid-cols-5 gap-6 animate-in slide-in-from-bottom duration-500">
          <div className="md:col-span-3 flex flex-col gap-4 bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-lg border border-primary/5">
            <div className="flex gap-4">
              <div className="size-24 bg-slate-50 dark:bg-slate-800 rounded-xl flex-shrink-0 overflow-hidden border border-slate-100 dark:border-slate-800">
                <img src={activeProduct.image} alt={activeProduct.name} className="w-full h-full object-cover" />
              </div>
              <div className="flex flex-col justify-center">
                <span className="text-[10px] font-black text-primary uppercase tracking-widest bg-primary/10 px-2 py-0.5 rounded w-fit mb-1">{activeProduct.category}</span>
                <h3 className="text-2xl font-black text-slate-900 dark:text-white leading-tight">{activeProduct.name}</h3>
                <p className="text-sm font-mono font-bold text-slate-500 mt-1 uppercase">SKU: {activeProduct.sku}</p>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-4">
              <div className="bg-primary/5 dark:bg-primary/10 p-4 rounded-xl border border-primary/10">
                <p className="text-[10px] font-black text-primary uppercase tracking-wider">Current Stock</p>
                <p className="text-3xl font-black text-primary">{activeProduct.stockLevel} <span className="text-sm font-normal opacity-60">units</span></p>
              </div>
              <div className="bg-slate-50 dark:bg-slate-800 p-4 rounded-xl border border-slate-100 dark:border-slate-800">
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-wider">Storage Bin</p>
                <p className="text-3xl font-black text-slate-700 dark:text-slate-300">A4 - 12</p>
              </div>
            </div>
          </div>

          <div className="md:col-span-2 flex flex-col gap-4 bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-xl border-2 border-primary/20">
            <div className="flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1">
              <button 
                onClick={() => setMode('IN')}
                className={`flex-1 py-3 px-3 rounded-lg text-sm font-black transition-all flex items-center justify-center gap-2 ${mode === 'IN' ? 'bg-white dark:bg-slate-700 text-primary shadow-sm' : 'text-slate-500 hover:text-primary'}`}
              >
                <span className="material-symbols-outlined text-sm">add_circle</span> IN
              </button>
              <button 
                onClick={() => setMode('OUT')}
                className={`flex-1 py-3 px-3 rounded-lg text-sm font-black transition-all flex items-center justify-center gap-2 ${mode === 'OUT' ? 'bg-white dark:bg-slate-700 text-red-500 shadow-sm' : 'text-slate-500 hover:text-red-500'}`}
              >
                <span className="material-symbols-outlined text-sm">remove_circle</span> OUT
              </button>
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest text-center">Update Quantity</label>
              <div className="flex items-center gap-4">
                <button onClick={() => setQuantity(q => Math.max(0, q-1))} className="size-12 rounded-full border-2 border-slate-100 dark:border-slate-800 flex items-center justify-center text-slate-500 hover:bg-slate-50 transition-all">
                  <span className="material-symbols-outlined">remove</span>
                </button>
                <input 
                  className="flex-1 text-center text-5xl font-black py-4 bg-transparent border-none focus:ring-0 text-slate-900 dark:text-white"
                  type="number" 
                  value={quantity}
                  onChange={(e) => setQuantity(parseInt(e.target.value) || 0)}
                />
                <button onClick={() => setQuantity(q => q+1)} className="size-12 rounded-full border-2 border-slate-100 dark:border-slate-800 flex items-center justify-center text-slate-500 hover:bg-slate-50 transition-all">
                  <span className="material-symbols-outlined">add</span>
                </button>
              </div>
            </div>
            <button 
              onClick={handleConfirm}
              className={`w-full py-5 rounded-2xl shadow-xl transition-all active:scale-95 text-white font-black text-lg flex items-center justify-center gap-3 ${mode === 'IN' ? 'bg-primary shadow-primary/20' : 'bg-red-500 shadow-red-500/20'}`}
            >
              <span className="material-symbols-outlined">check_circle</span>
              CONFIRM STOCK {mode}
            </button>
          </div>
        </div>
      )}

      <div className="bg-slate-50 dark:bg-slate-800/50 rounded-2xl p-6 border-2 border-dashed border-slate-200 dark:border-slate-800 flex flex-col gap-4 text-center">
        <span className="material-symbols-outlined text-4xl text-slate-300">inventory</span>
        <div>
          <h4 className="font-black text-slate-900 dark:text-white">Kiosk Session Active</h4>
          <p className="text-xs text-slate-500 mt-1">Logged in as Marcus Johnson • Shift #772</p>
        </div>
        <div className="flex justify-center gap-6 mt-2">
          <div className="flex items-center gap-2">
            <span className="size-2 rounded-full bg-green-500 animate-pulse"></span>
            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">System Online</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-sm text-slate-400">schedule</span>
            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Session: 04:22:10</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmployeeKiosk;
