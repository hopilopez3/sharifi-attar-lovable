export type FamilyKey = 'oud' | 'warm' | 'fresh' | 'floral' | 'prayer';
export type SizeKey = '3ML' | '6ML' | '12ML';
export type OccasionKey = 'prayer' | 'wedding' | 'office' | 'signature';
export type LangKey = 'en' | 'bn';

export interface Oil {
  id: string;
  name: string;
  slug?: string;
  alias?: string;
  disclaimer?: string;
  img: string;
  family: FamilyKey;
  tier: 299 | 349 | 449 | 599;  p12?: number;
  acc: string;
  top: string;
  heart: string;
  base: string;
  long: string;
  r: [number, number, number, number, number, number];
  occ: OccasionKey[];
}

export interface GiftVariant {
  l: string;
  p: number;
  o: number;
  s: string;
}

export interface GiftSet {
  id: string;
  name: string;
  img: string;
  occ: string;
  inc: string;
  vars: GiftVariant[];
}

export interface BagItem {
  k: string;
  id: string;
  n: string;
  v: string;
  p: number;
  q: number;
}

export const CDN = 'https://cdn.pathao.com/uploads/enterprise/';
export const SB = 'https://sharifiattar.pathao.shop/products/';
export const WA = '8801620413401';

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export const oilSlug = (o: Oil): string => o.slug ?? slugify(o.name); export const TIER: Record<Oil['tier'], Record<SizeKey, number>> = {
  299: { '3ML': 299, '6ML': 499, '12ML': 899 },
  349: { '3ML': 349, '6ML': 599, '12ML': 1099 },
  449: { '3ML': 449, '6ML': 799, '12ML': 1399 },
  599: { '3ML': 599, '6ML': 999, '12ML': 1800 },
};

export const CPD: Record<LangKey, Record<SizeKey, string>> = {
  en: { '3ML': '৳15 - ৳30 / day', '6ML': '৳11 - ৳22 / day', '12ML': '৳9 - ৳18 / day' },
  bn: { '3ML': '৳১৫ - ৳৩০ / দিন', '6ML': '৳১১ - ৳২২ / দিন', '12ML': '৳৯ - ৳১৮ / দিন' },
};

export const FAM: Record<FamilyKey, string> = {
  oud: 'Royal Oud',
  warm: 'Warm & Spiced',
  fresh: 'Fresh & Citrus',
  floral: 'Floral & Sweet',
  prayer: 'Prayer & Musk',
};

export const FAM_I18N: Record<LangKey, Record<FamilyKey, string>> = {
  en: FAM,
  bn: {
    oud: 'রয়েল উদ',
    warm: 'ওয়ার্ম ও স্পাইসড',
    fresh: 'ফ্রেশ ও সাইট্রাস',
    floral: 'ফ্লোরাল ও মিষ্টি',
    prayer: 'নামাজ ও মাস্ক',
  },
};

export const PAL: Record<string, string[]> = {
  '3IW87KI9': ['#e4ae3e', '#6a400a', '216,162,62', '140,84,22'],
  'OEBD0YDB': ['#cb4961', '#521122', '203,73,97', '102,22,42'],
  '50IEBLJL': ['#b0672d', '#421e0a', '176,103,45', '92,40,14'],
  '8A9SKNRQ': ['#ebd090', '#6d5522', '232,204,136', '118,92,38'],
  'MM1BNN4J': ['#38ab93', '#0f4238', '56,171,147', '18,86,74'],
  'QR1TG0C8': ['#cf7430', '#4f210a', '218,124,52', '106,46,16'],
  oud: ['#c98c2f', '#4c2b0a'],
  warm: ['#c6682e', '#4a200b'],
  fresh: ['#38a08c', '#0f3b32'],
  floral: ['#b54c6a', '#471526'],
  prayer: ['#d9c48a', '#554621'],
};

