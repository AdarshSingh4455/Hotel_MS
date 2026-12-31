"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { MotionConfig } from "framer-motion";
import type {
  BusinessType,
  DiningTable,
  FolioCharge,
  MenuCategory,
  MenuItem,
  Order,
  OrderItem,
  OrderStatus,
  RequestStatus,
  Room,
  RoomStatus,
  ServiceRequest,
  StaffUser,
  Tenant,
} from "@/types/saas";

export interface SaasState {
  tenants: Tenant[];
  staff: StaffUser[];
  rooms: Room[];
  tables: DiningTable[];
  categories: MenuCategory[];
  menuItems: MenuItem[];
  orders: Order[];
  serviceRequests: ServiceRequest[];
  folioCharges: FolioCharge[];
}

const STORAGE_KEY = "staydine_saas_state_v1";
const CHANNEL_NAME = "staydine_realtime_sync";

function futureISO(days: number): string {
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();
}

function hoursFromNowISO(hours: number): string {
  return new Date(Date.now() + hours * 60 * 60 * 1000).toISOString();
}

const INITIAL_STATE: SaasState = {
  tenants: [
    {
      id: "t-royal-inn",
      slug: "royal-inn",
      name: "Royal Inn & Suites",
      business_type: "both",
      enable_restaurant: true,
      enable_hotel: true,
      logo_url: null,
      primary_color: "#0f172a",
      accent_color: "#d97706",
      upi_id: "royalinn@okicici",
      upi_payee_name: "Royal Inn Hospitality",
      gst_enabled: true,
      gst_percentage: 5,
      gstin: "07AABCU9603R1ZM",
      facilities_info: {
        wifi_name: "RoyalInn_Guest_5G",
        wifi_password: "royal@2026",
        pool_timings: "7:00 AM - 9:00 PM",
        gym_timings: "6:00 AM - 10:00 PM",
        checkout_time: "11:00 AM",
      },
      subscription_plan: "pro",
      subscription_expires_at: futureISO(45),
      is_active: true,
      created_at: new Date().toISOString(),
    },
    {
      id: "t-spice-dhaba",
      slug: "spice-dhaba",
      name: "Highway Spice Dhaba",
      business_type: "restaurant",
      enable_restaurant: true,
      enable_hotel: false,
      logo_url: null,
      primary_color: "#7c2d12",
      accent_color: "#f59e0b",
      upi_id: "spicedhaba@ybl",
      upi_payee_name: "Highway Spice Dhaba",
      gst_enabled: true,
      gst_percentage: 5,
      gstin: "09AAACR5055K1Z2",
      facilities_info: {
        wifi_name: "SpiceDhaba_Free",
        wifi_password: "chai1234",
        pool_timings: "",
        gym_timings: "",
        checkout_time: "",
      },
      subscription_plan: "starter",
      subscription_expires_at: futureISO(18),
      is_active: true,
      created_at: new Date().toISOString(),
    },
    {
      id: "t-pine-suites",
      slug: "pine-suites",
      name: "Pine View Residency",
      business_type: "hotel",
      enable_restaurant: false,
      enable_hotel: true,
      logo_url: null,
      primary_color: "#064e3b",
      accent_color: "#10b981",
      upi_id: "pinesuites@okaxis",
      upi_payee_name: "Pine View Residency",
      gst_enabled: true,
      gst_percentage: 12,
      gstin: "02AABCP1234D1Z5",
      facilities_info: {
        wifi_name: "PineView_Lobby",
        wifi_password: "pineview99",
        pool_timings: "8:00 AM - 8:00 PM",
        gym_timings: "6:00 AM - 9:00 PM",
        checkout_time: "12:00 PM",
      },
      subscription_plan: "pro",
      subscription_expires_at: futureISO(4),
      is_active: true,
      created_at: new Date().toISOString(),
    },
  ],
  staff: [
    // Royal Inn staff
    { id: "s-1", tenant_id: "t-royal-inn", staff_code: "OWN01", name: "Vikram Mehta", role: "owner", pin: "1111", is_active: true },
    { id: "s-2", tenant_id: "t-royal-inn", staff_code: "KIT01", name: "Chef Arjun", role: "kitchen", pin: "2222", is_active: true },
    { id: "s-3", tenant_id: "t-royal-inn", staff_code: "WTR01", name: "Raju Sharma", role: "waiter", pin: "3333", is_active: true },
    { id: "s-4", tenant_id: "t-royal-inn", staff_code: "HSK01", name: "Sunita Devi", role: "housekeeping", pin: "4444", is_active: true },
    // Spice Dhaba staff
    { id: "s-5", tenant_id: "t-spice-dhaba", staff_code: "OWN01", name: "Harpreet Singh", role: "owner", pin: "1111", is_active: true },
    { id: "s-6", tenant_id: "t-spice-dhaba", staff_code: "KIT01", name: "Masterji", role: "kitchen", pin: "2222", is_active: true },
    { id: "s-7", tenant_id: "t-spice-dhaba", staff_code: "WTR01", name: "Sonu", role: "waiter", pin: "3333", is_active: true },
    // Pine Suites staff
    { id: "s-8", tenant_id: "t-pine-suites", staff_code: "OWN01", name: "Ananya Verma", role: "owner", pin: "1111", is_active: true },
    { id: "s-9", tenant_id: "t-pine-suites", staff_code: "HSK01", name: "Mohan Lal", role: "housekeeping", pin: "4444", is_active: true },
  ],
  rooms: [
    { id: "r-101", tenant_id: "t-royal-inn", room_number: "101", floor: "1st Floor", room_type: "Deluxe", rate_per_night: 3200, status: "available", expected_free_at: null, current_guest_name: null, checked_in_at: null },
    { id: "r-102", tenant_id: "t-royal-inn", room_number: "102", floor: "1st Floor", room_type: "Deluxe", rate_per_night: 3200, status: "cleaning", expected_free_at: hoursFromNowISO(0.5), current_guest_name: null, checked_in_at: null },
    { id: "r-204", tenant_id: "t-royal-inn", room_number: "204", floor: "2nd Floor", room_type: "Executive Suite", rate_per_night: 5500, status: "occupied", expected_free_at: hoursFromNowISO(14), current_guest_name: "Aarav Kapoor", checked_in_at: hoursFromNowISO(-10) },
    { id: "r-205", tenant_id: "t-royal-inn", room_number: "205", floor: "2nd Floor", room_type: "Deluxe", rate_per_night: 3200, status: "occupied", expected_free_at: hoursFromNowISO(3), current_guest_name: "Priya Nair", checked_in_at: hoursFromNowISO(-21) },
    // Pine Suites
    { id: "r-p1", tenant_id: "t-pine-suites", room_number: "101", floor: "1st Floor", room_type: "Pine Cottage", rate_per_night: 4000, status: "occupied", expected_free_at: hoursFromNowISO(6), current_guest_name: "Rohan Das", checked_in_at: hoursFromNowISO(-18) },
    { id: "r-p2", tenant_id: "t-pine-suites", room_number: "102", floor: "1st Floor", room_type: "Pine Cottage", rate_per_night: 4000, status: "available", expected_free_at: null, current_guest_name: null, checked_in_at: null },
  ],
  tables: [
    { id: "tb-1", tenant_id: "t-royal-inn", table_number: "T1", capacity: 4, status: "available" },
    { id: "tb-2", tenant_id: "t-royal-inn", table_number: "T2", capacity: 2, status: "occupied" },
    { id: "tb-3", tenant_id: "t-royal-inn", table_number: "T4", capacity: 6, status: "occupied" },
    { id: "tb-4", tenant_id: "t-spice-dhaba", table_number: "T1", capacity: 4, status: "occupied" },
    { id: "tb-5", tenant_id: "t-spice-dhaba", table_number: "T2", capacity: 6, status: "available" },
    { id: "tb-6", tenant_id: "t-spice-dhaba", table_number: "T4", capacity: 4, status: "available" },
  ],
  categories: [
    { id: "c-1", tenant_id: "t-royal-inn", name: "Starters", sort_order: 1, is_active: true },
    { id: "c-2", tenant_id: "t-royal-inn", name: "Main Course", sort_order: 2, is_active: true },
    { id: "c-3", tenant_id: "t-royal-inn", name: "Beverages", sort_order: 3, is_active: true },
    { id: "c-4", tenant_id: "t-spice-dhaba", name: "Tandoor & Starters", sort_order: 1, is_active: true },
    { id: "c-5", tenant_id: "t-spice-dhaba", name: "Dhaba Specials", sort_order: 2, is_active: true },
  ],
  menuItems: [
    {
      id: "m-1",
      tenant_id: "t-royal-inn",
      category_id: "c-1",
      name: "Paneer Tikka Platter",
      description: "Charcoal-grilled cottage cheese marinated in spiced yogurt with mint chutney.",
      price: 320,
      is_veg: true,
      image_url: "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=600&auto=format&fit=crop&q=80",
      is_available: true,
      prep_time_mins: 15,
      badge: "Bestseller",
    },
    {
      id: "m-2",
      tenant_id: "t-royal-inn",
      category_id: "c-1",
      name: "Crispy Chicken 65",
      description: "South-Indian style spiced crispy chicken tossed with curry leaves.",
      price: 360,
      is_veg: false,
      image_url: "https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?w=600&auto=format&fit=crop&q=80",
      is_available: true,
      prep_time_mins: 18,
      badge: "Chef's Pick",
    },
    {
      id: "m-3",
      tenant_id: "t-royal-inn",
      category_id: "c-2",
      name: "Dal Makhani & Butter Naan",
      description: "Slow-cooked black lentils finished with cream and 2 tandoori butter naans.",
      price: 420,
      is_veg: true,
      image_url: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=600&auto=format&fit=crop&q=80",
      is_available: true,
      prep_time_mins: 20,
      badge: "Bestseller",
    },
    {
      id: "m-4",
      tenant_id: "t-royal-inn",
      category_id: "c-2",
      name: "Hyderabadi Chicken Dum Biryani",
      description: "Fragrant basmati rice layered with saffron chicken, served with raita.",
      price: 480,
      is_veg: false,
      image_url: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=600&auto=format&fit=crop&q=80",
      is_available: true,
      prep_time_mins: 25,
    },
    {
      id: "m-5",
      tenant_id: "t-royal-inn",
      category_id: "c-3",
      name: "Fresh Lime Soda",
      description: "Chilled sparkling lemon refresher (Sweet / Salted).",
      price: 110,
      is_veg: true,
      image_url: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=600&auto=format&fit=crop&q=80",
      is_available: true,
      prep_time_mins: 5,
    },
    // Spice Dhaba
    {
      id: "m-6",
      tenant_id: "t-spice-dhaba",
      category_id: "c-4",
      name: "Tandoori Aloo Paratha",
      description: "Crisp stuffed paratha served with white butter & curd.",
      price: 120,
      is_veg: true,
      image_url: "https://images.unsplash.com/photo-1626132647523-66f5bf380027?w=600&auto=format&fit=crop&q=80",
      is_available: true,
      prep_time_mins: 12,
    },
    {
      id: "m-7",
      tenant_id: "t-spice-dhaba",
      category_id: "c-5",
      name: "Dhaba Butter Chicken",
      description: "Smoky tandoori chicken simmered in rich tomato-butter gravy.",
      price: 390,
      is_veg: false,
      image_url: "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=600&auto=format&fit=crop&q=80",
      is_available: true,
      prep_time_mins: 20,
      badge: "Bestseller",
    },
  ],
  orders: [
    {
      id: "ord-1001",
      tenant_id: "t-royal-inn",
      order_number: "ORD-101",
      source_type: "room",
      source_label: "Room 204",
      guest_note: "Less spicy please",
      status: "preparing",
      items: [
        { id: "oi-1", menu_item_id: "m-1", item_name: "Paneer Tikka Platter", quantity: 1, unit_price: 320 },
        { id: "oi-2", menu_item_id: "m-5", item_name: "Fresh Lime Soda", quantity: 2, unit_price: 110 },
      ],
      subtotal: 540,
      gst_amount: 27,
      total_amount: 567,
      payment_status: "unpaid",
      created_at: new Date(Date.now() - 8 * 60 * 1000).toISOString(),
    },
    {
      id: "ord-1002",
      tenant_id: "t-royal-inn",
      order_number: "ORD-102",
      source_type: "table",
      source_label: "Table T4",
      status: "pending",
      items: [
        { id: "oi-3", menu_item_id: "m-4", item_name: "Hyderabadi Chicken Dum Biryani", quantity: 2, unit_price: 480 },
      ],
      subtotal: 960,
      gst_amount: 48,
      total_amount: 1008,
      payment_status: "unpaid",
      created_at: new Date(Date.now() - 2 * 60 * 1000).toISOString(),
    },
  ],
  serviceRequests: [
    {
      id: "req-1",
      tenant_id: "t-royal-inn",
      source_type: "table",
      source_label: "Table T2",
      request_type: "Water",
      notes: "2 bottles chilled water",
      status: "open",
      created_at: new Date(Date.now() - 3 * 60 * 1000).toISOString(),
    },
    {
      id: "req-2",
      tenant_id: "t-royal-inn",
      source_type: "room",
      source_label: "Room 204",
      request_type: "Extra Towel",
      status: "open",
      created_at: new Date(Date.now() - 6 * 60 * 1000).toISOString(),
    },
  ],
  folioCharges: [
    {
      id: "fc-1",
      tenant_id: "t-royal-inn",
      room_number: "204",
      description: "Executive Suite Tariff (1 Night)",
      amount: 5500,
      payment_status: "unpaid",
      created_at: hoursFromNowISO(-10),
    },
    {
      id: "fc-2",
      tenant_id: "t-pine-suites",
      room_number: "101",
      description: "Pine Cottage Tariff (1 Night)",
      amount: 4000,
      payment_status: "unpaid",
      created_at: hoursFromNowISO(-18),
    },
  ],
};

