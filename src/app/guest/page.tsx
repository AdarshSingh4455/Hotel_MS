"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import QRCode from "qrcode";
import { AnimatePresence, motion } from "framer-motion";
import {
  BedDouble,
  BellRing,
  CheckCircle2,
  Clock,
  IndianRupee,
  Lock,
  Minus,
  Plus,
  Receipt,
  ShoppingBag,
  Sparkles,
  UtensilsCrossed,
  Wifi,
} from "lucide-react";
import { useSaas } from "@/lib/saas-store";
import { formatINR, isSubscriptionExpired } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { PwaInstallButton } from "@/components/pwa-install-banner";
import {
  ExpandableSearch,
  GlidingTabs,
  MenuCardSkeleton,
  ProgressActionButton,
  SkeletonImage,
  SquashToggle,
} from "@/components/ui/micro-interactions";

function GuestAppContent() {
  const searchParams = useSearchParams();
  const tenantSlug = searchParams.get("tenant") || "royal-inn";
  const roomParam = searchParams.get("room");
  const tableParam = searchParams.get("table");

  const { state, hydrated, placeOrder, createServiceRequest } = useSaas();

  const tenant = useMemo(
    () => state.tenants.find((t) => t.slug === tenantSlug),
    [state.tenants, tenantSlug]
  );

  const sourceType: "room" | "table" = roomParam ? "room" : "table";
  const sourceLabel = roomParam
    ? `Room ${roomParam}`
    : tableParam
    ? `Table ${tableParam}`
    : "Walk-in Guest";

  const defaultTab = tenant?.enable_restaurant ? "menu" : "rooms";
  const [activeTab, setActiveTab] = useState<
    "menu" | "rooms" | "service" | "bill"
  >(defaultTab);

  useEffect(() => {
    if (tenant) {
      if (!tenant.enable_restaurant && activeTab === "menu") {
        setActiveTab("rooms");
      }
      if (!tenant.enable_hotel && activeTab === "rooms") {
        setActiveTab("menu");
      }
    }
  }, [tenant, activeTab]);

  const [vegOnly, setVegOnly] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [roomFilter, setRoomFilter] = useState<
    "all" | "available" | "occupied" | "cleaning"
  >("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [cart, setCart] = useState<Record<string, number>>({});
  const [guestNote, setGuestNote] = useState("");
  const [toastMsg, setToastMsg] = useState("");
  const [upiQrDataUrl, setUpiQrDataUrl] = useState("");

  const [nowMs, setNowMs] = useState(Date.now());
  useEffect(() => {
    const id = setInterval(() => setNowMs(Date.now()), 30000);
    return () => clearInterval(id);
  }, []);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(""), 3500);
  };

  if (!tenant) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-slate-50">
        <Card className="max-w-sm w-full text-center p-6">
          <CardTitle className="mb-2">Property Not Found</CardTitle>
          <p className="text-sm text-slate-500">
            No active hotel or restaurant matches slug{" "}
            <code className="font-mono">{tenantSlug}</code>.
          </p>
        </Card>
      </div>
    );
  }

  if (
    !tenant.is_active ||
    isSubscriptionExpired(tenant.subscription_expires_at)
  ) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-slate-950 text-white">
        <Card className="max-w-sm w-full text-center p-6 bg-slate-900 border-slate-800 text-white">
          <Lock className="h-10 w-10 text-red-400 mx-auto mb-3" />
          <CardTitle className="mb-2">{tenant.name}</CardTitle>
          <p className="text-sm text-slate-400">
            This property&apos;s SaaS subscription is currently inactive or
            expired. Please contact the front desk or Super Admin to renew.
          </p>
        </Card>
      </div>
    );
  }

  const categories = state.categories.filter((c) => c.tenant_id === tenant.id);
  const categoryOptions = [
    { id: "all", label: "All" },
    ...categories.map((c) => ({ id: c.id, label: c.name })),
  ];

  const q = searchQuery.trim().toLowerCase();
  const menuItems = state.menuItems.filter((m) => {
    if (m.tenant_id !== tenant.id) return false;
    if (vegOnly && !m.is_veg) return false;
    if (selectedCategory !== "all" && m.category_id !== selectedCategory)
      return false;
    if (
      q &&
      !m.name.toLowerCase().includes(q) &&
      !m.description.toLowerCase().includes(q)
    )
      return false;
    return true;
  });

  const allRooms = state.rooms.filter((r) => r.tenant_id === tenant.id);
  const rooms = allRooms.filter((r) => {
    if (roomFilter !== "all" && r.status !== roomFilter) return false;
    if (
      q &&
      !r.room_number.toLowerCase().includes(q) &&
      !r.room_type.toLowerCase().includes(q)
    )
      return false;
    return true;
  });

  const myRoom = roomParam
    ? allRooms.find((r) => r.room_number === roomParam)
    : undefined;

  const cartEntries = Object.entries(cart)
    .filter(([, qty]) => qty > 0)
    .map(([itemId, qty]) => ({
      item: state.menuItems.find((m) => m.id === itemId)!,
      qty,
    }))
    .filter((x) => Boolean(x.item));

  const cartTotal = cartEntries.reduce(
    (sum, { item, qty }) => sum + item.price * qty,
    0
  );

  const unpaidOrders = state.orders.filter(
    (o) =>
      o.tenant_id === tenant.id &&
      o.source_label === sourceLabel &&
      o.payment_status === "unpaid"
  );
  const unpaidFolio = roomParam
    ? state.folioCharges.filter(
        (f) =>
          f.tenant_id === tenant.id &&
          f.room_number === roomParam &&
          f.payment_status === "unpaid"
      )
    : [];

  const ordersBillTotal = unpaidOrders.reduce((s, o) => s + o.total_amount, 0);
  const folioBillTotal = unpaidFolio.reduce((s, f) => s + f.amount, 0);
  const grandTotal = ordersBillTotal + folioBillTotal;

  const upiDeepLink = tenant.upi_id
    ? `upi://pay?pa=${encodeURIComponent(
        tenant.upi_id
      )}&pn=${encodeURIComponent(
        tenant.upi_payee_name || tenant.name
      )}&am=${grandTotal}&cu=INR&tn=${encodeURIComponent(
        `${tenant.slug}-${sourceLabel}`
      )}`
    : "";

  useEffect(() => {
    if (activeTab === "bill" && upiDeepLink && grandTotal > 0) {
      QRCode.toDataURL(upiDeepLink, { width: 240, margin: 1 })
        .then(setUpiQrDataUrl)
        .catch(() => setUpiQrDataUrl(""));
    } else {
      setUpiQrDataUrl("");
    }
  }, [activeTab, upiDeepLink, grandTotal]);

  const handlePlaceOrder = () => {
    if (cartEntries.length === 0) return;
    placeOrder({
      tenantId: tenant.id,
      sourceType,
      sourceLabel,
      guestNote: guestNote.trim() || undefined,
      items: cartEntries.map(({ item, qty }) => ({
        id: `oi-${Date.now()}-${item.id}`,
        menu_item_id: item.id,
        item_name: item.name,
        quantity: qty,
        unit_price: item.price,
      })),
    });
    setCart({});
    setGuestNote("");
    showToast("Order sent to Kitchen! Live tracking updated.");
  };

  const handleQuickCall = (requestType: string) => {
    createServiceRequest({
      tenantId: tenant.id,
      sourceType,
      sourceLabel,
      requestType,
    });
    showToast(`"${requestType}" request sent to staff!`);
  };

  const formatCountdown = (iso: string | null) => {
    if (!iso) return null;
    const diffMs = new Date(iso).getTime() - nowMs;
    if (diffMs <= 0) return "Ready soon";
    const mins = Math.floor(diffMs / 60000);
    const hrs = Math.floor(mins / 60);
    const remMins = mins % 60;
    return hrs > 0 ? `${hrs}h ${remMins}m` : `${remMins}m`;
  };

  const quickActions =
    sourceType === "table"
      ? ["Call Waiter", "Water", "Get Bill", "Cutlery / Napkins"]
      : [
          "Extra Towel",
          "Room Cleaning",
          "Laundry Pickup",
          "AC / Wi-Fi Issue",
          "Drinking Water",
        ];

  const navTabs = [
    {
      id: "menu" as const,
      label: "Menu",
      icon: UtensilsCrossed,
      show: tenant.enable_restaurant,
    },
    {
      id: "rooms" as const,
      label: "Rooms",
      icon: BedDouble,
      show: tenant.enable_hotel,
    },
    {
      id: "service" as const,
      label: "Quick Call",
      icon: BellRing,
      show: true,
    },
    {
      id: "bill" as const,
      label: grandTotal > 0 ? `Bill (${formatINR(grandTotal)})` : "Bill",
      icon: Receipt,
      show: true,
    },
  ].filter((t) => t.show);

  return (
    <div className="min-h-screen bg-slate-100 flex justify-center">
      <div className="w-full max-w-lg min-h-screen bg-slate-50 pb-24 shadow-2xl flex flex-col">
        {/* GUEST PWA PROPERTY HERO */}
        <header
          className="relative overflow-hidden px-4 pt-5 pb-6 text-white shadow-lg"
          style={{
            background: `linear-gradient(135deg, ${tenant.primary_color} 0%, #020617 100%)`,
          }}
        >
          <div
            className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full opacity-25 blur-2xl"
            style={{ backgroundColor: tenant.accent_color }}
          />
          <div className="relative flex items-start justify-between gap-2">
            <div className="flex items-center gap-3 min-w-0">
              <div
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-sm font-extrabold text-slate-950 shadow-lg"
                style={{ backgroundColor: tenant.accent_color }}
              >
                {tenant.name.slice(0, 2).toUpperCase()}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-[10px] font-medium text-white/80 uppercase tracking-wider truncate">
                    {tenant.business_type === "both"
                      ? "Hotel & Dining"
                      : tenant.business_type === "restaurant"
                      ? "QR Dining"
                      : "Room Concierge"}
                  </span>
                </div>
                <h1 className="text-base font-extrabold tracking-tight truncate">
                  {tenant.name}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <ExpandableSearch
                dark
                value={searchQuery}
                onChange={setSearchQuery}
                placeholder="Search menu, room..."
              />
              <PwaInstallButton className="border-white/25 bg-white/10 text-white hover:bg-white/20 text-xs h-8" />
            </div>
          </div>

          <div className="relative mt-4 flex items-center justify-between rounded-xl bg-white/10 backdrop-blur-md px-3.5 py-2.5 border border-white/15">
            <div className="flex items-center gap-2 text-xs font-semibold">
              <Sparkles
                className="h-4 w-4"
                style={{ color: tenant.accent_color }}
              />
              <span>Checking in from: {sourceLabel}</span>
            </div>
            <Badge className="bg-white text-slate-950 font-bold text-[11px]">
              {formatINR(grandTotal)} Due
            </Badge>
          </div>
        </header>

        <AnimatePresence>
          {toastMsg && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="mx-4 mt-3 flex items-center gap-2 rounded-xl bg-emerald-600 px-3.5 py-2.5 text-xs font-semibold text-white shadow-md"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              {toastMsg}
            </motion.div>
          )}
        </AnimatePresence>

        <main className="p-4 space-y-4 flex-1">
          {/* TAB 1: DIGITAL MENU */}
          {activeTab === "menu" && tenant.enable_restaurant && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <GlidingTabs
                  options={categoryOptions}
                  value={selectedCategory}
                  onChange={setSelectedCategory}
                  layoutGroupId="guest-menu-cats"
                />
                <SquashToggle
                  checked={vegOnly}
                  onChange={setVegOnly}
                  label="Veg"
                />
              </div>

              {!hydrated ? (
                <div className="space-y-3">
                  <MenuCardSkeleton />
                  <MenuCardSkeleton />
                  <MenuCardSkeleton />
                </div>
              ) : (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="space-y-3"
                >
                  {menuItems.map((item) => {
                    const qty = cart[item.id] || 0;
                    return (
                      <Card
                        key={item.id}
                        className="overflow-hidden border-slate-200/80 shadow-sm hover:shadow-md transition"
                      >
                        <div className="flex gap-3 p-3">
                          <SkeletonImage
                            src={item.image_url}
                            alt={item.name}
                            className="h-24 w-24 rounded-xl"
                          />
                          <div className="flex-1 min-w-0 flex flex-col justify-between">
                            <div>
                              <div className="flex items-center gap-1.5">
                                <span
                                  className={`inline-block h-2.5 w-2.5 rounded-sm border ${
                                    item.is_veg
                                      ? "border-emerald-600 bg-emerald-600"
                                      : "border-red-600 bg-red-600"
                                  }`}
                                />
                                <h3 className="text-sm font-bold truncate">
                                  {item.name}
                                </h3>
                              </div>
                              <p className="text-xs text-slate-500 line-clamp-2 mt-0.5">
                                {item.description}
                              </p>
                            </div>

                            <div className="flex items-center justify-between pt-2">
                              <span className="text-sm font-extrabold text-slate-900">
                                {formatINR(item.price)}
                              </span>
                              {!item.is_available ? (
                                <Badge variant="destructive">
                                  Out of Stock
                                </Badge>
                              ) : qty === 0 ? (
                                <Button
                                  size="sm"
                                  onClick={() =>
                                    setCart((c) => ({ ...c, [item.id]: 1 }))
                                  }
                                  className="h-8 px-4 text-xs rounded-full font-semibold"
                                  style={{
                                    backgroundColor: tenant.primary_color,
                                  }}
                                >
                                  + Add
                                </Button>
                              ) : (
                                <div className="flex items-center gap-2">
                                  <Button
                                    size="icon"
                                    variant="outline"
                                    className="h-7 w-7 rounded-full"
                                    onClick={() =>
                                      setCart((c) => ({
                                        ...c,
                                        [item.id]: Math.max(0, qty - 1),
                                      }))
                                    }
                                  >
                                    <Minus className="h-3 w-3" />
                                  </Button>
                                  <span className="text-xs font-bold w-4 text-center">
                                    {qty}
                                  </span>
                                  <Button
                                    size="icon"
                                    variant="outline"
                                    className="h-7 w-7 rounded-full"
                                    onClick={() =>
                                      setCart((c) => ({
                                        ...c,
                                        [item.id]: qty + 1,
                                      }))
                                    }
                                  >
                                    <Plus className="h-3 w-3" />
                                  </Button>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </Card>
                    );
                  })}
                </motion.div>
              )}

              {cartEntries.length > 0 && (
                <Card className="border-slate-900 bg-slate-950 text-white p-4 space-y-3 shadow-xl">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold flex items-center gap-2">
                      <ShoppingBag className="h-4 w-4 text-amber-400" />
                      {cartEntries.reduce((s, x) => s + x.qty, 0)} items in Cart
                    </span>
                    <span className="text-base font-extrabold">
                      {formatINR(cartTotal)}
                    </span>
                  </div>
                  <Input
                    placeholder="Special cooking instructions (e.g. less spicy)"
                    value={guestNote}
                    onChange={(e) => setGuestNote(e.target.value)}
                    className="bg-slate-900 border-slate-700 text-white placeholder:text-slate-400 text-xs"
                  />
                  <ProgressActionButton
                    onAction={handlePlaceOrder}
                    idleLabel={`Place Order • ${formatINR(cartTotal)}`}
                    doneLabel="Order Placed!"
                    className="w-full text-slate-950 h-11"
                    style={{ backgroundColor: tenant.accent_color }}
                  />
                </Card>
              )}
            </div>
          )}

          {/* TAB 2: ROOMS & FACILITIES */}
          {activeTab === "rooms" && tenant.enable_hotel && (
            <div className="space-y-4">
              {myRoom && (
                <Card className="border-emerald-200 bg-gradient-to-br from-emerald-50 to-white">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm flex items-center justify-between">
                      <span>Your Room: {myRoom.room_number}</span>
                      <Badge className="capitalize">{myRoom.status}</Badge>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="text-xs text-slate-600 space-y-1">
                    <p>
                      {myRoom.room_type} • {formatINR(myRoom.rate_per_night)}
                      /night
                    </p>
                    {myRoom.expected_free_at && (
                      <p className="flex items-center gap-1 font-semibold text-amber-700">
                        <Clock className="h-3.5 w-3.5" />
                        Expected Free In:{" "}
                        {formatCountdown(myRoom.expected_free_at)}
                      </p>
                    )}
                  </CardContent>
                </Card>
              )}

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Wifi className="h-4 w-4 text-sky-600" /> Property
                    Facilities & Wi-Fi
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-xs space-y-1.5 text-slate-600">
                  <p>
                    <strong>Wi-Fi:</strong>{" "}
                    {tenant.facilities_info.wifi_name || "N/A"} / Password:{" "}
                    <code className="bg-slate-100 px-1.5 py-0.5 rounded font-semibold">
                      {tenant.facilities_info.wifi_password || "N/A"}
                    </code>
                  </p>
                  {tenant.facilities_info.pool_timings && (
                    <p>
                      <strong>Pool:</strong>{" "}
                      {tenant.facilities_info.pool_timings}
                    </p>
                  )}
                  {tenant.facilities_info.gym_timings && (
                    <p>
                      <strong>Gym:</strong> {tenant.facilities_info.gym_timings}
                    </p>
                  )}
                  <p>
                    <strong>Checkout Time:</strong>{" "}
                    {tenant.facilities_info.checkout_time || "11:00 AM"}
                  </p>
                </CardContent>
              </Card>

              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-sm font-bold">Live Rooms</h2>
                  <GlidingTabs
                    options={[
                      { id: "all", label: "All" },
                      { id: "available", label: "Available" },
                      { id: "occupied", label: "Occupied" },
                      { id: "cleaning", label: "Cleaning" },
                    ]}
                    value={roomFilter}
                    onChange={setRoomFilter}
                    layoutGroupId="guest-room-filter"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  {rooms.map((room) => (
                    <Card key={room.id} className="p-3 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-sm">
                          Room {room.room_number}
                        </span>
                        <Badge
                          variant={
                            room.status === "available"
                              ? "success"
                              : room.status === "occupied"
                              ? "warning"
                              : "secondary"
                          }
                          className="capitalize text-[10px]"
                        >
                          {room.status}
                        </Badge>
                      </div>
                      <p className="text-[11px] text-slate-500">
                        {room.room_type} • {formatINR(room.rate_per_night)}
                      </p>
                      {room.expected_free_at && (
                        <p className="text-[11px] text-amber-700 font-medium flex items-center gap-1">
                          <Clock className="h-3 w-3" /> Free in{" "}
                          {formatCountdown(room.expected_free_at)}
                        </p>
                      )}
                    </Card>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: QUICK SERVICE CALL */}
          {activeTab === "service" && (
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">
                  1-Click Request for {sourceLabel}
                </CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-2 gap-2.5">
                {quickActions.map((action) => (
                  <ProgressActionButton
                    key={action}
                    onAction={() => handleQuickCall(action)}
                    idleLabel={action}
                    doneLabel="Requested!"
                    icon={
                      <BellRing className="h-4 w-4 text-amber-500 shrink-0" />
                    }
                    className="h-14 justify-start border border-slate-200 bg-white text-slate-900 hover:border-amber-400 hover:bg-amber-50/50"
                  />
                ))}
              </CardContent>
            </Card>
          )}

          {/* TAB 4: UNIFIED BILL & UPI */}
          {activeTab === "bill" && (
            <Card>
              <CardHeader>
                <CardTitle className="text-sm flex items-center justify-between">
                  <span>Unified Bill • {sourceLabel}</span>
                  <span className="text-base font-extrabold">
                    {formatINR(grandTotal)}
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-xs">
                {unpaidFolio.map((f) => (
                  <div
                    key={f.id}
                    className="flex justify-between border-b border-slate-100 pb-2"
                  >
                    <span>{f.description}</span>
                    <span className="font-semibold">{formatINR(f.amount)}</span>
                  </div>
                ))}

                {unpaidOrders.map((o) => (
                  <div
                    key={o.id}
                    className="border-b border-slate-100 pb-2 space-y-1"
                  >
                    <div className="flex justify-between font-medium">
                      <span>
                        {o.order_number} ({o.status})
                      </span>
                      <span>{formatINR(o.total_amount)}</span>
                    </div>
                    <p className="text-[11px] text-slate-500">
                      {o.items
                        .map((i) => `${i.quantity}x ${i.item_name}`)
                        .join(", ")}
                      {o.gst_amount > 0
                        ? ` (incl. GST ${formatINR(o.gst_amount)})`
                        : ""}
                    </p>
                  </div>
                ))}

                {grandTotal === 0 && (
                  <p className="text-slate-500 text-center py-6">
                    No unpaid charges for {sourceLabel}.
                  </p>
                )}

                {grandTotal > 0 && tenant.upi_id && (
                  <div className="pt-2 flex flex-col items-center gap-3 rounded-2xl bg-slate-50 p-4 border border-slate-200">
                    <p className="font-bold text-slate-800">
                      Pay Directly via UPI ({tenant.upi_id})
                    </p>
                    {upiQrDataUrl && (
                      <img
                        src={upiQrDataUrl}
                        alt="UPI Payment QR"
                        className="h-44 w-44 rounded-xl border bg-white p-2 shadow-sm"
                      />
                    )}
                    <a href={upiDeepLink} className="w-full">
                      <Button className="w-full bg-emerald-600 hover:bg-emerald-700 text-white h-11 rounded-xl font-bold">
                        <IndianRupee className="h-4 w-4" /> Pay{" "}
                        {formatINR(grandTotal)} in UPI App
                      </Button>
                    </a>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </main>

        {/* STICKY PWA BOTTOM NAVIGATION BAR WITH GLIDING INDICATOR */}
        <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-lg z-30 border-t border-slate-200 bg-white/95 backdrop-blur-lg px-2 py-2 flex items-center justify-around shadow-[0_-4px_20px_rgba(0,0,0,0.06)]">
          {navTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`relative flex flex-col items-center gap-1 rounded-xl px-3 py-1.5 text-[11px] font-semibold transition cursor-pointer ${
                  isActive
                    ? "text-slate-950"
                    : "text-slate-400 hover:text-slate-700"
                }`}
              >
                <div className="relative flex h-7 w-11 items-center justify-center rounded-full">
                  {isActive && (
                    <motion.span
                      layoutId="guest-bottom-nav"
                      transition={{
                        type: "spring",
                        stiffness: 420,
                        damping: 30,
                      }}
                      className="absolute inset-0 rounded-full bg-slate-900"
                    />
                  )}
                  <Icon
                    className={`relative z-10 h-4 w-4 ${
                      isActive ? "text-white" : ""
                    }`}
                  />
                </div>
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}

export default function GuestPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center text-sm text-slate-500">
          Loading Guest PWA...
        </div>
      }
    >
      <GuestAppContent />
    </Suspense>
  );
}