export const oilPrice=(o:Oil,size:SizeKey):number=>size==='12ML'&&o.p12?o.p12:TIER[o.tier][size]; export const OILS: Oil[] = [
  { id: '3IW87KI9', name: 'Sultan', img: '817254c9-97fd-4f49-9851-6641b853ecdb.jpeg', family: 'oud', tier: 599, acc: 'Fresh Citrus · Florals & Warm Spices · Rich Woods & Smooth Musk', top: 'Fresh Citrus', heart: 'Florals & Warm Spices', base: 'Rich Woods & Smooth Musk', long: '12–16h', r: [95, 78, 62, 38, 76, 60], occ: ['prayer', 'signature'] },
  { id: '9D7PYZ6X', name: 'Shahi Oud', p12: 1799, img: 'c09f7fa3-33b1-49ad-8807-9749172fa7b8.jpeg', family: 'oud', tier: 599, acc: 'Honey · Saffron · Smoked Oud', top: 'Mandarin · Black Pepper · Saffron', heart: 'Honeycomb · Rose · Star Anise', base: 'Smoked Oud · Cinnamon · Woods', long: '12–16h', r: [92, 82, 50, 34, 78, 48], occ: ['wedding', 'signature'] },
  { id: '50IEBLJL', name: 'Tobacco Oud', p12: 1799, img: '8f2b8734-3a88-4050-82c1-1a587c1881ec.jpeg', family: 'oud', tier: 599, acc: 'Toasted Leaf · Dark Oud', top: 'Citrus Peel · Black Pepper', heart: 'Roasted Tobacco Leaf · Cinnamon', base: 'Dark Oud · Coriander · Woods', long: '12–16h', r: [96, 88, 20, 25, 62, 52], occ: ['signature'] },
  { id: 'OEBD0YDB', name: 'Oud Rose', p12: 1799, img: '4dffd542-ab9a-4e42-b80f-6e6e04ed4611.png', family: 'oud', tier: 599, acc: 'Damask Rose · Pure Oud', top: 'Bergamot · Plum · Lavender', heart: 'Damask Rose · Cardamom · Jasmine', base: 'Aged Agarwood · Saffron · Amber', long: '12–16h', r: [86, 58, 96, 35, 68, 54], occ: ['wedding'] },
  { id: 'HPEKU15D', name: 'Kashmiri Oud', p12: 1799, img: 'ed820fd9-d469-4074-a0a1-b3fc77c32fbe.jpeg', family: 'oud', tier: 599, acc: 'Saffron Mist · Forest Oud', top: 'Bergamot · Mint · Saffron', heart: 'Red Rose · Jasmine · Incense', base: 'Kashmiri Oud · Sandalwood · Vanilla', long: '12–16h', r: [94, 65, 58, 42, 60, 64], occ: ['prayer', 'signature'] },
  { id: 'ZUEPLUAD', name: 'Arabian Oud', img: '7b380403-7701-490f-a543-7422c6055953.png', family: 'oud', tier: 599, acc: 'Incense · Honey · Oud', top: 'Saffron · Pink Pepper · Citrus', heart: 'Oud · Rose · Incense Resins', base: 'Amber · Sandal · Musk · Leather · Honey', long: '12–16h', r: [95, 74, 60, 30, 82, 66], occ: ['prayer', 'wedding'] },
  { id: 'ZZAVX4KF', name: 'Night Oud', img: '1342fed0-e073-40e6-ae48-2e554bc80f8d.png', family: 'oud', tier: 599, acc: 'Leather · Smoke · Rose Oud', top: 'Bergamot · Pink Pepper · Saffron', heart: 'Agarwood · Rose · Frankincense', base: 'Amber · Musk · Leather · Vetiver', long: '12–16h', r: [94, 80, 55, 32, 70, 58], occ: ['wedding', 'signature'] },
  { id: '8A9SKNRQ', name: 'Khilaf-e-Kaba', img: '5d8da018-525f-4e69-b369-aa50214b3aae.jpeg', family: 'prayer', tier: 599, acc: 'Taif Rose · Incense · White Oud', top: 'Ylang-Ylang · Bergamot · Apricot', heart: 'Taif Rose · Iris · Jasmine · Incense', base: 'Saffron · Agarwood · Amber Resin', long: '12–14h', slug: 'ghilaf-e-kaaba', alias: 'Ghilaf e Kaaba', r: [76, 48, 88, 40, 74, 80], occ: ['prayer'] },
  { id: 'ROP10HCI', name: 'White Oud', img: '137187bb-bcca-445d-99fe-67839b3450a7.png', family: 'prayer', tier: 599, acc: 'Powdery White Musk · Oud', top: 'Bergamot · Mandarin · Cardamom', heart: 'White Oud · Sandalwood · Rose', base: 'White Musk · Amber · Vanilla', long: '10–14h', r: [72, 44, 62, 48, 58, 95], occ: ['prayer', 'office'] },
  { id: 'QR1TG0C8', name: 'Khamrah', img: 'df39bdcf-eb67-49b5-955f-daa44604dd87.jpg', family: 'warm', tier: 449, acc: 'Cinnamon · Dates · Vanilla', top: 'Bergamot · Nutmeg · Cinnamon', heart: 'Sweet Dates · Praline · Tuberose', base: 'Roasted Vanilla · Tonka · Myrrh', long: '10–14h', r: [42, 92, 38, 24, 98, 48], occ: ['wedding', 'signature'] },
  { id: 'TN738TXK', name: 'Arabian Tonka', img: 'd1f7776b-0791-41ba-9601-1d385ee259cf.jpeg', family: 'warm', tier: 449, acc: 'Tonka · Almond · Dark Oud', top: 'Bergamot · Lemon · Lavender', heart: 'Roasted Tonka · Mint · White Woods', base: 'Vanilla Pods · Almond · Dark Oud', long: '10–14h', r: [66, 76, 32, 36, 95, 52], occ: ['signature'] },
  { id: 'ARBG8XIR', name: 'Althair', img: '09339657-9ebc-467b-b06e-c7231ce77225.jpg', family: 'warm', tier: 449, acc: 'Bourbon Vanilla · Spice', top: 'Orange Blossom · Cinnamon · Cardamom', heart: 'Bourbon Vanilla · Elemi', base: 'Praline · Musk · Guaiac Wood', long: '10–12h', r: [46, 72, 38, 38, 94, 64], occ: ['signature'] },
  { id: '2WDLPU12', name: 'Most Wanted', img: 'cac1fb02-6bc1-4294-9708-dce7110289da.jpeg', family: 'warm', tier: 449, acc: 'Cardamom · Toffee · Amber', top: 'Crushed Cardamom', heart: 'Warm Toffee Accord', base: 'Amberwood · Deep Musk', long: '10–12h', r: [54, 88, 20, 22, 92, 58], occ: ['wedding'] },
  { id: 'VW0JYT5J', name: 'Musk Amber', img: 'ef6ffd3e-ccd3-412b-a5c4-26e3b9f9e89c.jpg', family: 'warm', tier: 449, acc: 'Golden Amber · Skin Musk', top: 'Bergamot · Apple · Lavender · Saffron', heart: 'Musk · Rose · Jasmine · Benzoin', base: 'Amber · Sandalwood · Vanilla', long: '10–14h', r: [58, 56, 64, 45, 86, 92], occ: ['wedding'] },
  { id: '6Z5SNEIK', name: 'Baccarat Rouge Inspired', img: '068f994b-dc8e-4a4d-aedd-644958d23c13.jpeg', family: 'warm', tier: 449, acc: 'Saffron · Ambergris · Cedarwood', top: 'Saffron · Jasmine', heart: 'Amberwood · Ambergris', base: 'Cedarwood · Fir Resin · Burnt Sugar · Cotton Candy · Ambroxan · Oakmoss', long: '12–14h', slug: 'baccarat-rouge', disclaimer: 'Baccarat Rouge Inspired is our own inspired interpretation. It is not an original designer perfume and is not affiliated with or endorsed by the original brand; all trademarks belong to their respective owners.', r: [60, 72, 58, 34, 94, 62], occ: ['signature'] },
  { id: 'Y73PR5ZL', name: 'Vampire Blood', img: '4c603da5-ab1a-422b-9782-f59da9fcdf9a.jpg', family: 'floral', tier: 449, acc: 'Dark Cherry · Velvet Rose', top: 'Red Berries · Dark Cherry · Plum', heart: 'Jasmine · Rose · Clove · Incense', base: 'Black Musk · Amber · Vanilla', long: '10–14h', r: [42, 60, 82, 28, 90, 74], occ: ['wedding'] },
  { id: 'MM1BNN4J', name: 'Tygar', img: 'b217a786-93c9-49a8-ba9d-6818a3d55a25.png', family: 'fresh', tier: 449, acc: 'Grapefruit · Ginger · Woods', top: 'Ruby Grapefruit · Citrus Zest', heart: 'Fresh Ginger · White Jasmine', base: 'Vetiver · Clean Woods · Ambergris', long: '8–12h', r: [58, 64, 34, 96, 38, 62], occ: ['office'] },
  { id: '7Y0YCSY3', name: 'Vibrato', img: 'c4d52340-fd35-4b5c-a1f2-2e193d07d524.png', family: 'fresh', tier: 449, acc: 'Bergamot · Jasmine · Cedar', top: 'Bergamot · Lemon · Grapefruit', heart: 'Herbal Jasmine · Ginger', base: 'Powdery Musk · Cedarwood', long: '8–12h', r: [52, 50, 46, 94, 30, 72], occ: ['office'] },
  { id: 'PDMW7U1M', name: 'Silver Mountain', img: '1324cc8a-1724-4db3-ba85-db75d4305ea0.png', family: 'fresh', tier: 449, acc: 'Green Tea · Crisp Musk', top: 'Mandarin · Lime · Blackcurrant', heart: 'Green Tea · Blue Orchid · Jasmine', base: 'Sandalwood · White Musk', long: '8–12h', r: [44, 28, 48, 92, 26, 86], occ: ['office'] },
  { id: 'OZPT65HT', name: 'Pacific Chill', img: '9afee829-bd42-450b-8bc9-d12700558a4e.png', family: 'fresh', tier: 449, acc: 'Citron · Cooling Mint · Fig', top: 'Citron · Orange · Cooling Mint', heart: 'Apricot · Basil · May Rose', base: 'Fig · Dates · Ambrette Musk', long: '8–10h', r: [28, 32, 52, 96, 46, 66], occ: ['office'] },
  { id: 'RREDYXF4', name: 'Hugo Boss', img: 'df0c7ac0-83c6-42ae-aab5-72bfdad40d9d.png', family: 'fresh', tier: 449, acc: 'Crisp Apple · Cinnamon · Cedar', top: 'Apple · Bergamot · Black Pepper', heart: 'Cinnamon · Cardamom · Chestnut', base: 'Sandalwood · Cedarwood · Vetiver', long: '8–12h', r: [62, 68, 28, 74, 56, 58], occ: ['office'] },
  { id: 'B696YMM5', name: 'Madawi', img: '6d6cefb8-b94e-4a01-96be-395c9bca2a9e.png', family: 'floral', tier: 449, acc: 'Peach Blossom · Silk Musk', top: 'Peach · Apple Blossom', heart: 'Pineapple Flower · Rose', base: 'Patchouli · Clean Musk', long: '8–12h', r: [32, 26, 86, 58, 76, 78], occ: ['wedding'] },
  { id: 'RXTVUWMB', name: 'Prada Paradoxe', img: '6f308615-5273-413b-b838-0ec15f58f532.jpg', family: 'floral', tier: 349, acc: 'Neroli · Sheer Amber · Musk', top: 'Pear · Tangerine · Bergamot', heart: 'Orange Blossom · Neroli · Jasmine', base: 'White Musk · Warm Amber', long: '8–10h', r: [26, 24, 88, 68, 72, 82], occ: ['office'] },
  { id: 'P95Z6D5W', name: 'Paris Hilton Style', img: 'd6dd7781-eb8d-4a1e-802e-d030deef59e3.jpg', family: 'floral', tier: 349, acc: 'Peach · Lily · Sandalwood', top: 'Melon · Peach · Apple', heart: 'Freesia · Lily · Jasmine', base: 'Soft Sandalwood · Musk', long: '8–10h', r: [30, 20, 84, 64, 74, 72], occ: ['office'] },
  { id: 'A9QFZ7RG', name: 'Dunhill Desire', img: 'e6f1f879-7af4-4ffd-8645-64c409bfb787.png', family: 'warm', tier: 349, acc: 'Red Apple · Teakwood · Vanilla', top: 'Red Apple · Bergamot · Lemon', heart: 'Rose · Teakwood · Patchouli', base: 'Vanilla · Velvet Musk', long: '8–12h', r: [56, 54, 48, 66, 78, 64], occ: ['office'] },
  { id: 'LJP2QV9I', name: 'Versace Eros', img: 'f94f7a43-d6ae-4b75-a756-26b1baeebc27.png', family: 'fresh', tier: 349, acc: 'Electric Mint · Vanilla', top: 'Mint · Green Apple · Lemon', heart: 'Tonka Bean · Geranium', base: 'Madagascar Vanilla · Cedar', long: '8–12h', r: [46, 48, 36, 84, 80, 54], occ: ['wedding'] },
  { id: 'OATGKDY9', name: 'Badar', img: '8492fb9b-2d26-4f0a-b9a1-797d884c865b.png', family: 'floral', tier: 349, acc: 'Wild Honey · Rose · Amber', top: 'Sweet Blossom · Spice', heart: 'Golden Honey · Rose', base: 'Warm Amber · Soft Woods', long: '8–12h', r: [48, 54, 78, 28, 88, 62], occ: ['prayer'] },
  { id: 'W3FCHWM7', name: 'Ehsas Al Arabia', img: '0cf9b600-ac6e-4987-b508-ed2662df1504.png', family: 'floral', tier: 349, acc: 'Saffron Rose · Gentle Oud', top: 'Saffron Rose · Citrus', heart: 'Warm Incense · Jasmine', base: 'Soft Oud · Musk', long: '8–12h', r: [60, 52, 82, 36, 68, 78], occ: ['prayer'] },
  { id: '7AQV9CXU', name: 'Sabaya', img: 'f849fb16-084f-4c7a-b2a7-05b84a0c4b11.jpeg', family: 'floral', tier: 299, acc: 'Sweet Rose · White Musk', top: 'Sweet Citrus · Rose', heart: 'Jasmine · Soft Florals', base: 'Velvet White Musk', long: '8–10h', r: [20, 18, 90, 62, 72, 84], occ: ['office'] },
  { id: 'ZOR9VUBJ', name: 'Jannatul Ferdous', img: '761f9362-f188-4890-a1bb-74695d500ce6.png', family: 'prayer', tier: 299, acc: 'Lotus · Jasmine · Herbs', top: 'Fresh Mint · Herbs · Citrus', heart: 'Pink Lotus · Rose · Jasmine', base: 'Sandalwood · Amber · Agarwood', long: '8–12h', r: [64, 46, 84, 58, 56, 74], occ: ['prayer'] },
  { id: 'C6OPLCKF', name: 'Al Musk', img: '07daf212-acc8-4690-a03d-57533771a133.png', family: 'prayer', tier: 299, acc: 'Pure Linen · White Musk', top: 'Soft Powdery Air', heart: 'Clean Linen Musk', base: 'Skin-Safe White Musk', long: '8–10h', r: [22, 12, 42, 40, 34, 98], occ: ['prayer', 'office'] },
  { id: 'IK5TCDJ6', name: 'Silver Cool', img: 'fd7f3867-34ce-4533-b2fe-2f790dfa1cab.jpg', family: 'fresh', tier: 299, acc: 'Cool Bergamot · Cedar', top: 'Cool Bergamot · Mint', heart: 'Aquatic Breeze', base: 'Light Cedar Musk', long: '8–10h', r: [42, 24, 28, 94, 20, 76], occ: ['office'] },
  { id: '1PO6Q5LL', name: 'Saat Safa', img: '56fb935d-b3b6-4efc-86b0-7e70b0c1e3b9.png', family: 'prayer', tier: 299, acc: 'Cool Herbs · Rosewater', top: 'Cool Herbs · Mint', heart: 'Subtle Rosewater', base: 'Pure Green Musk', long: '8–10h', r: [34, 28, 68, 66, 30, 86], occ: ['prayer'] },
  { id: 'B2Y0WNBK', name: 'Aseel', img: 'e7a7faee-19d7-4df4-b00d-7a0678a4e92e.png', family: 'prayer', tier: 299, acc: 'Spicy Rose · Soft Woods', top: 'Red Rose · Light Spice', heart: 'Saffron Accord', base: 'Warm Woods · Musk', long: '8–12h', r: [58, 64, 86, 28, 62, 72], occ: ['prayer'] },
];

