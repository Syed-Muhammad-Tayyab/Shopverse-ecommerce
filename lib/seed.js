// Developed by Syed Muhammad Tayyab
// Starter catalogue + demo analytics data. Everything here is editable from the admin dashboard.
import bcrypt from 'bcryptjs';
import { P } from './images';

const rng = (() => {
  let a = 20261210;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
})();
const pick = (arr) => arr[Math.floor(rng() * arr.length)];
const rint = (a, b) => a + Math.floor(rng() * (b - a + 1));
const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

export const CATEGORIES = [
  { slug: 'shoes', name: 'Shoes', image: P('shoeFloating', 400), accent: '#1557FF', blurb: 'Runners, high-tops and everyday sneakers from the world’s favourite brands.' },
  { slug: 'sports', name: 'Sports', image: P('footballBlue', 400), accent: '#12B76A', blurb: 'Football, cricket, tennis, basketball and gym gear for every game day.' },
  { slug: 'tech', name: 'Computer Accessories', short: 'Tech', image: P('keyboardMouse', 400), accent: '#7A5AF8', blurb: 'Keyboards, mice, monitors and laptops for work and play.' },
  { slug: 'clothing', name: 'Clothing', image: P('hoodieWhite', 400), accent: '#EE46BC', blurb: 'Hoodies, tees and shirts from street-wear to designer labels.' },
  { slug: 'watches', name: 'Watches', image: P('watchOmega', 400), accent: '#F79009', blurb: 'Luxury automatics, everyday chronographs and smartwatches.' },
  { slug: 'pants', name: 'Pants & Jeans', short: 'Pants', image: P('jeansHanger', 400), accent: '#2E90FA', blurb: 'Denim classics and smart trousers in every fit.' },
  { slug: 'coats', name: 'Coats & Suits', short: 'Coats', image: P('suitBlue', 400), accent: '#0B1638', blurb: 'Tailored suits, blazers, overcoats and leather jackets.' },
  { slug: 'bags', name: 'Bags', image: P('backpackBlack', 400), accent: '#DD2590', blurb: 'Backpacks and travel bags built to go the distance.' },
  { slug: 'audio', name: 'Audio', image: P('headphonesYellow', 400), accent: '#06AED4', blurb: 'Noise-cancelling headphones and studio sound.' },
];

export const BRANDS = [
  'Nike', 'Adidas', 'Puma', 'New Balance', 'Converse', 'Jordan', 'Vans', 'Asics', 'Reebok', 'Skechers',
  'CA Sports', 'Gray-Nicolls', 'Kookaburra', 'Wilson', 'Yonex', 'Spalding', 'Molten',
  'Logitech', 'Razer', 'Corsair', 'HyperX', 'Apple', 'Samsung', 'Dell',
  'Sony', 'Bose', 'JBL', 'Beats',
  'Rolex', 'Omega', 'Seiko', 'Fossil', 'Tissot', 'Casio',
  "Levi's", 'Wrangler', 'Zara', 'H&M', 'Uniqlo', 'Tommy Hilfiger', 'Ralph Lauren', 'Gucci', 'Hugo Boss', 'Burberry',
  'Samsonite', 'Herschel', 'The North Face',
];

const SIZES = {
  shoes: ['7', '8', '9', '10', '11', '12'],
  clothing: ['S', 'M', 'L', 'XL', 'XXL'],
  pants: ['30', '32', '34', '36', '38'],
  coats: ['S', 'M', 'L', 'XL'],
};
const C = {
  black: { name: 'Black', hex: '#111827' }, white: { name: 'White', hex: '#F8FAFC' }, blue: { name: 'Royal Blue', hex: '#1557FF' },
  navy: { name: 'Navy', hex: '#0B1638' }, red: { name: 'Red', hex: '#E11D48' }, grey: { name: 'Grey', hex: '#9CA3AF' },
  green: { name: 'Green', hex: '#16A34A' }, brown: { name: 'Brown', hex: '#92400E' }, gold: { name: 'Gold', hex: '#D4A017' },
  silver: { name: 'Silver', hex: '#CBD5E1' }, pink: { name: 'Pink', hex: '#F472B6' }, yellow: { name: 'Yellow', hex: '#FACC15' },
  denim: { name: 'Denim', hex: '#3B5B8C' }, orange: { name: 'Orange', hex: '#F97316' },
};

