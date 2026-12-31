"use client";

import Link from "next/link";
import {
  Building2,
  ChefHat,
  QrCode,
  ShieldCheck,
  Sparkles,
  UtensilsCrossed,
  BedDouble,
  ArrowRight,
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

export default function HomePage() {
  const { state, hydrated } = useSaas();

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-white">
      <header className="border-b border-white/10 bg-slate-950/60 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-500 text-slate-950 font-bold">
              SD
            </div>
            <div>
              <p className="text-sm font-semibold tracking-tight">StayDine SaaS</p>
              <p className="text-xs text-slate-400">
                3-in-1 Multi-Tenant Hospitality PWA
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/staff">
              <Button variant="outline" size="sm" className="border-white/20 bg-white/5 text-white hover:bg-white/15">
                Staff Login
              </Button>
            </Link>
            <Link href="/super-admin">
              <Button size="sm" className="bg-amber-500 text-slate-950 hover:bg-amber-400">
                Super Admin
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-12 space-y-12">
        <section className="text-center space-y-4 max-w-3xl mx-auto">
          <Badge className="bg-amber-500/15 text-amber-300 border-amber-500/30">
            <Sparkles className="mr-1.5 h-3.5 w-3.5" /> Multi-Tenant B2B SaaS MVP
          </Badge>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight">
            One Platform for{" "}
            <span className="text-amber-400">Hotels, Restaurants & Dhabas</span>
          </h1>
          <p className="text-slate-300 text-sm sm:text-base">
            Strict tenant isolation, 3-in-1 modular feature toggles, QR-based
            Guest Web App, Real-time KDS with sound alerts, Thermal Print Billing,
            and Direct UPI payments.
          </p>
        </section>

        {/* 3 Main Panels */}
        <section className="grid gap-5 md:grid-cols-3">
          <Card className="border-white/10 bg-white/5 text-white">
            <CardHeader>
              <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500/20 text-emerald-400">
                <QrCode className="h-5 w-5" />
              </div>
              <CardTitle>Panel A: Guest Web App</CardTitle>
              <CardDescription className="text-slate-400">
                No login required. Opens via QR scan with auto-detected tenant,
                room/table, menu, room status & direct UPI bill.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/guest?tenant=royal-inn&room=204">
                <Button className="w-full bg-emerald-500 text-slate-950 hover:bg-emerald-400">
                  Open Guest Demo (Room 204) <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="border-white/10 bg-white/5 text-white">
            <CardHeader>
              <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-amber-500/20 text-amber-400">
                <ChefHat className="h-5 w-5" />
              </div>
              <CardTitle>Panel B: Staff & Admin</CardTitle>
              <CardDescription className="text-slate-400">
                Staff ID + 4-digit PIN login for Owner/Manager, Kitchen KDS
                (sound alerts), Waiter/Housekeeping & QR PDFs.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/staff">
                <Button className="w-full bg-amber-500 text-slate-950 hover:bg-amber-400">
                  Open Staff Dashboard <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="border-white/10 bg-white/5 text-white">
            <CardHeader>
              <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-sky-500/20 text-sky-400">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <CardTitle>Panel C: Super Admin</CardTitle>
              <CardDescription className="text-slate-400">
                Onboard new properties, toggle Restaurant / Hotel / Both
                modules, and manage subscription expiry locks.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/super-admin">
                <Button className="w-full bg-sky-500 text-slate-950 hover:bg-sky-400">
                  Open Super Admin <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </CardContent>
          </Card>
        </section>

        {/* Live Pre-Seeded Tenants */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">
              Active Demo Tenants ({hydrated ? state.tenants.length : "..."})
            </h2>
            <span className="text-xs text-slate-400">
              Test 3-in-1 modular feature toggles live
            </span>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {state.tenants.map((tenant) => {
              const sampleParam = tenant.enable_hotel
                ? "room=101"
                : "table=T1";
              return (
                <Card
                  key={tenant.id}
                  className="border-white/10 bg-slate-900/80 text-white"
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <div
                        className="flex h-9 w-9 items-center justify-center rounded-lg text-xs font-bold text-white"
                        style={{ backgroundColor: tenant.primary_color }}
                      >
                        {tenant.name.slice(0, 2).toUpperCase()}
                      </div>
                      <Badge
                        variant="outline"
                        className="border-white/20 text-slate-200 capitalize"
                      >
                        {tenant.business_type === "both" ? (
                          <span className="flex items-center gap-1">
                            <Building2 className="h-3 w-3" /> Hotel + Dining
                          </span>
                        ) : tenant.business_type === "restaurant" ? (
                          <span className="flex items-center gap-1">
                            <UtensilsCrossed className="h-3 w-3" /> Restaurant Only
                          </span>
                        ) : (
                          <span className="flex items-center gap-1">
                            <BedDouble className="h-3 w-3" /> Hotel Only
                          </span>
                        )}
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
                        className="w-full bg-white text-slate-950 hover:bg-slate-200"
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
      </main>
    </div>
  );
}