interface SaasContextValue {
  state: SaasState;
  hydrated: boolean;
  // Super Admin actions
  createTenant: (input: {
    name: string;
    slug: string;
    business_type: BusinessType;
    primary_color: string;
    accent_color: string;
    upi_id: string;
    subscription_plan: "starter" | "pro" | "enterprise";
    days_valid: number;
    owner_name: string;
    owner_pin: string;
  }) => Tenant;
  updateTenant: (tenantId: string, patch: Partial<Tenant>) => void;
  // Guest actions
  placeOrder: (input: {
    tenantId: string;
    sourceType: "table" | "room";
    sourceLabel: string;
    items: OrderItem[];
    guestNote?: string;
  }) => Order;
  createServiceRequest: (input: {
    tenantId: string;
    sourceType: "table" | "room";
    sourceLabel: string;
    requestType: string;
    notes?: string;
  }) => void;
  // Staff / Kitchen / Owner actions
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  markBillPaid: (
    tenantId: string,
    sourceLabel: string,
    method: "cash" | "upi",
    roomNumber?: string
  ) => void;
  updateServiceRequestStatus: (reqId: string, status: RequestStatus) => void;
  updateRoom: (roomId: string, patch: Partial<Room>) => void;
  addRoom: (tenantId: string, roomNumber: string, roomType: string, rate: number) => void;
  addTable: (tenantId: string, tableNumber: string, capacity: number) => void;
  toggleMenuItemAvailability: (itemId: string) => void;
  addMenuItem: (input: Omit<MenuItem, "id">) => void;
  resetDemoData: () => void;
}

