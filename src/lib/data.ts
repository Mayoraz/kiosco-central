// Base de datos de productos del Kiosco Central de la Isla
// Datos reales cargados en Fudo el 31/12/2026

export interface Product {
  id: string;
  name: string;
  price: number;
  cost: number | null;
  category: string;
  subcategory?: string;
  stock: number | null; // null = sin control de stock (comidas hechas al momento)
  emoji: string;
  brand?: string;  // key de BRANDS para mostrar badge de marca
}

// Marcas con colores reales para badges en la interfaz
export interface Brand {
  name: string;
  bg: string;       // color de fondo
  text: string;     // color de texto
  short?: string;   // texto corto para el badge (si difiere del name)
}

export const BRANDS: Record<string, Brand> = {
  'coca-cola':    { name: 'Coca-Cola',     bg: '#d12b2b', text: '#fff', short: 'Coca-Cola' },
  'coca-zero':    { name: 'Coca Zero',     bg: '#1a1a1a', text: '#fff', short: 'Coca Zero' },
  'sprite':       { name: 'Sprite',        bg: '#006e3a', text: '#fff' },
  'fanta':        { name: 'Fanta',         bg: '#f58220', text: '#fff' },
  'aquarius':     { name: 'Aquarius',      bg: '#00a0df', text: '#fff' },
  'powerade':     { name: 'Powerade',      bg: '#003da5', text: '#fff' },
  'cepita':       { name: 'Cepita',        bg: '#f7941d', text: '#fff' },
  'tang':         { name: 'Tang',          bg: '#ff6600', text: '#fff' },
  'arcor':        { name: 'Arcor',         bg: '#e30613', text: '#fff' },
  'helados':      { name: 'Helados',      bg: '#4fc3f7', text: '#fff' },
  'yerbas':       { name: 'Yerbas',       bg: '#2e7d32', text: '#fff' },
  'taragui':      { name: 'Taragüi',      bg: '#006838', text: '#fff' },
  'mananita':     { name: 'Mañanita',     bg: '#8dc63f', text: '#fff' },
  'nobleza':      { name: 'Nobleza Gaucha', bg: '#5c2d91', text: '#fff', short: 'Nobleza' },
  'rei-verde':    { name: 'Rei Verde',     bg: '#a0c850', text: '#333' },
  'uruguai':      { name: 'Uruguai',       bg: '#0066b2', text: '#fff' },
  'dolce-gusto':  { name: 'Dolce Gusto',   bg: '#8b1a2b', text: '#fff', short: 'Dolce Gusto' },
  'kesitas':      { name: 'Kesitas',       bg: '#d4a843', text: '#fff' },
  'rex':          { name: 'Rex',           bg: '#cc3333', text: '#fff' },
  'alem':         { name: 'Alem',          bg: '#b5892e', text: '#fff' },
  'bagley':       { name: 'Bagley',        bg: '#2e5c9a', text: '#fff' },
  'satur':        { name: 'Satur',         bg: '#d4a843', text: '#fff' },
  'trio':         { name: 'Trio',          bg: '#8b5e3c', text: '#fff' },
};

export interface Category {
  id: string;
  name: string;
  emoji: string;
  subcategories?: string[];
}

export const categories: Category[] = [
  { id: 'favoritos', name: 'Más vendidos', emoji: '⭐' },
  { id: 'gaseosas', name: 'Gaseosas', emoji: '🥤' },
  { id: 'kiosco', name: 'Kiosco', emoji: '🏪' },
  { id: 'cafes', name: 'Cafés', emoji: '☕' },
  { id: 'comidas', name: 'Comidas', emoji: '🌭' },
  { id: 'varios', name: 'Varios', emoji: '📦' },
];