export const VAULT: string[] = ['3IW87KI9', 'OEBD0YDB', '50IEBLJL', '9D7PYZ6X', '8A9SKNRQ', 'MM1BNN4J', 'TN738TXK', 'HPEKU15D', 'PDMW7U1M', 'ZOR9VUBJ'];
export const HERO_CHIPS: string[] = ['3IW87KI9', 'OEBD0YDB', '50IEBLJL', '8A9SKNRQ', 'MM1BNN4J', 'QR1TG0C8'];
export const LB: string[] = ['3IW87KI9', 'ZUEPLUAD', '8A9SKNRQ', 'ROP10HCI', 'C6OPLCKF'];
export const LT: string[] = ['OEBD0YDB', 'QR1TG0C8', '6Z5SNEIK', 'MM1BNN4J', 'Y73PR5ZL'];

export const OCC_MAP: Record<OccasionKey, string[]> = {
  prayer: ['8A9SKNRQ', '3IW87KI9', 'ZOR9VUBJ'],
  wedding: ['OEBD0YDB', 'Y73PR5ZL', 'QR1TG0C8'],
  office: ['MM1BNN4J', 'PDMW7U1M', 'RREDYXF4'],
  signature: ['6Z5SNEIK', '50IEBLJL', 'TN738TXK'],
};

export const OCCASIONS: Record<LangKey, { key: OccasionKey; num: string; title: string; tag: string; desc: string }[]> = {
  en: [
    { key: 'prayer', num: '01', title: 'Jummah & Prayer', tag: 'Pure · Alcohol-Free', desc: 'Crisp musk, Taif rose & aged oud crafted for spiritual clarity.' },
    { key: 'wedding', num: '02', title: 'Biye & Events', tag: 'Grand Projection', desc: 'Commanding saffron, dark cherry & warm amber that lingers past midnight.' },
    { key: 'office', num: '03', title: 'Office & Campus', tag: 'Crisp · Fresh', desc: 'Grapefruit, bergamot & linen musk tuned for Dhaka heat.' },
    { key: 'signature', num: '04', title: 'Quiet Luxury', tag: 'Evening Depth', desc: 'Roasted tonka, saffron ambergris & dark oud for memorable presence.' },
  ],
  bn: [
    { key: 'prayer', num: '০১', title: 'জুম্মা ও নামাজ', tag: 'খাঁটি · অ্যালকোহল-মুক্ত', desc: 'ইবাদত ও প্রশান্তির জন্য স্নিগ্ধ মাস্ক, তায়েফ রোজ ও প্রাচীন উদ।' },
    { key: 'wedding', num: '০২', title: 'বিয়ে ও অনুষ্ঠান', tag: 'জোরালো ঘ্রাণ', desc: 'জাফরান, ডার্ক চেরি ও উষ্ণ আম্বরের রাজকীয় ঘ্রাণ যা মধ্যরাত পর্যন্ত থাকে।' },
    { key: 'office', num: '০৩', title: 'অফিস ও ক্যাম্পাস', tag: 'সতেজ · স্নিগ্ধ', desc: 'ঢাকার গরমের জন্য মানানসই গ্রেপফ্রুট, বার্গামট ও পরিষ্কার হোয়াইট মাস্ক।' },
    { key: 'signature', num: '০৪', title: 'সিগনেচার লাক্সারি', tag: 'সন্ধ্যার আভিজাত্য', desc: 'রোস্টেড টঙ্কা, জাফরান আম্বারগ্রিস ও ডার্ক উদের অনন্য ব্যক্তিত্ব।' },
  ],
};

