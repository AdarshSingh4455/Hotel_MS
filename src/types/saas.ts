export type BusinessType = "restaurant" | "hotel" | "both";
export type SubscriptionPlan = "starter" | "pro" | "enterprise";
export type StaffRole = "owner" | "manager" | "kitchen" | "waiter" | "housekeeping";
export type RoomStatus = "available" | "occupied" | "cleaning" | "maintenance";
export type OrderStatus = "pending" | "preparing" | "ready" | "served" | "cancelled";
export type RequestStatus = "open" | "acknowledged" | "resolved";

export interface FacilitiesInfo {
  wifi_name: string;
  wifi_password: string;
  pool_timings: string;
  gym_timings: string;
  checkout_time: string;
}

export interface Tenant {
  id: string;
  slug: string;
  name: string;
  business_type: BusinessType;
  enable_restaurant: boolean;
  enable_hotel: boolean;
  logo_url: string | null;
  primary_color: string;
  accent_color: string;
  upi_id: string | null;
  upi_payee_name: string | null;
  gst_enabled: boolean;
  gst_percentage: number;
  gstin: string | null;
  facilities_info: FacilitiesInfo;
  subscription_plan: SubscriptionPlan;
  subscription_expires_at: string;
  is_active: boolean;
  created_at: string;
}

export interface StaffUser {
  id: string;
  tenant_id: string;
  staff_code: string;
  name: string;
  role: StaffRole;
  pin: string; // Stored hashed in DB; plaintext only in local demo seed
  is_active: boolean;
}

export interface Room {
  id: string;
  tenant_id: string;
  room_number: string;
  floor: string;
  room_type: string;
  rate_per_night: number;
  status: RoomStatus;
  expected_free_at: string | null;
  current_guest_name: string | null;
  checked_in_at: string | null;
}

export interface DiningTable {
  id: string;
  tenant_id: string;
  table_number: string;
  capacity: number;
  status: "available" | "occupied";
}

export interface MenuCategory {
  id: string;
  tenant_id: string;
  name: string;
  sort_order: number;
  is_active: boolean;
}

export interface MenuItem {
  id: string;
  tenant_id: string;
  category_id: string;
  name: string;
  description: string;
  price: number;
  is_veg: boolean;
  image_url: string;
  is_available: boolean;
  prep_time_mins: number;
  badge?: "Bestseller" | "Chef's Pick";
}

export interface OrderItem {
  id: string;
  menu_item_id: string;
  item_name: string;
  quantity: number;
  unit_price: number;
  special_instructions?: string;
}

export interface Order {
  id: string;
  tenant_id: string;
  order_number: string;
  source_type: "table" | "room";
  source_label: string;
  guest_note?: string;
  status: OrderStatus;
  items: OrderItem[];
  subtotal: number;
  gst_amount: number;
  total_amount: number;
  payment_status: "unpaid" | "paid";
  payment_method?: "cash" | "upi";
  created_at: string;
}

export interface ServiceRequest {
  id: string;
  tenant_id: string;
  source_type: "table" | "room";
  source_label: string;
  request_type: string;
  notes?: string;
  status: RequestStatus;
  created_at: string;
}

export interface FolioCharge {
  id: string;
  tenant_id: string;
  room_number: string;
  description: string;
  amount: number;
  payment_status: "unpaid" | "paid";
  payment_method?: "cash" | "upi";
  created_at: string;
}