export const initialProducts: Product[] = [
  // Gaseosas
  { id: 'coca-500', name: 'Coca-Cola 500ml', price: 1500, cost: null, category: 'gaseosas', stock: 4, emoji: '🥤', brand: 'coca-cola' },
  { id: 'coca-500-zero', name: 'Coca-Cola Zero 500ml', price: 1500, cost: null, category: 'gaseosas', stock: 24, emoji: '🥤', brand: 'coca-zero' },
  { id: 'coca-15', name: 'Coca-Cola 1.5L', price: 3000, cost: null, category: 'gaseosas', stock: 4, emoji: '🥤', brand: 'coca-cola' },
  { id: 'coca-15-zero', name: 'Coca-Cola Zero 1.5L', price: 3000, cost: null, category: 'gaseosas', stock: 6, emoji: '🥤', brand: 'coca-zero' },
  { id: 'sprite-500', name: 'Sprite 500ml', price: 1500, cost: null, category: 'gaseosas', stock: null, emoji: '🥤', brand: 'sprite' },
  { id: 'sprite-15', name: 'Sprite 1.5L', price: 3000, cost: null, category: 'gaseosas', stock: 12, emoji: '🥤', brand: 'sprite' },
  { id: 'fanta-500', name: 'Fanta 500ml', price: 1500, cost: null, category: 'gaseosas', stock: 12, emoji: '🍊', brand: 'fanta' },

  // Aquarius
  { id: 'aquarius-15-pera', name: 'Aquarius Pera 1.5L', price: 3000, cost: null, category: 'gaseosas', stock: 3, emoji: '🥤', brand: 'aquarius' },
  { id: 'aquarius-15-uva', name: 'Aquarius Uva Verde 1.5L', price: 3000, cost: null, category: 'gaseosas', stock: 3, emoji: '🥤', brand: 'aquarius' },
  { id: 'aquarius-15-naranja', name: 'Aquarius Naranja 1.5L', price: 3000, cost: null, category: 'gaseosas', stock: 3, emoji: '🥤', brand: 'aquarius' },
  { id: 'aquarius-15-manzana', name: 'Aquarius Manzana 1.5L', price: 3000, cost: null, category: 'gaseosas', stock: 2, emoji: '🥤', brand: 'aquarius' },
  { id: 'aquarius-500-naranja', name: 'Aquarius Naranja 500ml', price: 1500, cost: null, category: 'gaseosas', stock: 6, emoji: '🥤', brand: 'aquarius' },
  { id: 'aquarius-500-uva', name: 'Aquarius Uva 500ml', price: 1500, cost: null, category: 'gaseosas', stock: 6, emoji: '🥤', brand: 'aquarius' },
  { id: 'aquarius-500-pomelo', name: 'Aquarius Pomelo 500ml', price: 1500, cost: null, category: 'gaseosas', stock: 1, emoji: '🥤', brand: 'aquarius' },
  { id: 'aquarius-500-limonada', name: 'Aquarius Limonada 500ml', price: 1500, cost: null, category: 'gaseosas', stock: 2, emoji: '🥤', brand: 'aquarius' },
  { id: 'aquarius-500-pera', name: 'Aquarius Pera 500ml', price: 1500, cost: null, category: 'gaseosas', stock: 6, emoji: '🥤', brand: 'aquarius' },

  // Powerade
  { id: 'powerade-manzana', name: 'Powerade Manzana 500ml', price: 2000, cost: null, category: 'gaseosas', stock: 4, emoji: '⚡', brand: 'powerade' },
  { id: 'powerade-uva', name: 'Powerade Uva 500ml', price: 2000, cost: null, category: 'gaseosas', stock: 3, emoji: '⚡', brand: 'powerade' },
  { id: 'powerade-naranja', name: 'Powerade Naranja 500ml', price: 2000, cost: null, category: 'gaseosas', stock: 3, emoji: '⚡', brand: 'powerade' },
  { id: 'powerade-blast', name: 'Powerade Blast 500ml', price: 2000, cost: null, category: 'gaseosas', stock: 5, emoji: '⚡', brand: 'powerade' },
  { id: 'powerade-tropical', name: 'Powerade Tropical 500ml', price: 2000, cost: null, category: 'gaseosas', stock: 4, emoji: '⚡', brand: 'powerade' },

  // Aguas y Jugos (dentro de Gaseosas)
  { id: 'cepita-naranja', name: 'Cepita Naranja 1L', price: 2500, cost: null, category: 'gaseosas', stock: 3, emoji: '🧃', brand: 'cepita' },
  { id: 'cepita-manzana', name: 'Cepita Manzana 1L', price: 2500, cost: null, category: 'gaseosas', stock: 4, emoji: '🧃', brand: 'cepita' },
  { id: 'tang-multifruta', name: 'Jugo Tang Multifruta', price: 1000, cost: 304.53, category: 'kiosco', stock: 12, emoji: '🧃', brand: 'tang' },
  { id: 'tang-anana', name: 'Jugo Tang Ananá', price: 1000, cost: 304.53, category: 'kiosco', stock: 12, emoji: '🧃', brand: 'tang' },
  { id: 'tang-manzana', name: 'Jugo Tang Manzana', price: 1000, cost: 304.53, category: 'kiosco', stock: 12, emoji: '🧃', brand: 'tang' },
  { id: 'tang-naranja', name: 'Jugo Tang Naranja', price: 1000, cost: 304.53, category: 'kiosco', stock: 12, emoji: '🧃', brand: 'tang' },

  // Helados
  { id: 'palito-bombon', name: 'Palito Bombón', price: 3000, cost: 1141.94, category: 'kiosco', stock: 18, emoji: '🍦', brand: 'arcor' },
  { id: 'palito-magic', name: 'Palito Magic', price: 2500, cost: 720.04, category: 'kiosco', stock: 24, emoji: '🍦', brand: 'arcor' },
  { id: 'palito-samba', name: 'Palito Samba', price: 3500, cost: 1333.93, category: 'kiosco', stock: 15, emoji: '🍦', brand: 'arcor' },
  { id: 'palito-trio', name: 'Palito Trio', price: 2500, cost: 583.63, category: 'kiosco', stock: 24, emoji: '🍦', brand: 'arcor' },
  { id: 'palito-lungo', name: 'Palito Lungo', price: 3000, cost: 1126.05, category: 'kiosco', stock: 21, emoji: '🍦', brand: 'arcor' },

  // Galletitas
  { id: 'kesitas', name: 'Galletita Kesitas', price: 3000, cost: 1479.99, category: 'kiosco', stock: 4, emoji: '🍪', brand: 'kesitas' },
  { id: 'rex', name: 'Galletita Rex', price: 3000, cost: 1479.99, category: 'kiosco', stock: 2, emoji: '🍪', brand: 'rex' },
  { id: 'alem-malteria', name: 'Galletita Alem Malteria', price: 3000, cost: 1428.10, category: 'kiosco', stock: 5, emoji: '🍪', brand: 'alem' },
  { id: 'alem-cubito', name: 'Galletita Alem Cubito', price: 3000, cost: 1634.00, category: 'kiosco', stock: 4, emoji: '🍪', brand: 'alem' },
  { id: 'surtido-bagley', name: 'Galletitas Surtido Bagley', price: 4000, cost: 2285.31, category: 'kiosco', stock: 4, emoji: '🍪', brand: 'bagley' },
  { id: 'trio-pepas', name: 'Galletita Trio Pepas', price: 3000, cost: 1479.99, category: 'kiosco', stock: 2, emoji: '🍪', brand: 'trio' },
  { id: 'satur-talitas', name: 'Galletita Satur Talitas', price: 3000, cost: 1054.03, category: 'kiosco', stock: 11, emoji: '🍪', brand: 'satur' },

  // Yerbas
  { id: 'taragui-500', name: 'Yerba Taragüi 500g', price: 4500, cost: null, category: 'kiosco', stock: null, emoji: '🧉', brand: 'taragui' },
  { id: 'mananita-500', name: 'Yerba Mañanita 500g', price: 4500, cost: null, category: 'kiosco', stock: null, emoji: '🧉', brand: 'mananita' },
  { id: 'nobleza-gaucha-500', name: 'Yerba Nobleza Gaucha 500g', price: 4500, cost: null, category: 'kiosco', stock: null, emoji: '🧉', brand: 'nobleza' },
  { id: 'rei-verde-500', name: 'Yerba Rei Verde 500g', price: 5500, cost: null, category: 'kiosco', stock: null, emoji: '🧉', brand: 'rei-verde' },
  { id: 'uruguai-500', name: 'Yerba Uruguai 500g', price: 5500, cost: null, category: 'kiosco', stock: null, emoji: '🧉', brand: 'uruguai' },

  // Cafés
  { id: 'dolce-gusto-lungo', name: 'Café Dolce Gusto Lungo', price: 5000, cost: 3221.92, category: 'cafes', stock: 5, emoji: '☕', brand: 'dolce-gusto' },
  { id: 'dolce-gusto-con-leche', name: 'Café con Leche Dolce Gusto', price: 5000, cost: 1048.08, category: 'cafes', stock: 2, emoji: '☕', brand: 'dolce-gusto' },

  // Comidas (sin stock — se hacen al momento)
  { id: 'pancho-aleman', name: 'Pancho Alemán', price: 7000, cost: null, category: 'comidas', stock: null, emoji: '🌭' },
  { id: 'pizza-muzzarella', name: 'Pizza Muzzarella', price: 12000, cost: null, category: 'comidas', stock: null, emoji: '🍕' },
  { id: 'pizza-especial', name: 'Pizza Especial', price: 13000, cost: null, category: 'comidas', stock: null, emoji: '🍕' },
  { id: 'pizza-napolitana', name: 'Pizza Napolitana', price: 13000, cost: null, category: 'comidas', stock: null, emoji: '🍕' },

  // Varios
  { id: 'papel-higienico', name: 'Papel Higiénico', price: 1500, cost: 587.17, category: 'varios', stock: null, emoji: '🧻' },
];