export const GIFTS: GiftSet[] = [ { id:'PP9VZ6TQ', name:'All-Rounder Discovery Pack', img:'585f1520-ba1f-457d-8a57-8d84fff0033c.webp', occ:'Try 5 signature scents · 5 × 3ML', inc:'Jannatul Ferdous, Dunhill Desire, Versace Eros, Khamrah & Aseel — 3ML each', vars:[{l:'5 × 3ML',p:1499,o:1895,s:'SB+PP9VZ6TQ'}] },
  { id: '65CHH70F', name: 'Designer Luxury Trio', img: 'b0984da5-029e-4ca0-a1e7-2e0ded527b5f.webp', occ: 'Modern Luxury', inc: 'Baccarat Rouge Inspired + Hugo Boss + Pacific Chill', vars: [{ l: '3 × 3ML', p: 1149, o: 1347, s: '-15%' }] },
  { id: 'P9SGMBWN', name: 'Sunnah Ramadan Trio', img: 'e08f86e6-f936-428f-a4a9-f902c9923d0a.webp', occ: 'Prayer & Heritage', inc: 'Khilaf-e-Kaba + Arabian Oud + Jannatul Ferdous', vars: [{ l: '3 × 3ML', p: 1299, o: 1497, s: '-13%' }] },
  { id: '9PKOBQ7S', name: 'Biye Night Party Duo', img: '65dfbca6-25b2-4ca0-bbcb-e5d94816db4e.jpg', occ: 'Weddings & Events', inc: 'Vampire Blood + Musk Amber', vars: [{ l: '2 × 3ML', p: 799, o: 898, s: '-11%' }, { l: '2 × 6ML', p: 1399, o: 1598, s: '-12%' }] },
  { id: 'EYKVIF5H', name: 'His & Hers Duo', img: 'ea6b0289-388e-4e96-8582-9c7a8db903c8.webp', occ: 'COUPLES & DUOS', inc: 'Versace Eros + Prada Paradoxe', vars: [{ l: '2 × 3ML', p: 599, o: 698, s: '-14%' }, { l: '2 × 6ML', p: 999, o: 1198, s: '-17%' }] },
  { id: 'C17KK1QV', name: 'Blind-Buy Safe Trio', img: '979d6c58-8350-4e59-9a5b-09c2bb578ef1.jpeg', occ: 'FIRST-TIME COMBO', inc: 'Jannatul Ferdous + Ehsas Al Arabia + Al Musk', vars: [{ l: '3 × 3ML', p: 899, o: 947, s: '-5%' }] },
];

export const RIT: Record<LangKey, { t: string; d: string; p: number[] }[]> = {
  en: [
    { t: 'Step 01 · Inner Wrists', d: '“One touch per wrist releases saffron, bergamot & citrus evenly all day.”', p: [1, 0.28, 0.25, 0.22] },
    { t: 'Step 02 · Behind Ears', d: '“Pulse warmth behind the earlobe creates an intimate, unforgettable trail.”', p: [0.28, 1, 0.25, 0.22] },
    { t: 'Step 03 · Never Rub Together', d: '“Let oil settle naturally so delicate top notes unfold cleanly over 30 minutes.”', p: [0.25, 0.25, 1, 0.22] },
    { t: 'Step 04 · Cotton & Panjabi Cuff', d: '“Zero alcohol means pure oil bonds safely to collar & cuffs into tomorrow.”', p: [0.22, 0.22, 0.22, 1] },
  ],
  bn: [
    { t: 'ধাপ ০১ · কব্জির ভেতরে', d: '“প্রতি কব্জিতে হালকা ছোঁয়ায় জাফরান, বার্গামট ও সাইট্রাস সারাদিন ছড়ায়।”', p: [1, 0.28, 0.25, 0.22] },
    { t: 'ধাপ ০২ · কানের পেছনে', d: '“কানের পেছনের পালস পয়েন্টের উষ্ণতায় তৈরি হয় মনকাড়া ঘ্রাণের আবেশ।”', p: [0.28, 1, 0.25, 0.22] },
    { t: 'ধাপ ০৩ · কখনো ঘষবেন না', d: '“কব্জি ঘষলে সূক্ষ্ম টপ নোট নষ্ট হয়ে যায়। তেলকে স্বাভাবিকভাবে মিশে যেতে দিন।”', p: [0.25, 0.25, 1, 0.22] },
    { t: 'ধাপ ০৪ · সুতি কাপড় ও পাঞ্জাবির কফ', d: '“অ্যালকোহল না থাকায় খাঁটি আতর কাপড়ে নিরাপদে পরদিন পর্যন্ত স্থায়ী হয়।”', p: [0.22, 0.22, 0.22, 1] },
  ],
};

export const RITUAL_STEPS: Record<LangKey, { num: string; title: string; desc: string }[]> = {
  en: [
    { num: '01', title: 'Warm Pulse Points', desc: 'A single glide per inner wrist lets body warmth diffuse top notes smoothly.' },
    { num: '02', title: 'Behind Ears & Collar', desc: 'Dab behind the earlobe so your heart notes bloom gracefully as you move.' },
    { num: '03', title: 'Never Rub Wrists', desc: 'Friction crushes citrus & rose molecules. Let pure oil settle naturally.' },
    { num: '04', title: 'Touch Cotton & Panjabi Cuff', desc: 'Alcohol-free pure oil clings softly to natural fabric into the next morning.' },
  ],
  bn: [
    { num: '০১', title: 'কব্জির পালস পয়েন্ট', desc: 'প্রতি কব্জিতে একবার হালকা রোল করলে শরীরের উষ্ণতায় টপ নোট দারুণভাবে ছড়ায়।' },
    { num: '০২', title: 'কানের পেছনে ও কলারে', desc: 'কানের পেছনে হালকা ছোঁয়া দিন যাতে হাঁটাচলার সাথে সাথে ঘ্রাণ ভেসে ওঠে।' },
    { num: '০৩', title: 'কব্জি ঘষবেন না', desc: 'ঘষা লাগলে সাইট্রাস ও গোলাপের সূক্ষ্ম নোট ভেঙে যায়। স্বাভাবিকভাবে বসতে দিন।' },
    { num: '০৪', title: 'সুতি কাপড় ও পাঞ্জাবির হাতায়', desc: 'অ্যালকোহল-মুক্ত খাঁটি আতর সুতি কাপড়ে পরদিন সকাল পর্যন্ত স্থায়ী থাকে।' },
  ],
};

export const SHORTS: Record<LangKey, { kicker: string; title: string; desc: string; href: string; cta: string }[]> = {
  en: [
    { kicker: 'Flagship Review', title: '“Sultan Attar: Nothing Mixed”', desc: 'Inside our signature royal blend and ornate 3ML, 6ML & 12ML roll-on bottles.', href: 'https://www.youtube.com/shorts/h7DYpID-8LI', cta: 'Watch Short →' },
    { kicker: 'Longevity Test', title: '“Arabian Oud & Long-Lasting Oils”', desc: 'Why pure undiluted agarwood & ambergris outlasts alcohol spray EDPs.', href: 'https://www.youtube.com/shorts/Nmb4CE-VTtU', cta: 'Watch Short →' },
    { kicker: 'Purity Guide', title: '“How to Spot 100% Pure Attar”', desc: 'What makes undiluted alcohol-free attar perform all day in Dhaka heat.', href: 'https://www.youtube.com/shorts/X7_cu6tjUgE', cta: 'Watch Short →' },
  ],
  bn: [
    { kicker: 'ফ্ল্যাগশিপ রিভিউ', title: '“সুলতান আতর: কিছুই মেশানো নয়”', desc: 'আমাদের সিগনেচার রয়েল ব্লেন্ড এবং ৩এমএল, ৬এমএল ও ১২এমএল রোল-অন বোতলের ঝলক।', href: 'https://www.youtube.com/shorts/h7DYpID-8LI', cta: 'শর্ট দেখুন →' },
    { kicker: 'স্থায়িত্ব পরীক্ষা', title: '“অ্যারাবিয়ান উদ ও দীর্ঘস্থায়ী আতর”', desc: 'খাঁটি আগরউড ও আম্বর কেন অ্যালকোহল স্প্রে পারফিউমের চেয়ে বেশি সময় থাকে।', href: 'https://www.youtube.com/shorts/Nmb4CE-VTtU', cta: 'শর্ট দেখুন →' },
    { kicker: 'খাঁটি আতর গাইড', title: '“১০০% খাঁটি আতর চেনার উপায়”', desc: 'ঢাকার গরমেও কেন খাঁটি অ্যালকোহল-মুক্ত আতর সারাদিন সতেজ থাকে।', href: 'https://www.youtube.com/shorts/X7_cu6tjUgE', cta: 'শর্ট দেখুন →' },
  ],
};

