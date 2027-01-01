export type CategoryId = string;

export type SizeOption = string;

export type DeliveryArea = 'dhaka' | 'outside';

export type StudioPlateVariant =
  | 'overcoat'
  | 'varsity'
  | 'cargo'
  | 'tapered_denim'
  | 'oxford_shirt'
  | 'overshirt'
  | 'panjabi_navy'
  | 'signet_wallet';

export interface CategoryOption {
  id: CategoryId;
  label: string;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  categoryLabel: string;
  fitTag: string;
  price: number;
  oldPrice?: number;
  badge?: string;
  inStock: boolean;
  rating: number;
  reviewsCount: number;
  sizes: SizeOption[];
  fabric: string;
  fit: string;
  colorway: string;
  description: string;
  image?: string;
  plateVariant?: StudioPlateVariant;
  featured?: boolean;
  isNewArrival?: boolean;
}

export interface CartItem {
  productId: string;
  name: string;
  categoryLabel: string;
  size: SizeOption;
  unitPrice: number;
  quantity: number;
  image?: string;
  plateVariant?: StudioPlateVariant;
}

export interface CodCustomerInfo {
  fullName: string;
  phone: string;
  deliveryArea: DeliveryArea;
  address: string;
  note?: string;
}

export type OrderStatus = 'pending_confirmation' | 'confirmed' | 'dispatched' | 'delivered';

export interface CodOrder {
  orderId: string;
  createdAt: string;
  customer: CodCustomerInfo;
  items: CartItem[];
  subtotal: number;
  deliveryCharge: number;
  totalAmount: number;
  paymentMethod: 'COD';
  status: OrderStatus;
}

export interface ShowroomHotspot {
  id: string;
  productId: string;
  label: string;
  xPercent: number;
  yPercent: number;
}
