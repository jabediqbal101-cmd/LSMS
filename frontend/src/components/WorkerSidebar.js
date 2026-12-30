"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Suspense } from "react";

import {
  LayoutDashboard,
  Users,
  HandCoins,
  CreditCard,
  Wallet,
  FileBarChart,
  LogOut,
} from "lucide-react";

const menuItems = [
  {
    name: "Dashboard",
    path: "/worker",
    icon: LayoutDashboard,
  },
  {
    name: "My Customers",
    path: "/worker/customers",
    icon: Users,
  },
  {
    name: "My Loans",
    path: "/worker/loans",
    icon: CreditCard,
  },
  {
    name: "Loan Collection",
    path: "/worker/payments",
    icon: HandCoins,
  },
  {
    name: "Savings",
    path: "/worker/savings",
    icon: Wallet,
  },
  {
    name: "My Reports",
    path: "/worker/reports",
    icon: FileBarChart,
  },
];

function SidebarContent() {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = () => {
    localStorage.removeItem("lsms_user");
    router.push("/login");
  };

  return (
    <aside className="flex h-full w-64 flex-col bg-[#172033] text-white">

      {/* Logo */}
      <div className="border-b border-gray-700 px-6 py-6">
        <h1 className="text-2xl font-bold">
          LSMS
        </h1>

        <p className="mt-1 text-xs text-gray-400">
          Worker Panel
        </p>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-5">

        <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-gray-500">
          Workspace
        </p>

        {menuItems.map((item) => {
          const Icon = item.icon;

          const isActive =
            pathname === item.path ||
            (item.path !== "/worker" &&
              pathname.startsWith(item.path + "/"));

          return (
            <Link
              key={item.path}
              href={item.path}
              className={`flex items-center gap-3 rounded-lg px-3 py-3 text-sm transition ${
                isActive
                  ? "bg-emerald-600 text-white"
                  : "text-gray-300 hover:bg-gray-700 hover:text-white"
              }`}
            >
              <Icon size={19} />

              <span>{item.name}</span>
            </Link>
          );
        })}

      </nav>

      {/* Worker Info & Logout */}
      <div className="border-t border-gray-700 p-4">

        <div className="mb-4">
          <p className="text-sm font-semibold">
            Worker Account
          </p>

          <p className="mt-1 text-xs text-gray-400">
            Employee Panel
          </p>
        </div>

        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm text-red-300 transition hover:bg-gray-700"
        >
          <LogOut size={19} />
          Logout
        </button>

      </div>
    </aside>
  );
}

export default function WorkerSidebar() {
  return (
    <Suspense
      fallback={
        <aside className="h-full w-64 bg-[#172033]" />
      }
    >
      <SidebarContent />
    </Suspense>
  );
}