export type FamilyKey = 'oud' | 'warm' | 'fresh' | 'floral' | 'prayer';
export type SizeKey = '3ML' | '6ML' | '12ML';
export type OccasionKey = 'prayer' | 'wedding' | 'office' | 'signature';
export type LangKey = 'en' | 'bn';

export interface Oil {
  id: string;
  name: string;
  img: string;
  family: FamilyKey;
  tier: 299 | 349 | 449 | 599;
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

export const TIER: Record<Oil['tier'], Record<SizeKey, number>> = {299:{'3ML':299,'6ML':499,'12ML':899},349:{'3ML':349,'6ML':599,'12ML':1099},449:{'3ML':449,'6ML':799,'12ML':1399},599:{'3ML':599,'6ML':999,'12ML':1800}};
export const CPD: Record<SizeKey, string> = {'3ML':'৳15 – ৳30 / day','6ML':'৳11 – ৳22 / day','12ML':'৳9 – ৳18 / day'};
export const FAM: Record<FamilyKey, string> = {oud:'Royal Oud',warm:'Warm & Spiced',fresh:'Fresh & Citrus',floral:'Floral & Sweet',prayer:'Prayer & Musk'};
export const PAL: Record<string, string[]> = {
    '3IW87KI9':['#e4ae3e','#6a400a','216,162,62','140,84,22'],'OEBD0YDB':['#cb4961','#521122','203,73,97','102,22,42'],
    '50IEBLJL':['#b0672d','#421e0a','176,103,45','92,40,14'],'8A9SKNRQ':['#ebd090','#6d5522','232,204,136','118,92,38'],
    'MM1BNN4J':['#38ab93','#0f4238','56,171,147','18,86,74'],'QR1TG0C8':['#cf7430','#4f210a','218,124,52','106,46,16'],
    oud:['#c98c2f','#4c2b0a'],warm:['#c6682e','#4a200b'],fresh:['#38a08c','#0f3b32'],floral:['#b54c6a','#471526'],prayer:['#d9c48a','#554621']
  };

export const OILS: Oil[] = [
    {id:'3IW87KI9',name:'Sultan',img:'817254c9-97fd-4f49-9851-6641b853ecdb.jpeg',family:'oud',tier:599,acc:'Saffron · Rose · Aged Oud',top:'Bergamot · Saffron · Lime',heart:'Damask Rose · Cinnamon · Clove',base:'Aged Oud · Amber · Resins',long:'12–16h',r:[95,78,62,38,76,60],occ:['prayer','signature']},
    {id:'9D7PYZ6X',name:'Shahi Oud',img:'c09f7fa3-33b1-49ad-8807-9749172fa7b8.jpeg',family:'oud',tier:599,acc:'Honey · Saffron · Smoked Oud',top:'Mandarin · Black Pepper · Saffron',heart:'Honeycomb · Rose · Star Anise',base:'Smoked Oud · Cinnamon · Woods',long:'12–16h',r:[92,82,50,34,78,48],occ:['wedding','signature']},
    {id:'50IEBLJL',name:'Tobacco Oud',img:'8f2b8734-3a88-4050-82c1-1a587c1881ec.jpeg',family:'oud',tier:599,acc:'Toasted Leaf · Dark Oud',top:'Citrus Peel · Black Pepper',heart:'Roasted Tobacco Leaf · Cinnamon',base:'Dark Oud · Coriander · Woods',long:'12–16h',r:[96,88,20,25,62,52],occ:['signature']},
    {id:'OEBD0YDB',name:'Oud Rose',img:'4dffd542-ab9a-4e42-b80f-6e6e04ed4611.png',family:'oud',tier:599,acc:'Damask Rose · Pure Oud',top:'Bergamot · Plum · Lavender',heart:'Damask Rose · Cardamom · Jasmine',base:'Aged Agarwood · Saffron · Amber',long:'12–16h',r:[86,58,96,35,68,54],occ:['wedding']},
    {id:'HPEKU15D',name:'Kashmiri Oud',img:'ed820fd9-d469-4074-a0a1-b3fc77c32fbe.jpeg',family:'oud',tier:599,acc:'Saffron Mist · Forest Oud',top:'Bergamot · Mint · Saffron',heart:'Red Rose · Jasmine · Incense',base:'Kashmiri Oud · Sandalwood · Vanilla',long:'12–16h',r:[94,65,58,42,60,64],occ:['prayer','signature']},
    {id:'ZUEPLUAD',name:'Arabian Oud',img:'7b380403-7701-490f-a543-7422c6055953.png',family:'oud',tier:599,acc:'Incense · Honey · Oud',top:'Saffron · Pink Pepper · Citrus',heart:'Oud · Rose · Incense Resins',base:'Amber · Sandal · Musk · Leather · Honey',long:'12–16h',r:[95,74,60,30,82,66],occ:['prayer','wedding']},
    {id:'ZZAVX4KF',name:'Night Oud',img:'1342fed0-e073-40e6-ae48-2e554bc80f8d.png',family:'oud',tier:599,acc:'Leather · Smoke · Rose Oud',top:'Bergamot · Pink Pepper · Saffron',heart:'Agarwood · Rose · Frankincense',base:'Amber · Musk · Leather · Vetiver',long:'12–16h',r:[94,80,55,32,70,58],occ:['wedding','signature']},
    {id:'8A9SKNRQ',name:'Ghilaf e Kaaba',img:'ecdfb680-73a6-458e-92d5-45254fd0a79e.jpeg',family:'prayer',tier:599,acc:'Taif Rose · Incense · White Oud',top:'Ylang-Ylang · Bergamot · Apricot',heart:'Taif Rose · Iris · Jasmine · Incense',base:'Saffron · Agarwood · Amber Resin',long:'12–14h',r:[76,48,88,40,74,80],occ:['prayer']},
    {id:'ROP10HCI',name:'White Oud',img:'137187bb-bcca-445d-99fe-67839b3450a7.png',family:'prayer',tier:599,acc:'Powdery White Musk · Oud',top:'Bergamot · Mandarin · Cardamom',heart:'White Oud · Sandalwood · Rose',base:'White Musk · Amber · Vanilla',long:'10–14h',r:[72,44,62,48,58,95],occ:['prayer','office']},
    {id:'QR1TG0C8',name:'Khamrah',img:'3ea49e6d-e51f-42c9-819a-14d5ac4e4c22.png',family:'warm',tier:449,acc:'Cinnamon · Dates · Vanilla',top:'Bergamot · Nutmeg · Cinnamon',heart:'Sweet Dates · Praline · Tuberose',base:'Roasted Vanilla · Tonka · Myrrh',long:'10–14h',r:[42,92,38,24,98,48],occ:['wedding','signature']},
    {id:'TN738TXK',name:'Arabian Tonka',img:'d1f7776b-0791-41ba-9601-1d385ee259cf.jpeg',family:'warm',tier:449,acc:'Tonka · Almond · Dark Oud',top:'Bergamot · Lemon · Lavender',heart:'Roasted Tonka · Mint · White Woods',base:'Vanilla Pods · Almond · Dark Oud',long:'10–14h',r:[66,76,32,36,95,52],occ:['signature']},
    {id:'ARBG8XIR',name:'Althair',img:'cb6add5a-feb1-428e-8786-6c7b35d35d17.png',family:'warm',tier:449,acc:'Bourbon Vanilla · Spice',top:'Orange Blossom · Cinnamon · Cardamom',heart:'Bourbon Vanilla · Elemi',base:'Praline · Musk · Guaiac Wood',long:'10–12h',r:[46,72,38,38,94,64],occ:['signature']},
    {id:'2WDLPU12',name:'Most Wanted',img:'cac1fb02-6bc1-4294-9708-dce7110289da.jpeg',family:'warm',tier:449,acc:'Cardamom · Toffee · Amber',top:'Crushed Cardamom',heart:'Warm Toffee Accord',base:'Amberwood · Deep Musk',long:'10–12h',r:[54,88,20,22,92,58],occ:['wedding']},
    {id:'VW0JYT5J',name:'Musk Amber',img:'2b29a2ea-589d-451e-92fc-2c078cafb4c9.png',family:'warm',tier:449,acc:'Golden Amber · Skin Musk',top:'Bergamot · Apple · Lavender · Saffron',heart:'Musk · Rose · Jasmine · Benzoin',base:'Amber · Sandalwood · Vanilla',long:'10–14h',r:[58,56,64,45,86,92],occ:['wedding']},
    {id:'6Z5SNEIK',name:'Baccarat Rouge',img:'0cb28667-f2aa-437b-b498-3d452ba2026a.png',family:'warm',tier:449,acc:'Red Saffron · Ambergris · Cedar',top:'Saffron · Jasmine',heart:'Amberwood · Ambergris',base:'Cedarwood · Fir Resin · Burnt Sugar',long:'12–14h',r:[60,72,58,34,94,62],occ:['signature']},
    {id:'Y73PR5ZL',name:'Vampire Blood',img:'b21cb816-8dc7-4e67-a4b3-5c297fdb8a8e.png',family:'floral',tier:449,acc:'Dark Cherry · Velvet Rose',top:'Red Berries · Dark Cherry · Plum',heart:'Jasmine · Rose · Clove · Incense',base:'Black Musk · Amber · Vanilla',long:'10–14h',r:[42,60,82,28,90,74],occ:['wedding']},
    {id:'MM1BNN4J',name:'Tygar',img:'b217a786-93c9-49a8-ba9d-6818a3d55a25.png',family:'fresh',tier:449,acc:'Grapefruit · Ginger · Woods',top:'Ruby Grapefruit · Citrus Zest',heart:'Fresh Ginger · White Jasmine',base:'Vetiver · Clean Woods · Ambergris',long:'8–12h',r:[58,64,34,96,38,62],occ:['office']},
    {id:'7Y0YCSY3',name:'Vibrato',img:'c4d52340-fd35-4b5c-a1f2-2e193d07d524.png',family:'fresh',tier:449,acc:'Bergamot · Jasmine · Cedar',top:'Bergamot · Lemon · Grapefruit',heart:'Herbal Jasmine · Ginger',base:'Powdery Musk · Cedarwood',long:'8–12h',r:[52,50,46,94,30,72],occ:['office']},
    {id:'PDMW7U1M',name:'Silver Mountain',img:'1324cc8a-1724-4db3-ba85-db75d4305ea0.png',family:'fresh',tier:449,acc:'Green Tea · Crisp Musk',top:'Mandarin · Lime · Blackcurrant',heart:'Green Tea · Blue Orchid · Jasmine',base:'Sandalwood · White Musk',long:'8–12h',r:[44,28,48,92,26,86],occ:['office']},
    {id:'OZPT65HT',name:'Pacific Chill',img:'9afee829-bd42-450b-8bc9-d12700558a4e.png',family:'fresh',tier:449,acc:'Citron · Cooling Mint · Fig',top:'Citron · Orange · Cooling Mint',heart:'Apricot · Basil · May Rose',base:'Fig · Dates · Ambrette Musk',long:'8–10h',r:[28,32,52,96,46,66],occ:['office']},
    {id:'RREDYXF4',name:'Hugo Boss',img:'df0c7ac0-83c6-42ae-aab5-72bfdad40d9d.png',family:'fresh',tier:449,acc:'Crisp Apple · Cinnamon · Cedar',top:'Apple · Bergamot · Black Pepper',heart:'Cinnamon · Cardamom · Chestnut',base:'Sandalwood · Cedarwood · Vetiver',long:'8–12h',r:[62,68,28,74,56,58],occ:['office']},
    {id:'B696YMM5',name:'Madawi',img:'6d6cefb8-b94e-4a01-96be-395c9bca2a9e.png',family:'floral',tier:449,acc:'Peach Blossom · Silk Musk',top:'Peach · Apple Blossom',heart:'Pineapple Flower · Rose',base:'Patchouli · Clean Musk',long:'8–12h',r:[32,26,86,58,76,78],occ:['wedding']},
    {id:'RXTVUWMB',name:'Prada Paradoxe',img:'dcfa9a4b-fdd9-4ec2-a4fa-95461f5eadcd.png',family:'floral',tier:349,acc:'Neroli · Sheer Amber · Musk',top:'Pear · Tangerine · Bergamot',heart:'Orange Blossom · Neroli · Jasmine',base:'White Musk · Warm Amber',long:'8–10h',r:[26,24,88,68,72,82],occ:['office']},
    {id:'P95Z6D5W',name:'Paris Hilton Style',img:'85deee06-579e-4993-a937-2b420309c93f.png',family:'floral',tier:349,acc:'Peach · Lily · Sandalwood',top:'Melon · Peach · Apple',heart:'Freesia · Lily · Jasmine',base:'Soft Sandalwood · Musk',long:'8–10h',r:[30,20,84,64,74,72],occ:['office']},
    {id:'A9QFZ7RG',name:'Dunhill Desire',img:'e6f1f879-7af4-4ffd-8645-64c409bfb787.png',family:'warm',tier:349,acc:'Red Apple · Teakwood · Vanilla',top:'Red Apple · Bergamot · Lemon',heart:'Rose · Teakwood · Patchouli',base:'Vanilla · Velvet Musk',long:'8–12h',r:[56,54,48,66,78,64],occ:['office']},
    {id:'LJP2QV9I',name:'Versace Eros',img:'f94f7a43-d6ae-4b75-a756-26b1baeebc27.png',family:'fresh',tier:349,acc:'Electric Mint · Vanilla',top:'Mint · Green Apple · Lemon',heart:'Tonka Bean · Geranium',base:'Madagascar Vanilla · Cedar',long:'8–12h',r:[46,48,36,84,80,54],occ:['wedding']},
    {id:'OATGKDY9',name:'Badar',img:'8492fb9b-2d26-4f0a-b9a1-797d884c865b.png',family:'floral',tier:349,acc:'Wild Honey · Rose · Amber',top:'Sweet Blossom · Spice',heart:'Golden Honey · Rose',base:'Warm Amber · Soft Woods',long:'8–12h',r:[48,54,78,28,88,62],occ:['prayer']},
    {id:'W3FCHWM7',name:'Ehsas Al Arabia',img:'0cf9b600-ac6e-4987-b508-ed2662df1504.png',family:'floral',tier:349,acc:'Saffron Rose · Gentle Oud',top:'Saffron Rose · Citrus',heart:'Warm Incense · Jasmine',base:'Soft Oud · Musk',long:'8–12h',r:[60,52,82,36,68,78],occ:['prayer']},
    {id:'7AQV9CXU',name:'Sabaya',img:'f849fb16-084f-4c7a-b2a7-05b84a0c4b11.jpeg',family:'floral',tier:299,acc:'Sweet Rose · White Musk',top:'Sweet Citrus · Rose',heart:'Jasmine · Soft Florals',base:'Velvet White Musk',long:'8–10h',r:[20,18,90,62,72,84],occ:['office']},
    {id:'ZOR9VUBJ',name:'Jannatul Ferdous',img:'761f9362-f188-4890-a1bb-74695d500ce6.png',family:'prayer',tier:299,acc:'Lotus · Jasmine · Herbs',top:'Fresh Mint · Herbs · Citrus',heart:'Pink Lotus · Rose · Jasmine',base:'Sandalwood · Amber · Agarwood',long:'8–12h',r:[64,46,84,58,56,74],occ:['prayer']},
    {id:'C6OPLCKF',name:'Al Musk',img:'07daf212-acc8-4690-a03d-57533771a133.png',family:'prayer',tier:299,acc:'Pure Linen · White Musk',top:'Soft Powdery Air',heart:'Clean Linen Musk',base:'Skin-Safe White Musk',long:'8–10h',r:[22,12,42,40,34,98],occ:['prayer','office']},
    {id:'IK5TCDJ6',name:'Silver Cool',img:'6f8c3a98-3822-47bb-9422-4a62f8728be2.png',family:'fresh',tier:299,acc:'Cool Bergamot · Cedar',top:'Cool Bergamot · Mint',heart:'Aquatic Breeze',base:'Light Cedar Musk',long:'8–10h',r:[42,24,28,94,20,76],occ:['office']},
    {id:'1PO6Q5LL',name:'Saat Safa',img:'56fb935d-b3b6-4efc-86b0-7e70b0c1e3b9.png',family:'prayer',tier:299,acc:'Cool Herbs · Rosewater',top:'Cool Herbs · Mint',heart:'Subtle Rosewater',base:'Pure Green Musk',long:'8–10h',r:[34,28,68,66,30,86],occ:['prayer']},
    {id:'B2Y0WNBK',name:'Aseel',img:'e7a7faee-19d7-4df4-b00d-7a0678a4e92e.png',family:'prayer',tier:299,acc:'Spicy Rose · Soft Woods',top:'Red Rose · Light Spice',heart:'Saffron Accord',base:'Warm Woods · Musk',long:'8–12h',r:[58,64,86,28,62,72],occ:['prayer']}
  ];

export const VAULT: string[] = ['3IW87KI9','OEBD0YDB','50IEBLJL','9D7PYZ6X','8A9SKNRQ','MM1BNN4J','TN738TXK','HPEKU15D','PDMW7U1M','ZOR9VUBJ'];
export const HERO_CHIPS: string[] = ['3IW87KI9', 'OEBD0YDB', '50IEBLJL', '8A9SKNRQ', 'MM1BNN4J', 'QR1TG0C8'];
export const LB: string[] = ['3IW87KI9','ZUEPLUAD','8A9SKNRQ','ROP10HCI','C6OPLCKF'];
export const LT: string[] = ['OEBD0YDB','QR1TG0C8','6Z5SNEIK','MM1BNN4J','Y73PR5ZL'];
export const OCC_MAP: Record<OccasionKey, string[]> = {prayer:['8A9SKNRQ','3IW87KI9','ZOR9VUBJ'],wedding:['OEBD0YDB','Y73PR5ZL','QR1TG0C8'],office:['MM1BNN4J','PDMW7U1M','RREDYXF4'],signature:['6Z5SNEIK','50IEBLJL','TN738TXK']};
export const OCCASIONS: { key: OccasionKey; num: string; title: string; tag: string; desc: string }[] = [
  { key: 'prayer', num: '01', title: 'Jummah & Prayer', tag: 'Pure · Alcohol-Free', desc: 'Crisp musk, Taif rose & aged oud crafted for spiritual clarity.' },
  { key: 'wedding', num: '02', title: 'Biye & Events', tag: 'Grand Projection', desc: 'Commanding saffron, dark cherry & warm amber that lingers past midnight.' },
  { key: 'office', num: '03', title: 'Office & Campus', tag: 'Crisp · Fresh', desc: 'Grapefruit, bergamot & linen musk tuned for Dhaka heat.' },
  { key: 'signature', num: '04', title: 'Quiet Luxury', tag: 'Evening Depth', desc: 'Roasted tonka, saffron ambergris & dark oud for memorable presence.' },
];

export const GIFTS: GiftSet[] = [
    {id:'65CHH70F',name:'Designer Luxury Trio',img:'b0984da5-029e-4ca0-a1e7-2e0ded527b5f.webp',occ:'Modern Luxury',inc:'Baccarat Rouge + Hugo Boss + Pacific Chill',vars:[{l:'3 × 3ML',p:1149,o:1347,s:'-15%'}]},
    {id:'P9SGMBWN',name:'Sunnah Ramadan Trio',img:'e08f86e6-f936-428f-a4a9-f902c9923d0a.webp',occ:'Prayer & Heritage',inc:'Ghilaf e Kaaba + Arabian Oud + Jannatul Ferdous',vars:[{l:'3 × 3ML',p:1299,o:1497,s:'-13%'}]},
    {id:'9PKOBQ7S',name:'Biye Night Party Duo',img:'9d196a42-c2dd-4e66-8e36-6a07b43223a6.webp',occ:'Weddings & Events',inc:'Vampire Blood + Musk Amber',vars:[{l:'2 × 3ML',p:799,o:898,s:'-11%'},{l:'2 × 6ML',p:1399,o:1598,s:'-12%'}]},
    {id:'EYKVIF5H',name:'His & Hers Duo',img:'ea6b0289-388e-4e96-8582-9c7a8db903c8.webp',occ:'Couples & Gifting',inc:'Versace Eros + Prada Paradoxe',vars:[{l:'2 × 3ML',p:599,o:698,s:'-14%'},{l:'2 × 6ML',p:999,o:1198,s:'-17%'}]},
    {id:'C17KK1QV',name:'Blind-Buy Safe Trio',img:'979d6c58-8350-4e59-9a5b-09c2bb578ef1.jpeg',occ:'First-Time Gift',inc:'Jannatul Ferdous + Ehsas Al Arabia + Al Musk',vars:[{l:'3 × 3ML',p:899,o:947,s:'-5%'}]}
  ];
export const RIT = [
    {t:'Step 01 · Inner Wrists',d:'“One touch per wrist releases saffron, bergamot & citrus evenly all day.”',p:[1,.28,.25,.22]},
    {t:'Step 02 · Behind Ears',d:'“Pulse warmth behind the earlobe creates an intimate, unforgettable trail.”',p:[.28,1,.25,.22]},
    {t:'Step 03 · Never Rub Together',d:'“Let oil settle naturally so delicate top notes unfold cleanly over 30 minutes.”',p:[.25,.25,1,.22]},
    {t:'Step 04 · Cotton & Panjabi Cuff',d:'“Zero alcohol means pure oil bonds safely to collar & cuffs into tomorrow.”',p:[.22,.22,.22,1]}
  ];
export const I18N: Record<LangKey, Record<string, string>> = {
    en:{hKick:'100% Pure Oil · Nothing Mixed',hT1:'Nothing Mixed.',hT2:'All Day Pure.',hLead:'Undiluted, alcohol-free attar oils sealed in royal crystal — crafted to linger from dawn prayer through midnight gatherings. Starting from ৳299.',hC1:'Enter the Vault',hC2:'Blend Two Oils →'},
    bn:{hKick:'১০০% খাঁটি আতর · কিছুই মেশানো নয়',hT1:'কিছু মেশানো নয়।',hT2:'সারাদিন স্থায়ী।',hLead:'কোনো অ্যালকোহল বা কেমিক্যাল নয় — ১০০% খাঁটি ও ঘন আতর তেল, ফজর থেকে রাত অবধি স্থায়ী। ৳২৯৯ থেকে শুরু।',hC1:'রয়েল ভল্ট দেখুন',hC2:'দুই ঘ্রাণ মেশান →'}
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

export function fmtTaka(n: number): string {
  return '৳' + n.toLocaleString('en-IN');
}
