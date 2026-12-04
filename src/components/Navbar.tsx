"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarCheck,
  ChefHat,
  Home,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  UserCircle2,
  UtensilsCrossed,
  X,
} from "lucide-react";
import { useRestaurant } from "@/context/RestaurantContext";

export function Navbar() {
  const pathname = usePathname();
  const { settings, orders, tables, currentCustomer, logoutCustomer } =
    useRestaurant();
  const [mobileOpen, setMobileOpen] = useState(false);

  const activeTableKeys = new Set(
    orders
      .filter(
        (o) =>
          o.payment_status === "unpaid" &&
          o.status !== "cancelled" &&
          (o.table_id === "TAKEAWAY" || tables.some((t) => t.id === o.table_id))
      )
      .map((o) => o.table_id)
  );
  const activeTableCount = activeTableKeys.size;

  return (
    <header className="no-print sticky top-0 z-40 border-b border-amber-200/70 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-2.5 sm:px-6 sm:py-3">
        {/* Brand */}
        <Link
          href="/"
          onClick={() => setMobileOpen(false)}
          className="flex min-w-0 items-center gap-2 sm:gap-2.5"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-saffron-500 to-amber-700 text-white shadow-sm sm:h-10 sm:w-10">
            <ChefHat className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <span className="block truncate text-base font-bold leading-none tracking-tight text-stone-900 sm:text-lg">
              {settings.restaurantName}
            </span>
            <span className="hidden text-[11px] font-medium text-amber-700 sm:block">
              Family Dining &amp; Kitchen
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1.5 md:flex">
          <Link
            href="/"
            className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
              pathname === "/"
                ? "bg-amber-50 text-amber-800"
                : "text-stone-600 hover:bg-stone-100 hover:text-stone-900"
            }`}
          >
            Home
          </Link>
          <Link
            href="/menu"
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
              pathname.startsWith("/menu")
                ? "bg-saffron-500 text-white shadow-sm"
                : "text-stone-700 hover:bg-amber-50 hover:text-amber-800"
            }`}
          >
            <UtensilsCrossed className="h-4 w-4" />
            <span>Digital Menu</span>
          </Link>
          <Link
            href="/#reserve"
            className="rounded-lg px-3 py-2 text-sm font-medium text-stone-600 transition hover:bg-stone-100 hover:text-stone-900"
          >
            Book Table
          </Link>

          {currentCustomer ? (
            <div
              className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-xs font-semibold transition ${
                pathname.startsWith("/profile")
                  ? "border-saffron-500 bg-saffron-500 text-white"
                  : "border-amber-200 bg-amber-50 text-amber-900"
              }`}
            >
              <Link
                href="/profile"
                title="View Profile & Order History"
                className="inline-flex items-center gap-1.5 rounded px-1 py-0.5 hover:underline"
              >
                <UserCircle2
                  className={`h-4 w-4 ${
                    pathname.startsWith("/profile")
                      ? "text-white"
                      : "text-saffron-600"
                  }`}
                />
                <span className="max-w-24 truncate">
                  {currentCustomer.name.split(" ")[0]}
                </span>
              </Link>
              <button
                onClick={logoutCustomer}
                title="Logout"
                className={`ml-0.5 rounded p-0.5 ${
                  pathname.startsWith("/profile")
                    ? "text-white/90 hover:bg-saffron-600"
                    : "text-amber-700 hover:bg-amber-200/60"
                }`}
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="inline-flex items-center gap-1 rounded-lg border border-saffron-300 bg-saffron-50 px-3 py-2 text-xs font-bold text-saffron-800 transition hover:bg-saffron-100"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span>Login / Register</span>
            </Link>
          )}

          <Link
            href="/dashboard"
            className={`relative inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-medium transition ${
              pathname.startsWith("/dashboard")
                ? "border-stone-900 bg-stone-900 text-white"
                : "border-stone-200 bg-stone-50 text-stone-700 hover:border-stone-300 hover:bg-stone-100"
            }`}
          >
            <LayoutDashboard className="h-4 w-4" />
            <span>Staff POS</span>
            {activeTableCount > 0 && (
              <span className="ml-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-saffron-500 px-1 text-[10px] font-bold text-white">
                {activeTableCount}
              </span>
            )}
          </Link>
        </nav>

        {/* Mobile Compact Actions + Hamburger */}
        <div className="flex items-center gap-1.5 md:hidden">
          <Link
            href="/menu"
            onClick={() => setMobileOpen(false)}
            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold transition ${
              pathname.startsWith("/menu")
                ? "bg-saffron-500 text-white"
                : "bg-saffron-50 text-saffron-800 border border-saffron-200"
            }`}
          >
            <UtensilsCrossed className="h-3.5 w-3.5" />
            <span>Menu</span>
          </Link>

          {currentCustomer ? (
            <Link
              href="/profile"
              onClick={() => setMobileOpen(false)}
              className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1.5 text-xs font-bold ${
                pathname.startsWith("/profile")
                  ? "border-saffron-500 bg-saffron-500 text-white"
                  : "border-amber-200 bg-amber-50 text-amber-900"
              }`}
            >
              <UserCircle2 className="h-3.5 w-3.5" />
              <span className="max-w-16 truncate">
                {currentCustomer.name.split(" ")[0]}
              </span>
            </Link>
          ) : (
            <Link
              href="/login"
              onClick={() => setMobileOpen(false)}
              className="inline-flex items-center gap-1 rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1.5 text-xs font-bold text-stone-800"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span>Login</span>
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle Menu"
            className="relative inline-flex h-8 w-8 items-center justify-center rounded-lg border border-stone-200 bg-white text-stone-700"
          >
            {mobileOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <Menu className="h-4 w-4" />
            )}
            {activeTableCount > 0 && !mobileOpen && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-saffron-500 px-1 text-[9px] font-bold text-white">
                {activeTableCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Menu */}
      {mobileOpen && (
        <div className="border-t border-amber-100 bg-white px-4 py-3 shadow-lg md:hidden">
          <div className="grid gap-1.5">
            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold ${
                pathname === "/"
                  ? "bg-amber-50 text-amber-900"
                  : "text-stone-700 hover:bg-stone-50"
              }`}
            >
              <Home className="h-4 w-4 text-saffron-600" />
              Home
            </Link>
            <Link
              href="/menu"
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold ${
                pathname.startsWith("/menu")
                  ? "bg-saffron-500 text-white"
                  : "text-stone-700 hover:bg-stone-50"
              }`}
            >
              <UtensilsCrossed className="h-4 w-4" />
              Digital Menu &amp; Order
            </Link>
            <Link
              href="/#reserve"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold text-stone-700 hover:bg-stone-50"
            >
              <CalendarCheck className="h-4 w-4 text-saffron-600" />
              Book a Family Table
            </Link>
            {currentCustomer ? (
              <Link
                href="/profile"
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold ${
                  pathname.startsWith("/profile")
                    ? "bg-amber-50 text-amber-900"
                    : "text-stone-700 hover:bg-stone-50"
                }`}
              >
                <UserCircle2 className="h-4 w-4 text-saffron-600" />
                My Profile &amp; Order History
              </Link>
            ) : (
              <Link
                href="/login"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold text-stone-700 hover:bg-stone-50"
              >
                <LogIn className="h-4 w-4 text-saffron-600" />
                Customer Login / Register
              </Link>
            )}
            <Link
              href="/dashboard"
              onClick={() => setMobileOpen(false)}
              className={`flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-semibold ${
                pathname.startsWith("/dashboard")
                  ? "bg-stone-900 text-white"
                  : "bg-stone-100 text-stone-800"
              }`}
            >
              <span className="flex items-center gap-2.5">
                <LayoutDashboard className="h-4 w-4" />
                Staff POS &amp; Kitchen
              </span>
              {activeTableCount > 0 && (
                <span className="rounded-full bg-saffron-500 px-2 py-0.5 text-[10px] font-bold text-white">
                  {activeTableCount} Active
                </span>
              )}
            </Link>
            {currentCustomer && (
              <button
                type="button"
                onClick={() => {
                  logoutCustomer();
                  setMobileOpen(false);
                }}
                className="mt-1 flex items-center gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm font-semibold text-rose-700"
              >
                <LogOut className="h-4 w-4" />
                Logout ({currentCustomer.name.split(" ")[0]})
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
