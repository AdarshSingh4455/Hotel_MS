"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Building2,
  CalendarClock,
  Lock,
  Plus,
  RefreshCw,
  ShieldCheck,
  Unlock,
} from "lucide-react";
import { useSaas } from "@/lib/saas-store";
import type { BusinessType, SubscriptionPlan } from "@/types/saas";
import { daysUntilExpiry, isSubscriptionExpired } from "@/lib/utils";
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

export default function SuperAdminPage() {
  const { state, createTenant, updateTenant, resetDemoData } = useSaas();
  const [unlocked, setUnlocked] = useState(false);
  const [passcode, setPasscode] = useState("");
  const [authError, setAuthError] = useState("");

  // New Tenant Onboarding Form
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [businessType, setBusinessType] = useState<BusinessType>("both");
  const [primaryColor, setPrimaryColor] = useState("#0f172a");
  const [accentColor, setAccentColor] = useState("#f59e0b");
  const [upiId, setUpiId] = useState("");
  const [plan, setPlan] = useState<SubscriptionPlan>("pro");
  const [daysValid, setDaysValid] = useState(30);
  const [ownerName, setOwnerName] = useState("");
  const [ownerPin, setOwnerPin] = useState("1111");

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (passcode === "admin1234") {
      setUnlocked(true);
      setAuthError("");
    } else {
      setAuthError("Invalid passcode. Demo passcode is admin1234");
    }
  };

  const handleCreateTenant = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !slug.trim()) return;
    createTenant({
      name: name.trim(),
      slug: slug.trim(),
      business_type: businessType,
      primary_color: primaryColor,
      accent_color: accentColor,
      upi_id: upiId.trim(),
      subscription_plan: plan,
      days_valid: Number(daysValid) || 30,
      owner_name: ownerName.trim() || "Owner",
      owner_pin: ownerPin.trim() || "1111",
    });
    setName("");
    setSlug("");
    setUpiId("");
    setOwnerName("");
  };

  if (!unlocked) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 p-4">
        <Card className="w-full max-w-md border-slate-800 bg-slate-900 text-white">
          <CardHeader>
            <div className="flex items-center gap-2 text-sky-400 mb-1">
              <ShieldCheck className="h-5 w-5" />
              <span className="text-xs font-semibold uppercase tracking-wider">
                Panel C • Super Admin
              </span>
            </div>
            <CardTitle className="text-xl">Platform Owner Login</CardTitle>
            <CardDescription className="text-slate-400">
              Enter Super Admin passcode to onboard hotels/restaurants & manage
              subscriptions. (Demo: <code className="text-amber-400">admin1234</code>)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <Input
                type="password"
                placeholder="Enter passcode (admin1234)"
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                className="bg-slate-950 border-slate-700 text-white"
              />
              {authError && (
                <p className="text-xs text-red-400">{authError}</p>
              )}
              <Button
                type="submit"
                className="w-full bg-sky-500 text-slate-950 hover:bg-sky-400"
              >
                Unlock Super Admin
              </Button>
              <Link
                href="/"
                className="block text-center text-xs text-slate-400 hover:text-white"
              >
                ← Back to Hub
              </Link>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white sticky top-0 z-10">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5">
          <div className="flex items-center gap-3">
            <Link href="/">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
            <div>
              <h1 className="text-base font-bold flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-sky-600" />
                Super Admin Console
              </h1>
              <p className="text-xs text-slate-500">
                Multi-Tenant Onboarding, 3-in-1 Feature Toggles & Subscription
                Control
              </p>
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={resetDemoData}>
            <RefreshCw className="h-3.5 w-3.5" /> Reset Demo Data
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl p-4 sm:p-6 space-y-6">
        {/* Super Admin Platform Hero */}
        <section className="rounded-2xl bg-gradient-to-r from-slate-950 via-slate-900 to-sky-950 p-6 text-white shadow-lg flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <Badge className="bg-sky-500/20 text-sky-300 border-sky-500/30">
              Platform Control Tower
            </Badge>
            <h2 className="text-xl sm:text-2xl font-extrabold">
              Multi-Tenant SaaS Overview
            </h2>
            <p className="text-xs text-slate-300">
              Onboard properties, toggle 3-in-1 modules, and control subscription
              locks in real time.
            </p>
          </div>
          <div className="flex gap-4 text-center">
            <div className="rounded-xl bg-white/10 px-4 py-2">
              <p className="text-lg font-extrabold">{state.tenants.length}</p>
              <p className="text-[11px] text-slate-300">Tenants</p>
            </div>
            <div className="rounded-xl bg-white/10 px-4 py-2">
              <p className="text-lg font-extrabold text-emerald-400">
                {
                  state.tenants.filter(
                    (t) =>
                      t.is_active &&
                      !isSubscriptionExpired(t.subscription_expires_at)
                  ).length
                }
              </p>
              <p className="text-[11px] text-slate-300">Active</p>
            </div>
          </div>
        </section>

        <div className="grid gap-6 lg:grid-cols-3">
        {/* Onboard New Tenant */}
        <Card className="lg:col-span-1 h-fit">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Plus className="h-4 w-4" /> Onboard New Business
            </CardTitle>
            <CardDescription>
              Create an isolated tenant with custom branding & module toggles.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreateTenant} className="space-y-3">
              <div>
                <label className="text-xs font-medium text-slate-700">
                  Business Name
                </label>
                <Input
                  required
                  placeholder="e.g. Grand Palace Resort"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (!slug) {
                      setSlug(
                        e.target.value
                          .toLowerCase()
                          .replace(/[^a-z0-9]+/g, "-")
                          .replace(/(^-|-$)/g, "")
                      );
                    }
                  }}
                />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-700">
                  URL Slug
                </label>
                <Input
                  required
                  placeholder="grand-palace"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-700">
                  Business Module (3-in-1)
                </label>
                <select
                  value={businessType}
                  onChange={(e) =>
                    setBusinessType(e.target.value as BusinessType)
                  }
                  className="mt-1 flex h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm"
                >
                  <option value="restaurant">Only Restaurant / Dhaba / Cafe</option>
                  <option value="hotel">Only Hotel (Rooms Rent)</option>
                  <option value="both">Both (Hotel + Restaurant)</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-medium text-slate-700">
                    Primary Color
                  </label>
                  <Input
                    type="color"
                    value={primaryColor}
                    onChange={(e) => setPrimaryColor(e.target.value)}
                    className="h-10 p-1"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-700">
                    Accent Color
                  </label>
                  <Input
                    type="color"
                    value={accentColor}
                    onChange={(e) => setAccentColor(e.target.value)}
                    className="h-10 p-1"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-slate-700">
                  Merchant UPI ID (Direct Payouts)
                </label>
                <Input
                  placeholder="hotelname@okicici"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-medium text-slate-700">
                    Plan
                  </label>
                  <select
                    value={plan}
                    onChange={(e) =>
                      setPlan(e.target.value as SubscriptionPlan)
                    }
                    className="mt-1 flex h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm"
                  >
                    <option value="starter">Starter</option>
                    <option value="pro">Pro</option>
                    <option value="enterprise">Enterprise</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-700">
                    Validity (Days)
                  </label>
                  <Input
                    type="number"
                    min={1}
                    value={daysValid}
                    onChange={(e) => setDaysValid(Number(e.target.value))}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-medium text-slate-700">
                    Owner Name
                  </label>
                  <Input
                    placeholder="Rajesh"
                    value={ownerName}
                    onChange={(e) => setOwnerName(e.target.value)}
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-700">
                    Owner PIN (OWN01)
                  </label>
                  <Input
                    maxLength={4}
                    placeholder="1111"
                    value={ownerPin}
                    onChange={(e) => setOwnerPin(e.target.value)}
                  />
                </div>
              </div>
              <Button type="submit" className="w-full">
                Create Tenant & Provision
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Tenant Directory & Feature Toggles */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold flex items-center gap-2">
              <Building2 className="h-4 w-4 text-slate-600" />
              Onboarded Tenants ({state.tenants.length})
            </h2>
          </div>

          {state.tenants.map((t) => {
            const expired = isSubscriptionExpired(t.subscription_expires_at);
            const daysLeft = daysUntilExpiry(t.subscription_expires_at);
            const isLocked = !t.is_active || expired;

            return (
              <Card key={t.id} className={isLocked ? "border-red-200 bg-red-50/40" : ""}>
                <CardContent className="p-5 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div
                        className="flex h-11 w-11 items-center justify-center rounded-xl text-sm font-bold text-white shadow-sm"
                        style={{ backgroundColor: t.primary_color }}
                      >
                        {t.name.slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold">{t.name}</h3>
                          <Badge variant={isLocked ? "destructive" : "success"}>
                            {isLocked ? "Locked / Expired" : "Active"}
                          </Badge>
                          <Badge variant="outline" className="uppercase text-[10px]">
                            {t.subscription_plan}
                          </Badge>
                        </div>
                        <p className="text-xs text-slate-500 font-mono">
                          ?tenant={t.slug} • UPI: {t.upi_id || "Not set"}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Badge
                        variant={daysLeft <= 5 ? "warning" : "secondary"}
                        className="flex items-center gap-1"
                      >
                        <CalendarClock className="h-3 w-3" />
                        {expired
                          ? "Expired"
                          : `${daysLeft} days left`}
                      </Badge>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          updateTenant(t.id, {
                            subscription_expires_at: new Date(
                              Date.now() + 30 * 24 * 60 * 60 * 1000
                            ).toISOString(),
                            is_active: true,
                          })
                        }
                      >
                        +30d Renew
                      </Button>
                      <Button
                        size="sm"
                        variant={t.is_active ? "destructive" : "default"}
                        onClick={() =>
                          updateTenant(t.id, { is_active: !t.is_active })
                        }
                      >
                        {t.is_active ? (
                          <>
                            <Lock className="h-3.5 w-3.5" /> Lock
                          </>
                        ) : (
                          <>
                            <Unlock className="h-3.5 w-3.5" /> Unlock
                          </>
                        )}
                      </Button>
                    </div>
                  </div>

                  {/* 3-in-1 Modular Toggles */}
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3">
                    <div className="text-xs font-medium text-slate-600">
                      3-in-1 Module Mode:
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {(["restaurant", "hotel", "both"] as BusinessType[]).map(
                        (mode) => (
                          <Button
                            key={mode}
                            size="sm"
                            variant={
                              t.business_type === mode ? "default" : "outline"
                            }
                            onClick={() =>
                              updateTenant(t.id, { business_type: mode })
                            }
                            className="capitalize text-xs h-8"
                          >
                            {mode === "both"
                              ? "Both (Hotel + Dining)"
                              : mode === "restaurant"
                              ? "Restaurant Only"
                              : "Hotel Only"}
                          </Button>
                        )
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 text-xs">
                    <Link
                      href={`/guest?tenant=${t.slug}&${
                        t.enable_hotel ? "room=101" : "table=T1"
                      }`}
                      className="text-sky-600 hover:underline font-medium"
                    >
                      Open Guest QR App →
                    </Link>
                    <span className="text-slate-300">|</span>
                    <Link
                      href={`/staff?tenant=${t.slug}`}
                      className="text-slate-700 hover:underline font-medium"
                    >
                      Open Staff Dashboard →
                    </Link>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
        </div>
      </main>
    </div>
  );
}
