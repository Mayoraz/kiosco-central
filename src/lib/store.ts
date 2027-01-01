// Store simple con localStorage — después se migra a Vercel Postgres
import { Product, initialProducts } from './data';

export interface OrderItem {
  product: Product;
  qty: number;
}

export interface Sale {
  id: string;
  items: OrderItem[];
  total: number;
  paymentMethod: 'efectivo' | 'transferencia';
  timestamp: string;
  hasComanda: boolean;
}

const PRODUCTS_KEY = 'kiosco_products';
const PRODUCTS_VERSION_KEY = 'kiosco_products_version';
const SALES_KEY = 'kiosco_sales';

// Incrementar cada vez que se actualicen los productos iniciales
const CURRENT_PRODUCTS_VERSION = 2;

export function getProducts(): Product[] {
  if (typeof window === 'undefined') return initialProducts;
  const storedVersion = localStorage.getItem(PRODUCTS_VERSION_KEY);
  const stored = localStorage.getItem(PRODUCTS_KEY);
  // Si la versión cambió o no hay datos, recargar desde los iniciales
  if (!stored || storedVersion !== String(CURRENT_PRODUCTS_VERSION)) {
    localStorage.setItem(PRODUCTS_KEY, JSON.stringify(initialProducts));
    localStorage.setItem(PRODUCTS_VERSION_KEY, String(CURRENT_PRODUCTS_VERSION));
    return initialProducts;
  }
  return JSON.parse(stored);
}

export function saveProducts(products: Product[]) {
  localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));
}

export function updateProductStock(productId: string, delta: number) {
  const products = getProducts();
  const idx = products.findIndex(p => p.id === productId);
  if (idx !== -1 && products[idx].stock !== null) {
    products[idx].stock = Math.max(0, (products[idx].stock ?? 0) + delta);
    saveProducts(products);
  }
  return products;
}

export function addStockToProduct(productId: string, quantity: number) {
  return updateProductStock(productId, quantity);
}

export function getSales(): Sale[] {
  if (typeof window === 'undefined') return [];
  const stored = localStorage.getItem(SALES_KEY);
  return stored ? JSON.parse(stored) : [];
}

export function saveSale(sale: Sale) {
  const sales = getSales();
  sales.push(sale);
  localStorage.setItem(SALES_KEY, JSON.stringify(sales));

  // Descontar stock
  for (const item of sale.items) {
    if (item.product.stock !== null) {
      updateProductStock(item.product.id, -item.qty);
    }
  }
}

export function getTodaySales(): Sale[] {
  const today = new Date().toISOString().split('T')[0];
  return getSales().filter(s => s.timestamp.startsWith(today));
}

export function getTodayTotal(): { efectivo: number; transferencia: number; total: number } {
  const sales = getTodaySales();
  const efectivo = sales.filter(s => s.paymentMethod === 'efectivo').reduce((sum, s) => sum + s.total, 0);
  const transferencia = sales.filter(s => s.paymentMethod === 'transferencia').reduce((sum, s) => sum + s.total, 0);
  return { efectivo, transferencia, total: efectivo + transferencia };
}

export function resetProducts() {
  localStorage.setItem(PRODUCTS_KEY, JSON.stringify(initialProducts));
}
