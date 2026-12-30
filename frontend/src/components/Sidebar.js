"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";

import {
  LayoutDashboard,
  Users,
  HandCoins,
  CreditCard,
  Wallet,
  UserCog,
  FileBarChart,
} from "lucide-react";

import { useCurrentUser, logout } from "@/lib/session";

const menuItems = [
  {
    name: "Dashboard",
    href: "/admin/dashboard",
    icon: LayoutDashboard,
  },
  {
    name: "Customers",
    href: "/admin/customers",
    icon: Users,
  },
  {
    name: "Loans",
    href: "/admin/loans",
    icon: HandCoins,
  },
  {
    name: "Payments",
    href: "/admin/payments",
    icon: CreditCard,
  },
  {
    name: "Savings",
    href: "/admin/savings",
    icon: Wallet,
  },
  {
    name: "Workers",
    href: "/admin/workers",
    icon: UserCog,
  },
  {
    name: "Reports",
    href: "/admin/reports",
    icon: FileBarChart,
  },
];

function SidebarContent() {
  const pathname = usePathname();
  const user = useCurrentUser();

  return (
    <aside className="fixed left-0 top-0 flex h-screen w-64 flex-col bg-slate-900 text-white">
      {/* Logo */}
      <div className="flex h-20 items-center gap-3 border-b border-slate-700 px-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500 text-xl font-bold">
          L
        </div>

        <div>
          <h1 className="text-lg font-bold">LSMS</h1>
          <p className="text-xs text-slate-400">
            Loan Management System
          </p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-6">
        <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
          Main Menu
        </p>

        {menuItems.map((item) => {
          const Icon = item.icon;

          const isActive =
            pathname === item.href ||
            pathname.startsWith(item.href + "/");

          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition ${
                isActive
                  ? "bg-emerald-600 text-white"
                  : "text-slate-300 hover:bg-slate-800 hover:text-white"
              }`}
            >
              <Icon size={19} />
              <span>{item.name}</span>
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="border-t border-slate-700 p-4">
        <div className="flex items-center gap-3 rounded-lg bg-slate-800 p-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-600 font-semibold">
            {user.initial}
          </div>

          <div>
            <p className="text-sm font-semibold">{user.name}</p>
            <p className="text-xs text-slate-400">{user.role}</p>
          </div>
        </div>
      </div>
      <button
        onClick={logout}
        className="mx-4 mb-4 rounded-lg px-3 py-2 text-left text-sm text-red-300 hover:bg-slate-800"
      >
        Logout
      </button>
    </aside>
  );
}

export default function Sidebar() {
  return (
    <Suspense
      fallback={
        <aside className="fixed left-0 top-0 h-screen w-64 bg-slate-900" />
      }
    >
      <SidebarContent />
    </Suspense>
  );
}