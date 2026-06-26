import Link from "next/link";
import { HardHat, MapPin, Shield, Wifi, FileText, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SUBSCRIPTION_TIERS } from "@/lib/constants";
import { formatCurrency } from "@/lib/utils";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      <header className="border-b border-slate-200 px-4 py-4">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-600 text-white">
              <HardHat className="h-5 w-5" />
            </div>
            <span className="text-xl font-bold">NirmanTrack</span>
          </div>
          <Link href="/login">
            <Button>Login</Button>
          </Link>
        </div>
      </header>

      <section className="bg-gradient-to-b from-orange-50 to-white px-4 py-16 text-center">
        <div className="mx-auto max-w-3xl">
          <h1 className="text-4xl font-bold text-slate-900 sm:text-5xl">
            Construction Progress Management for India
          </h1>
          <p className="mt-4 text-lg text-slate-600">
            Digitize daily site reporting, GPS-verified progress tracking, material management,
            and supervisor dashboards — built for PWD, contractors, and infrastructure companies.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Link href="/login">
              <Button size="lg" className="w-full sm:w-auto">Get Started</Button>
            </Link>
            <Link href="/login">
              <Button size="lg" variant="outline" className="w-full sm:w-auto">View Demo</Button>
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="text-center text-2xl font-bold mb-10">Built for Field Teams</h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { icon: MapPin, title: "GPS Verification", desc: "Prevent fake reporting with geo-tagged, timestamped submissions" },
            { icon: FileText, title: "Daily Reports", desc: "Fast mobile data entry with voice input in Hindi, Marathi & English" },
            { icon: Package, title: "Material Tracking", desc: "Track cement, steel, sand usage with vendor details and balance alerts" },
            { icon: Shield, title: "Supervisor Approvals", desc: "Real-time approval workflow with audit trail" },
            { icon: Wifi, title: "Offline Mode", desc: "Works in remote sites — auto-syncs when connected" },
            { icon: HardHat, title: "PDF Reports", desc: "Auto-generate daily, weekly, and inspection reports" },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="rounded-2xl border border-slate-200 p-6">
              <Icon className="h-8 w-8 text-orange-600 mb-3" />
              <h3 className="font-semibold text-lg">{title}</h3>
              <p className="mt-2 text-sm text-slate-600">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-slate-50 px-4 py-16">
        <div className="mx-auto max-w-4xl text-center">
          <h2 className="text-2xl font-bold mb-8">Simple SaaS Pricing</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Object.entries(SUBSCRIPTION_TIERS).map(([key, tier]) => (
              <div key={key} className="rounded-2xl bg-white border border-slate-200 p-6">
                <h3 className="font-semibold">{tier.name}</h3>
                <p className="mt-2 text-2xl font-bold text-orange-600">{formatCurrency(tier.price)}<span className="text-sm font-normal text-slate-500">/mo</span></p>
                <p className="mt-2 text-xs text-slate-500">{tier.maxProjects} projects · {tier.maxUsers} users</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-200 px-4 py-8 text-center text-sm text-slate-500">
        <p>NirmanTrack — Transparent infrastructure progress management</p>
      </footer>
    </div>
  );
}