export const FAQ_ITEMS: Record<LangKey, { q: string; a: string }[]> = {
  en: [
    {
      q: 'Are Sharifi Attar oils 100% pure and alcohol-free?',
      a: 'Yes. Every oil in our 34-scent collection is 100% undiluted and completely alcohol-free, making it safe for Jummah, daily prayer, skin, and cotton or panjabi fabrics.',
    },
    {
      q: 'What bottle will I actually receive in my parcel?',
      a: 'The large crystal-stopper photos illustrate each scent mood. Your order arrives in a compact, ornate pocket-sized roll-on bottle with a ribbed gold onion-dome cap and smooth matte white plastic roll-on tip: 3ML in ornate green, 6ML in purple ornate, and 12ML in ornate red.',
    },
    {
      q: 'How much is Cash on Delivery and how fast do you deliver?',
      a: 'Inside Dhaka delivery is ৳60 (2 days) and outside Dhaka is ৳120 (3 days nationwide). You can inspect your parcel on delivery with zero advance payment required.',
    },
    {
      q: 'What if a bottle arrives damaged or wrong?',
      a: 'We offer a 7-day free replacement for any damaged, leaked, or wrong item when you share an unboxing video. Eligible COD refunds are sent via bKash, Nagad, or bank transfer within 3 to 5 working days.',
    },
    {
      q: 'Can I smell the oils in person before buying?',
      a: 'Yes. Visit our Bashundhara City counter at Level 1, Block C, Shop 95, Panthapath, Dhaka 1215 (10:00 AM to 8:00 PM, closed Tuesday). Online orders via WhatsApp and Pathao Shop are open 24/7.',
    },
    {
      q: 'How long does one 3ML, 6ML, or 12ML bottle last?',
      a: 'Because pure oil only needs two light glides a day, a 3ML bottle lasts around 20 days, 6ML lasts around 45 days, and 12ML lasts around 100 days.',
    },
  ],
  bn: [
    {
      q: 'শরীফি আতর কি ১০০% খাঁটি এবং অ্যালকোহল-মুক্ত?',
      a: 'হ্যাঁ। আমাদের ৩৪টি আতরের প্রতিটিই ১০০% খাঁটি, অ্যালকোহল-মুক্ত এবং কোনো কেমিক্যাল বা মিশ্রণ ছাড়া। নামাজ, জুম্মা এবং ত্বক বা পাঞ্জাবিতে ব্যবহারের জন্য সম্পূর্ণ নিরাপদ।',
    },
    {
      q: 'অর্ডার করলে আমি ঠিক কেমন বোতল পাব?',
      a: 'বড় ক্রিস্টাল বোতলের ছবিগুলো ঘ্রাণের আবহ বোঝানোর জন্য। ডেলিভারিতে আপনি পাবেন দারুণ নকশাদার পকেট-সাইজ রোল-অন বোতল, যাতে আছে সোনালি ডোম ক্যাপ ও স্মুথ ম্যাট সাদা রোল-অন টিপ: ৩এমএল নকশাদার পকেট রোল-অন, ৬এমএল নকশাদার পকেট রোল-অন এবং ১২এমএল রুবি লাল রঙে।',
    },
    {
      q: 'ডেলিভারি চার্জ কত এবং কত দিনে হাতে পাব?',
      a: 'ঢাকার ভেতরে ডেলিভারি চার্জ ৳৬০ (২ দিন) এবং ঢাকার বাইরে সারাদেশে ৳১২০ (৩ দিন)। কোনো অগ্রিম টাকা ছাড়াই সম্পূর্ণ ক্যাশ অন ডেলিভারিতে পার্সেল দেখে নিতে পারবেন।',
    },
    {
      q: 'বোতল ভেঙে গেলে বা ভুল পণ্য এলে কী হবে?',
      a: 'আনপ্যাকিং ভিডিওসহ ৭ দিনের মধ্যে ফ্রি রিপ্লেসমেন্ট পাবেন। রিফান্ডের ক্ষেত্রে ৩ থেকে ৫ কর্মদিবসের মধ্যে বিকাশ, নগদ বা ব্যাংক ট্রান্সফারে টাকা ফেরত দেওয়া হয়।',
    },
    {
      q: 'সরাসরি শোরুমে এসে ঘ্রাণ দেখে নেওয়ার সুযোগ আছে কি?',
      a: 'হ্যাঁ। বসুন্ধরা সিটি শপিং কমপ্লেক্স, লেভেল ১, ব্লক সি, শপ ৯৫, পান্থপথ, ঢাকা ১২১৫ ঠিকানায় সকাল ১০টা থেকে রাত ৮টা পর্যন্ত (মঙ্গলবার বন্ধ) আসতে পারেন। অনলাইন অর্ডার ২৪/৭ খোলা।',
    },
    {
      q: '৩এমএল, ৬এমএল ও ১২এমএল বোতল কত দিন চলে?',
      a: 'খাঁটি আতর দিনে মাত্র দুই ফোঁটা লাগে বলে ৩এমএল প্রায় ২০ দিন, ৬এমএল প্রায় ৪৫ দিন এবং ১২এমএল প্রায় ১০০ দিন চলে।',
    },
  ],
};

