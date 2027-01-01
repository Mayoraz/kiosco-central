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
  image?: string;
}

// Imágenes de productos reales (MercadoLibre CDN)
const IMG: Record<string, string> = {
  coca: 'https://http2.mlstatic.com/D_Q_NP_2X_960348-MLA99331986856_112025-E.webp',
  cocaZero: 'https://http2.mlstatic.com/D_Q_NP_2X_976208-MLA99434562506_112025-E.webp',
  sprite: 'https://http2.mlstatic.com/D_Q_NP_2X_730636-MLA99332027062_112025-E.webp',
  fanta: 'https://http2.mlstatic.com/D_Q_NP_2X_832802-MLA119337472693_102026-E.webp',
  aquarius: 'https://http2.mlstatic.com/D_Q_NP_2X_842000-MLA105641344307_012026-E.webp',
  powerade: 'https://http2.mlstatic.com/D_Q_NP_2X_933175-MLA112812729251_062026-E.webp',
  cepita: 'https://http2.mlstatic.com/D_Q_NP_2X_904976-MLA100593562742_122025-E.webp',
  tang: 'https://http2.mlstatic.com/D_Q_NP_2X_848401-MLA99445318668_112025-E.webp',
  helado: 'https://http2.mlstatic.com/D_Q_NP_2X_663455-MLA85070294967_052025-E.webp',
  taragui: 'https://http2.mlstatic.com/D_Q_NP_2X_832515-MLA99418796462_112025-E.webp',
  dolceGusto: 'https://http2.mlstatic.com/D_Q_NP_2X_767286-MLA121240524705_112026-E.webp',
  kesitas: 'https://http2.mlstatic.com/D_Q_NP_2X_838940-MLA104011766613_012026-E.webp',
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
  { id: 'coca-500', name: 'Coca-Cola 500ml', price: 1500, cost: null, category: 'gaseosas', stock: 4, emoji: '🥤', image: IMG.coca },
  { id: 'coca-500-zero', name: 'Coca-Cola Zero 500ml', price: 1500, cost: null, category: 'gaseosas', stock: 24, emoji: '🥤', image: IMG.cocaZero },
  { id: 'coca-15', name: 'Coca-Cola 1.5L', price: 3000, cost: null, category: 'gaseosas', stock: 4, emoji: '🥤', image: IMG.coca },
  { id: 'coca-15-zero', name: 'Coca-Cola Zero 1.5L', price: 3000, cost: null, category: 'gaseosas', stock: 6, emoji: '🥤', image: IMG.cocaZero },
  { id: 'sprite-500', name: 'Sprite 500ml', price: 1500, cost: null, category: 'gaseosas', stock: null, emoji: '🥤', image: IMG.sprite },
  { id: 'sprite-15', name: 'Sprite 1.5L', price: 3000, cost: null, category: 'gaseosas', stock: 12, emoji: '🥤', image: IMG.sprite },
  { id: 'fanta-500', name: 'Fanta 500ml', price: 1500, cost: null, category: 'gaseosas', stock: 12, emoji: '🍊', image: IMG.fanta },

  // Aquarius
  { id: 'aquarius-15-pera', name: 'Aquarius Pera 1.5L', price: 3000, cost: null, category: 'gaseosas', stock: 3, emoji: '🥤', image: IMG.aquarius },
  { id: 'aquarius-15-uva', name: 'Aquarius Uva Verde 1.5L', price: 3000, cost: null, category: 'gaseosas', stock: 3, emoji: '🥤', image: IMG.aquarius },
  { id: 'aquarius-15-naranja', name: 'Aquarius Naranja 1.5L', price: 3000, cost: null, category: 'gaseosas', stock: 3, emoji: '🥤', image: IMG.aquarius },
  { id: 'aquarius-15-manzana', name: 'Aquarius Manzana 1.5L', price: 3000, cost: null, category: 'gaseosas', stock: 2, emoji: '🥤', image: IMG.aquarius },
  { id: 'aquarius-500-naranja', name: 'Aquarius Naranja 500ml', price: 1500, cost: null, category: 'gaseosas', stock: 6, emoji: '🥤', image: IMG.aquarius },
  { id: 'aquarius-500-uva', name: 'Aquarius Uva 500ml', price: 1500, cost: null, category: 'gaseosas', stock: 6, emoji: '🥤', image: IMG.aquarius },
  { id: 'aquarius-500-pomelo', name: 'Aquarius Pomelo 500ml', price: 1500, cost: null, category: 'gaseosas', stock: 1, emoji: '🥤', image: IMG.aquarius },
  { id: 'aquarius-500-limonada', name: 'Aquarius Limonada 500ml', price: 1500, cost: null, category: 'gaseosas', stock: 2, emoji: '🥤', image: IMG.aquarius },
  { id: 'aquarius-500-pera', name: 'Aquarius Pera 500ml', price: 1500, cost: null, category: 'gaseosas', stock: 6, emoji: '🥤', image: IMG.aquarius },

  // Powerade
  { id: 'powerade-manzana', name: 'Powerade Manzana 500ml', price: 2000, cost: null, category: 'gaseosas', stock: 4, emoji: '⚡', image: IMG.powerade },
  { id: 'powerade-uva', name: 'Powerade Uva 500ml', price: 2000, cost: null, category: 'gaseosas', stock: 3, emoji: '⚡', image: IMG.powerade },
  { id: 'powerade-naranja', name: 'Powerade Naranja 500ml', price: 2000, cost: null, category: 'gaseosas', stock: 3, emoji: '⚡', image: IMG.powerade },
  { id: 'powerade-blast', name: 'Powerade Blast 500ml', price: 2000, cost: null, category: 'gaseosas', stock: 5, emoji: '⚡', image: IMG.powerade },
  { id: 'powerade-tropical', name: 'Powerade Tropical 500ml', price: 2000, cost: null, category: 'gaseosas', stock: 4, emoji: '⚡', image: IMG.powerade },

  // Aguas y Jugos (dentro de Gaseosas)
  { id: 'cepita-naranja', name: 'Cepita Naranja 1L', price: 2500, cost: null, category: 'gaseosas', stock: 3, emoji: '🧃', image: IMG.cepita },
  { id: 'cepita-manzana', name: 'Cepita Manzana 1L', price: 2500, cost: null, category: 'gaseosas', stock: 4, emoji: '🧃', image: IMG.cepita },
  { id: 'tang-multifruta', name: 'Jugo Tang Multifruta', price: 1000, cost: 304.53, category: 'kiosco', stock: 12, emoji: '🧃', image: IMG.tang },
  { id: 'tang-anana', name: 'Jugo Tang Ananá', price: 1000, cost: 304.53, category: 'kiosco', stock: 12, emoji: '🧃', image: IMG.tang },
  { id: 'tang-manzana', name: 'Jugo Tang Manzana', price: 1000, cost: 304.53, category: 'kiosco', stock: 12, emoji: '🧃', image: IMG.tang },
  { id: 'tang-naranja', name: 'Jugo Tang Naranja', price: 1000, cost: 304.53, category: 'kiosco', stock: 12, emoji: '🧃', image: IMG.tang },

  // Helados
  { id: 'palito-bombon', name: 'Palito Bombón', price: 3000, cost: 1141.94, category: 'kiosco', stock: 18, emoji: '🍦', image: IMG.helado },
  { id: 'palito-magic', name: 'Palito Magic', price: 2500, cost: 720.04, category: 'kiosco', stock: 24, emoji: '🍦', image: IMG.helado },
  { id: 'palito-samba', name: 'Palito Samba', price: 3500, cost: 1333.93, category: 'kiosco', stock: 15, emoji: '🍦', image: IMG.helado },
  { id: 'palito-trio', name: 'Palito Trio', price: 2500, cost: 583.63, category: 'kiosco', stock: 24, emoji: '🍦', image: IMG.helado },
  { id: 'palito-lungo', name: 'Palito Lungo', price: 3000, cost: 1126.05, category: 'kiosco', stock: 21, emoji: '🍦', image: IMG.helado },

  // Galletitas
  { id: 'kesitas', name: 'Galletitas Kesitas', price: 3000, cost: 1479.99, category: 'kiosco', stock: 4, emoji: '🍪', image: IMG.kesitas },
  { id: 'rex', name: 'Galletitas Rex', price: 3000, cost: 1479.99, category: 'kiosco', stock: 2, emoji: '🍪' },
  { id: 'alem-malteria', name: 'Galleta Alem Malteria', price: 3000, cost: 1428.10, category: 'kiosco', stock: 5, emoji: '🍪' },
  { id: 'alem-cubito', name: 'Galleta Alem Cubito', price: 3000, cost: 1634.00, category: 'kiosco', stock: 4, emoji: '🍪' },
  { id: 'surtido-bagley', name: 'Surtido Bagley', price: 4000, cost: 2285.31, category: 'kiosco', stock: 4, emoji: '🍪' },
  { id: 'trio-pepas', name: 'Galletitas Trio Pepas', price: 3000, cost: 1479.99, category: 'kiosco', stock: 2, emoji: '🍪' },
  { id: 'satur-talitas', name: 'Galletitas Satur Talitas', price: 3000, cost: 1054.03, category: 'kiosco', stock: 11, emoji: '🍪' },

  // Yerbas
  { id: 'taragui-500', name: 'Taragüi 500g', price: 4500, cost: null, category: 'kiosco', stock: null, emoji: '🧉', image: IMG.taragui },
  { id: 'mananita-500', name: 'Mañanita 500g', price: 4500, cost: null, category: 'kiosco', stock: null, emoji: '🧉', image: IMG.taragui },
  { id: 'nobleza-gaucha-500', name: 'Nobleza Gaucha 500g', price: 4500, cost: null, category: 'kiosco', stock: null, emoji: '🧉', image: IMG.taragui },
  { id: 'rei-verde-500', name: 'Rei Verde Amarilla 500g', price: 5500, cost: null, category: 'kiosco', stock: null, emoji: '🧉', image: IMG.taragui },
  { id: 'uruguai-500', name: 'Uruguai 500g', price: 5500, cost: null, category: 'kiosco', stock: null, emoji: '🧉', image: IMG.taragui },

  // Cafés
  { id: 'dolce-gusto-lungo', name: 'Café Dolce Gusto Lungo', price: 5000, cost: 3221.92, category: 'cafes', stock: 5, emoji: '☕', image: IMG.dolceGusto },
  { id: 'dolce-gusto-con-leche', name: 'Café con Leche Dolce Gusto', price: 5000, cost: 1048.08, category: 'cafes', stock: 2, emoji: '☕', image: IMG.dolceGusto },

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
  { key: 'aquarius-15', name: 'Aquarius 1.5L', emoji: '🥤', productIds: ['aquarius-15-pera', 'aquarius-15-uva', 'aquarius-15-naranja', 'aquarius-15-manzana'], variantLabels: ['Pera', 'Uva', 'Naranja', 'Manzana'] },
  { key: 'aquarius-500', name: 'Aquarius 500ml', emoji: '🥤', productIds: ['aquarius-500-naranja', 'aquarius-500-uva', 'aquarius-500-pomelo', 'aquarius-500-limonada', 'aquarius-500-pera'], variantLabels: ['Naranja', 'Uva', 'Pomelo', 'Limonada', 'Pera'] },
  { key: 'powerade', name: 'Powerade', emoji: '⚡', productIds: ['powerade-manzana', 'powerade-uva', 'powerade-naranja', 'powerade-blast', 'powerade-tropical'], variantLabels: ['Manzana', 'Uva', 'Naranja', 'Blast', 'Tropical'] },
  { key: 'tang', name: 'Tang', emoji: '🧃', productIds: ['tang-multifruta', 'tang-anana', 'tang-manzana', 'tang-naranja'], variantLabels: ['Multi', 'Ananá', 'Manzana', 'Naranja'] },
  { key: 'cepita', name: 'Cepita 1L', emoji: '🧃', productIds: ['cepita-naranja', 'cepita-manzana'], variantLabels: ['Naranja', 'Manzana'] },
  { key: 'dolce', name: 'Dolce Gusto', emoji: '☕', productIds: ['dolce-gusto-lungo', 'dolce-gusto-con-leche'], variantLabels: ['Lungo', 'C/Leche'] },
];

// Set de IDs que pertenecen a un grupo
export const groupedProductIds = new Set(productGroups.flatMap(g => g.productIds));
