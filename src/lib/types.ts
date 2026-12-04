export type TableStatus = "available" | "occupied" | "reserved" | "billing";
export type OrderStatus = "pending" | "preparing" | "ready" | "served" | "cancelled";
export type PaymentStatus = "unpaid" | "paid";
export type ReservationStatus = "pending" | "confirmed" | "seated" | "cancelled";

export interface RestaurantSettings {
  restaurantName: string;
  tagline: string;
  phone: string;
  address: string;
  hours: string;
  gstPercent: number;
  currency: string;
  staffPin: string;
}

export interface RestaurantTable {
  id: string;
  label: string;
  capacity: number;
  status: TableStatus;
  area: string;
}

export interface MenuItem {
  id: number;
  name: string;
  category: string;
  description: string;
  price: number;
  is_veg: boolean;
  is_special: boolean;
  is_available: boolean;
  spice_level: "Mild" | "Medium" | "Spicy" | "Sweet";
  prep_time: number;
}

export interface OrderItem {
  menu_item_id: number;
  name: string;
  price: number;
  quantity: number;
  is_veg: boolean;
}

export interface CustomerUser {
  id: number;
  name: string;
  phone: string;
  email?: string;
  password: string;
  created_at: string;
}

export interface Order {
  id: number;
  order_code: string;
  table_id: string;
  customer_id?: number;
  customer_name: string;
  customer_phone?: string;
  order_type: "dine-in" | "takeaway";
  status: OrderStatus;
  notes: string;
  subtotal: number;
  gst_amount: number;
  discount: number;
  total: number;
  payment_status: PaymentStatus;
  payment_method: string;
  created_at: string;
  updated_at?: string;
  cancelled_by?: "user" | "staff";
  is_addon?: boolean;
  items: OrderItem[];
}

export interface Reservation {
  id: number;
  customer_name: string;
  phone: string;
  guests: number;
  date: string;
  time: string;
  table_id: string;
  notes: string;
  status: ReservationStatus;
  created_at: string;
}

export const MENU_CATEGORIES = [
  "Starters",
  "Main Course",
  "Tandoor & Breads",
  "Rice & Biryani",
  "Chinese & Continental",
  "Beverages & Desserts",
] as const;