// IDs de los productos más vendidos (para la pestaña Favoritos)
export const favoritosIds = [
  'coca-500', 'coca-15', 'pancho-aleman',
  'palito-bombon', 'palito-trio', 'fanta-500', 'pizza-muzzarella',
];

// IDs de categoría "comidas" para saber cuándo imprimir comanda a cocina
export const comidaCategoryId = 'comidas';

// Agrupación de productos con variantes
export interface ProductGroup {
  key: string;
  name: string;
  emoji: string;
  productIds: string[];
  variantLabels: string[];
}

export const productGroups: ProductGroup[] = [
  { key: 'coca', name: 'Coca-Cola', emoji: '🥤', productIds: ['coca-500', 'coca-500-zero', 'coca-15', 'coca-15-zero'], variantLabels: ['500ml', 'Zero 500', '1.5L', 'Zero 1.5L'] },
  { key: 'sprite', name: 'Sprite', emoji: '🥤', productIds: ['sprite-500', 'sprite-15'], variantLabels: ['500ml', '1.5L'] },
  { key: 'aquarius', name: 'Aquarius', emoji: '🥤', productIds: ['aquarius-15-pera', 'aquarius-15-uva', 'aquarius-15-naranja', 'aquarius-15-manzana', 'aquarius-500-naranja', 'aquarius-500-uva', 'aquarius-500-pomelo', 'aquarius-500-limonada', 'aquarius-500-pera'], variantLabels: ['Pera 1.5', 'Uva 1.5', 'Nar. 1.5', 'Manz. 1.5', 'Nar. 500', 'Uva 500', 'Pom. 500', 'Lim. 500', 'Pera 500'] },
  { key: 'powerade', name: 'Powerade', emoji: '⚡', productIds: ['powerade-manzana', 'powerade-uva', 'powerade-naranja', 'powerade-blast', 'powerade-tropical'], variantLabels: ['Manzana', 'Uva', 'Naranja', 'Blast', 'Tropical'] },
  { key: 'tang', name: 'Tang', emoji: '🧃', productIds: ['tang-multifruta', 'tang-anana', 'tang-manzana', 'tang-naranja'], variantLabels: ['Multi', 'Ananá', 'Manzana', 'Naranja'] },
  { key: 'cepita', name: 'Cepita 1L', emoji: '🧃', productIds: ['cepita-naranja', 'cepita-manzana'], variantLabels: ['Naranja', 'Manzana'] },
  { key: 'helados', name: 'Helados', emoji: '🍦', productIds: ['palito-bombon', 'palito-magic', 'palito-samba', 'palito-trio', 'palito-lungo'], variantLabels: ['Bombón', 'Magic', 'Samba', 'Trio', 'Lungo'] },
  { key: 'yerbas', name: 'Yerbas 500g', emoji: '🧉', productIds: ['taragui-500', 'mananita-500', 'nobleza-gaucha-500', 'rei-verde-500', 'uruguai-500'], variantLabels: ['Taragüi', 'Mañanita', 'Nobleza', 'Rei Verde', 'Uruguai'] },
  { key: 'dolce', name: 'Dolce Gusto', emoji: '☕', productIds: ['dolce-gusto-lungo', 'dolce-gusto-con-leche'], variantLabels: ['Lungo', 'C/Leche'] },
];

// Set de IDs que pertenecen a un grupo
export const groupedProductIds = new Set(productGroups.flatMap(g => g.productIds));
