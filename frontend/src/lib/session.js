"use client";

import { useSyncExternalStore } from "react";

const subscribe = (callback) => {
  window.addEventListener("storage", callback);
  return () => window.removeEventListener("storage", callback);
};

export function useCurrentUser() {
  const raw = useSyncExternalStore(
    subscribe,
    () => localStorage.getItem("lsms_user"),
    () => null
  );
  let user = {};
  try {
    user = JSON.parse(raw) || {};
  } catch {}

  const role =
    user.role === "admin" ? "Administrator" : user.role === "worker" ? "Worker" : "";

  return {
    name: user.name || "User",
    role,
    initial: (user.name || "U").charAt(0).toUpperCase(),
    panel: user.role === "worker" ? "Worker Panel" : "Admin Panel",
  };
}

export function logout() {
  localStorage.removeItem("lsms_token");
  localStorage.removeItem("lsms_user");
  window.location.replace("/login");
}