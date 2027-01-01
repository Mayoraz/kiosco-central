'use client';

import { useState, useEffect, useMemo } from 'react';
import type { Product } from '@/lib/data';
import { getProducts, addStockToProduct, saveProducts } from '@/lib/store';
import Link from 'next/link';

export default function StockPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [addQty, setAddQty] = useState(0);
  const [editingPrice, setEditingPrice] = useState<string | null>(null);
  const [newPrice, setNewPrice] = useState('');

  useEffect(() => {
    setProducts(getProducts());
  }, []);

  const filtered = useMemo(() => {
    if (!search.trim()) return products;
    const q = search.toLowerCase();
    return products.filter(p => p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q));
  }, [products, search]);

  const selected = products.find(p => p.id === selectedId);

  const handleAddStock = () => {
    if (!selectedId || addQty <= 0) return;
    const updated = addStockToProduct(selectedId, addQty);
    setProducts(updated);
    setAddQty(0);
  };

  const handleSavePrice = (productId: string) => {
    const price = parseFloat(newPrice);
    if (isNaN(price) || price <= 0) return;
    const updated = products.map(p => p.id === productId ? { ...p, price } : p);
    saveProducts(updated);
    setProducts(updated);
    setEditingPrice(null);
    setNewPrice('');
  };

  const fmt = (n: number) => '$' + n.toLocaleString('es-AR');

  return (
    <div className="h-screen flex flex-col bg-slate-100">
      {/* Header */}
      <header className="bg-slate-800 text-white px-6 py-3 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <span className="text-2xl">📦</span>
          <h1 className="text-xl font-bold tracking-tight">Carga de Stock</h1>
        </div>
        <Link href="/" className="text-slate-400 hover:text-white transition text-sm flex items-center gap-1">
          ← Volver a ventas
        </Link>
      </header>

      <div className="flex-1 flex min-h-0">
        {/* Left: Search + List */}
        <div className="flex-1 flex flex-col p-6 gap-4 min-w-0">
          <input
            type="text"
            placeholder="Buscar producto..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full px-4 py-3 pl-12 border-2 border-slate-200 rounded-xl text-base bg-white outline-none focus:border-blue-500"
            aria-label="Buscar producto"
          />

          <div className="flex-1 bg-white rounded-2xl border-2 border-slate-200 overflow-hidden flex flex-col">
            <div className="grid grid-cols-[48px_1fr_100px_80px_140px] px-5 py-3 bg-slate-50 border-b-2 border-slate-200 gap-3 shrink-0">
              <span className="text-xs font-semibold text-slate-500 uppercase"></span>
              <span className="text-xs font-semibold text-slate-500 uppercase">Producto</span>
              <span className="text-xs font-semibold text-slate-500 uppercase">Precio</span>
              <span className="text-xs font-semibold text-slate-500 uppercase">Stock</span>
              <span className="text-xs font-semibold text-slate-500 uppercase">Acción</span>
            </div>
            <div className="flex-1 overflow-y-auto">
              {filtered.map(product => (
                <div
                  key={product.id}
                  className={`grid grid-cols-[48px_1fr_100px_80px_140px] px-5 py-3 border-b border-slate-100 items-center gap-3 cursor-pointer hover:bg-slate-50 transition ${selectedId === product.id ? 'bg-blue-50' : ''}`}
                  onClick={() => { setSelectedId(product.id); setAddQty(0); }}
                >
                  <span className="text-2xl">{product.emoji}</span>
                  <div>
                    <div className="text-sm font-semibold text-slate-800">{product.name}</div>
                    <div className="text-xs text-slate-400">{product.category}</div>
                  </div>
                  <div>
                    {editingPrice === product.id ? (
                      <input
                        type="number"
                        value={newPrice}
                        onChange={e => setNewPrice(e.target.value)}
                        onBlur={() => handleSavePrice(product.id)}
                        onKeyDown={e => e.key === 'Enter' && handleSavePrice(product.id)}
                        className="w-20 px-2 py-1 border rounded text-sm"
                        autoFocus
                        onClick={e => e.stopPropagation()}
                      />
                    ) : (
                      <span className="text-sm text-slate-800">{fmt(product.price)}</span>
                    )}
                  </div>
                  <span className={`text-base font-bold ${product.stock !== null && product.stock < 5 ? 'text-red-600' : 'text-slate-800'}`}>
                    {product.stock !== null ? product.stock : '—'}
                  </span>
                  <div className="flex gap-2">
                    <button
                      onClick={e => { e.stopPropagation(); setSelectedId(product.id); setAddQty(0); }}
                      className="px-3 py-1.5 bg-blue-600 text-white rounded-lg text-xs font-semibold cursor-pointer hover:bg-blue-700 transition"
                    >
                      + Agregar
                    </button>
                    <button
                      onClick={e => { e.stopPropagation(); setEditingPrice(product.id); setNewPrice(String(product.price)); }}
                      className="px-3 py-1.5 bg-slate-100 text-slate-500 rounded-lg text-xs cursor-pointer hover:bg-slate-200 transition"
                    >
                      Precio
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Quick add panel */}
        <div className="w-[360px] bg-white border-l-2 border-slate-200 flex flex-col shrink-0">
          <div className="px-5 py-5 border-b border-slate-200">
            <div className="text-base font-bold text-slate-800">Ingreso rápido</div>
            <div className="text-sm text-slate-400 mt-0.5">Cuando llega el pedido del proveedor</div>
          </div>

          <div className="flex-1 p-5 flex flex-col gap-4">
            {selected ? (
              <>
                <div>
                  <label className="text-xs font-semibold text-slate-500 block mb-1.5">Producto</label>
                  <div className="px-4 py-3 border-2 border-slate-200 rounded-xl text-base text-slate-800 bg-white flex items-center gap-2">
                    <span className="text-xl">{selected.emoji}</span>
                    {selected.name}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-500 block mb-1.5">Cantidad a agregar</label>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setAddQty(Math.max(0, addQty - 1))}
                      className="w-12 h-12 rounded-xl border-2 border-slate-200 bg-white text-2xl flex items-center justify-center text-slate-500 cursor-pointer hover:bg-slate-50"
                      aria-label="Restar"
                    >−</button>
                    <input
                      type="number"
                      value={addQty}
                      onChange={e => setAddQty(Math.max(0, parseInt(e.target.value) || 0))}
                      className="flex-1 py-3 border-2 border-blue-500 rounded-xl text-center text-3xl font-bold text-slate-800 bg-blue-50 outline-none"
                    />
                    <button
                      onClick={() => setAddQty(addQty + 1)}
                      className="w-12 h-12 rounded-xl border-2 border-slate-200 bg-white text-2xl flex items-center justify-center text-slate-500 cursor-pointer hover:bg-slate-50"
                      aria-label="Sumar"
                    >+</button>
                  </div>
                </div>

                {selected.stock !== null && (
                  <div className="p-4 bg-slate-50 rounded-xl">
                    <div className="flex justify-between mb-2">
                      <span className="text-sm text-slate-500">Stock actual</span>
                      <span className="text-sm font-semibold text-slate-800">{selected.stock} unidades</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-slate-500">Stock nuevo</span>
                      <span className="text-sm font-bold text-green-600">{selected.stock + addQty} unidades</span>
                    </div>
                  </div>
                )}

                <button
                  onClick={handleAddStock}
                  disabled={addQty <= 0}
                  className={`w-full py-4 rounded-xl text-base font-bold transition cursor-pointer ${
                    addQty > 0
                      ? 'bg-green-600 text-white hover:bg-green-700'
                      : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  Confirmar ingreso
                </button>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center text-slate-400 text-sm text-center">
                Seleccioná un producto de la lista para agregar stock
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
