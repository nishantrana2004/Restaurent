"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChefHat,
  LayoutDashboard,
  LogIn,
  LogOut,
  UserCircle2,
  UtensilsCrossed,
} from "lucide-react";
import { useRestaurant } from "@/context/RestaurantContext";

export function Navbar() {
  const pathname = usePathname();
  const { settings, orders, tables, currentCustomer, logoutCustomer } =
    useRestaurant();

  // Count distinct tables (plus takeaway if active) with active/unpaid orders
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
    <header className="no-print sticky top-0 z-40 border-b border-amber-200/70 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-saffron-500 to-amber-700 text-white shadow-sm">
            <ChefHat className="h-5 w-5" />
          </span>
          <div>
            <span className="block text-lg font-bold tracking-tight text-stone-900 leading-none">
              {settings.restaurantName}
            </span>
            <span className="text-[11px] font-medium text-amber-700">
              Family Dining &amp; Kitchen
            </span>
          </div>
        </Link>

        <nav className="flex items-center gap-1 sm:gap-2">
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
            className="hidden rounded-lg px-3 py-2 text-sm font-medium text-stone-600 transition hover:bg-stone-100 hover:text-stone-900 sm:inline-block"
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
                <span className="max-w-20 truncate">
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
              <span className="hidden sm:inline">Login / Register</span>
              <span className="sm:hidden">Login</span>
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
            <span className="hidden sm:inline">Staff POS</span>
            {activeTableCount > 0 && (
              <span className="ml-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-saffron-500 px-1 text-[10px] font-bold text-white">
                {activeTableCount}
              </span>
            )}
          </Link>
        </nav>
      </div>
    </header>
  );
}