export const I18N: Record<LangKey, Record<string, string>> = {
  en: {
    navOcc: 'Occasions',
    navVault: 'Vault',
    navLayer: 'Layering',
    navCol: 'Collection',
    navGifts: 'Combo Packs',
    navFaq: 'FAQ',
    navShowroom: 'Showroom',
    search: 'Search',
    bag: 'Bag',
    hKick: '100% Pure Oil · Nothing Mixed',
    hT1: 'Nothing Mixed.',
    hT2: 'All Day Pure.',
    hLead: 'Undiluted, alcohol-free attar oils in ornate pocket roll-on bottles, crafted to linger from dawn prayer through midnight gatherings. Starting from ৳299.',
    hC1: 'Enter the Vault',
    hC2: 'Blend Two Oils →',
    stat1v: '100%',
    stat1l: 'Pure · 0% Alcohol',
    stat2v: '৳299',
    stat2l: 'Entry Price (3ML)',
    stat3v: '16h+',
    stat3l: 'Wear On Fabric',
    scentProfile: 'Scent Profile',
    keyAccord: 'Key Accord',
    tapNotes: 'Tap for full notes & sizes',
    mq1: '100% Pure Oil',
    mq2: 'Nothing Mixed',
    mq3: 'Zero Alcohol',
    mq4: '3ML · 6ML · 12ML',
    mq5: 'Bashundhara City Level 1',
    mq6: 'Nationwide COD',
    mq7: '7-Day Replacement',
    occKick: 'Curated By Moment',
    occH1: 'Choose your',
    occH2: 'occasion.',
    occSub: 'Tap any mood to reveal three master-matched pure oils ready for immediate wear.',
    add: 'Add',
    vaultKick: 'The Iconic Ten',
    vaultH1: 'The Royal',
    vaultH2: 'Vault.',
    vaultSub: 'Ten iconic creations. Drag to swipe, or tap any flacon for its live 6-axis olfactory radar & sizes.',
    vaultDragHint: 'Drag to swipe or use arrows',
    layerKick: 'Signature Blend Atelier',
    layerH1: 'The Dual-Drop',
    layerH2: 'Studio.',
    layerSub: 'Fuse one deep foundation oil with one luminous crown oil. Watch their scent profiles merge live.',
    layerBaseTitle: '01 · Foundation Base Oil',
    layerTopTitle: '02 · Luminous Top Layer',
    blendedAccord: 'Blended Accord · 14-18h',
    addBoth: 'Add Both Oils to Bag',
    silKick: 'Sillage & Longevity Study',
    silH1: 'Slide the clock. Watch',
    silH2: 'pure oil',
    silH3: 'endure.',
    leg1: 'Sharifi Pure Oil',
    leg2: 'Alcohol Spray EDP',
    leg3: 'Cheap Combo Oil',
    slideClock: 'Slide Clock',
    activeLayer: 'Active Layer',
    topNotes: 'Top Notes',
    heartNotes: 'Heart Notes',
    baseDry: 'Base Dry-Down',
    faint: 'Faint',
    gone: 'Gone',
    ritKick: 'The Ritual of Two Drops',
    ritH1: 'How to wear pure oil',
    ritH2: 'properly.',
    colKick: 'Complete Apothecary',
    colH1: 'All 34 pure',
    colH2: 'oils.',
    colSub: 'Filter by family, save favorites with ♥, or switch bottle volume globally across every price.',
    tabAll: 'All 34',
    tabFavs: 'Saved ♥',
    searchPh: 'Search note or oil…',
    sortFeat: 'Featured',
    sortAsc: 'Low → High',
    sortDesc: 'High → Low',
    showing: 'Showing',
    of: 'of',
    pureOilsPrices: 'pure oils',
    prices: 'prices',
    tapRadar: 'Tap any bottle for 6-axis scent radar',
    radarBtn: 'Radar',
    noFavs: 'No saved favorites yet. Tap ♥ on any bottle.',
    noMatch: 'No matching oils found.',
    szKick: 'Actual Pocket Roll-On Bottles',
    szH1: 'Three jewels.',
    szH2: 'Zero dilution.',
    szLead: 'Because pure oil needs only two drops a day, even the 12ML collector bottle lasts months.',
    szNoteTitle: 'What you receive:',
    szNoteBody: 'Large crystal-stopper photos illustrate each scent mood. Every order arrives in an ornate pocket-sized roll-on bottle (3ML, 6ML or 12ML) with a ribbed gold onion-dome cap and smooth matte white plastic roll-on tip.',
    v3title: 'Ornate Pocket Roll-On · ~20 Days Wear',
    v3desc: 'Pocket discovery size (~5.5cm) · ideal for trying & travel.',
    v6title: 'Ornate Pocket Roll-On · ~45 Days Wear',
    v6desc: 'Balanced daily vessel (~7cm) for office & Jummah.',
    v12title: 'Ornate Pocket Roll-On · ~100 Days Wear',
    v12desc: 'Collector tola bottle (~6.5cm) · best value per drop.',
    cpdLabel: 'Cost Per Day',
    pureOil: 'Pure Oil',
    gfKick: 'Curated combo packs & Duos',
    gfHeroDesc: 'Five best-sellers together in 3ML ornate roll-on domes: Jannatul Ferdous, Dunhill Desire, Versace Eros, Khamrah & Aseel (5 × 3ML).',
    save21: 'Save 21%',
    addDiscovery: 'Add Discovery Pack',
    pathaoShop: 'Pathao Shop →',
    addSet: 'Add Combo to Bag',
    bespokeKick: 'Bespoke Curation',
    bespokeTitle: 'Build Your Own Combo',
    bespokeDesc: 'Tell our Bashundhara City counter who you are buying for a tailored 2, 3, or 5-bottle combo.',
    chatWa: 'Chat on WhatsApp →',
    shKick: 'Direct from the Counter',
    shH1: 'See & hear from',
    shVisit: 'Visit YouTube (22 Shorts) →',
    faqKick: 'Buyer Questions',
    faqH1: 'Everything before',
    faqH2: 'you order.',
    faqSub: 'Clear answers on purity, actual pocket roll-on bottles, Cash on Delivery, and replacements across Bangladesh.',
    bqKick: 'Visit or Order Nationwide',
    bqH1: 'Smell it on skin before',
    bqH2: 'you commit.',
    hoursLabel: 'Shop Hours',
    hoursVal: '10:00 AM - 8:00 PM daily',
    hoursSub: 'Closed Tuesday · Online orders open 24/7',
    delivLabel: 'Delivery & COD',
    delivVal: 'Dhaka City ৳60 · Outside Dhaka City incl. Gazipur/suburban ৳120',
    delivSub: '2 days Dhaka City · 3 days outside Dhaka City',
    hotlineLabel: 'Direct Hotline',
    hotlineSub: 'Call or WhatsApp for scent matching',
    waConcierge: 'WhatsApp Concierge',
    visitPathao: 'Visit Pathao Shop',
    polKick: 'Buy With Confidence',
    polTitle: 'Simple, fair guarantees.',
    pol1t: 'Pay Cash on Delivery',
    pol1d: 'Inspect your parcel on arrival anywhere in Bangladesh with zero advance required.',
    pol2t: '7-Day Free Replacement',
    pol2d: 'Damaged, broken, leaked, or wrong item replaced free with an unboxing video.',
    pol3t: 'Fast COD Refunds',
    pol3d: 'Eligible refunds sent via bKash, Nagad, or bank transfer in 3 to 5 working days.',
    pol4t: 'Sealed for Hygiene',
    pol4d: 'Freshly sealed before dispatch. Opened or used oils cannot be returned.',
    ftrDesc: '100% pure, alcohol-free attar oils. Nothing mixed, zero dilution, crafted to endure from dawn to midnight.',
    ftrExplore: 'Explore',
    ftrPolicies: 'Policies',
    ftrConnect: 'Connect',
    ftrRights: `© ${new Date().getFullYear()} Sharifi Attar BD. All rights reserved.`,
    viewBag: 'View Bag',
    items: 'items',
    item: 'item',
    cmdPh: 'Search any attar, note, or mood… (Esc to close)',
    bagTitle: 'Your Order Bag',
    bagEmpty: 'Your bag is empty.',
    bagEmptySub: 'Try the Dual-Drop Studio or the ৳1,499 Discovery Pack.',
    remove: 'Remove',
    dhakaZone: 'Inside Dhaka · ৳60',
    outsideZone: 'Outside · ৳120',
    subtotal: 'Subtotal',
    codLabel: 'Cash on Delivery',
    days2: '2 days',
    days3: '3 days',
    total: 'Total',
    confirmWa: 'Confirm Order on WhatsApp →',
    topOpening: 'Top · Opening',
    heartCore: 'Heart · Core',
    baseDrydown: 'Base · Dry-Down',
    addToBag: 'Add to Bag',
    modalBottleNote: 'Delivered in an ornate pocket roll-on bottle (3ML, 6ML or 12ML) with gold dome cap & matte white roll-on tip.',
    toastAdded: 'Added',
    toastFav: 'Saved to Favorites ♥',
    toastSize: 'prices across all 34 oils',
  },
  bn: {
    navOcc: 'উপলক্ষ',
    navVault: 'রয়েল ভল্ট',
    navLayer: 'লেয়ারিং',
    navCol: 'সব আতর',
    navGifts: 'কম্বো প্যাক',
    navFaq: 'প্রশ্নোত্তর',
    navShowroom: 'শোরুম',
    search: 'খুঁজুন',
    bag: 'ব্যাগ',
    hKick: '১০০% খাঁটি আতর · কিছুই মেশানো নয়',
    hT1: 'কিছুই মেশানো নয়।',
    hT2: 'সারাদিন স্থায়ী।',
    hLead: 'কোনো অ্যালকোহল বা কেমিক্যাল নয়, ১০০% খাঁটি ও ঘন আতর তেল। নকশাদার পকেট রোল-অন বোতলে, ফজর থেকে গভীর রাত পর্যন্ত স্থায়ী। ৳২৯৯ থেকে শুরু।',
    hC1: 'রয়েল ভল্ট দেখুন',
    hC2: 'দুই ঘ্রাণ মেশান →',
    stat1v: '১০০%',
    stat1l: 'খাঁটি · ০% অ্যালকোহল',
    stat2v: '৳২৯৯',
    stat2l: 'শুরুর দাম (৩এমএল)',
    stat3v: '১৬ঘণ্টা+',
    stat3l: 'কাপড়ে স্থায়িত্ব',
    scentProfile: 'ঘ্রাণের মাত্রা',
    keyAccord: 'মূল ঘ্রাণ',
    tapNotes: 'নোট ও দাম দেখতে ট্যাপ করুন',
    mq1: '১০০% খাঁটি আতর',
    mq2: 'কিছুই মেশানো নয়',
    mq3: '০% অ্যালকোহল',
    mq4: '৩এমএল · ৬এমএল · ১২এমএল',
    mq5: 'বসুন্ধরা সিটি লেভেল ১',
    mq6: 'সারাদেশে ক্যাশ অন ডেলিভারি',
    mq7: '৭ দিনে ফ্রি রিপ্লেসমেন্ট',
    occKick: 'মুহূর্ত অনুযায়ী বাছাই',
    occH1: 'আপনার উপলক্ষ',
    occH2: 'বেছে নিন।',
    occSub: 'যেকোনো উপলক্ষে ট্যাপ করে সাথে সাথে মানানসই ৩টি সেরা খাঁটি আতর দেখুন।',
    add: 'যোগ করুন',
    vaultKick: 'সেরা দশটি সৃষ্টি',
    vaultH1: 'দ্য রয়েল',
    vaultH2: 'ভল্ট।',
    vaultSub: 'সেরা দশটি সিগনেচার আতর। পাশে ড্র্যাগ করে স্লাইড করুন অথবা বিস্তারিত দেখতে যেকোনো বোতলে ট্যাপ করুন।',
    vaultDragHint: 'ড্র্যাগ করে স্লাইড করুন বা তীর চিহ্ন চাপুন',
    layerKick: 'সিগনেচার ব্লেন্ড স্টুডিও',
    layerH1: 'ডুয়াল-ড্রপ',
    layerH2: 'স্টুডিও।',
    layerSub: 'একটি গভীর বেস আতরের সাথে একটি উজ্জ্বল টপ আতর মেশান এবং লাইভ ঘ্রাণের পরিবর্তন দেখুন।',
    layerBaseTitle: '০১ · ফাউন্ডেশন বেস অয়েল',
    layerTopTitle: '০২ · টপ লেয়ার অয়েল',
    blendedAccord: 'ব্লেন্ডেড স্থায়িত্ব · ১৪-১৮ ঘণ্টা',
    addBoth: 'দুটি আতরই ব্যাগে যোগ করুন',
    silKick: 'স্থায়িত্ব ও ছড়ানোর তুলনা',
    silH1: 'ঘড়ি সরান। দেখুন',
    silH2: 'খাঁটি আতর',
    silH3: 'কতক্ষণ থাকে।',
    leg1: 'শরীফি খাঁটি আতর',
    leg2: 'অ্যালকোহল স্প্রে EDP',
    leg3: 'সস্তা কম্বো অয়েল',
    slideClock: 'সময় সরান',
    activeLayer: 'সক্রিয় নোট',
    topNotes: 'টপ নোটস',
    heartNotes: 'হার্ট নোটস',
    baseDry: 'বেস ড্রাই-ডাউন',
    faint: 'হালকা',
    gone: 'নেই',
    ritKick: 'দুই ফোঁটার সঠিক নিয়ম',
    ritH1: 'খাঁটি আতর মাখার',
    ritH2: 'সঠিক নিয়ম।',
    colKick: 'সম্পূর্ণ কালেকশন',
    colH1: 'সব ৩৪টি খাঁটি',
    colH2: 'আতর।',
    colSub: 'ঘ্রাণের ধরন অনুযায়ী ফিল্টার করুন, ♥ দিয়ে পছন্দের তালিকায় রাখুন বা বোতলের সাইজ বদলান।',
    tabAll: 'সব ৩৪টি',
    tabFavs: 'পছন্দ ♥',
    searchPh: 'আতর বা নোট খুঁজুন…',
    sortFeat: 'জনপ্রিয়',
    sortAsc: 'দাম: কম → বেশি',
    sortDesc: 'দাম: বেশি → কম',
    showing: 'দেখানো হচ্ছে',
    of: '/',
    pureOilsPrices: 'টি খাঁটি আতর',
    prices: 'দাম',
    tapRadar: '৬-অক্ষের ঘ্রাণ চার্ট দেখতে বোতলে ট্যাপ করুন',
    radarBtn: 'বিস্তারিত',
    noFavs: 'এখনো কোনো পছন্দের আতর যোগ করা হয়নি। যেকোনো বোতলে ♥ চাপুন।',
    noMatch: 'কোনো আতর পাওয়া যায়নি।',
    szKick: 'আসল পকেট রোল-অন বোতল',
    szH1: 'তিনটি রত্ন।',
    szH2: 'কোনো মিশ্রণ নয়।',
    szLead: 'খাঁটি আতর দিনে মাত্র দুই ফোঁটা লাগে, তাই ১২এমএল বোতল অনায়াসে কয়েক মাস চলে।',
    szNoteTitle: 'ডেলিভারিতে যা পাবেন:',
    szNoteBody: 'বড় ক্রিস্টাল বোতলের ছবিগুলো ঘ্রাণের আবহ বোঝানোর জন্য। অর্ডারে আপনি পাবেন নকশাদার পকেট-সাইজ রোল-অন বোতল (৩এমএল নকশাদার পকেট রোল-অন, ৬এমএল নকশাদার পকেট রোল-অন, ১২এমএল রুবি লাল), সোনালি ডোম ক্যাপ ও ম্যাট সাদা রোল-অন টিপসহ।',
    v3title: 'নকশাদার পকেট রোল-অন · ~২০ দিন চলে',
    v3desc: 'পকেট সাইজ (~৫.৫ সেমি) · নতুন ঘ্রাণ ট্রাই ও ভ্রমণের জন্য সেরা।',
    v6title: 'নকশাদার পকেট রোল-অন · ~৪৫ দিন চলে',
    v6desc: 'প্রতিদিনের ব্যবহারের জন্য (~৭ সেমি) · অফিস ও জুম্মার সেরা সঙ্গী।',
    v12title: 'নকশাদার পকেট রোল-অন · ~১০০ দিন চলে',
    v12desc: 'তোলা সাইজ কালেক্টর বোতল (~৬.৫ সেমি) · সবচেয়ে সাশ্রয়ী।',
    cpdLabel: 'দৈনিক খরচ',
    pureOil: 'খাঁটি আতর',
    gfKick: 'কিউরেটেড কম্বো প্যাক ও কম্বো',
    gfHeroDesc: 'পাঁচটি বেস্ট-সেলার একসাথে ৩এমএল নকশাদার রোল-অন বোতলে: জান্নাতুল ফেরদৌস, ডানহিল ডিজায়ার, ভার্সাচে ইরোস, প্যাসিফিক চিল ও বাকারাত রুজ (৫ × ৩এমএল)।',
    save21: '২১% সাশ্রয়',
    addDiscovery: 'ডিসকভারি প্যাক যোগ করুন',
    pathaoShop: 'পাঠাও শপ →',
    addSet: 'সেটটি ব্যাগে যোগ করুন',
    bespokeKick: 'কাস্টম কম্বো প্যাক',
    bespokeTitle: 'নিজের মতো কম্বো প্যাক বানান',
    bespokeDesc: 'কাকে উপহার দেবেন আমাদের বসুন্ধরা সিটি কাউন্টারে জানান, আমরা ২, ৩ বা ৫ বোতলের প্যাক সাজিয়ে দেব।',
    chatWa: 'হোয়াটসঅ্যাপে কথা বলুন →',
    shKick: 'কাউন্টার থেকে সরাসরি',
    shH1: 'দেখুন ও শুনুন',
    shVisit: 'ইউটিউব দেখুন (২২টি শর্টস) →',
    faqKick: 'সাধারণ প্রশ্নোত্তর',
    faqH1: 'অর্ডার করার আগে',
    faqH2: 'যা জানা জরুরি।',
    faqSub: 'আতরের খাঁটিত্ব, আসল পকেট রোল-অন বোতল, ক্যাশ অন ডেলিভারি এবং রিপ্লেসমেন্ট সম্পর্কে সরাসরি উত্তর।',
    bqKick: 'সরাসরি আসুন বা অর্ডার করুন',
    bqH1: 'কেনার আগে সরাসরি',
    bqH2: 'ঘ্রাণ নিয়ে দেখুন।',
    hoursLabel: 'শোরুম সময়',
    hoursVal: 'প্রতিদিন সকাল ১০টা - রাত ৮টা',
    hoursSub: 'মঙ্গলবার বন্ধ · অনলাইন অর্ডার ২৪/৭ খোলা',
    delivLabel: 'ডেলিভারি ও COD',
    delivVal: 'ঢাকা সিটি ৳৬০ · ঢাকা সিটির বাইরে গাজীপুর/শহরতলিসহ ৳১২০',
    delivSub: 'ঢাকা সিটিতে ২ দিন · ঢাকা সিটির বাইরে ৩ দিন',
    hotlineLabel: 'সরাসরি হটলাইন',
    hotlineSub: 'ঘ্রাণ বাছাইয়ের জন্য কল বা হোয়াটসঅ্যাপ করুন',
    waConcierge: 'হোয়াটসঅ্যাপ কনসিয়ার্জ',
    visitPathao: 'পাঠাও শপ দেখুন',
    polKick: 'নিশ্চিন্তে অর্ডার করুন',
    polTitle: 'সহজ ও স্বচ্ছ গ্যারান্টি।',
    pol1t: 'সম্পূর্ণ ক্যাশ অন ডেলিভারি',
    pol1d: 'বাংলাদেশের যেকোনো প্রান্তে কোনো অগ্রিম টাকা ছাড়াই পার্সেল হাতে পেয়ে মূল্য পরিশোধ করুন।',
    pol2t: '৭ দিনের ফ্রি রিপ্লেসমেন্ট',
    pol2d: 'বোতল ভাঙা, লিক বা ভুল পণ্য এলে আনপ্যাকিং ভিডিওসহ সম্পূর্ণ ফ্রি রিপ্লেসমেন্ট।',
    pol3t: 'দ্রুত COD রিফান্ড',
    pol3d: 'প্রযোজ্য ক্ষেত্রে ৩ থেকে ৫ কর্মদিবসের মধ্যে বিকাশ, নগদ বা ব্যাংকে রিফান্ড।',
    pol4t: 'হাইজিন সিল্ড বোতল',
    pol4d: 'ডেলিভারির আগে সিল করা হয়। খোলা বা ব্যবহৃত আতর ফেরত নেওয়া হয় না।',
    ftrDesc: '১০০% খাঁটি, অ্যালকোহল-মুক্ত আতর তেল। কোনো মিশ্রণ নয়, ফজর থেকে গভীর রাত পর্যন্ত স্থায়ী।',
    ftrExplore: 'দেখুন',
    ftrPolicies: 'নীতিমালা',
    ftrConnect: 'যোগাযোগ',
    ftrRights: `© ${toBnNum(new Date().getFullYear())} শরীফি আতর বিডি। সর্বস্বত্ব সংরক্ষিত।`,
    viewBag: 'ব্যাগ দেখুন',
    items: 'টি পণ্য',
    item: 'টি পণ্য',
    cmdPh: 'যেকোনো আতর, নোট বা মুড খুঁজুন… (Esc চেপে বন্ধ করুন)',
    bagTitle: 'আপনার অর্ডার ব্যাগ',
    bagEmpty: 'আপনার ব্যাগ খালি।',
    bagEmptySub: 'ডুয়াল-ড্রপ স্টুডিও বা ৳১,৪৯৯ ডিসকভারি প্যাক দেখে নিতে পারেন।',
    remove: 'মুছুন',
    dhakaZone: 'ঢাকার ভেতরে · ৳৬০',
    outsideZone: 'ঢাকার বাইরে · ৳১২০',
    subtotal: 'মোট মূল্য',
    codLabel: 'ক্যাশ অন ডেলিভারি',
    days2: '২ দিন',
    days3: '৩ দিন',
    total: 'সর্বমোট',
    confirmWa: 'হোয়াটসঅ্যাপে অর্ডার কনফার্ম করুন →',
    topOpening: 'টপ · শুরুর ঘ্রাণ',
    heartCore: 'হার্ট · মাঝের ঘ্রাণ',
    baseDrydown: 'বেস · স্থায়ী ঘ্রাণ',
    addToBag: 'ব্যাগে যোগ করুন',
    modalBottleNote: 'ডেলিভারিতে পাবেন নকশাদার পকেট রোল-অন বোতল (৩এমএল, ৬এমএল বা ১২এমএল), সোনালি ডোম ক্যাপ ও ম্যাট সাদা রোল-অন টিপসহ।',
    toastAdded: 'ব্যাগে যোগ হয়েছে:',
    toastFav: 'পছন্দের তালিকায় সেভ হয়েছে ♥',
    toastSize: 'দাম সব ৩৪টি আতরে আপডেট হয়েছে',
  },
};