const BLURB = {
  shoes: 'Responsive cushioning, a breathable upper and a grippy rubber outsole make this pair an all-day favourite — from the track to the street.',
  sports: 'Built to match-day standards with durable materials and a pro-level feel, so you can train harder and play with confidence.',
  tech: 'Engineered for speed and comfort with premium materials, low-latency performance and a clean desk-friendly design.',
  clothing: 'Soft premium fabric, a modern fit and finishing details that keep it looking sharp wash after wash.',
  watches: 'Precision timekeeping with a refined case, scratch-resistant crystal and a strap that is built to last.',
  pants: 'A classic cut in durable fabric with just enough stretch for comfort that lasts from morning to night.',
  coats: 'Tailored lines, quality fabric and a structured fit that elevates every occasion.',
  bags: 'Smart compartments, padded straps and weather-ready materials for commutes, campus and travel.',
  audio: 'Rich, detailed sound with deep bass, long battery life and all-day comfort.',
};

// [name, brand, category, sub, price, oldPrice, images[], colors[], flags]
const RAW = [
  // ---------- SHOES ----------
  ['Air Zoom Pegasus Runner', 'Nike', 'shoes', 'Running', 129, 159, ['shoeRedWhite', 'shoeFloating'], ['white', 'red'], 'fpn'],
  ['Running Shoes', 'Puma', 'shoes', 'Running', 89, 109, ['shoeOrangeBox', 'shoeFloating'], ['white', 'orange'], 'fp'],
  ['Ultraboost Light', 'Adidas', 'shoes', 'Running', 189, 210, ['shoeAdidasBW', 'shoeLowTop'], ['white', 'black'], 'fn'],
  ['Air Jordan 1 Retro High', 'Jordan', 'shoes', 'Lifestyle', 180, null, ['shoeJordan', 'shoeJordanWhite'], ['red', 'black', 'white'], 'fp'],
  ["Air Force 1 '07", 'Nike', 'shoes', 'Lifestyle', 110, null, ['shoeAF1', 'shoeWhitePair'], ['white'], 'p'],
  ['Air Max 95 Essential', 'Nike', 'shoes', 'Lifestyle', 175, 199, ['shoeAirMax'], ['black', 'white'], ''],
  ['Chuck Taylor All Star High', 'Converse', 'shoes', 'Lifestyle', 75, null, ['shoeConverseBlue', 'shoeConverseNight'], ['blue', 'white'], 'p'],
  ['574 Core Sneaker', 'New Balance', 'shoes', 'Lifestyle', 95, 110, ['shoeNBBlue', 'shoeNBRed'], ['blue', 'red'], 'n'],
  ['Gel-Kayano 31', 'Asics', 'shoes', 'Running', 160, null, ['shoeTeal'], ['white', 'green'], 'n'],
  ['Suede Classic XXI', 'Puma', 'shoes', 'Lifestyle', 75, 85, ['shoeMaroon'], ['red'], ''],
  ['Club C 85 Vintage', 'Reebok', 'shoes', 'Lifestyle', 85, null, ['shoePerforated'], ['white'], ''],
  ['Old Skool Pro', 'Vans', 'shoes', 'Skate', 70, null, ['shoeLowTop'], ['black', 'white'], ''],
  ['Go Walk Arch Fit', 'Skechers', 'shoes', 'Walking', 89, 99, ['shoeBrownWhite'], ['brown', 'white'], ''],
  ['Air Max Plus', 'Nike', 'shoes', 'Lifestyle', 185, null, ['shoeRedBg'], ['white', 'red'], 'n'],
  ['Forum Low', 'Adidas', 'shoes', 'Lifestyle', 100, 120, ['shoeRedWhite2'], ['white', 'red'], ''],
  ['Dunk High Retro', 'Nike', 'shoes', 'Lifestyle', 125, null, ['shoeHighTop'], ['white'], 'p'],
  // ---------- SPORTS ----------
  ['Al Rihla Pro Match Ball', 'Adidas', 'sports', 'Football', 129, 150, ['footballGrey', 'footballMatch'], ['white'], 'fp'],
  ['Flight Premier Football', 'Nike', 'sports', 'Football', 79, null, ['footballBlue', 'footballNight'], ['white', 'blue'], 'p'],
  ['Club Training Football', 'Puma', 'sports', 'Football', 29, 35, ['footballWhite', 'footballBW'], ['white', 'black'], ''],
  ['Kashmir Willow Pro Bat', 'CA Sports', 'sports', 'Cricket', 89, 110, ['cricketBat2'], [], 'p'],
  ['Legend English Willow Bat', 'Gray-Nicolls', 'sports', 'Cricket', 249, null, ['cricketBat'], [], 'fn'],
  ['Turf Leather Cricket Ball', 'Kookaburra', 'sports', 'Cricket', 25, null, ['cricketBall'], ['red'], ''],
  ['Pro Wooden Stumps Set', 'Gray-Nicolls', 'sports', 'Cricket', 59, null, ['cricketStumps'], [], ''],
  ['Complete Cricket Kit', 'CA Sports', 'sports', 'Cricket', 199, 240, ['cricketKit'], [], 'n'],
  ['EZONE 100 Racket', 'Yonex', 'sports', 'Tennis', 229, null, ['tennisYonex'], ['blue'], 'p'],
  ['Clash 100 v3 Racket', 'Wilson', 'sports', 'Tennis', 249, 269, ['tennisWilson'], ['yellow'], ''],
  ['Pro Staff 97 Racket', 'Wilson', 'sports', 'Tennis', 219, null, ['tennisYellow'], ['black', 'yellow'], ''],
  ['Percept 97 Racket', 'Yonex', 'sports', 'Tennis', 199, null, ['tennisBlue', 'tennisGrass'], ['blue'], 'n'],
  ['NBA Official Game Ball', 'Spalding', 'sports', 'Basketball', 159, null, ['basketballSpalding', 'basketballBlueCourt'], ['orange'], 'f'],
  ['BG4500 Basketball', 'Molten', 'sports', 'Basketball', 49, 59, ['basketballBall', 'basketballLot'], ['orange'], ''],
  ['Adjustable Dumbbell Pair', 'Reebok', 'sports', 'Gym', 149, 179, ['dumbbellPair', 'dumbbellRack'], ['black'], 'p'],
  ['Hex Dumbbell Set', 'Reebok', 'sports', 'Gym', 89, null, ['dumbbellWhite', 'dumbbellCrate'], ['black'], ''],
  // ---------- TECH ----------
  ['G Pro X Superlight 2 Mouse', 'Logitech', 'tech', 'Mice', 159, 179, ['mouseLogi'], ['black', 'white'], 'fp'],
  ['MX Master 3S Mouse', 'Logitech', 'tech', 'Mice', 99, null, ['mouseWhite'], ['grey', 'white'], 'p'],
  ['BlackWidow V4 Keyboard', 'Razer', 'tech', 'Keyboards', 169, 189, ['keyboardRed'], ['black'], 'n'],
  ['K70 RGB Pro Keyboard', 'Corsair', 'tech', 'Keyboards', 159, null, ['keyboardBlack'], ['black'], ''],
  ['Alloy Origins Keyboard', 'HyperX', 'tech', 'Keyboards', 109, 129, ['keyboardWood'], ['black'], ''],
  ['Huntsman Mini 60%', 'Razer', 'tech', 'Keyboards', 119, null, ['keyboardOrange'], ['black', 'orange'], ''],
  ['Gaming Desk Combo', 'Corsair', 'tech', 'Bundles', 199, 249, ['keyboardMouse', 'gamingSetup'], ['black'], 'fp'],
  ['Odyssey G7 Curved Monitor', 'Samsung', 'tech', 'Monitors', 549, 649, ['curvedMonitor'], ['black'], 'f'],
  ['UltraSharp 27 4K Monitor', 'Dell', 'tech', 'Monitors', 599, null, ['monitorDesk'], ['black'], ''],
  ['iMac 24" M4', 'Apple', 'tech', 'Computers', 1299, null, ['imac', 'deskMac'], ['silver', 'blue'], 'n'],
  ['Alienware m16 Gaming Laptop', 'Dell', 'tech', 'Laptops', 1899, 2099, ['laptopBlue'], ['black'], 'f'],
  ['MacBook Air 13" M4', 'Apple', 'tech', 'Laptops', 1099, null, ['laptopWood'], ['silver'], 'p'],
  ['Wolverine Wireless Controller', 'Razer', 'tech', 'Gaming', 69, 89, ['controller'], ['black'], ''],
  // ---------- AUDIO ----------
  ['WH-1000XM5 Headphones', 'Sony', 'audio', 'Headphones', 399, 449, ['headphonesBlack'], ['black', 'silver'], 'fp'],
  ['Studio Pro Wireless', 'Beats', 'audio', 'Headphones', 349, null, ['headphonesGold'], ['gold'], 'n'],
  ['QuietComfort Ultra', 'Bose', 'audio', 'Headphones', 429, null, ['headphonesSilver'], ['silver', 'black'], 'p'],
  ['Tune 770NC Headphones', 'JBL', 'audio', 'Headphones', 129, 149, ['headphonesYellow'], ['yellow', 'black'], 'p'],
  ['AirPods Max', 'Apple', 'audio', 'Headphones', 549, null, ['headphonesTable'], ['silver'], ''],
  ['Solo 4 On-Ear', 'Beats', 'audio', 'Headphones', 199, 229, ['headphonesPink'], ['pink'], 'n'],
  ['MDR-7506 Studio Monitor', 'Sony', 'audio', 'Studio', 99, null, ['headphonesDesk'], ['black'], ''],
  // ---------- WATCHES ----------
  ['Submariner Date', 'Rolex', 'watches', 'Luxury', 10950, null, ['watchRolex'], ['silver'], 'f'],
  ['Datejust 41 Two-Tone', 'Rolex', 'watches', 'Luxury', 13900, null, ['watchGold'], ['gold'], ''],
  ['Seamaster Planet Ocean', 'Omega', 'watches', 'Luxury', 6900, null, ['watchOmega', 'watchSeamaster'], ['silver'], 'fp'],
  ['Prospex SPB143', 'Seiko', 'watches', 'Automatic', 1200, 1350, ['watchSeiko'], ['black'], 'n'],
  ['Seiko 5 Sports Dive', 'Seiko', 'watches', 'Automatic', 295, null, ['watchDive'], ['gold', 'brown'], ''],
  ['Grant Chronograph', 'Fossil', 'watches', 'Chronograph', 159, 189, ['watchFossil'], ['brown'], 'p'],
  ['PRX Chronograph', 'Tissot', 'watches', 'Chronograph', 625, null, ['watchTissot'], ['silver'], ''],
  ['Edifice Chronograph', 'Casio', 'watches', 'Chronograph', 179, 199, ['watchChrono', 'watchBlackSilver'], ['black', 'silver'], 'p'],
  ['Minimalist Leather Watch', 'Fossil', 'watches', 'Classic', 129, null, ['watchLeather'], ['brown'], ''],
  ['Classic Silver Analog', 'Casio', 'watches', 'Classic', 69, 79, ['watchSilver'], ['silver'], ''],
  ['Everytime Gent', 'Tissot', 'watches', 'Classic', 325, null, ['watchHand'], ['brown'], ''],
  ['Apple Watch Series 11', 'Apple', 'watches', 'Smartwatch', 429, null, ['smartwatchApps', 'smartwatchWhite'], ['black', 'white'], 'fpn'],
  ['Apple Watch Ultra 3', 'Apple', 'watches', 'Smartwatch', 799, null, ['smartwatchGray'], ['grey'], 'n'],
  ['Galaxy Watch 8', 'Samsung', 'watches', 'Smartwatch', 349, 399, ['smartwatchG'], ['black'], ''],
  ['Apple Watch SE', 'Apple', 'watches', 'Smartwatch', 249, null, ['smartwatchSE', 'smartwatchSilver'], ['black', 'silver'], 'p'],
  // ---------- CLOTHING ----------
  ['Club Fleece Hoodie', 'Nike', 'clothing', 'Hoodies', 65, 75, ['hoodieWhite'], ['white', 'grey'], 'fp'],
  ['Essentials Black Hoodie', 'Adidas', 'clothing', 'Hoodies', 70, null, ['hoodieBlack'], ['black'], 'n'],
  ['Logo Pullover Hoodie', 'Tommy Hilfiger', 'clothing', 'Hoodies', 99, 120, ['hoodieYellow'], ['yellow'], ''],
  ['Classic Crew Tee', 'Ralph Lauren', 'clothing', 'T-Shirts', 49, null, ['teeCrew'], ['black', 'white'], 'p'],
  ['Supima Cotton Tee 3-Pack', 'Uniqlo', 'clothing', 'T-Shirts', 39, 45, ['teesFolded', 'teesColors'], ['white', 'grey', 'blue'], 'p'],
  ['Relaxed Fit Tee Duo', 'H&M', 'clothing', 'T-Shirts', 25, null, ['teesBlackGreen'], ['black', 'green'], ''],
  ['Graphic Print Tee', 'Zara', 'clothing', 'T-Shirts', 29, null, ['teeWhite'], ['white'], ''],
  ['Floral Print Cotton Tee', 'Gucci', 'clothing', 'T-Shirts', 590, null, ['teeFloral'], ['white'], 'n'],
  ['Oxford Button-Down Shirt', 'Ralph Lauren', 'clothing', 'Shirts', 110, null, ['shirtBlue'], ['blue'], ''],
  ['Slim Fit Dress Shirt', 'Hugo Boss', 'clothing', 'Shirts', 129, 149, ['shirtWhite'], ['white'], ''],
  // ---------- PANTS ----------
  ['501 Original Fit Jeans', "Levi's", 'pants', 'Jeans', 98, null, ['jeansHanger'], ['denim'], 'fp'],
  ['511 Slim Fit Jeans', "Levi's", 'pants', 'Jeans', 89, 98, ['jeansStack'], ['denim', 'black'], 'p'],
  ['Texas Stretch Jeans', 'Wrangler', 'pants', 'Jeans', 59, null, ['jeansPile'], ['denim'], ''],
  ['Wide-Leg Jeans', 'Zara', 'pants', 'Jeans', 55, 65, ['jeansRack'], ['denim'], 'n'],
  ['Denton Straight Jeans', 'Tommy Hilfiger', 'pants', 'Jeans', 99, null, ['denim'], ['navy'], ''],
  ['Smart Ankle Trousers', 'Uniqlo', 'pants', 'Trousers', 49, null, ['rack'], ['black', 'grey'], ''],
  // ---------- COATS & SUITS ----------
  ['Slim Fit Black Suit', 'Hugo Boss', 'coats', 'Suits', 699, 799, ['suitBlack', 'suitClassic'], ['black'], 'fp'],
  ['Navy Two-Piece Suit', 'Hugo Boss', 'coats', 'Suits', 749, null, ['suitBlue'], ['navy'], 'p'],
  ['Emerald Tailored Suit', 'Burberry', 'coats', 'Suits', 1890, null, ['suitGreen'], ['green'], 'n'],
  ['Plaid Three-Piece Suit', 'Ralph Lauren', 'coats', 'Suits', 899, 990, ['suitPlaid'], ['blue'], ''],
  ['Royal Blue Blazer', 'Zara', 'coats', 'Blazers', 159, null, ['suitBright'], ['blue'], 'p'],
  ['Charcoal Wool Overcoat', 'Burberry', 'coats', 'Coats', 1490, null, ['suitWindow'], ['black'], ''],
  ['Classic Grey Suit', 'Tommy Hilfiger', 'coats', 'Suits', 549, 620, ['suitRedTie'], ['grey'], ''],
  ['Biker Leather Jacket', 'Zara', 'coats', 'Jackets', 199, 249, ['leatherBlack', 'leatherBed'], ['black'], 'fp'],
  ['Trucker Leather Jacket', "Levi's", 'coats', 'Jackets', 249, null, ['leatherHold'], ['black'], ''],
  ['Brown Suede Jacket', 'Ralph Lauren', 'coats', 'Jackets', 499, null, ['leatherBrown', 'leatherRack'], ['brown'], 'n'],
  // ---------- BAGS ----------
  ['Travel Backpack', 'The North Face', 'bags', 'Backpacks', 64, 79, ['backpackGreen', 'backpackHiking'], ['green'], 'fp'],
  ['Classic Backpack', 'Herschel', 'bags', 'Backpacks', 69, null, ['backpackBlack'], ['black'], 'p'],
  ['Borealis Hiking Pack', 'The North Face', 'bags', 'Backpacks', 99, null, ['backpackHiking'], ['grey'], ''],
  ['Red Leather Backpack', 'Samsonite', 'bags', 'Leather', 189, 219, ['backpackRed'], ['red'], 'n'],
  ['Cognac Leather Backpack', 'Samsonite', 'bags', 'Leather', 179, null, ['backpackBrown'], ['brown'], ''],
  ['Little America Leather', 'Herschel', 'bags', 'Leather', 129, null, ['backpackLeather'], ['black'], ''],
  ['Weekend Essentials Set', 'Zara', 'bags', 'Sets', 79, 95, ['flatlay'], ['brown'], ''],
];