const SaasContext = createContext<SaasContextValue | null>(null);

export function SaasProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<SaasState>(INITIAL_STATE);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        setState(JSON.parse(raw));
      }
    } catch {
      // Fallback to INITIAL_STATE
    }
    setHydrated(true);

    const channel =
      typeof BroadcastChannel !== "undefined"
        ? new BroadcastChannel(CHANNEL_NAME)
        : null;

    if (channel) {
      channel.onmessage = (ev) => {
        if (ev.data?.type === "SYNC_STATE" && ev.data.payload) {
          setState(ev.data.payload);
        }
      };
    }

    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          setState(JSON.parse(e.newValue));
        } catch {
          // ignore
        }
      }
    };
    window.addEventListener("storage", onStorage);

    return () => {
      channel?.close();
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  const commit = useCallback((updater: (prev: SaasState) => SaasState) => {
    setState((prev) => {
      const next = updater(prev);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        if (typeof BroadcastChannel !== "undefined") {
          const ch = new BroadcastChannel(CHANNEL_NAME);
          ch.postMessage({ type: "SYNC_STATE", payload: next });
          ch.close();
        }
      } catch {
        // ignore storage quota errors
      }
      return next;
    });
  }, []);

  const createTenant: SaasContextValue["createTenant"] = useCallback(
    (input) => {
      const tenantId = `t-${Date.now()}`;
      const newTenant: Tenant = {
        id: tenantId,
        slug: input.slug.toLowerCase().replace(/[^a-z0-9-]/g, "-"),
        name: input.name,
        business_type: input.business_type,
        enable_restaurant:
          input.business_type === "restaurant" || input.business_type === "both",
        enable_hotel:
          input.business_type === "hotel" || input.business_type === "both",
        logo_url: null,
        primary_color: input.primary_color,
        accent_color: input.accent_color,
        upi_id: input.upi_id || null,
        upi_payee_name: input.name,
        gst_enabled: true,
        gst_percentage: 5,
        gstin: null,
        facilities_info: {
          wifi_name: `${input.slug}_Guest`,
          wifi_password: "welcome123",
          pool_timings: "7:00 AM - 9:00 PM",
          gym_timings: "6:00 AM - 10:00 PM",
          checkout_time: "11:00 AM",
        },
        subscription_plan: input.subscription_plan,
        subscription_expires_at: futureISO(input.days_valid),
        is_active: true,
        created_at: new Date().toISOString(),
      };

      const ownerStaff: StaffUser = {
        id: `s-${Date.now()}`,
        tenant_id: tenantId,
        staff_code: "OWN01",
        name: input.owner_name || "Owner",
        role: "owner",
        pin: input.owner_pin || "1111",
        is_active: true,
      };

      const defaultTable: DiningTable | null = newTenant.enable_restaurant
        ? {
            id: `tb-${Date.now()}`,
            tenant_id: tenantId,
            table_number: "T1",
            capacity: 4,
            status: "available",
          }
        : null;

      const defaultRoom: Room | null = newTenant.enable_hotel
        ? {
            id: `rm-${Date.now()}`,
            tenant_id: tenantId,
            room_number: "101",
            floor: "1st Floor",
            room_type: "Standard",
            rate_per_night: 2500,
            status: "available",
            expected_free_at: null,
            current_guest_name: null,
            checked_in_at: null,
          }
        : null;

      commit((prev) => ({
        ...prev,
        tenants: [newTenant, ...prev.tenants],
        staff: [ownerStaff, ...prev.staff],
        tables: defaultTable ? [defaultTable, ...prev.tables] : prev.tables,
        rooms: defaultRoom ? [defaultRoom, ...prev.rooms] : prev.rooms,
      }));

      return newTenant;
    },
    [commit]
  );

  const updateTenant: SaasContextValue["updateTenant"] = useCallback(
    (tenantId, patch) => {
      commit((prev) => ({
        ...prev,
        tenants: prev.tenants.map((t) => {
          if (t.id !== tenantId) return t;
          const next = { ...t, ...patch };
          if (patch.business_type) {
            next.enable_restaurant =
              patch.business_type === "restaurant" || patch.business_type === "both";
            next.enable_hotel =
              patch.business_type === "hotel" || patch.business_type === "both";
          }
          return next;
        }),
      }));
    },
    [commit]
  );

  const placeOrder: SaasContextValue["placeOrder"] = useCallback(
    ({ tenantId, sourceType, sourceLabel, items, guestNote }) => {
      const tenant = state.tenants.find((t) => t.id === tenantId);
      const subtotal = items.reduce(
        (sum, item) => sum + item.unit_price * item.quantity,
        0
      );
      const gstAmount = tenant?.gst_enabled
        ? Math.round((subtotal * tenant.gst_percentage) / 100)
        : 0;
      const order: Order = {
        id: `ord-${Date.now()}`,
        tenant_id: tenantId,
        order_number: `ORD-${Math.floor(100 + Math.random() * 900)}`,
        source_type: sourceType,
        source_label: sourceLabel,
        guest_note: guestNote,
        status: "pending",
        items,
        subtotal,
        gst_amount: gstAmount,
        total_amount: subtotal + gstAmount,
        payment_status: "unpaid",
        created_at: new Date().toISOString(),
      };
      commit((prev) => ({ ...prev, orders: [order, ...prev.orders] }));
      return order;
    },
    [commit, state.tenants]
  );

  const createServiceRequest: SaasContextValue["createServiceRequest"] =
    useCallback(
      ({ tenantId, sourceType, sourceLabel, requestType, notes }) => {
        const req: ServiceRequest = {
          id: `req-${Date.now()}`,
          tenant_id: tenantId,
          source_type: sourceType,
          source_label: sourceLabel,
          request_type: requestType,
          notes,
          status: "open",
          created_at: new Date().toISOString(),
        };
        commit((prev) => ({
          ...prev,
          serviceRequests: [req, ...prev.serviceRequests],
        }));
      },
      [commit]
    );

  const updateOrderStatus: SaasContextValue["updateOrderStatus"] = useCallback(
    (orderId, status) => {
      commit((prev) => ({
        ...prev,
        orders: prev.orders.map((o) =>
          o.id === orderId ? { ...o, status } : o
        ),
      }));
    },
    [commit]
  );

  const markBillPaid: SaasContextValue["markBillPaid"] = useCallback(
    (tenantId, sourceLabel, method, roomNumber) => {
      commit((prev) => ({
        ...prev,
        orders: prev.orders.map((o) =>
          o.tenant_id === tenantId &&
          o.source_label === sourceLabel &&
          o.payment_status === "unpaid"
            ? { ...o, payment_status: "paid", payment_method: method }
            : o
        ),
        folioCharges: roomNumber
          ? prev.folioCharges.map((f) =>
              f.tenant_id === tenantId &&
              f.room_number === roomNumber &&
              f.payment_status === "unpaid"
                ? { ...f, payment_status: "paid", payment_method: method }
                : f
            )
          : prev.folioCharges,
      }));
    },
    [commit]
  );

  const updateServiceRequestStatus: SaasContextValue["updateServiceRequestStatus"] =
    useCallback(
      (reqId, status) => {
        commit((prev) => ({
          ...prev,
          serviceRequests: prev.serviceRequests.map((r) =>
            r.id === reqId ? { ...r, status } : r
          ),
        }));
      },
      [commit]
    );

  const updateRoom: SaasContextValue["updateRoom"] = useCallback(
    (roomId, patch) => {
      commit((prev) => ({
        ...prev,
        rooms: prev.rooms.map((r) => (r.id === roomId ? { ...r, ...patch } : r)),
      }));
    },
    [commit]
  );

  const addRoom: SaasContextValue["addRoom"] = useCallback(
    (tenantId, roomNumber, roomType, rate) => {
      const room: Room = {
        id: `rm-${Date.now()}`,
        tenant_id: tenantId,
        room_number: roomNumber,
        floor: "1st Floor",
        room_type: roomType,
        rate_per_night: rate,
        status: "available",
        expected_free_at: null,
        current_guest_name: null,
        checked_in_at: null,
      };
      commit((prev) => ({ ...prev, rooms: [...prev.rooms, room] }));
    },
    [commit]
  );

  const addTable: SaasContextValue["addTable"] = useCallback(
    (tenantId, tableNumber, capacity) => {
      const table: DiningTable = {
        id: `tb-${Date.now()}`,
        tenant_id: tenantId,
        table_number: tableNumber,
        capacity,
        status: "available",
      };
      commit((prev) => ({ ...prev, tables: [...prev.tables, table] }));
    },
    [commit]
  );

  const toggleMenuItemAvailability: SaasContextValue["toggleMenuItemAvailability"] =
    useCallback(
      (itemId) => {
        commit((prev) => ({
          ...prev,
          menuItems: prev.menuItems.map((m) =>
            m.id === itemId ? { ...m, is_available: !m.is_available } : m
          ),
        }));
      },
      [commit]
    );

  const addMenuItem: SaasContextValue["addMenuItem"] = useCallback(
    (input) => {
      const item: MenuItem = { ...input, id: `m-${Date.now()}` };
      commit((prev) => ({ ...prev, menuItems: [...prev.menuItems, item] }));
    },
    [commit]
  );

  const resetDemoData = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setState(INITIAL_STATE);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <SaasContext.Provider
        value={{
          state,
          hydrated,
          createTenant,
          updateTenant,
          placeOrder,
          createServiceRequest,
          updateOrderStatus,
          markBillPaid,
          updateServiceRequestStatus,
          updateRoom,
          addRoom,
          addTable,
          toggleMenuItemAvailability,
          addMenuItem,
          resetDemoData,
        }}
      >
        {children}
      </SaasContext.Provider>
    </MotionConfig>
  );
}

export function useSaas() {
  const ctx = useContext(SaasContext);
  if (!ctx) throw new Error("useSaas must be used inside SaasProvider");
  return ctx;
}
