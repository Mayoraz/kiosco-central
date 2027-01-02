'use client';

import { useState, useEffect, useCallback } from 'react';
import { categories, favoritosIds, comidaCategoryId, productGroups, groupedProductIds, BRANDS } from '@/lib/data';
import type { Product } from '@/lib/data';
import type { OrderItem } from '@/lib/store';
import { getProducts, saveSale, getTodayTotal } from '@/lib/store';
import { smartPrint } from '@/lib/escpos';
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
  const [mode, setMode] = useState<'home' | 'kiosco' | 'comidas' | null>(null);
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

  const handlePay = async (method: 'efectivo' | 'transferencia') => {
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

    // Impresión: intenta WebUSB (Hasar 181), fallback a window.print()
    smartPrint(order, total, method, ticketNumber, hasComida);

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
    setMode(null);
    setActiveCategory('favoritos');
  };

  const enterMode = (m: 'kiosco' | 'comidas') => {
    setMode(m);
    setActiveCategory(m === 'comidas' ? 'comidas' : 'favoritos');
  };

  const fmt = (n: number) => '$' + n.toLocaleString('es-AR');

  // ─── PANTALLA DE INICIO ───
  if (!mode) {
    return (
      <div className="h-screen flex flex-col" style={{ background: 'var(--surface)' }}>
        <header
          className="shrink-0 px-8 flex items-center justify-center"
          style={{
            background: 'linear-gradient(135deg, #1a2e1f 0%, #243d2c 100%)',
            height: '72px',
            borderBottom: '3px solid var(--brand-accent)',
          }}
        >
          <div className="flex items-center gap-4">
            <div
              className="w-10 h-10 rounded-lg flex items-center justify-center text-lg font-black"
              style={{ background: 'var(--brand-accent)', color: 'var(--brand-dark)' }}
            >
              T
            </div>
            <div>
              <h1 className="text-xl font-extrabold tracking-wide text-white leading-none" style={{ letterSpacing: '0.08em' }}>
                LA TRÄCTORÍA
              </h1>
              <span className="text-[11px] font-medium tracking-widest uppercase leading-none" style={{ color: 'var(--brand-accent-light)', opacity: 0.8 }}>
                Sándwiches &amp; Panchos
              </span>
            </div>
          </div>
        </header>
        <div className="flex-1 flex min-h-0">
          <button
            onClick={() => enterMode('kiosco')}
            className="flex-1 flex flex-col items-center justify-center gap-6 cursor-pointer transition hover:opacity-90 active:scale-[0.98]"
            style={{ background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)' }}
          >
            <span className="text-7xl">🏪</span>
            <span className="text-3xl font-extrabold" style={{ color: 'var(--text-primary)' }}>Kiosco</span>
            <span className="text-sm font-medium" style={{ color: 'var(--text-muted)' }}>Bebidas · Galletitas · Helados · Yerbas</span>
          </button>
          <div className="w-px" style={{ background: 'var(--border)' }} />
          <button
            onClick={() => enterMode('comidas')}
            className="flex-1 flex flex-col items-center justify-center gap-6 cursor-pointer transition hover:opacity-90 active:scale-[0.98]"
            style={{ background: 'linear-gradient(135deg, #fef7ed 0%, #fed7aa 100%)' }}
          >
            <span className="text-7xl">🌭</span>
            <span className="text-3xl font-extrabold" style={{ color: 'var(--text-primary)' }}>Panchos &amp; Pizzas</span>
            <span className="text-sm font-medium" style={{ color: 'var(--text-muted)' }}>Pancho Alemán · Pizza · Comidas</span>
          </button>
        </div>
      </div>
    );
  }

  // Filtrar categorías según el modo
  const visibleCategories = mode === 'comidas'
    ? categories.filter(c => c.id === 'comidas')
    : categories.filter(c => c.id !== 'comidas');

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
          {/* Botón volver */}
          <button
            onClick={() => { if (order.length === 0) setMode(null); }}
            className="w-10 h-10 rounded-lg flex items-center justify-center text-lg cursor-pointer transition active:scale-90"
            style={{
              background: order.length > 0 ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.1)',
              color: order.length > 0 ? 'rgba(255,255,255,0.3)' : 'var(--brand-accent-light)',
            }}
            title={order.length > 0 ? 'Vaciá el ticket para volver' : 'Volver al inicio'}
          >
            ←
          </button>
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
                <span className="text-[10px] uppercase tracking-wider text-green-400/70">Efectivo</span>
                <span className="text-sm font-semibold text-green-400 tabular-nums">{fmt(todayTotals.efectivo)}</span>
              </div>
              <div className="flex flex-col items-center">
                <span className="text-[10px] uppercase tracking-wider text-blue-400/70">Electrónico</span>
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
            {visibleCategories.map(cat => (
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
          <div className="flex-1 p-4 overflow-y-auto">
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 auto-rows-fr" style={{ minHeight: '100%' }}>
              {(() => {
                  const usedIds = new Set<string>();
                  const elements: React.ReactNode[] = [];
                  const isFav = activeCategory === 'favoritos';

                  for (const group of productGroups) {
                    const groupProds = group.productIds
                      .map(id => products.find(p => p.id === id))
                      .filter((p): p is Product => !!p && (isFav ? favoritosIds.includes(p.id) : p.category === activeCategory));
                    if (groupProds.length === 0) continue;

                    const firstBrand = groupProds[0]?.brand;
                    const brand = firstBrand ? BRANDS[firstBrand] : null;

                    elements.push(
                      <div
                        key={group.key}
                        className="rounded-xl p-3 flex flex-col gap-2"
                        style={{
                          background: 'var(--card)',
                          border: '1px solid var(--border)',
                          borderLeft: brand ? `4px solid ${brand.bg}` : '4px solid var(--border)',
                        }}
                        data-category={groupProds[0]?.category}
                      >
                        <div className="flex items-center gap-2">
                          {brand && (
                            <div
                              className="rounded px-2.5 py-1 font-black text-sm tracking-tight"
                              style={{ background: brand.bg, color: brand.text }}
                            >
                              {brand.short || brand.name}
                            </div>
                          )}
                        </div>
                        <div className="flex flex-col gap-1.5 flex-1">
                          {groupProds.map(p => {
                            const idx = group.productIds.indexOf(p.id);
                            const label = group.variantLabels[idx] || p.name;
                            return (
                              <button
                                key={p.id}
                                onClick={() => addToOrder(p)}
                                className="px-2 py-2 rounded-lg text-xs font-semibold cursor-pointer transition active:scale-95 text-center"
                                style={{
                                  background: 'var(--surface-warm)',
                                  border: '1px solid var(--border)',
                                  color: 'var(--text-primary)',
                                }}
                              >
                                {label} <span className="font-medium" style={{ color: 'var(--text-muted)' }}>{fmt(p.price)}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                    groupProds.forEach(p => usedIds.add(p.id));
                  }

                  for (const product of filteredProducts) {
                    if (!usedIds.has(product.id) && !groupedProductIds.has(product.id)) {
                      elements.push(
                        <ProductCard
                          key={product.id}
                          product={product}
                          onAdd={addToOrder}
                          accentClass={catColors[isFav ? product.category : activeCategory] || catColors.varios}
                        />
                      );
                    }
                  }

                  return elements;
                })()}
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
          <div className="px-5 py-4 flex items-center justify-between" style={{ borderBottom: '1px solid var(--border)' }}>
            <div>
              <div className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>
                Ticket actual
              </div>
              <div className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                {itemCount === 0 ? 'Sin productos' : `${itemCount} producto${itemCount !== 1 ? 's' : ''}`}
              </div>
            </div>
            {order.length > 0 && (
              <button
                onClick={() => setOrder([])}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition active:scale-95"
                style={{ background: '#fee2e2', color: '#991b1b' }}
              >
                Vaciar
              </button>
            )}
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
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => removeFromOrder(item.product.id)}
                      className="w-11 h-11 rounded-xl flex items-center justify-center text-lg font-bold cursor-pointer transition active:scale-90"
                      style={{ background: '#fef2f2', border: '1px solid #fecaca', color: '#dc2626' }}
                      aria-label="Quitar uno"
                    >
                      −
                    </button>
                    <span className="text-sm font-bold w-7 text-center tabular-nums" style={{ color: 'var(--text-primary)' }}>
                      {item.qty}
                    </span>
                    <button
                      onClick={() => addToOrder(item.product)}
                      className="w-11 h-11 rounded-xl flex items-center justify-center text-lg font-bold cursor-pointer transition active:scale-90"
                      style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', color: '#16a34a' }}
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
      className={`rounded-xl p-3 cursor-pointer flex flex-col justify-between gap-1.5 transition active:scale-95 text-left`}
      style={{
        background: 'var(--card)',
        border: '1px solid var(--border)',
        borderLeft: product.brand && BRANDS[product.brand] ? `4px solid ${BRANDS[product.brand].bg}` : '4px solid var(--border)',
      }}
    >
      <div className="flex items-center gap-2">
        {product.brand && BRANDS[product.brand] ? (
          <div
            className="rounded px-2.5 py-1 font-black text-sm tracking-tight"
            style={{
              background: BRANDS[product.brand].bg,
              color: BRANDS[product.brand].text,
            }}
          >
            {BRANDS[product.brand].short || BRANDS[product.brand].name}
          </div>
        ) : null}
        {product.stock !== null && (
          <span
            className="text-xs font-semibold ml-auto"
            style={{ color: product.stock < 5 ? '#dc2626' : 'var(--text-muted)' }}
          >
            {product.stock}u
          </span>
        )}
      </div>
      <span className="text-sm font-bold leading-tight flex-1" style={{ color: 'var(--text-primary)' }}>
        {product.name}
      </span>
      <div className="flex items-end justify-between w-full">
        <span className="text-base font-extrabold tabular-nums" style={{ color: 'var(--text-primary)' }}>
          {fmt(product.price)}
        </span>
      </div>
    </button>
  );
}
