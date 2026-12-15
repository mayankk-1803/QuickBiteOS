export type OrderStatus =
  | 'upi_queue'
  | 'pending'
  | 'in_kitchen'
  | 'ready'
  | 'completed'
  | 'cancelled';

export type OrderChannel = 'walk_in' | 'table' | 'delivery';
export type PayFlow = 'first' | 'last';
export type PaymentMode = 'UPI' | 'Cash' | 'Card' | 'Pay Later';
export type DietaryType = 'veg' | 'non_veg' | 'egg';

export interface MenuVariant {
  id: string;
  name: string;
  priceDelta: number;
}

export interface MenuAddon {
  id: string;
  name: string;
  price: number;
}

export interface RecipeIngredientUsage {
  ingredientId: string;
  qty: number;
}

export interface MenuItem {
  id: string;
  name: string;
  category: string;
  price: number;
  dietary: DietaryType;
  description: string;
  prepTimeMins: number;
  inStock: boolean;
  variants?: MenuVariant[];
  addons?: MenuAddon[];
  recipe?: RecipeIngredientUsage[];
}

export interface OrderItem {
  id: string;
  menuItemId: string;
  name: string;
  quantity: number;
  unitPrice: number;
  variantName?: string;
  addonNames?: string[];
  notes?: string;
  prepared?: boolean;
}

export interface Order {
  id: string;
  orderNumber: string;
  channel: OrderChannel;
  tableNumber?: string;
  payAt: PayFlow;
  paymentMode: PaymentMode;
  paymentVerified: boolean;
  status: OrderStatus;
  items: OrderItem[];
  subtotal: number;
  tax: number;
  discount: number;
  platformFee: number;
  total: number;
  promoCode?: string;
  customerName?: string;
  customerPhone?: string;
  customerEmail?: string;
  createdAt: string; // ISO string
  updatedAt: string;
  prepStartedAt?: string;
  completedAt?: string;
}

export interface Ingredient {
  id: string;
  code: string;
  name: string;
  stockQty: number;
  unit: string;
  lowStockThreshold: number;
  lastUpdated: string;
}

export interface ActivityEvent {
  id: string;
  type: 'order' | 'kds' | 'payment' | 'inventory' | 'system';
  message: string;
  timestamp: string;
}

export interface StaffMember {
  id: string;
  name: string;
  role: 'Owner' | 'Manager' | 'Cashier' | 'Waiter' | 'Chef';
  pin: string;
  active: boolean;
  phone: string;
}

export interface TableInfo {
  id: string;
  number: string;
  seats: number;
  status: 'available' | 'occupied' | 'reserved';
  qrLocked: boolean;
  currentOrderId?: string;
}

export interface Reservation {
  id: string;
  guestName: string;
  phone: string;
  partySize: number;
  tableNumber: string;
  timeSlot: string;
  status: 'confirmed' | 'seated' | 'completed' | 'cancelled';
  qrLocked: boolean;
}

export interface CustomerCRM {
  id: string;
  name: string;
  phone: string;
  email?: string;
  visits: number;
  totalSpend: number;
  loyaltyPoints: number;
  lastVisit: string;
  blocked?: boolean;
}

export interface CouponOffer {
  id: string;
  code: string;
  type: 'percent' | 'flat';
  value: number;
  minOrder: number;
  active: boolean;
  usageCount: number;
}

export interface WalletTransaction {
  id: string;
  type: 'credit' | 'debit';
  amount: number;
  description: string;
  timestamp: string;
}

export interface BusinessSettings {
  cafeName: string;
  tagline: string;
  logoDataUrl?: string;
  city: string;
  address: string;
  lat: number;
  lng: number;
  phone: string;
  email: string;
  gstNumber: string;
  gstPercent: number;
  serviceChargePercent: number;
  defaultPayFlow: PayFlow;
  upiId: string;
  upiMerchantName: string;
  autoDeductInventory: boolean;
  geofenceEnabled: boolean;
  geofenceRadiusMeters: number;
  printerWidth: '58mm' | '80mm';
  autoPrintKOT: boolean;
  deliveryEnabled: boolean;
  deliveryFee: number;
  minDeliveryOrder: number;
  packingCharge: number;
  audioEnabled: boolean;
  audioVolume: number;
  audioOnNewOrder: boolean;
  audioOnKdsReady: boolean;
  audioOnPayment: boolean;
  nfcHandle: string;
  instagramUrl: string;
  googleReviewUrl: string;
  onboardingCompleted: boolean;
}

export interface QuikBiteState {
  darkMode: boolean;
  walletBalance: number;
  walletTransactions: WalletTransaction[];
  settings: BusinessSettings;
  menu: MenuItem[];
  orders: Order[];
  ingredients: Ingredient[];
  activities: ActivityEvent[];
  staff: StaffMember[];
  tables: TableInfo[];
  reservations: Reservation[];
  customers: CustomerCRM[];
  coupons: CouponOffer[];
  recentTools: string[];
  favoriteTools: string[];
}
