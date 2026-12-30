"use client";

import { Bell, UserCircle } from "lucide-react";

import { useCurrentUser } from "@/lib/session";
export default function Navbar() {
  const user = useCurrentUser();

  return (
    <header className="flex h-16 items-center justify-between border-b border-gray-200 bg-white px-8">
      <div>
        <h2 className="text-lg font-semibold text-gray-800">
          {user.panel}
        </h2>
      </div>

      <div className="flex items-center gap-5">
        <button className="text-gray-500 hover:text-gray-800">
          <Bell size={21} />
        </button>

        <div className="flex items-center gap-2">
          <UserCircle size={30} className="text-gray-500" />
          <div>
            <p className="text-sm font-semibold text-gray-800">{user.name}</p>
            <p className="text-xs text-gray-500">{user.role}</p>
          </div>
        </div>
      </div>
    </header>
  );
}