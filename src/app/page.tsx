'use client';

import { useState, useEffect, useCallback } from 'react';
import { categories, favoritosIds, comidaCategoryId, productGroups, groupedProductIds } from '@/lib/data';
import type { Product } from '@/lib/data';
import type { OrderItem } from '@/lib/store';
import { getProducts, saveSale, getTodayTotal } from '@/lib/store';
import { generateTicketHTML, printTicket } from '@/lib/ticket';
import Link from 'next/link';

export default function POS() {
  const [products, setProducts] = useState<Product[]>([]);
  const [activeCategory, setActiveCategory] = useState('favoritos');
  const [order, setOrder] = useState<OrderItem[]>([]);
  const [showPayment, setShowPayment] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [lastPayMethod, setLastPayMethod] = useState('');
  const [lastHadComanda, setLastHadComanda] = useState(false);
  const [todayTotals, setTodayTotals] = useState({ efectivo: 0, transferencia: 0, total: 0 });

  useEffect(() => {
    setProducts(getProducts());
    setTodayTotals(getTodayTotal());
  }, []);

  const filteredProducts = activeCategory === 'favoritos'
    ? products.filter(p => favoritosIds.includes(p.id))
    : products.filter(p => p.category === activeCategory);

  const addToOrder = useCallback((product: Product) => {
    setOrder(prev => {
      const existing = prev.find(item => item.product.id === product.id);
      if (existing) {
        return prev.map(item =>
          item.product.id === product.id
            ? { ...item, qty: item.qty + 1 }
            : item
        );
      }
      return [...prev, { product, qty: 1 }];
    });
  }, []);

  const removeFromOrder = useCallback((productId: string) => {
    setOrder(prev => {
      const existing = prev.find(item => item.product.id === productId);
      if (existing && existing.qty > 1) {
        return prev.map(item =>
          item.product.id === productId
            ? { ...item, qty: item.qty - 1 }
            : item
        );
      }
      return prev.filter(item => item.product.id !== productId);
    });
  }, []);

  const total = order.reduce((sum, item) => sum + item.product.price * item.qty, 0);
  const itemCount = order.reduce((sum, item) => sum + item.qty, 0);
  const hasComida = order.some(item => item.product.category === comidaCategoryId);

  const handlePay = (method: 'efectivo' | 'transferencia') => {
    const ticketNumber = Date.now() % 100000;
    const sale = {
      id: crypto.randomUUID(),
      items: order,
      total,
      paymentMethod: method,
      timestamp: new Date().toISOString(),
      hasComanda: hasComida,
    };

    saveSale(sale);

    // Imprimir ticket de caja
    const ticketHTML = generateTicketHTML(order, total, method, ticketNumber);
    printTicket(ticketHTML);

    // Si hay comida, imprimir comanda a cocina
    if (hasComida) {
      setTimeout(() => {
        const comandaHTML = generateTicketHTML(order, total, method, ticketNumber, true);
        printTicket(comandaHTML);
      }, 500);
    }

    setLastPayMethod(method);
    setLastHadComanda(hasComida);
    setShowPayment(false);
    setShowConfirm(true);
    setProducts(getProducts());
    setTodayTotals(getTodayTotal());
  };

  const newSale = () => {
    setOrder([]);
    setShowConfirm(false);
    setActiveCategory('favoritos');
  };

  const fmt = (n: number) => '$' + n.toLocaleString('es-AR');

  return (
    <div className="h-screen flex flex-col bg-slate-100">
      {/* Header */}
      <header className="text-white px-6 py-3 flex items-center justify-between shrink-0" style={{ background: '#1a3a2a' }}>
        <div className="flex items-center gap-3">
          <div className="w-7 h-7 rounded" style={{ background: 'repeating-conic-gradient(#faf6ed 0% 25%, transparent 0% 50%) 0 0 / 8px 8px' }} />
          <h1 className="text-xl font-bold tracking-tight flex items-center gap-2">
            <span style={{ fontFamily: "'Playfair Display', Georgia, serif", letterSpacing: '0.02em' }}>LA TRÄCTORÍA</span>
            <span className="text-xs font-medium opacity-60 tracking-wider">SÁNDWICHES &amp; PANCHOS</span>
          </h1>
        </div>
        <div className="flex items-center gap-6 text-sm text-slate-400">
          <div className="hidden md:flex items-center gap-4">
            <span>Caja hoy: <strong className="text-white">{fmt(todayTotals.total)}</strong></span>
            <span className="text-green-400">💵 {fmt(todayTotals.efectivo)}</span>
            <span className="text-blue-400">📱 {fmt(todayTotals.transferencia)}</span>
          </div>
          <Link href="/stock" className="text-slate-400 hover:text-white transition text-sm flex items-center gap-1">
            📦 Stock
          </Link>
        </div>
      </header>

      <div className="flex-1 flex min-h-0">
        {/* Left: Categories + Products */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Category tabs */}
          <div className="flex gap-0 bg-white border-b-2 border-slate-200 px-2 overflow-x-auto shrink-0">
            {categories.map(cat => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`px-4 py-3 text-sm font-semibold whitespace-nowrap border-b-[3px] transition cursor-pointer ${
                  activeCategory === cat.id
                    ? 'text-slate-800 border-blue-600'
                    : 'text-slate-400 border-transparent hover:text-slate-600'
                }`}
              >
                {cat.emoji} {cat.name}
              </button>
            ))}
          </div>

          {/* Products grid */}
          <div className="flex-1 p-4 overflow-y-auto">
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
              {activeCategory === 'favoritos' ? (
                /* Favoritos: botones individuales para acceso rápido */
                filteredProducts.map(product => (
                  <ProductButton key={product.id} product={product} onAdd={addToOrder} />
                ))
              ) : (
                /* Otras categorías: agrupar variantes */
                (() => {
                  const usedIds = new Set<string>();
                  const elements: React.ReactNode[] = [];

                  // Grupos que aplican a esta categoría
                  for (const group of productGroups) {
                    const groupProds = group.productIds
                      .map(id => products.find(p => p.id === id))
                      .filter((p): p is Product => !!p && p.category === activeCategory);
                    if (groupProds.length === 0) continue;

                    elements.push(
                      <div key={group.key} className="bg-white border-2 border-slate-200 rounded-xl p-3 flex flex-col items-center gap-2 min-h-[90px]">
                        <div className="flex items-center gap-1.5">
                          <span className="text-2xl">{group.emoji}</span>
                          <span className="text-sm font-bold text-slate-800">{group.name}</span>
                        </div>
                        <div className="flex flex-wrap gap-1.5 justify-center w-full">
                          {groupProds.map(p => {
                            const idx = group.productIds.indexOf(p.id);
                            const label = group.variantLabels[idx] || p.name;
                            return (
                              <button
                                key={p.id}
                                onClick={() => addToOrder(p)}
                                className="flex-1 min-w-[50px] px-2 py-1.5 bg-slate-100 border border-slate-200 rounded-lg text-xs font-semibold text-slate-800 cursor-pointer hover:border-blue-400 hover:bg-white transition active:scale-93 text-center"
                              >
                                <span className="block leading-tight">{label}</span>
                                <span className="block text-[10px] text-slate-500 font-medium mt-0.5">{fmt(p.price)}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                    groupProds.forEach(p => usedIds.add(p.id));
                  }

                  // Productos individuales (no agrupados)
                  for (const product of filteredProducts) {
                    if (!usedIds.has(product.id)) {
                      elements.push(<ProductButton key={product.id} product={product} onAdd={addToOrder} />);
                    }
                  }

                  return elements;
                })()
              )}
            </div>
          </div>
        </div>

        {/* Right: Order panel */}
        <div className="w-[340px] bg-white border-l-2 border-slate-200 flex flex-col shrink-0">
          <div className="px-5 py-4 border-b border-slate-200">
            <div className="text-base font-bold text-slate-800">Ticket actual</div>
            <div className="text-xs text-slate-400 mt-0.5">{itemCount === 0 ? 'Sin productos' : `${itemCount} productos`}</div>
          </div>

          <div className="flex-1 overflow-y-auto py-2">
            {order.length === 0 ? (
              <div className="px-5 py-10 text-center text-slate-400 text-sm">
                <div className="text-4xl mb-3">🛒</div>
                Tocá un producto para agregarlo
              </div>
            ) : (
              order.map(item => (
                <div key={item.product.id} className="flex items-center px-5 py-2.5 gap-3">
                  <span className="text-xl">{item.product.emoji}</span>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-slate-800 truncate">{item.product.name}</div>
                    <div className="text-xs text-slate-400">{fmt(item.product.price)} c/u</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => removeFromOrder(item.product.id)} className="w-7 h-7 rounded-md border border-slate-200 flex items-center justify-center text-slate-500 hover:bg-slate-50 cursor-pointer" aria-label="Quitar uno">−</button>
                    <span className="text-sm font-semibold w-5 text-center">{item.qty}</span>
                    <button onClick={() => addToOrder(item.product)} className="w-7 h-7 rounded-md border border-slate-200 flex items-center justify-center text-slate-500 hover:bg-slate-50 cursor-pointer" aria-label="Agregar uno">+</button>
                  </div>
                  <span className="text-sm font-semibold text-slate-800 min-w-[60px] text-right">
                    {fmt(item.product.price * item.qty)}
                  </span>
                </div>
              ))
            )}
          </div>

          <div className="border-t-2 border-slate-200 px-5 py-4">
            <div className="flex justify-between items-center mb-4">
              <span className="text-lg font-bold text-slate-800">TOTAL</span>
              <span className="text-2xl font-bold text-slate-800">{fmt(total)}</span>
            </div>
            <button
              onClick={() => order.length > 0 && setShowPayment(true)}
              className={`w-full py-4 rounded-xl text-lg font-bold transition cursor-pointer ${
                order.length > 0
                  ? 'bg-green-600 text-white hover:bg-green-700 active:scale-[0.98]'
                  : 'bg-slate-300 text-white cursor-not-allowed'
              }`}
            >
              COBRAR
            </button>
          </div>
        </div>
      </div>

      {/* Payment modal */}
      {showPayment && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-10 w-[480px] text-center">
            <h2 className="text-2xl font-bold text-slate-800 mb-2">¿Cómo paga?</h2>
            <div className="text-3xl font-bold text-slate-900 mb-8">{fmt(total)}</div>
            <div className="flex gap-4">
              <button onClick={() => handlePay('efectivo')} className="flex-1 py-6 bg-green-600 text-white rounded-2xl cursor-pointer hover:bg-green-700 transition flex flex-col items-center gap-2">
                <span className="text-4xl">💵</span>
                <span className="text-xl font-bold">Efectivo</span>
              </button>
              <button onClick={() => handlePay('transferencia')} className="flex-1 py-6 bg-blue-600 text-white rounded-2xl cursor-pointer hover:bg-blue-700 transition flex flex-col items-center gap-2">
                <span className="text-4xl">📱</span>
                <span className="text-xl font-bold">Transferencia</span>
              </button>
            </div>
            <button onClick={() => setShowPayment(false)} className="mt-5 px-8 py-3 bg-slate-100 rounded-xl text-slate-500 cursor-pointer hover:bg-slate-200 transition font-medium">
              Cancelar
            </button>
          </div>
        </div>
      )}

      {/* Confirmation modal */}
      {showConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-12 w-[400px] text-center">
            <div className="text-6xl mb-4">✅</div>
            <h2 className="text-2xl font-bold text-slate-800 mb-2">
              {lastPayMethod === 'efectivo' ? 'Efectivo' : 'Transferencia'}
            </h2>
            <p className="text-base text-slate-500 mb-6">
              {lastHadComanda ? 'Ticket impreso + comanda a cocina' : 'Ticket impreso'}
            </p>
            <button onClick={newSale} className="px-12 py-4 bg-slate-800 text-white rounded-xl text-lg font-bold cursor-pointer hover:bg-slate-900 transition">
              Nueva venta
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function ProductButton({ product, onAdd }: { product: Product; onAdd: (p: Product) => void }) {
  const fmt = (n: number) => '$' + n.toLocaleString('es-AR');
  return (
    <button
      onClick={() => onAdd(product)}
      className="bg-white border-2 border-slate-200 rounded-xl p-4 cursor-pointer flex flex-col items-center gap-2 hover:border-blue-400 hover:shadow-md transition active:scale-95 min-h-[100px]"
    >
      <span className="text-3xl">{product.emoji}</span>
      <span className="text-sm font-semibold text-slate-800 text-center leading-tight">{product.name}</span>
      <span className="text-sm text-slate-500">{fmt(product.price)}</span>
      {product.stock !== null && (
        <span className={`text-xs ${product.stock < 5 ? 'text-red-600 font-bold' : 'text-slate-400'}`}>
          Stock: {product.stock}
        </span>
      )}
    </button>
  );
}
