"use client";

import React, { Suspense, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  BedDouble,
  BellRing,
  ChefHat,
  Download,
  IndianRupee,
  LogOut,
  Plus,
  Printer,
  QrCode,
  UtensilsCrossed,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useSaas } from "@/lib/saas-store";
import type { RoomStatus, StaffUser } from "@/types/saas";
import { formatINR } from "@/lib/utils";
import { playNotificationChime } from "@/lib/sound-alert";
import { generateTenantQrPdf } from "@/lib/qr-pdf";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  ExpandableSearch,
  GlidingTabs,
  HoldToConfirmButton,
  SquashToggle,
} from "@/components/ui/micro-interactions";

function StaffDashboardContent() {
  const searchParams = useSearchParams();
  const initialSlug = searchParams.get("tenant") || "royal-inn";

  const {
    state,
    updateOrderStatus,
    markBillPaid,
    updateServiceRequestStatus,
    updateRoom,
    addRoom,
    toggleMenuItemAvailability,
    addMenuItem,
  } = useSaas();

  const [selectedSlug, setSelectedSlug] = useState(initialSlug);
  const [staffCode, setStaffCode] = useState("OWN01");
  const [pin, setPin] = useState("1111");
  const [loginError, setLoginError] = useState("");
  const [currentUser, setCurrentUser] = useState<StaffUser | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(true);

  const tenant = useMemo(
    () => state.tenants.find((t) => t.slug === selectedSlug) || state.tenants[0],
    [state.tenants, selectedSlug]
  );

  // Real-time sound alert when new orders or service requests arrive
  const tenantOrders = useMemo(
    () => state.orders.filter((o) => o.tenant_id === tenant?.id),
    [state.orders, tenant?.id]
  );
  const tenantRequests = useMemo(
    () => state.serviceRequests.filter((r) => r.tenant_id === tenant?.id),
    [state.serviceRequests, tenant?.id]
  );

  const prevOrderCount = useRef(tenantOrders.length);
  const prevReqCount = useRef(tenantRequests.length);

  useEffect(() => {
    if (!currentUser || !soundEnabled) {
      prevOrderCount.current = tenantOrders.length;
      return;
    }
    if (tenantOrders.length > prevOrderCount.current) {
      playNotificationChime("order");
    }
    prevOrderCount.current = tenantOrders.length;
  }, [tenantOrders.length, currentUser, soundEnabled]);

  useEffect(() => {
    if (!currentUser || !soundEnabled) {
      prevReqCount.current = tenantRequests.length;
      return;
    }
    if (tenantRequests.length > prevReqCount.current) {
      playNotificationChime("request");
    }
    prevReqCount.current = tenantRequests.length;
  }, [tenantRequests.length, currentUser, soundEnabled]);

  const [ownerTab, setOwnerTab] = useState<
    "orders" | "requests" | "rooms" | "menu" | "billing"
  >("orders");

  // Billing & Thermal Print state
  const [billingSource, setBillingSource] = useState("Room 204");
  const [includeGst, setIncludeGst] = useState(true);

  // Add Menu Item form
  const [newItemName, setNewItemName] = useState("");
  const [newItemPrice, setNewItemPrice] = useState("250");
  const [newItemVeg, setNewItemVeg] = useState(true);

  // Add Room form
  const [newRoomNum, setNewRoomNum] = useState("");
  const [newRoomRate, setNewRoomRate] = useState("3000");
  const [staffSearch, setStaffSearch] = useState("");
  const [roomStatusFilter, setRoomStatusFilter] = useState<
    "all" | RoomStatus
  >("all");

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tenant) return;
    const match = state.staff.find(
      (s) =>
        s.tenant_id === tenant.id &&
        s.staff_code.toUpperCase() === staffCode.trim().toUpperCase() &&
        s.pin === pin.trim() &&
        s.is_active
    );
    if (!match) {
      setLoginError("Invalid Staff ID or 4-digit PIN for this property.");
      return;
    }
    setCurrentUser(match);
    setLoginError("");
  };

  if (!currentUser || !tenant) {
    const demoStaff = state.staff.filter((s) => s.tenant_id === tenant?.id);
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 p-4">
        <Card className="w-full max-w-md border-slate-800 bg-slate-900 text-white">
          <CardHeader>
            <div className="flex items-center justify-between">
              <Badge className="bg-amber-500/20 text-amber-300 border-amber-500/30">
                Panel B • Staff PIN Login
              </Badge>
              <Link href="/" className="text-xs text-slate-400 hover:text-white">
                ← Hub
              </Link>
            </div>
            <CardTitle className="text-xl pt-2">Staff & Admin Sign In</CardTitle>
            <CardDescription className="text-slate-400">
              Select property and enter your Staff ID + 4-digit PIN.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <form onSubmit={handleLogin} className="space-y-3">
              <div>
                <label className="text-xs text-slate-400">Property</label>
                <select
                  value={selectedSlug}
                  onChange={(e) => setSelectedSlug(e.target.value)}
                  className="mt-1 flex h-10 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 text-sm text-white"
                >
                  {state.tenants.map((t) => (
                    <option key={t.id} value={t.slug}>
                      {t.name} ({t.business_type})
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs text-slate-400">Staff ID</label>
                  <Input
                    value={staffCode}
                    onChange={(e) => setStaffCode(e.target.value)}
                    placeholder="OWN01"
                    className="bg-slate-950 border-slate-700 text-white uppercase"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400">4-Digit PIN</label>
                  <Input
                    type="password"
                    maxLength={4}
                    value={pin}
                    onChange={(e) => setPin(e.target.value)}
                    placeholder="1111"
                    className="bg-slate-950 border-slate-700 text-white"
                  />
                </div>
              </div>
              {loginError && (
                <p className="text-xs text-red-400">{loginError}</p>
              )}
              <Button
                type="submit"
                className="w-full bg-amber-500 text-slate-950 hover:bg-amber-400 font-semibold"
              >
                Login to Dashboard
              </Button>
            </form>

            <div className="border-t border-slate-800 pt-3">
              <p className="text-[11px] text-slate-400 mb-2">
                Quick Demo Credentials (Click to fill):
              </p>
              <div className="flex flex-wrap gap-1.5">
                {demoStaff.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      setStaffCode(s.staff_code);
                      setPin(s.pin);
                    }}
                    className="rounded-md border border-slate-700 bg-slate-800 px-2 py-1 text-[11px] text-slate-200 hover:bg-slate-700 cursor-pointer"
                  >
                    {s.staff_code} ({s.role}) • {s.pin}
                  </button>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const isOwnerOrManager =
    currentUser.role === "owner" || currentUser.role === "manager";
  const isKitchen = currentUser.role === "kitchen";
  const isWaiterOrHsk =
    currentUser.role === "waiter" || currentUser.role === "housekeeping";

  const rooms = state.rooms.filter((r) => r.tenant_id === tenant.id);
  const tables = state.tables.filter((t) => t.tenant_id === tenant.id);
  const menuItems = state.menuItems.filter((m) => m.tenant_id === tenant.id);
  const categories = state.categories.filter((c) => c.tenant_id === tenant.id);

  const paidRevenue =
    tenantOrders
      .filter((o) => o.payment_status === "paid")
      .reduce((s, o) => s + o.total_amount, 0) +
    state.folioCharges
      .filter((f) => f.tenant_id === tenant.id && f.payment_status === "paid")
      .reduce((s, f) => s + f.amount, 0);

  // Billing calculation for selected source
  const sourceUnpaidOrders = tenantOrders.filter(
    (o) => o.source_label === billingSource && o.payment_status === "unpaid"
  );
  const roomNumMatch = billingSource.startsWith("Room ")
    ? billingSource.replace("Room ", "")
    : undefined;
  const sourceFolio = roomNumMatch
    ? state.folioCharges.filter(
        (f) =>
          f.tenant_id === tenant.id &&
          f.room_number === roomNumMatch &&
          f.payment_status === "unpaid"
      )
    : [];
  const billSubtotal =
    sourceUnpaidOrders.reduce((s, o) => s + o.subtotal, 0) +
    sourceFolio.reduce((s, f) => s + f.amount, 0);
  const billGst = includeGst
    ? Math.round((billSubtotal * tenant.gst_percentage) / 100)
    : 0;
  const billGrandTotal = billSubtotal + billGst;

  const billingSources = [
    ...rooms.map((r) => `Room ${r.room_number}`),
    ...tables.map((t) => `Table ${t.table_number}`),
  ];

  const handleDownloadQrPdf = async () => {
    const baseUrl =
      typeof window !== "undefined"
        ? window.location.origin
        : "http://localhost:3000";
    await generateTenantQrPdf(tenant, rooms, tables, baseUrl);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-3">
            <Link href="/">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-bold">{tenant.name}</h1>
                <Badge className="capitalize">{currentUser.role}</Badge>
              </div>
              <p className="text-xs text-slate-500">
                Logged in as {currentUser.name} ({currentUser.staff_code})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <ExpandableSearch
              value={staffSearch}
              onChange={setStaffSearch}
              placeholder="Search orders, rooms..."
            />
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setSoundEnabled((s) => !s);
                if (!soundEnabled) playNotificationChime("order");
              }}
            >
              {soundEnabled ? (
                <>
                  <Volume2 className="h-4 w-4 text-emerald-600" /> Alerts ON
                </>
              ) : (
                <>
                  <VolumeX className="h-4 w-4 text-slate-400" /> Muted
                </>
              )}
            </Button>

            {isOwnerOrManager && (
              <Button size="sm" variant="outline" onClick={handleDownloadQrPdf}>
                <QrCode className="h-4 w-4" />
                <Download className="h-3.5 w-3.5" /> QR PDF
              </Button>
            )}

            <Button
              size="sm"
              variant="ghost"
              onClick={() => setCurrentUser(null)}
            >
              <LogOut className="h-4 w-4" /> Logout
            </Button>
          </div>
        </div>

        {/* Owner Navigation Tabs (Gliding Pill) */}
        {isOwnerOrManager && (
          <div className="mx-auto max-w-6xl px-4 pb-2.5 overflow-x-auto">
            <GlidingTabs
              layoutGroupId="staff-owner-tabs"
              value={ownerTab}
              onChange={(val) =>
                setOwnerTab(
                  val as "orders" | "requests" | "rooms" | "menu" | "billing"
                )
              }
              options={[
                {
                  id: "orders",
                  label: "Live Orders / KDS",
                  show: tenant.enable_restaurant,
                },
                { id: "requests", label: "Waiter & Service Calls", show: true },
                { id: "rooms", label: "Room Board", show: tenant.enable_hotel },
                {
                  id: "menu",
                  label: "Menu & Stock",
                  show: tenant.enable_restaurant,
                },
                { id: "billing", label: "Print Billing & GST", show: true },
              ]
                .filter((t) => t.show)
                .map(({ id, label }) => ({ id, label }))}
            />
          </div>
        )}
      </header>

      <main className="mx-auto max-w-6xl p-4 sm:p-6 space-y-6">
        {/* Staff Workspace Hero Strip */}
        <section
          className="rounded-2xl p-5 text-white shadow-lg flex flex-wrap items-center justify-between gap-4"
          style={{
            background: `linear-gradient(135deg, ${tenant.primary_color} 0%, #0f172a 100%)`,
          }}
        >
          <div className="space-y-1">
            <p className="text-xs uppercase tracking-wider text-white/70 font-semibold">
              Operations Console • {tenant.business_type.toUpperCase()}
            </p>
            <h2 className="text-xl sm:text-2xl font-extrabold">
              Welcome back, {currentUser.name}
            </h2>
            <p className="text-xs text-white/80">
              Live KDS, Service Alerts & Billing stay synced automatically across
              all devices.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href={`/guest?tenant=${tenant.slug}&${
                tenant.enable_hotel ? "room=101" : "table=T1"
              }`}
            >
              <Button
                size="sm"
                className="bg-white text-slate-950 hover:bg-slate-100 font-semibold"
              >
                Preview Guest QR
              </Button>
            </Link>
          </div>
        </section>

        {/* Owner Revenue Summary Strip */}
        {isOwnerOrManager && (
          <div className="grid gap-3 grid-cols-2 sm:grid-cols-4">
            <Card className="p-4">
              <p className="text-xs text-slate-500">Collected Revenue</p>
              <p className="text-xl font-bold text-emerald-700 mt-1">
                {formatINR(paidRevenue)}
              </p>
            </Card>
            <Card className="p-4">
              <p className="text-xs text-slate-500">Active Kitchen Orders</p>
              <p className="text-xl font-bold mt-1">
                {
                  tenantOrders.filter(
                    (o) => o.status === "pending" || o.status === "preparing"
                  ).length
                }
              </p>
            </Card>
            <Card className="p-4">
              <p className="text-xs text-slate-500">Open Service Calls</p>
              <p className="text-xl font-bold text-amber-600 mt-1">
                {tenantRequests.filter((r) => r.status !== "resolved").length}
              </p>
            </Card>
            <Card className="p-4">
              <p className="text-xs text-slate-500">Occupied Rooms</p>
              <p className="text-xl font-bold mt-1">
                {rooms.filter((r) => r.status === "occupied").length} /{" "}
                {rooms.length}
              </p>
            </Card>
          </div>
        )}

        {/* KITCHEN DISPLAY SYSTEM (KDS) */}
        {(isKitchen || (isOwnerOrManager && ownerTab === "orders")) && (
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold flex items-center gap-2">
                <ChefHat className="h-5 w-5 text-amber-600" /> Kitchen Display
                System (Live)
              </h2>
              <span className="text-xs text-slate-500">
                Real-time sound alerts active
              </span>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {tenantOrders
                .filter((o) => {
                  const q = staffSearch.trim().toLowerCase();
                  if (!q) return true;
                  return (
                    o.order_number.toLowerCase().includes(q) ||
                    o.source_label.toLowerCase().includes(q)
                  );
                })
                .map((order) => (
                <Card
                  key={order.id}
                  className={
                    order.status === "pending"
                      ? "border-amber-400 bg-amber-50/40"
                      : ""
                  }
                >
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-sm">
                        {order.order_number} • {order.source_label}
                      </CardTitle>
                      <Badge
                        variant={
                          order.status === "pending"
                            ? "warning"
                            : order.status === "ready"
                            ? "success"
                            : "secondary"
                        }
                        className="capitalize"
                      >
                        {order.status}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3 text-xs">
                    <ul className="space-y-1">
                      {order.items.map((item) => (
                        <li key={item.id} className="flex justify-between">
                          <span>
                            <strong>{item.quantity}x</strong> {item.item_name}
                          </span>
                          <span>
                            {formatINR(item.unit_price * item.quantity)}
                          </span>
                        </li>
                      ))}
                    </ul>
                    {order.guest_note && (
                      <p className="rounded bg-amber-100 px-2 py-1 text-amber-900">
                        Note: {order.guest_note}
                      </p>
                    )}
                    <div className="flex gap-2 pt-1">
                      {order.status === "pending" && (
                        <Button
                          size="sm"
                          className="flex-1 bg-amber-500 text-slate-950 hover:bg-amber-400"
                          onClick={() =>
                            updateOrderStatus(order.id, "preparing")
                          }
                        >
                          Start Preparing
                        </Button>
                      )}
                      {order.status === "preparing" && (
                        <Button
                          size="sm"
                          className="flex-1 bg-emerald-600 hover:bg-emerald-700"
                          onClick={() => updateOrderStatus(order.id, "ready")}
                        >
                          Mark Ready
                        </Button>
                      )}
                      {order.status === "ready" && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="flex-1"
                          onClick={() => updateOrderStatus(order.id, "served")}
                        >
                          Mark Served
                        </Button>
                      )}
                      {(order.status === "pending" ||
                        order.status === "preparing") && (
                        <HoldToConfirmButton
                          label="Cancel Order"
                          holdingLabel="Hold to Cancel..."
                          onConfirm={() =>
                            updateOrderStatus(order.id, "cancelled")
                          }
                        />
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>
        )}

        {/* WAITER & HOUSEKEEPING SERVICE QUEUE */}
        {(isWaiterOrHsk || (isOwnerOrManager && ownerTab === "requests")) && (
          <section className="space-y-3">
            <h2 className="text-base font-bold flex items-center gap-2">
              <BellRing className="h-5 w-5 text-sky-600" /> Waiter &
              Housekeeping Requests
            </h2>
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              {tenantRequests.map((req) => (
                <Card
                  key={req.id}
                  className={
                    req.status === "open" ? "border-sky-300 bg-sky-50/40" : ""
                  }
                >
                  <CardContent className="p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm">
                        {req.source_label}
                      </span>
                      <Badge
                        variant={
                          req.status === "open"
                            ? "warning"
                            : req.status === "resolved"
                            ? "success"
                            : "secondary"
                        }
                        className="capitalize"
                      >
                        {req.status}
                      </Badge>
                    </div>
                    <p className="text-sm font-medium text-slate-800">
                      {req.request_type}
                    </p>
                    {req.notes && (
                      <p className="text-xs text-slate-500">{req.notes}</p>
                    )}
                    <div className="flex gap-2">
                      {req.status === "open" && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="flex-1"
                          onClick={() =>
                            updateServiceRequestStatus(req.id, "acknowledged")
                          }
                        >
                          Acknowledge
                        </Button>
                      )}
                      {req.status !== "resolved" && (
                        <Button
                          size="sm"
                          className="flex-1 bg-emerald-600 hover:bg-emerald-700"
                          onClick={() =>
                            updateServiceRequestStatus(req.id, "resolved")
                          }
                        >
                          Resolve
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>
        )}

        {/* ROOM BOARD (Hotel Module) */}
        {isOwnerOrManager && ownerTab === "rooms" && tenant.enable_hotel && (
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-base font-bold flex items-center gap-2">
                <BedDouble className="h-5 w-5 text-emerald-600" /> Room
                Availability & Checkout Timer
              </h2>
              <div className="flex gap-2">
                <Input
                  placeholder="Room # (e.g. 206)"
                  value={newRoomNum}
                  onChange={(e) => setNewRoomNum(e.target.value)}
                  className="w-36 h-9"
                />
                <Input
                  type="number"
                  placeholder="Rate ₹"
                  value={newRoomRate}
                  onChange={(e) => setNewRoomRate(e.target.value)}
                  className="w-28 h-9"
                />
                <Button
                  size="sm"
                  onClick={() => {
                    if (!newRoomNum.trim()) return;
                    addRoom(
                      tenant.id,
                      newRoomNum.trim(),
                      "Deluxe",
                      Number(newRoomRate) || 3000
                    );
                    setNewRoomNum("");
                  }}
                >
                  <Plus className="h-4 w-4" /> Add Room
                </Button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <GlidingTabs
                layoutGroupId="staff-room-filter"
                value={roomStatusFilter}
                onChange={setRoomStatusFilter}
                options={[
                  { id: "all", label: "All Rooms" },
                  { id: "available", label: "Available" },
                  { id: "occupied", label: "Occupied" },
                  { id: "cleaning", label: "Cleaning" },
                  { id: "maintenance", label: "Maintenance" },
                ]}
              />
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {rooms
                .filter((r) => {
                  if (roomStatusFilter !== "all" && r.status !== roomStatusFilter)
                    return false;
                  const q = staffSearch.trim().toLowerCase();
                  if (q && !r.room_number.toLowerCase().includes(q)) return false;
                  return true;
                })
                .map((room) => (
                <Card key={room.id} className="p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-bold">Room {room.room_number}</h3>
                      <p className="text-xs text-slate-500">
                        {room.room_type} • {formatINR(room.rate_per_night)}/night
                      </p>
                    </div>
                    <Badge
                      variant={
                        room.status === "available"
                          ? "success"
                          : room.status === "occupied"
                          ? "warning"
                          : "secondary"
                      }
                      className="capitalize"
                    >
                      {room.status}
                    </Badge>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {(
                      [
                        "available",
                        "occupied",
                        "cleaning",
                        "maintenance",
                      ] as RoomStatus[]
                    ).map((st) => (
                      <Button
                        key={st}
                        size="sm"
                        variant={room.status === st ? "default" : "outline"}
                        className="h-7 text-[11px] capitalize"
                        onClick={() =>
                          updateRoom(room.id, {
                            status: st,
                            expected_free_at:
                              st === "occupied"
                                ? new Date(
                                    Date.now() + 12 * 3600 * 1000
                                  ).toISOString()
                                : st === "cleaning"
                                ? new Date(
                                    Date.now() + 30 * 60 * 1000
                                  ).toISOString()
                                : null,
                          })
                        }
                      >
                        {st}
                      </Button>
                    ))}
                    {room.status === "occupied" && (
                      <HoldToConfirmButton
                        label="Checkout Room"
                        holdingLabel="Checking Out..."
                        onConfirm={() =>
                          updateRoom(room.id, {
                            status: "cleaning",
                            current_guest_name: null,
                            expected_free_at: new Date(
                              Date.now() + 30 * 60 * 1000
                            ).toISOString(),
                          })
                        }
                      />
                    )}
                  </div>
                </Card>
              ))}
            </div>
          </section>
        )}

        {/* MENU & OUT-OF-STOCK MANAGEMENT */}
        {isOwnerOrManager && ownerTab === "menu" && tenant.enable_restaurant && (
          <section className="space-y-4">
            <Card className="p-4">
              <div className="flex flex-wrap items-center gap-2">
                <Input
                  placeholder="New Dish Name"
                  value={newItemName}
                  onChange={(e) => setNewItemName(e.target.value)}
                  className="flex-1 min-w-44 h-9"
                />
                <Input
                  type="number"
                  placeholder="Price ₹"
                  value={newItemPrice}
                  onChange={(e) => setNewItemPrice(e.target.value)}
                  className="w-28 h-9"
                />
                <SquashToggle
                  checked={newItemVeg}
                  onChange={setNewItemVeg}
                  label={newItemVeg ? "Veg" : "Non-Veg"}
                />
                <Button
                  size="sm"
                  onClick={() => {
                    if (!newItemName.trim()) return;
                    addMenuItem({
                      tenant_id: tenant.id,
                      category_id: categories[0]?.id || "c-1",
                      name: newItemName.trim(),
                      description: "Freshly prepared house special.",
                      price: Number(newItemPrice) || 200,
                      is_veg: newItemVeg,
                      image_url:
                        "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&auto=format&fit=crop&q=80",
                      is_available: true,
                      prep_time_mins: 15,
                    });
                    setNewItemName("");
                  }}
                >
                  <Plus className="h-4 w-4" /> Add Dish
                </Button>
              </div>
            </Card>

            <div className="grid gap-3 md:grid-cols-2">
              {menuItems
                .filter((item) => {
                  const q = staffSearch.trim().toLowerCase();
                  return !q || item.name.toLowerCase().includes(q);
                })
                .map((item) => (
                  <Card
                    key={item.id}
                    className="p-3 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <UtensilsCrossed className="h-4 w-4 text-slate-400 shrink-0" />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold truncate">
                          {item.name}
                        </p>
                        <p className="text-xs text-slate-500">
                          {formatINR(item.price)} •{" "}
                          {item.is_veg ? "Veg" : "Non-Veg"}
                        </p>
                      </div>
                    </div>
                    <SquashToggle
                      checked={item.is_available}
                      onChange={() => toggleMenuItemAvailability(item.id)}
                      label={item.is_available ? "In Stock" : "Out"}
                    />
                  </Card>
                ))}
            </div>
          </section>
        )}

        {/* THERMAL PRINT-READY BILLING & GST */}
        {isOwnerOrManager && ownerTab === "billing" && (
          <section className="grid gap-6 md:grid-cols-2">
            <Card className="p-5 space-y-4">
              <CardTitle className="text-base">
                Settle & Print Bill
              </CardTitle>
              <div>
                <label className="text-xs font-medium text-slate-600">
                  Select Room / Table
                </label>
                <select
                  value={billingSource}
                  onChange={(e) => setBillingSource(e.target.value)}
                  className="mt-1 flex h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm"
                >
                  {billingSources.map((src) => (
                    <option key={src} value={src}>
                      {src}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center justify-between rounded-lg border p-3 text-sm">
                <span>Include GST ({tenant.gst_percentage}%)</span>
                <Button
                  size="sm"
                  variant={includeGst ? "default" : "outline"}
                  onClick={() => setIncludeGst((g) => !g)}
                >
                  {includeGst ? "GST ON" : "GST OFF"}
                </Button>
              </div>

              <div className="flex gap-2">
                <Button
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700"
                  disabled={billGrandTotal === 0}
                  onClick={() =>
                    markBillPaid(tenant.id, billingSource, "upi", roomNumMatch)
                  }
                >
                  <IndianRupee className="h-4 w-4" /> Mark Paid (UPI)
                </Button>
                <Button
                  variant="outline"
                  className="flex-1"
                  disabled={billGrandTotal === 0}
                  onClick={() =>
                    markBillPaid(tenant.id, billingSource, "cash", roomNumMatch)
                  }
                >
                  Mark Paid (Cash)
                </Button>
              </div>

              <Button
                variant="secondary"
                className="w-full"
                onClick={() => window.print()}
              >
                <Printer className="h-4 w-4" /> Print Thermal Receipt (80mm)
              </Button>
            </Card>

            {/* Thermal Receipt Preview */}
            <Card id="thermal-receipt" className="p-5 font-mono text-xs space-y-3 bg-white">
              <div className="text-center border-b border-dashed border-slate-300 pb-2">
                <p className="font-bold text-sm">{tenant.name}</p>
                {tenant.gstin && <p>GSTIN: {tenant.gstin}</p>}
                <p>Bill For: {billingSource}</p>
                <p>{new Date().toLocaleString("en-IN")}</p>
              </div>

              <div className="space-y-1 border-b border-dashed border-slate-300 pb-2">
                {sourceFolio.map((f) => (
                  <div key={f.id} className="flex justify-between">
                    <span>{f.description}</span>
                    <span>{formatINR(f.amount)}</span>
                  </div>
                ))}
                {sourceUnpaidOrders.flatMap((o) => o.items).map((item) => (
                  <div key={item.id} className="flex justify-between">
                    <span>
                      {item.quantity}x {item.item_name}
                    </span>
                    <span>{formatINR(item.unit_price * item.quantity)}</span>
                  </div>
                ))}
                {billGrandTotal === 0 && (
                  <p className="text-center text-slate-400 py-3">
                    No unpaid items
                  </p>
                )}
              </div>

              <div className="space-y-1">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>{formatINR(billSubtotal)}</span>
                </div>
                {includeGst && (
                  <div className="flex justify-between">
                    <span>GST ({tenant.gst_percentage}%)</span>
                    <span>{formatINR(billGst)}</span>
                  </div>
                )}
                <div className="flex justify-between font-bold text-sm pt-1 border-t border-slate-300">
                  <span>TOTAL</span>
                  <span>{formatINR(billGrandTotal)}</span>
                </div>
              </div>

              <p className="text-center text-[10px] text-slate-500 pt-2">
                Thank you for visiting {tenant.name}!
              </p>
            </Card>
          </section>
        )}
      </main>
    </div>
  );
}

export default function StaffPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center text-sm text-slate-500">
          Loading Staff Dashboard...
        </div>
      }
    >
      <StaffDashboardContent />
    </Suspense>
  );
}
