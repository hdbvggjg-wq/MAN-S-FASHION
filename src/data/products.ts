import type { CategoryOption, DeliveryArea, Product, ShowroomHotspot } from '../types/store';

export const DELIVERY_FEES: Record<DeliveryArea, { label: string; sublabel: string; fee: number }> = {
  dhaka: {
    label: 'ঈশ্বরগঞ্জের ভেতরে',
    sublabel: 'নির্ধারিত ৳80 · ২৪–৪৮ ঘণ্টায়',
    fee: 80,
  },
  outside: {
    label: 'ঈশ্বরগঞ্জের বাইরে',
    sublabel: 'কুরিয়ার চার্জ অনুযায়ী (আনুমানিক)',
    fee: 150,
  },
};

export const HERO_CAMPAIGN_IMAGE = '/src/assets/images/hero_campaign_1798644486994.jpg';
export const SHOWROOM_IMAGE = '/src/assets/images/showroom_flagship_boutique_1798644487870.jpg';

export const CATEGORIES: CategoryOption[] = [
  { id: 'all', label: 'সবগুলো' },
  { id: 'panjabi', label: 'পাঞ্জাবি' },
  { id: 'casual-shirts', label: 'ক্যাজুয়াল শার্ট' },
  { id: 'formal', label: 'ফরমাল' },
  { id: 'denim-and-chinos', label: 'ডেনিম ও চিনোস' },
  { id: 'jackets', label: 'জ্যাকেট' },
  { id: 'accessories', label: 'এক্সেসরিজ' },
];