export function buildProducts() {
  const now = Date.now();
  return RAW.map((r, i) => {
    const [name, brand, category, sub, price, oldPrice, imgs, colors, flags] = r;
    const images = imgs.map((k) => P(k, 900));
    return {
      id: `p${String(i + 1).padStart(3, '0')}`,
      name,
      slug: slugify(`${brand}-${name}`),
      brand,
      category,
      subcategory: sub,
      price,
      oldPrice: oldPrice || null,
      image: images[0],
      images,
      description: `${brand} ${name}. ${BLURB[category]}`,
      sizes: SIZES[category] || [],
      colors: colors.map((c) => C[c]).filter(Boolean),
      stock: rint(4, 120),
      featured: flags.includes('f'),
      popular: flags.includes('p'),
      isNew: flags.includes('n'),
      active: true,
      sold: 0,
      createdAt: new Date(now - rint(1, 90) * 864e5).toISOString(),
    };
  });
}

export const DEFAULT_SETTINGS = {
  storeName: 'ShopVerse',
  tagline: 'Every brand. One cart.',
  currency: '$',
  shippingFee: 5,
  freeShippingOver: 100,
  taxRate: 0,
  announcement: 'Free shipping on orders over $100 · Use code WELCOME10 for 10% off your first order',
  email: 'support@shopverse.store',
  phone: '+92 300 0000000',
  address: 'Blue Area, Islamabad, Pakistan',
  bankDetails: 'Bank: Your Bank Name · Account title: ShopVerse · IBAN: PK00XXXX0000000000000000',
  maintenance: false,
};

