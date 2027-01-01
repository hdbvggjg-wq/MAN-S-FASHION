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
export const SHOWROOM_IMAGE = '/assets/aistudio/IMG-20270101-WA0085_ba976669.jpg';

export const CATEGORIES: CategoryOption[] = [
  { id: 'all', label: 'সবগুলো' },
  { id: 'panjabi', label: 'পাঞ্জাবি' },
  { id: 'casual-shirts', label: 'ক্যাজুয়াল শার্ট' },
  { id: 'formal', label: 'ফরমাল' },
  { id: 'denim-and-chinos', label: 'ডেনিম ও চিনোস' },
  { id: 'jackets', label: 'জ্যাকেট' },
  { id: 'accessories', label: 'এক্সেসরিজ' },
];

export const PRODUCTS: Product[] = [];

export const SHOWROOM_HOTSPOTS: ShowroomHotspot[] = [];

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