export const PRODUCTS: Product[] = [
  {
    id: 'mf-panjabi-11',
    name: 'নেভি জ্যাকার্ড পাঞ্জাবি',
    category: 'panjabi',
    categoryLabel: 'পাঞ্জাবি',
    fitTag: 'স্লিম ফিট • কটন-সিল্ক',
    price: 3850,
    oldPrice: 4600,
    badge: 'বেস্টসেলার',
    inStock: true,
    rating: 4.9,
    reviewsCount: 162,
    sizes: ['M', 'L', 'XL', 'XXL'],
    fabric: 'জ্যাকার্ড কটন-সিল্ক',
    fit: 'স্লিম ফিট (লম্বা কাট)',
    colorway: 'রয়্যাল নেভি / সিলভার সুতা',
    description:
      'হালকা নকশার জ্যাকার্ড কাপড় আর মেটাল স্ন্যাপ বাটন — ঈদ, বিয়ে বা যেকোনো অনুষ্ঠানে পরার মতো।',
    image: '/src/assets/images/product_panjabi_navy_1798789734359.jpg',
    plateVariant: 'panjabi_navy',
    featured: true,
    isNewArrival: true,
  },
  {
    id: 'mf-bomber-01',
    name: 'নেভি ব্ল্যাক বম্বার জ্যাকেট',
    category: 'jackets',
    categoryLabel: 'জ্যাকেট',
    fitTag: 'রেগুলার ফিট • ম্যাট নাইলন',
    price: 4850,
    oldPrice: 5900,
    badge: 'নতুন',
    inStock: true,
    rating: 4.9,
    reviewsCount: 148,
    sizes: ['M', 'L', 'XL', 'XXL'],
    fabric: 'পানি-প্রতিরোধী ম্যাট নাইলন কাপড়',
    fit: 'রেগুলার ফিট',
    colorway: 'মিডনাইট নেভি / কালো',
    description:
      'মজবুত ডাবল সিলভার জিপার, স্মার্ট কলার আর ভেতরে নরম লাইনিং — সন্ধ্যা কিংবা হালকা শীতে পরতে দারুণ।',
    image: '/src/assets/images/product_obsidian_jacket_1798644488160.jpg',
    featured: true,
    isNewArrival: true,
  },
  {
    id: 'mf-formal-09',
    name: 'সিলভার গ্রে ফরমাল শার্ট',
    category: 'formal',
    categoryLabel: 'ফরমাল',
    fitTag: 'স্লিম ফিট • ১০০% সুতি',
    price: 2150,
    oldPrice: 2550,
    badge: 'হট',
    inStock: true,
    rating: 4.8,
    reviewsCount: 136,
    sizes: ['M', 'L', 'XL', 'XXL'],
    fabric: '১০০% খাঁটি সুতি অক্সফোর্ড কাপড়',
    fit: 'স্লিম ফিট',
    colorway: 'সিলভার গ্রে',
    description:
      'অফিস কিংবা দাওয়াতে সারাদিন আরামে পরার মতো নরম সুতি অক্সফোর্ড শার্ট।',
    image: '/src/assets/images/product_oxford_shirt_1798789733904.jpg',
    plateVariant: 'oxford_shirt',
    featured: true,
    isNewArrival: true,
  },
  {
    id: 'mf-jacket-05',
    name: 'চারকোল উল ওভারকোট',
    category: 'jackets',
    categoryLabel: 'জ্যাকেট',
    fitTag: 'লং ফিট • উল মেল্টন',
    price: 6400,
    badge: 'নতুন',
    inStock: true,
    rating: 4.8,
    reviewsCount: 56,
    sizes: ['M', 'L', 'XL', 'XXL'],
    fabric: 'নরম উল-মিশ্রিত মেল্টন কাপড়',
    fit: 'লং ফিট কাটিং',
    colorway: 'গ্রাফাইট চারকোল',
    description:
      'সিম্পল কলার আর ম্যাট বাটন — শার্ট, সুয়েটার বা ফরমাল প্যান্টের সাথে দারুণ মানায়।',
    image: '/src/assets/images/product_slate_overcoat_1798789735816.jpg',
    plateVariant: 'overcoat',
    featured: true,
    isNewArrival: true,
  },
  {
    id: 'mf-casual-10',
    name: 'কোবাল্ট জিপ ওভারশার্ট',
    category: 'casual-shirts',
    categoryLabel: 'ক্যাজুয়াল শার্ট',
    fitTag: 'স্মার্ট ফিট • মোটা সুতি',
    price: 2950,
    oldPrice: 3450,
    badge: 'নতুন',
    inStock: true,
    rating: 4.9,
    reviewsCount: 64,
    sizes: ['M', 'L', 'XL', 'XXL'],
    fabric: 'ভারী ১০০% সুতি টুইল কাপড়',
    fit: 'স্মার্ট ওভারশার্ট ফিট',
    colorway: 'ডিপ কোবাল্ট স্লেট',
    description:
      'টি-শার্টের ওপর খোলা কিংবা জিপার লাগিয়ে পরুন — ঘুরতে যাওয়া বা আড্ডায় একদম মানানসই।',
    image: '/src/assets/images/product_cobalt_overshirt_1798789734494.jpg',
    plateVariant: 'overshirt',
    isNewArrival: true,
  },
  {
    id: 'mf-denim-02',
    name: 'ডিপ ইন্ডিগো কার্গো জিন্স',
    category: 'denim-and-chinos',
    categoryLabel: 'ডেনিম ও চিনোস',
    fitTag: 'স্ট্রেইট ফিট • মোটা ডেনিম',
    price: 3450,
    badge: 'সীমিত',
    inStock: true,
    rating: 4.8,
    reviewsCount: 94,
    sizes: ['M', 'L', 'XL', 'XXL'],
    fabric: '১৪ আউন্স মোটা ডেনিম কাপড়',
    fit: 'স্ট্রেইট ট্যাপার্ড ফিট',
    colorway: 'ডিপ ইন্ডিগো',
    description:
      'মজবুত জিন্স কাপড়, বড় কার্গো পকেট আর স্টিল বাটন — রাফ ইউজের জন্য দারুণ টেকসই।',
    image: '/src/assets/images/product_selvedge_denim_1798644487185.jpg',
    isNewArrival: true,
  },
  {
    id: 'mf-hoodie-03',
    name: 'ভারী ৪৬০ জিএসএম সুতি হুডি',
    category: 'casual-shirts',
    categoryLabel: 'ক্যাজুয়াল শার্ট',
    fitTag: 'আরামদায়ক ফিট • ১০০% সুতি',
    price: 2650,
    oldPrice: 3300,
    badge: 'হট',
    inStock: true,
    rating: 4.9,
    reviewsCount: 212,
    sizes: ['M', 'L', 'XL', 'XXL'],
    fabric: '৪৬০ জিএসএম ১০০% সুতি ফ্লিস',
    fit: 'ড্রপ-শোল্ডার আরামদায়ক ফিট',
    colorway: 'চারকোল স্লেট',
    description:
      'মোটা ক্যাপ, সামনের বড় পকেট আর ভালো মানের সুতি কাপড় — ধোয়ার পরও ছোট হয় না, রংও ওঠে না।',
    image: '/src/assets/images/product_hoodie_streetwear_1798644488943.jpg',
    isNewArrival: true,
  },
  {
    id: 'mf-denim-07',
    name: 'নেভি কার্গো চিনোস প্যান্ট',
    category: 'denim-and-chinos',
    categoryLabel: 'ডেনিম ও চিনোস',
    fitTag: 'ট্যাপার্ড ফিট • স্ট্রেচ সুতি',
    price: 2890,
    badge: 'হট',
    inStock: true,
    rating: 4.8,
    reviewsCount: 119,
    sizes: ['M', 'L', 'XL', 'XXL'],
    fabric: 'হালকা স্ট্রেচ সুতি-নাইলন কাপড়',
    fit: 'নিচের দিকে চাপা আরামদায়ক ফিট',
    colorway: 'শ্যাডো নেভি',
    description:
      'রোজ পরার জন্য হালকা ও আরামদায়ক প্যান্ট, সাথে ফোন-মানিব্যাগ রাখার জিপার পকেট।',
    image: '/src/assets/images/product_cargo_chinos_1798789735215.jpg',
    plateVariant: 'cargo',
  },
  {
    id: 'mf-watch-04',
    name: 'নেভি ডায়াল স্টিল ঘড়ি',
    category: 'accessories',
    categoryLabel: 'এক্সেসরিজ',
    fitTag: '৪১ মিমি ডায়াল • স্টিল চেইন',
    price: 6950,
    oldPrice: 8200,
    badge: 'সীমিত',
    inStock: true,
    rating: 5.0,
    reviewsCount: 73,
    sizes: ['Standard'],
    fabric: 'মজবুত স্টিল বডি ও স্ক্র্যাচ-প্রতিরোধী গ্লাস',
    fit: '৪১ মিমি ডায়াল · স্টিল চেইন',
    colorway: 'রয়্যাল নেভি ডায়াল',
    description:
      'তিন কাঁটার ক্রোনোগ্রাফ ডায়াল, অন্ধকারেও দেখা যায় — রোজ পরার জন্য পানিরোধী।',
    image: '/src/assets/images/product_chronograph_watch_1798644489231.jpg',
    isNewArrival: true,
  },
  {
    id: 'mf-acc-12',
    name: 'খাঁটি চামড়ার মানিব্যাগ',
    category: 'accessories',
    categoryLabel: 'এক্সেসরিজ',
    fitTag: 'পাতলা ডিজাইন • আসল চামড়া',
    price: 1650,
    oldPrice: 1950,
    inStock: true,
    rating: 4.8,
    reviewsCount: 89,
    sizes: ['Standard'],
    fabric: 'আসল গরুর চামড়া ও মজবুত লাইনিং',
    fit: '৮টি কার্ড স্লট ও ২টি টাকার পকেট',
    colorway: 'ম্যাট কালো',
    description:
      'মজবুত সেলাই আর স্মার্ট ফিনিশিং — সুন্দর বক্সসহ পাবেন, কাউকে গিফট করার জন্যও দারুণ।',
    image: '/src/assets/images/product_leather_wallet_1798789735109.jpg',
    plateVariant: 'signet_wallet',
  },
  {
    id: 'mf-jacket-06',
    name: 'ভার্সিটি জ্যাকেট (লেদার হাতা)',
    category: 'jackets',
    categoryLabel: 'জ্যাকেট',
    fitTag: 'আরামদায়ক ফিট • উল ও লেদার',
    price: 5600,
    oldPrice: 7000,
    inStock: true,
    rating: 4.7,
    reviewsCount: 81,
    sizes: ['M', 'L', 'XL', 'XXL'],
    fabric: 'ভারী উল বডি ও লেদার হাতা',
    fit: 'শর্ট ব্লুজন কাট',
    colorway: 'কালো / কোবাল্ট বর্ডার',
    description:
      'বাড়তি কোনো প্রিন্ট নেই, একদম সাদাসিধে ক্লিন ডিজাইন আর মেটাল স্ন্যাপ বাটন।',
    plateVariant: 'varsity',
  },
  {
    id: 'mf-denim-08',
    name: 'ওয়াশড ব্ল্যাক জিন্স প্যান্ট',
    category: 'denim-and-chinos',
    categoryLabel: 'ডেনিম ও চিনোস',
    fitTag: 'স্লিম ফিট • হালকা স্ট্রেচ',
    price: 2750,
    inStock: true,
    rating: 4.6,
    reviewsCount: 103,
    sizes: ['M', 'L', 'XL', 'XXL'],
    fabric: '১২.৫ আউন্স সুতি ডেনিম ও ২% স্ট্রেচ',
    fit: 'আধুনিক স্লিম ফিট',
    colorway: 'ডিপ ব্ল্যাক',
    description:
      'নরম ওয়াশড কালো জিন্স — অনেকবার ধোয়ার পরও রং আর শেপ নষ্ট হয় না।',
    plateVariant: 'tapered_denim',
  },
];