export function buildBanners() {
  return [
    { id: 'b1', tag: 'Limited time offer', title: '40% Off New Arrivals', subtitle: 'Fresh running shoes from Nike, Adidas & Puma.', image: P('shoeFloating', 1200), link: '/shop?category=shoes', cta: 'Shop Now', active: true, order: 1 },
    { id: 'b2', tag: 'Game day ready', title: 'Gear Up for the Season', subtitle: 'Footballs, cricket bats & rackets from top brands.', image: P('footballGrey', 1200), link: '/shop?category=sports', cta: 'Explore Sports', active: true, order: 2 },
    { id: 'b3', tag: 'Timeless pieces', title: 'Luxury Watches Week', subtitle: 'Rolex, Omega, Seiko & smart watches in one place.', image: P('watchRolex', 1200), link: '/shop?category=watches', cta: 'View Watches', active: true, order: 3 },
    { id: 'b4', tag: 'Level up your setup', title: 'Desk Setup Deals', subtitle: 'Keyboards, mice and monitors up to 25% off.', image: P('gamingSetup', 1200), link: '/shop?category=tech', cta: 'Shop Tech', active: true, order: 4 },
  ];
}

const FIRST = ['Ayesha', 'Hamza', 'Fatima', 'Bilal', 'Zainab', 'Usman', 'Maryam', 'Ali', 'Hira', 'Omar', 'Sana', 'Daniyal', 'Noor', 'Saad'];
const LAST = ['Khan', 'Ahmed', 'Malik', 'Raza', 'Siddiqui', 'Qureshi', 'Butt', 'Sheikh', 'Iqbal', 'Hussain'];
const CITIES = ['Islamabad', 'Lahore', 'Karachi', 'Rawalpindi', 'Peshawar', 'Multan', 'Faisalabad'];

