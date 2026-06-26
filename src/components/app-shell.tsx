"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import {
  LayoutDashboard,
  FolderKanban,
  FileText,
  Package,
  Camera,
  CheckSquare,
  Users,
  Settings,
  LogOut,
  Menu,
  X,
  HardHat,
} from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { OfflineIndicator } from "./offline-indicator";
import { LanguageSwitcher } from "./language-switcher";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, roles: ["ADMIN", "SUPERVISOR", "PROJECT_MANAGER", "MUNICIPAL_OFFICER", "CONTRACTOR"] },
  { href: "/projects", label: "Projects", icon: FolderKanban, roles: ["ADMIN", "SUPERVISOR", "PROJECT_MANAGER", "MUNICIPAL_OFFICER", "CONTRACTOR", "SITE_ENGINEER"] },
  { href: "/reports", label: "Reports", icon: FileText, roles: ["ADMIN", "SITE_ENGINEER", "SUPERVISOR", "PROJECT_MANAGER"] },
  { href: "/reports/new", label: "New Report", icon: FileText, roles: ["SITE_ENGINEER"], mobileOnly: true },
  { href: "/materials", label: "Materials", icon: Package, roles: ["ADMIN", "SITE_ENGINEER", "SUPERVISOR", "PROJECT_MANAGER", "CONTRACTOR"] },
  { href: "/photos", label: "Photos", icon: Camera, roles: ["ADMIN", "SUPERVISOR", "PROJECT_MANAGER", "SITE_ENGINEER"] },
  { href: "/approvals", label: "Approvals", icon: CheckSquare, roles: ["ADMIN", "SUPERVISOR", "PROJECT_MANAGER", "MUNICIPAL_OFFICER"] },
  { href: "/users", label: "Users", icon: Users, roles: ["ADMIN"] },
  { href: "/settings", label: "Settings", icon: Settings, roles: ["ADMIN", "SITE_ENGINEER", "SUPERVISOR", "PROJECT_MANAGER", "MUNICIPAL_OFFICER", "CONTRACTOR"] },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [menuOpen, setMenuOpen] = useState(false);
  const role = session?.user?.role || "SITE_ENGINEER";

  const filteredNav = navItems.filter((item) => item.roles.includes(role));

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <OfflineIndicator />

      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white px-4 py-3 shadow-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <Link href="/dashboard" className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-600 text-white">
              <HardHat className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900">NirmanTrack</p>
              <p className="text-xs text-slate-500">{session?.user?.name}</p>
            </div>
          </Link>
          <div className="flex items-center gap-2">
            <LanguageSwitcher />
            <button
              className="rounded-lg p-2 hover:bg-slate-100 lg:hidden"
              onClick={() => setMenuOpen(!menuOpen)}
            >
              {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-7xl flex-1">
        <aside
          className={cn(
            "fixed inset-y-0 left-0 z-30 w-64 transform border-r border-slate-200 bg-white pt-16 transition-transform lg:static lg:translate-x-0",
            menuOpen ? "translate-x-0" : "-translate-x-full"
          )}
        >
          <nav className="flex flex-col gap-1 p-4">
            {filteredNav.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href || pathname.startsWith(item.href + "/");
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className={cn(
                    "flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-colors",
                    active
                      ? "bg-orange-50 text-orange-700"
                      : "text-slate-600 hover:bg-slate-50"
                  )}
                >
                  <Icon className="h-5 w-5" />
                  {item.label}
                </Link>
              );
            })}
            <button
              onClick={() => signOut({ callbackUrl: "/login" })}
              className="mt-4 flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-red-600 hover:bg-red-50"
            >
              <LogOut className="h-5 w-5" />
              Logout
            </button>
          </nav>
        </aside>

        {menuOpen && (
          <div
            className="fixed inset-0 z-20 bg-black/30 lg:hidden"
            onClick={() => setMenuOpen(false)}
          />
        )}

        <main className="flex-1 p-4 pb-24 lg:pb-6">{children}</main>
      </div>

      <nav className="fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200 bg-white lg:hidden">
        <div className="flex justify-around py-2">
          {filteredNav.slice(0, 5).map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex flex-col items-center gap-0.5 px-2 py-1 text-xs",
                  active ? "text-orange-600" : "text-slate-500"
                )}
              >
                <Icon className="h-5 w-5" />
                {item.label.split(" ")[0]}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
