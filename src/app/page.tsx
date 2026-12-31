"use client";

import Link from "next/link";
import {
  ArrowRight,
  BedDouble,
  BellRing,
  Building2,
  Check,
  ChefHat,
  IndianRupee,
  Lock,
  Printer,
  QrCode,
  ShieldCheck,
  Sparkles,
  UtensilsCrossed,
  Zap,
} from "lucide-react";
import { useSaas } from "@/lib/saas-store";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  PwaInstallButton,
  PwaStatusPill,
} from "@/components/pwa-install-banner";

export default function HomePage() {
  const { state, hydrated } = useSaas();

  return (
    <div className="min-h-screen bg-slate-950 text-white selection:bg-amber-500/30">
      {/* Sticky Glass Navbar */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-slate-950/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 text-slate-950 font-extrabold shadow-lg shadow-amber-500/20">
              SD
            </div>
            <div>
              <p className="text-sm font-bold tracking-tight">StayDine</p>
              <p className="text-[11px] text-slate-400">Hospitality OS</p>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-xs font-medium text-slate-300">
            <a href="#modules" className="hover:text-white transition">
              3-in-1 Modes
            </a>
            <a href="#features" className="hover:text-white transition">
              Capabilities
            </a>
            <a href="#tenants" className="hover:text-white transition">
              Live Sandboxes
            </a>
            <a href="#pricing" className="hover:text-white transition">
              Pricing
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <PwaInstallButton className="border-amber-400/40 bg-amber-500/10 text-amber-300 hover:bg-amber-500/20" />
            <Link href="/staff">
              <Button
                variant="outline"
                size="sm"
                className="border-white/15 bg-white/5 text-white hover:bg-white/10"
              >
                Staff PIN
              </Button>
            </Link>
            <Link href="/super-admin">
              <Button
                size="sm"
                className="bg-amber-500 text-slate-950 hover:bg-amber-400 font-semibold"
              >
                Super Admin
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main>
        {/* HERO SECTION */}
        <section className="relative overflow-hidden border-b border-white/10">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-amber-500/15 via-slate-950 to-slate-950" />
          <div className="relative mx-auto max-w-6xl px-4 py-14 sm:py-20 grid gap-10 lg:grid-cols-12 items-center">
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2">
                <PwaStatusPill />
                <Badge className="bg-white/10 text-slate-200 border-white/15">
                  Multi-Tenant PostgreSQL RLS
                </Badge>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.08]">
                One QR Operating System for{" "}
                <span className="bg-gradient-to-r from-amber-300 via-amber-400 to-orange-400 bg-clip-text text-transparent">
                  Hotels, Cafes & Dhabas
                </span>
              </h1>

              <p className="text-slate-300 text-base sm:text-lg max-w-2xl mx-auto lg:mx-0 leading-relaxed">
                Launch a branded Guest QR Web App, real-time Kitchen Display
                with sound alerts, Room Availability Board, 80mm Thermal GST
                Billing, and Direct 0%-fee UPI payouts—all inside one
                installable PWA.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 pt-1">
                <Link
                  href="/guest?tenant=royal-inn&room=204"
                  className="w-full sm:w-auto"
                >
                  <Button
                    size="lg"
                    className="w-full bg-amber-500 text-slate-950 hover:bg-amber-400 font-bold shadow-lg shadow-amber-500/20"
                  >
                    <QrCode className="h-4 w-4" /> Launch Guest QR Demo
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/staff" className="w-full sm:w-auto">
                  <Button
                    size="lg"
                    variant="outline"
                    className="w-full border-white/20 bg-white/5 text-white hover:bg-white/10"
                  >
                    <ChefHat className="h-4 w-4" /> Open Staff & KDS Panel
                  </Button>
                </Link>
              </div>

              <div className="grid grid-cols-3 gap-4 pt-4 border-t border-white/10 text-left">
                <div>
                  <p className="text-xl font-bold text-white">3-in-1</p>
                  <p className="text-xs text-slate-400">
                    Restaurant / Hotel / Both
                  </p>
                </div>
                <div>
                  <p className="text-xl font-bold text-amber-400">0% Fee</p>
                  <p className="text-xs text-slate-400">
                    Direct Merchant UPI QR
                  </p>
                </div>
                <div>
                  <p className="text-xl font-bold text-emerald-400">Live</p>
                  <p className="text-xs text-slate-400">
                    Real-time KDS & Calls
                  </p>
                </div>
              </div>
            </div>

            {/* Interactive SaaS Product Preview Card */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-white/15 bg-slate-900/90 p-4 shadow-2xl shadow-black/60 space-y-3">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                    <span className="ml-2 text-xs font-mono text-slate-400">
                      ?tenant=royal-inn&room=204
                    </span>
                  </div>
                  <Badge className="bg-emerald-500/15 text-emerald-300 border-emerald-500/30 text-[10px]">
                    PWA Live
                  </Badge>
                </div>

                <div className="rounded-xl bg-gradient-to-r from-slate-800 to-slate-900 p-3.5 border border-white/10 flex items-center justify-between">
                  <div>
                    <p className="text-xs text-amber-400 font-semibold">
                      Royal Inn & Suites
                    </p>
                    <p className="text-sm font-bold">Room 204 • Executive</p>
                    <p className="text-[11px] text-slate-400">
                      Expected Free In: 14h 00m
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[11px] text-slate-400">Running Bill</p>
                    <p className="text-base font-bold text-emerald-400">
                      ₹6,067
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div className="rounded-xl border border-white/10 bg-white/5 p-3 space-y-1">
                    <UtensilsCrossed className="h-4 w-4 text-amber-400" />
                    <p className="text-xs font-semibold">QR Digital Menu</p>
                    <p className="text-[11px] text-slate-400">
                      Veg filter, photos & notes
                    </p>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-white/5 p-3 space-y-1">
                    <BellRing className="h-4 w-4 text-sky-400" />
                    <p className="text-xs font-semibold">1-Click Service</p>
                    <p className="text-[11px] text-slate-400">
                      Waiter, towel & cleaning
                    </p>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-white/5 p-3 space-y-1">
                    <ChefHat className="h-4 w-4 text-orange-400" />
                    <p className="text-xs font-semibold">KDS Sound Alerts</p>
                    <p className="text-[11px] text-slate-400">
                      Zero-refresh live orders
                    </p>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-white/5 p-3 space-y-1">
                    <Printer className="h-4 w-4 text-emerald-400" />
                    <p className="text-xs font-semibold">80mm GST Print</p>
                    <p className="text-[11px] text-slate-400">
                      Thermal receipt + QR PDF
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3-IN-1 MODULAR ARCHITECTURE */}
        <section id="modules" className="mx-auto max-w-6xl px-4 py-16 space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <Badge className="bg-sky-500/15 text-sky-300 border-sky-500/30">
              3-in-1 Modular Architecture
            </Badge>
            <h2 className="text-2xl sm:text-3xl font-bold">
              Built for Every Hospitality Format
            </h2>
            <p className="text-sm text-slate-400">
              Super Admin se ek toggle mein kisi bhi client ke liye sirf wahi
              modules ON karein jo unhe chahiye.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            <Card className="border-white/10 bg-slate-900/70 text-white">
              <CardHeader>
                <div className="h-10 w-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center mb-2">
                  <UtensilsCrossed className="h-5 w-5" />
                </div>
                <CardTitle>Only Restaurant / Dhaba</CardTitle>
                <CardDescription className="text-slate-400">
                  Cafes, QSRs & Highway Dhabas ke liye clean dining flow.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2 text-xs text-slate-300">
                <p className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-emerald-400" /> Table QR Menu
                  & Veg/Non-Veg Filter
                </p>
                <p className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-emerald-400" /> Live KDS with
                  Sound Alerts
                </p>
                <p className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-emerald-400" /> Waiter Call,
                  Water & Get Bill
                </p>
              </CardContent>
            </Card>

            <Card className="border-white/10 bg-slate-900/70 text-white">
              <CardHeader>
                <div className="h-10 w-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center mb-2">
                  <BedDouble className="h-5 w-5" />
                </div>
                <CardTitle>Only Hotel / Lodge</CardTitle>
                <CardDescription className="text-slate-400">
                  Sirf rooms rent karne wali properties ke liye focused panel.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2 text-xs text-slate-300">
                <p className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-emerald-400" /> Live Room
                  Availability Board
                </p>
                <p className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-emerald-400" /> &quot;Expected
                  Free At&quot; Countdown Timer
                </p>
                <p className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-emerald-400" /> Housekeeping,
                  Laundry & Wi-Fi Info
                </p>
              </CardContent>
            </Card>

            <Card className="border-amber-500/40 bg-gradient-to-b from-amber-500/10 to-slate-900/90 text-white">
              <CardHeader>
                <div className="h-10 w-10 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center mb-2">
                  <Building2 className="h-5 w-5" />
                </div>
                <CardTitle>Both (Hotel + Resort)</CardTitle>
                <CardDescription className="text-slate-300">
                  Complete unified experience—rooms + room service + dining.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2 text-xs text-slate-200">
                <p className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-amber-400" /> Single Guest QR
                  for Room & Food
                </p>
                <p className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-amber-400" /> Unified Folio +
                  Dining GST Bill
                </p>
                <p className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-amber-400" /> Direct UPI QR &
                  Thermal Print
                </p>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* CAPABILITIES BENTO */}
        <section
          id="features"
          className="border-y border-white/10 bg-slate-900/40 py-16"
        >
          <div className="mx-auto max-w-6xl px-4 space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <h2 className="text-2xl sm:text-3xl font-bold">
                  Enterprise SaaS Security & Ops
                </h2>
                <p className="text-sm text-slate-400 mt-1">
                  Built to run smoothly on any phone, tablet, or billing counter
                  PC.
                </p>
              </div>
              <Link href="/super-admin">
                <Button
                  size="sm"
                  variant="outline"
                  className="border-white/20 bg-white/5 text-white hover:bg-white/10"
                >
                  Manage Tenants in Super Admin →
                </Button>
              </Link>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[
                {
                  icon: ShieldCheck,
                  title: "PostgreSQL RLS Isolation",
                  desc: "Har row tenant_id se strictly isolated hai—ek client dusre ka data kabhi nahi dekh sakta.",
                },
                {
                  icon: Lock,
                  title: "4-Digit Staff PIN Login",
                  desc: "Owner, Kitchen, Waiter aur Housekeeping ke liye alag PIN aur restricted views.",
                },
                {
                  icon: QrCode,
                  title: "1-Click Dynamic QR PDF",
                  desc: "Saare rooms aur tables ke branded printable QR cards ek click mein PDF download karein.",
                },
                {
                  icon: IndianRupee,
                  title: "Direct Merchant UPI",
                  desc: "Payment gateway commission zero—paisa seedha hotel/dhaba ke UPI ID par aata hai.",
                },
                {
                  icon: Zap,
                  title: "Real-Time Audio Alerts",
                  desc: "Naya order ya table call aate hi KDS aur Waiter screen par instant sound chime.",
                },
                {
                  icon: Sparkles,
                  title: "Subscription Auto-Lock",
                  desc: "Plan expire hone par tenant portal auto-lock hota hai aur 1-click +30d renew milta hai.",
                },
              ].map((feat) => (
                <Card
                  key={feat.title}
                  className="border-white/10 bg-slate-950/70 text-white"
                >
                  <CardContent className="p-5 space-y-2">
                    <feat.icon className="h-5 w-5 text-amber-400" />
                    <h3 className="font-semibold text-sm">{feat.title}</h3>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      {feat.desc}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* LIVE SANDBOX TENANTS */}
        <section id="tenants" className="mx-auto max-w-6xl px-4 py-16 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-2xl font-bold">
                Live Demo Tenants ({hydrated ? state.tenants.length : "..."})
              </h2>
              <p className="text-sm text-slate-400">
                Guest tab aur Staff tab dono ek saath kholkar real-time sync test
                karein.
              </p>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {state.tenants.map((tenant) => {
              const sampleParam = tenant.enable_hotel
                ? "room=101"
                : "table=T1";
              return (
                <Card
                  key={tenant.id}
                  className="border-white/10 bg-slate-900 text-white hover:border-amber-500/40 transition"
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <div
                        className="flex h-10 w-10 items-center justify-center rounded-xl text-xs font-bold text-white shadow"
                        style={{ backgroundColor: tenant.primary_color }}
                      >
                        {tenant.name.slice(0, 2).toUpperCase()}
                      </div>
                      <Badge
                        variant="outline"
                        className="border-white/20 text-slate-200 capitalize"
                      >
                        {tenant.business_type === "both"
                          ? "Hotel + Dining"
                          : tenant.business_type === "restaurant"
                          ? "Restaurant Only"
                          : "Hotel Only"}
                      </Badge>
                    </div>
                    <CardTitle className="pt-2">{tenant.name}</CardTitle>
                    <CardDescription className="text-slate-400 font-mono text-xs">
                      slug: {tenant.slug}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="flex gap-2">
                    <Link
                      href={`/guest?tenant=${tenant.slug}&${sampleParam}`}
                      className="flex-1"
                    >
                      <Button
                        size="sm"
                        variant="outline"
                        className="w-full border-white/20 bg-white/5 text-white hover:bg-white/15"
                      >
                        Guest QR
                      </Button>
                    </Link>
                    <Link
                      href={`/staff?tenant=${tenant.slug}`}
                      className="flex-1"
                    >
                      <Button
                        size="sm"
                        className="w-full bg-amber-500 text-slate-950 hover:bg-amber-400 font-semibold"
                      >
                        Staff Panel
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>

        {/* PRICING SECTION */}
        <section
          id="pricing"
          className="border-t border-white/10 bg-slate-900/40 py-16"
        >
          <div className="mx-auto max-w-6xl px-4 space-y-8">
            <div className="text-center max-w-xl mx-auto space-y-2">
              <h2 className="text-2xl sm:text-3xl font-bold">
                Simple B2B SaaS Plans
              </h2>
              <p className="text-sm text-slate-400">
                Har property ke size ke hisab se modular pricing.
              </p>
            </div>

            <div className="grid gap-5 md:grid-cols-3">
              {[
                {
                  name: "Starter",
                  price: "₹999",
                  desc: "Dhabas, Cafes & Small Lodges",
                  features: [
                    "Restaurant OR Hotel Module",
                    "Up to 15 Tables / Rooms",
                    "Direct UPI & Thermal Print",
                  ],
                },
                {
                  name: "Pro",
                  price: "₹1,999",
                  popular: true,
                  desc: "Hotels + Restaurants & Resorts",
                  features: [
                    "Both Modules (Unified Bill)",
                    "Unlimited Tables & Rooms",
                    "KDS Sound Alerts + QR PDF",
                  ],
                },
                {
                  name: "Enterprise",
                  price: "₹3,999",
                  desc: "Multi-Branch Chains",
                  features: [
                    "Custom Domain & Branding",
                    "Priority Supabase Dedicated DB",
                    "Multi-Property Super Admin",
                  ],
                },
              ].map((plan) => (
                <Card
                  key={plan.name}
                  className={
                    plan.popular
                      ? "border-amber-500 bg-slate-900 text-white shadow-xl shadow-amber-500/10"
                      : "border-white/10 bg-slate-950/70 text-white"
                  }
                >
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle>{plan.name}</CardTitle>
                      {plan.popular && (
                        <Badge className="bg-amber-500 text-slate-950">
                          Most Popular
                        </Badge>
                      )}
                    </div>
                    <p className="text-3xl font-extrabold pt-2">
                      {plan.price}
                      <span className="text-xs font-normal text-slate-400">
                        /month
                      </span>
                    </p>
                    <CardDescription className="text-slate-400">
                      {plan.desc}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <ul className="space-y-2 text-xs text-slate-300">
                      {plan.features.map((f) => (
                        <li key={f} className="flex items-center gap-2">
                          <Check className="h-4 w-4 text-emerald-400" /> {f}
                        </li>
                      ))}
                    </ul>
                    <Link href="/super-admin" className="block">
                      <Button
                        className={`w-full ${
                          plan.popular
                            ? "bg-amber-500 text-slate-950 hover:bg-amber-400 font-semibold"
                            : "bg-white/10 text-white hover:bg-white/20"
                        }`}
                      >
                        Onboard Property
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/10 py-8 text-center text-xs text-slate-500">
        StayDine SaaS • Installable Multi-Tenant Hospitality PWA
      </footer>
    </div>
  );
}