export const SHOWROOM_HOTSPOTS: ShowroomHotspot[] = [
  {
    id: 'hs-bomber',
    productId: 'mf-bomber-01',
    label: 'বম্বার জ্যাকেট',
    xPercent: 13,
    yPercent: 52,
  },
  {
    id: 'hs-hoodie',
    productId: 'mf-hoodie-03',
    label: 'সুতি হুডি',
    xPercent: 25,
    yPercent: 50,
  },
  {
    id: 'hs-watch',
    productId: 'mf-watch-04',
    label: 'স্টিল ঘড়ি',
    xPercent: 50,
    yPercent: 62,
  },
  {
    id: 'hs-overcoat',
    productId: 'mf-jacket-05',
    label: 'উল ওভারকোট',
    xPercent: 87,
    yPercent: 53,
  },
];

export const WHATSAPP_NUMBER = '8801919350961';
export const HELPLINE_DISPLAY = '01919350961';
export const WHATSAPP_HELP_URL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
  "আসসালামু আলাইকুম MAN'S FASHION, আমার একটু সাহায্য দরকার: ",
)}`;

export function formatBdt(amount: number): string {
  return `৳${amount.toLocaleString('en-US')}`;
}

export function buildWhatsAppOrderText(order: {
  orderId: string;
  customer: {
    fullName: string;
    phone: string;
    deliveryArea: DeliveryArea;
    address: string;
    note?: string;
  };
  items: { name: string; size: string; quantity: number; unitPrice: number }[];
  subtotal: number;
  deliveryCharge: number;
  totalAmount: number;
}): string {
  const areaLabel = DELIVERY_FEES[order.customer.deliveryArea].label;
  const itemLines = order.items
    .map(
      (item, idx) =>
        `${idx + 1}. ${item.name} | সাইজ: ${item.size} | পরিমাণ: ${item.quantity} | ${formatBdt(
          item.unitPrice * item.quantity,
        )}`,
    )
    .join('\n');

  const lines = [
    "MAN'S FASHION — নতুন অর্ডার (ক্যাশ অন ডেলিভারি)",
    `অর্ডার আইডি: ${order.orderId}`,
    '',
    'যেসব পণ্য অর্ডার হয়েছে:',
    itemLines,
    '',
    `পণ্যের দাম: ${formatBdt(order.subtotal)}`,
    `ডেলিভারি চার্জ (${areaLabel}): ${
      order.customer.deliveryArea === 'outside'
        ? `${formatBdt(order.deliveryCharge)} (কুরিয়ার চার্জ অনুযায়ী কম/বেশি হতে পারে)`
        : formatBdt(order.deliveryCharge)
    }`,
    `মোট দিতে হবে (হাতে পেয়ে): ${formatBdt(order.totalAmount)}`,
    '',
    'ডেলিভারির ঠিকানা:',
    `নাম: ${order.customer.fullName}`,
    `মোবাইল: ${order.customer.phone}`,
    `ঠিকানা: ${order.customer.address}`,
  ];

  if (order.customer.note) {
    lines.push(`নোট: ${order.customer.note}`);
  }

  return lines.join('\n');
}

export function buildWhatsAppOrderUrl(order: Parameters<typeof buildWhatsAppOrderText>[0]): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(buildWhatsAppOrderText(order))}`;
}
