'use client';

import { useState, useEffect, useCallback } from 'react';
import { categories, favoritosIds, comidaCategoryId, productGroups, BRANDS } from '@/lib/data';
import type { Product } from '@/lib/data';
import type { OrderItem } from '@/lib/store';
import { getProducts, saveSale, getTodayTotal } from '@/lib/store';
import { generateTicketHTML, printTicket } from '@/lib/ticket';
import Link from 'next/link';

// Category color mapping
const catColors: Record<string, string> = {
  favoritos: 'cat-accent-favoritos',
  gaseosas: 'cat-accent-gaseosas',
  kiosco: 'cat-accent-kiosco',
  cafes: 'cat-accent-cafes',
  comidas: 'cat-accent-comidas',
  varios: 'cat-accent-varios',
};

const catPillColors: Record<string, string> = {
  favoritos: 'cat-pill-favoritos',
  gaseosas: 'cat-pill-gaseosas',
  kiosco: 'cat-pill-kiosco',
  cafes: 'cat-pill-cafes',
  comidas: 'cat-pill-comidas',
  varios: 'cat-pill-varios',
};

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
    const ticketHTML = generateTicketHTML(order, total, method, ticketNumber);
    printTicket(ticketHTML);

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
    <div className="h-screen flex flex-col" style={{ background: 'var(--surface)' }}>
      {/* ─── HEADER ─── */}
      <header
        className="shrink-0 px-8 flex items-center justify-between"
        style={{
          background: 'linear-gradient(135deg, #1a2e1f 0%, #243d2c 100%)',
          height: '72px',
          borderBottom: '3px solid var(--brand-accent)',
        }}
      >
        <div className="flex items-center gap-4">
          {/* Brand mark */}
          <div
            className="w-10 h-10 rounded-lg flex items-center justify-center text-lg font-black"
            style={{ background: 'var(--brand-accent)', color: 'var(--brand-dark)' }}
          >
            T
          </div>
          <div>
            <h1
              className="text-xl font-extrabold tracking-wide text-white leading-none"
              style={{ letterSpacing: '0.08em' }}
            >
              LA TRÄCTORÍA
            </h1>
            <span
              className="text-[11px] font-medium tracking-widest uppercase leading-none"
              style={{ color: 'var(--brand-accent-light)', opacity: 0.8 }}
            >
              Sándwiches &amp; Panchos
            </span>
          </div>
        </div>
        <div className="flex items-center gap-8">
          <div className="hidden md:flex items-center gap-5 text-sm">
            <div className="flex flex-col items-end">
              <span className="text-[11px] uppercase tracking-wider" style={{ color: 'var(--brand-accent-light)', opacity: 0.6 }}>Caja hoy</span>
              <span className="text-lg font-bold text-white tabular-nums">{fmt(todayTotals.total)}</span>
            </div>
            <div className="w-px h-8" style={{ background: 'rgba(255,255,255,0.15)' }} />
            <div className="flex gap-4">
              <div className="flex flex-col items-center">
                <span className="text-[10px] uppercase tracking-wider text-green-400/70">Efvo</span>
                <span className="text-sm font-semibold text-green-400 tabular-nums">{fmt(todayTotals.efectivo)}</span>
              </div>
              <div className="flex flex-col items-center">
                <span className="text-[10px] uppercase tracking-wider text-blue-400/70">Transf</span>
                <span className="text-sm font-semibold text-blue-400 tabular-nums">{fmt(todayTotals.transferencia)}</span>
              </div>
            </div>
          </div>
          <Link
            href="/stock"
            className="px-4 py-2 rounded-lg text-sm font-semibold transition"
            style={{
              background: 'rgba(255,255,255,0.1)',
              color: 'var(--brand-accent-light)',
            }}
          >
            Stock
          </Link>
        </div>
      </header>

      <div className="flex-1 flex min-h-0">
        {/* ─── LEFT: Categories + Products ─── */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Category pills */}
          <div
            className="flex gap-2 px-5 py-3 overflow-x-auto shrink-0"
            style={{ background: 'var(--surface-warm)', borderBottom: '1px solid var(--border)' }}
          >
            {categories.map(cat => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`px-5 py-2.5 text-sm font-bold whitespace-nowrap rounded-full transition cursor-pointer ${
                  activeCategory === cat.id
                    ? catPillColors[cat.id] || 'bg-slate-200 text-slate-800'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-secondary)] hover:bg-white/60'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          {/* Products grid */}
          <div className="flex-1 p-5 overflow-y-auto">
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
              {activeCategory === 'favoritos' ? (
                filteredProducts.map(product => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onAdd={addToOrder}
                    accentClass={catColors[product.category] || catColors.varios}
                  />
                ))
              ) : (
                (() => {
                  const usedIds = new Set<string>();
                  const elements: React.ReactNode[] = [];

                  for (const group of productGroups) {
                    const groupProds = group.productIds
                      .map(id => products.find(p => p.id === id))
                      .filter((p): p is Product => !!p && p.category === activeCategory);
                    if (groupProds.length === 0) continue;

                    elements.push(
                      <div
                        key={group.key}
                        className="rounded-xl p-4 flex flex-col gap-3 border-l-4"
                        style={{
                          background: 'var(--card)',
                          border: '1px solid var(--border)',
                          borderLeft: '4px solid',
                        }}
                        // Apply category accent via the first product's category
                        data-category={groupProds[0]?.category}
                      >
                        {(() => {
                          const firstBrand = groupProds[0]?.brand;
                          const brand = firstBrand ? BRANDS[firstBrand] : null;
                          return brand ? (
                            <div
                              className="rounded-lg px-3 py-1.5 text-center font-black text-[13px] tracking-tight self-start"
                              style={{ background: brand.bg, color: brand.text }}
                            >
                              {brand.short || brand.name}
                            </div>
                          ) : null;
                        })()}
                        <span className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                          {group.name}
                        </span>
                        <div className="flex flex-wrap gap-2">
                          {groupProds.map(p => {
                            const idx = group.productIds.indexOf(p.id);
                            const label = group.variantLabels[idx] || p.name;
                            return (
                              <button
                                key={p.id}
                                onClick={() => addToOrder(p)}
                                className="flex-1 min-w-[60px] px-3 py-2 rounded-lg text-xs font-semibold cursor-pointer transition active:scale-95"
                                style={{
                                  background: 'var(--surface-warm)',
                                  border: '1px solid var(--border)',
                                  color: 'var(--text-primary)',
                                }}
                              >
                                <span className="block leading-tight">{label}</span>
                                <span className="block text-[10px] font-medium mt-0.5" style={{ color: 'var(--text-muted)' }}>
                                  {fmt(p.price)}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                    groupProds.forEach(p => usedIds.add(p.id));
                  }

                  for (const product of filteredProducts) {
                    if (!usedIds.has(product.id)) {
                      elements.push(
                        <ProductCard
                          key={product.id}
                          product={product}
                          onAdd={addToOrder}
                          accentClass={catColors[activeCategory] || catColors.varios}
                        />
                      );
                    }
                  }

                  return elements;
                })()
              )}
            </div>
          </div>
        </div>

        {/* ─── RIGHT: Order panel ─── */}
        <div
          className="w-[340px] flex flex-col shrink-0"
          style={{
            background: 'var(--card)',
            borderLeft: '2px solid var(--border)',
          }}
        >
          <div className="px-6 py-5" style={{ borderBottom: '1px solid var(--border)' }}>
            <div className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>
              Ticket actual
            </div>
            <div className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
              {itemCount === 0 ? 'Sin productos' : `${itemCount} producto${itemCount !== 1 ? 's' : ''}`}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto py-2">
            {order.length === 0 ? (
              <div className="px-6 py-16 text-center" style={{ color: 'var(--text-muted)' }}>
                <div className="text-5xl mb-4 opacity-30">‹ ›</div>
                <span className="text-sm">Tocá un producto para agregarlo</span>
              </div>
            ) : (
              order.map(item => (
                <div key={item.product.id} className="flex items-center px-6 py-3 gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold truncate" style={{ color: 'var(--text-primary)' }}>
                      {item.product.name}
                    </div>
                    <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
                      {fmt(item.product.price)} c/u
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => removeFromOrder(item.product.id)}
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-base cursor-pointer transition"
                      style={{ border: '1px solid var(--border)', color: 'var(--text-secondary)' }}
                      aria-label="Quitar uno"
                    >
                      −
                    </button>
                    <span className="text-sm font-bold w-6 text-center tabular-nums" style={{ color: 'var(--text-primary)' }}>
                      {item.qty}
                    </span>
                    <button
                      onClick={() => addToOrder(item.product)}
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-base cursor-pointer transition"
                      style={{ border: '1px solid var(--border)', color: 'var(--text-secondary)' }}
                      aria-label="Agregar uno"
                    >
                      +
                    </button>
                  </div>
                  <span className="text-sm font-bold min-w-[65px] text-right tabular-nums" style={{ color: 'var(--text-primary)' }}>
                    {fmt(item.product.price * item.qty)}
                  </span>
                </div>
              ))
            )}
          </div>

          <div className="px-6 py-5" style={{ borderTop: '2px solid var(--border)' }}>
            <div className="flex justify-between items-center mb-5">
              <span className="text-sm font-bold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>
                Total
              </span>
              <span className="text-3xl font-extrabold tabular-nums" style={{ color: 'var(--text-primary)' }}>
                {fmt(total)}
              </span>
            </div>
            <button
              onClick={() => order.length > 0 && setShowPayment(true)}
              className="w-full py-4 rounded-xl text-base font-bold uppercase tracking-wider transition cursor-pointer"
              style={{
                background: order.length > 0
                  ? 'var(--brand-green)'
                  : 'var(--border)',
                color: order.length > 0 ? 'white' : 'var(--text-muted)',
                letterSpacing: '0.1em',
              }}
            >
              Cobrar
            </button>
          </div>
        </div>
      </div>

      {/* ─── Payment modal ─── */}
      {showPayment && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 backdrop-blur-sm">
          <div className="rounded-2xl p-10 w-[460px] text-center" style={{ background: 'var(--card)' }}>
            <h2 className="text-lg font-bold uppercase tracking-wider mb-2" style={{ color: 'var(--text-secondary)' }}>
              ¿Cómo paga?
            </h2>
            <div className="text-4xl font-extrabold mb-8 tabular-nums" style={{ color: 'var(--text-primary)' }}>
              {fmt(total)}
            </div>
            <div className="flex gap-4">
              <button
                onClick={() => handlePay('efectivo')}
                className="flex-1 py-7 rounded-2xl cursor-pointer transition flex flex-col items-center gap-3 text-white"
                style={{ background: 'var(--brand-green)' }}
              >
                <span className="text-2xl font-extrabold">$</span>
                <span className="text-lg font-bold">Efectivo</span>
              </button>
              <button
                onClick={() => handlePay('transferencia')}
                className="flex-1 py-7 bg-blue-600 text-white rounded-2xl cursor-pointer hover:bg-blue-700 transition flex flex-col items-center gap-3"
              >
                <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
                </svg>
                <span className="text-lg font-bold">Transferencia</span>
              </button>
            </div>
            <button
              onClick={() => setShowPayment(false)}
              className="mt-6 px-8 py-3 rounded-xl text-sm font-semibold cursor-pointer transition"
              style={{ background: 'var(--surface-warm)', color: 'var(--text-secondary)' }}
            >
              Cancelar
            </button>
          </div>
        </div>
      )}

      {/* ─── Confirmation modal ─── */}
      {showConfirm && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 backdrop-blur-sm">
          <div className="rounded-2xl p-12 w-[400px] text-center" style={{ background: 'var(--card)' }}>
            <div
              className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-5"
              style={{ background: 'var(--brand-green)' }}
            >
              <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="text-xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>
              {lastPayMethod === 'efectivo' ? 'Efectivo' : 'Transferencia'}
            </h2>
            <p className="text-sm mb-8" style={{ color: 'var(--text-muted)' }}>
              {lastHadComanda ? 'Ticket impreso + comanda a cocina' : 'Ticket impreso'}
            </p>
            <button
              onClick={newSale}
              className="px-10 py-4 text-white rounded-xl text-base font-bold cursor-pointer transition"
              style={{ background: 'var(--brand-dark)' }}
            >
              Nueva venta
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function ProductCard({ product, onAdd, accentClass }: {
  product: Product;
  onAdd: (p: Product) => void;
  accentClass: string;
}) {
  const fmt = (n: number) => '$' + n.toLocaleString('es-AR');
  return (
    <button
      onClick={() => onAdd(product)}
      className={`rounded-xl p-4 cursor-pointer flex flex-col justify-between gap-2 transition active:scale-95 min-h-[100px] border-l-4 text-left ${accentClass}`}
      style={{
        background: 'var(--card)',
        border: '1px solid var(--border)',
        borderLeftWidth: '4px',
        boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
      }}
    >
      {product.brand && BRANDS[product.brand] ? (
        <div
          className="rounded-lg px-3 py-1.5 text-center font-black text-[13px] tracking-tight self-start"
          style={{
            background: BRANDS[product.brand].bg,
            color: BRANDS[product.brand].text,
          }}
        >
          {BRANDS[product.brand].short || BRANDS[product.brand].name}
        </div>
      ) : null}
      <span className="text-[15px] font-bold leading-tight" style={{ color: 'var(--text-primary)' }}>
        {product.name}
      </span>
      <div className="flex items-end justify-between w-full">
        <span className="text-lg font-extrabold tabular-nums" style={{ color: 'var(--text-primary)' }}>
          {fmt(product.price)}
        </span>
        {product.stock !== null && (
          <span
            className="text-[11px] font-semibold"
            style={{ color: product.stock < 5 ? '#dc2626' : 'var(--text-muted)' }}
          >
            {product.stock} u.
          </span>
        )}
      </div>
    </button>
  );
}