export const VESSEL_IMAGES: Record<SizeKey, string> = {
  '3ML': '/images/bottle_3ml_emerald.webp',
  '6ML': '/images/bottle_6ml_amethyst.webp',
  '12ML': '/images/bottle_12ml_crimson.webp',
};

export function mediaUrl(img: string): string {
  if (!img) return '';
  if (img.startsWith('/') || img.startsWith('http') || img.startsWith('data:')) return img;
  return CDN + img;
}

const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
export function toBnNum(val: string | number): string {
  const digits = ['০','১','২','৩','৪','৫','৬','৭','৮','৯']; return String(val).replace(/[0-9]/g, (d) => digits[Number(d)]);
}

export function safeNum(v: unknown): number { const n = typeof v === 'string' ? Number(v.replace(/[^0-9.\-]/g, '')) : Number(v as number); return Number.isFinite(n) ? n : 0; }
export function safeQty(v: unknown): number { return Math.min(99, Math.max(1, Math.round(safeNum(v)) || 1)); }
/* Repair/migrate any saved bag shape (old combos, renamed fields, string prices,
   missing name/price, even a bare id spread into numeric keys) into valid items.
   Known oils/combos are re-priced and re-named from the catalogue; unknown items
   are kept only when they carry a usable name and price, otherwise dropped so a
   bad row can never turn the subtotal, delivery or order total into NaN. */