export async function buildSeed() {
  const products = buildProducts();
  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@shopverse.com').toLowerCase();
  const adminPass = process.env.ADMIN_PASSWORD || 'admin123';
  const now = Date.now();

  const users = [
    { id: 'u_admin', name: 'Store Admin', email: adminEmail, password: bcrypt.hashSync(adminPass, 10), role: 'admin', createdAt: new Date(now - 120 * 864e5).toISOString() },
  ];
  const demoHash = bcrypt.hashSync('demo1234', 8);
  for (let i = 0; i < 14; i++) {
    const name = `${FIRST[i]} ${pick(LAST)}`;
    users.push({ id: `u_demo${i + 1}`, name, email: `${name.split(' ')[0].toLowerCase()}${i + 1}@example.com`, password: demoHash, role: 'customer', city: pick(CITIES), demo: true, createdAt: new Date(now - rint(2, 100) * 864e5).toISOString() });
  }

  const STAT = ['Delivered', 'Delivered', 'Delivered', 'Shipped', 'Processing', 'Pending', 'Cancelled'];
  const orders = [];
  for (let i = 0; i < 96; i++) {
    const daysAgo = Math.floor(Math.pow(rng(), 1.3) * 30);
    const cust = users[rint(1, users.length - 1)];
    const lines = [];
    const n = rint(1, 3);
    for (let k = 0; k < n; k++) {
      const p = products[Math.floor(Math.pow(rng(), 1.6) * products.length)];
      if (p.price > 2000 && rng() > 0.15) continue;
      const qty = rint(1, 2);
      lines.push({ productId: p.id, name: p.name, brand: p.brand, image: p.image, category: p.category, price: p.price, qty, size: p.sizes[0] || '', color: p.colors[0]?.name || '' });
      p.sold += qty;
    }
    if (!lines.length) continue;
    const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0);
    const shipping = subtotal >= 100 ? 0 : 5;
    const created = new Date(now - daysAgo * 864e5 - rint(0, 23) * 36e5);
    orders.push({
      id: `SV${String(10240 + i)}`,
      userId: cust.id,
      customer: { name: cust.name, email: cust.email, phone: '+92 3xx xxxxxxx', address: 'House 12, Street 4', city: cust.city || 'Islamabad' },
      items: lines, subtotal, discount: 0, shipping, total: subtotal + shipping,
      payment: rng() > 0.35 ? 'Cash on Delivery' : 'Bank Transfer',
      status: daysAgo < 2 ? pick(['Pending', 'Processing']) : pick(STAT),
      demo: true,
      createdAt: created.toISOString(),
    });
  }

  const visits = [];
  for (let d = 29; d >= 0; d--) {
    const date = new Date(now - d * 864e5).toISOString().slice(0, 10);
    visits.push({ id: date, date, count: rint(120, 420) + (29 - d) * 6, demo: true });
  }

  const messages = [
    { id: 'm1', name: 'Hamza Raza', email: 'hamza@example.com', subject: 'Size exchange', message: 'Hi, can I exchange my Air Force 1 for a size 10? The 9 is a little tight.', read: false, demo: true, createdAt: new Date(now - 3 * 36e5).toISOString() },
    { id: 'm2', name: 'Zainab Malik', email: 'zainab@example.com', subject: 'Bulk order for cricket club', message: 'We need 15 Kashmir Willow bats and 30 balls for our club. Do you offer bulk pricing?', read: false, demo: true, createdAt: new Date(now - 26 * 36e5).toISOString() },
    { id: 'm3', name: 'Omar Sheikh', email: 'omar@example.com', subject: 'Delivery time to Peshawar', message: 'How many days does delivery to Peshawar usually take?', read: true, demo: true, createdAt: new Date(now - 3 * 864e5).toISOString() },
    { id: 'm4', name: 'Sana Iqbal', email: 'sana@example.com', subject: 'Watch warranty', message: 'Does the Seiko Prospex come with an international warranty card?', read: true, demo: true, createdAt: new Date(now - 6 * 864e5).toISOString() },
  ];

  return {
    products,
    categories: CATEGORIES.map((c, i) => ({ id: c.slug, ...c, order: i + 1, active: true })),
    brands: BRANDS.map((b) => ({ id: slugify(b), name: b, featured: ['Nike', 'Adidas', 'Puma', 'Apple', 'Rolex', 'Sony', "Levi's", 'Gucci', 'Samsung', 'Logitech', 'Hugo Boss', 'Wilson'].includes(b) })),
    banners: buildBanners(),
    coupons: [
      { id: 'c1', code: 'WELCOME10', type: 'percent', value: 10, minOrder: 0, active: true },
      { id: 'c2', code: 'SAVE25', type: 'fixed', value: 25, minOrder: 200, active: true },
      { id: 'c3', code: 'SPORTS15', type: 'percent', value: 15, minOrder: 50, active: false },
    ],
    users,
    orders,
    messages,
    reviews: [],
    subscribers: [],
    visits,
    settings: [{ id: 'site', ...DEFAULT_SETTINGS }],
  };
}