export function repairBag(raw: unknown): BagItem[] {
  const arr: unknown[] = Array.isArray(raw) ? raw : raw && typeof raw === 'object' ? ((raw as any).items || (raw as any).bag || (raw as any).cart || []) : [];
  const out = new Map<string, BagItem>();
  for (const r of arr) {
    if (!r || typeof r !== 'object') continue;
    const x = r as Record<string, unknown>;
    const str = (...ks: string[]) => { for (const k of ks) { const v = x[k]; if (typeof v === 'string' && v.trim()) return v.trim(); if (typeof v === 'number' && Number.isFinite(v)) return String(v); } return ''; };
    const spreadId = Object.keys(x).filter((k) => /^\d+$/.test(k)).sort((a, b) => Number(a) - Number(b)).map((k) => String(x[k] ?? '')).join('');
    const key = str('k', 'key');
    const rawId = str('id', 'productId', 'sku', 'oilId', 'giftId', 'comboId') || key.split(/__|\|/)[0] || spreadId;
    const rawName = str('n', 'name', 'title');
    const rawVar = str('v', 'variant', 'size', 'option', 'pack') || key.split(/__|\|/)[1] || '';
    const rawPrice = safeNum(x.p ?? x.price ?? x.unitPrice ?? x.amount);
    const q = safeQty(x.q ?? x.qty ?? x.quantity ?? x.count ?? 1);
    const slug = slugify(rawName); const idSlug = slugify(rawId);
    let item: BagItem | null = null;
    const gift = GIFTS.find((g) => g.id === rawId || slugify(g.name) === slug || slugify(g.name) === idSlug || (key.startsWith(g.id + '__') || key.startsWith(g.id + '|')))
      || (/discovery/.test(slug + ' ' + idSlug) ? GIFTS.find((g) => /discovery/i.test(g.name)) : undefined)
      || GIFTS.find((g) => !!slug && (slugify(g.name).includes(slug) || slug.includes(slugify(g.name))));
    if (gift) {
      const variant = gift.vars.find((v) => v.l === rawVar || v.s === rawVar || slugify(v.l) === slugify(rawVar)) || gift.vars.find((v) => v.p === rawPrice) || gift.vars[0];
      if (variant) item = { k: gift.id + '__' + variant.l, id: gift.id, n: gift.name, v: variant.l, p: safeNum(variant.p), q };
    } else {
      const oil = OILS.find((o) => o.id === rawId || slugify(o.name) === slug || oilSlug(o) === slug || oilSlug(o) === idSlug || (key.startsWith(o.id + '__') || key.startsWith(o.id + '|')));
      if (oil) { const size = (/12/.test(rawVar) ? '12ML' : /6/.test(rawVar) ? '6ML' : '3ML') as SizeKey; item = { k: oil.id + '__' + size, id: oil.id, n: oil.name, v: size, p: safeNum(oilPrice(oil, size)), q }; }
      else if (rawName && rawPrice > 0) item = { k: key || slug, id: rawId || slug, n: rawName, v: rawVar, p: Math.round(rawPrice), q };
    }
    if (!item || !item.n || !(item.p > 0)) continue;
    const prev = out.get(item.k);
    if (prev) prev.q = safeQty(prev.q + item.q); else out.set(item.k, item);
  }
  return [...out.values()];
}
export function bagSubtotal(items: unknown): number { return repairBag(items).reduce((s, i) => s + safeNum(i.p) * safeQty(i.q), 0); }
export function fmtTaka(n: number, lang: LangKey = 'en'): string {
  const formatted = '৳' + safeNum(n).toLocaleString('en-IN');
  return lang === 'bn' ? toBnNum(formatted) : formatted + ' BDT';
}
    
