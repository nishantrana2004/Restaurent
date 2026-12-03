"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  Clock,
  Flame,
  LogIn,
  Minus,
  Plus,
  QrCode,
  Receipt,
  Search,
  ShoppingBag,
  Sparkles,
  UserCheck,
  X,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { VegBadge } from "@/components/VegBadge";
import { useRestaurant } from "@/context/RestaurantContext";
import { MENU_CATEGORIES, type MenuItem, type OrderStatus } from "@/lib/types";

const STATUS_BADGE: Record<
  OrderStatus,
  { label: string; className: string }
> = {
  pending: {
    label: "Sent to Kitchen",
    className: "bg-amber-100 text-amber-800 border-amber-200",
  },
  preparing: {
    label: "Chef Preparing",
    className: "bg-orange-100 text-orange-800 border-orange-200",
  },
  ready: {
    label: "Ready to Serve",
    className: "bg-emerald-100 text-emerald-800 border-emerald-200",
  },
  served: {
    label: "Served",
    className: "bg-stone-100 text-stone-700 border-stone-200",
  },
  cancelled: {
    label: "Cancelled",
    className: "bg-rose-100 text-rose-700 border-rose-200",
  },
};

function MenuContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const {
    settings,
    tables,
    menu,
    orders,
    currentCustomer,
    draftOrder,
    setDraftOrder,
    placeOrder,
  } = useRestaurant();

  const urlTable = searchParams.get("table")?.toUpperCase() || "";
  const orderedParam = searchParams.get("ordered") || "";
  const [selectedTable, setSelectedTable] = useState<string>(urlTable || "T1");
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [dietFilter, setDietFilter] = useState<
    "all" | "veg" | "nonveg" | "special"
  >("all");
  const [cart, setCart] = useState<Record<number, number>>({});
  const [trackerOpen, setTrackerOpen] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [notes, setNotes] = useState("");
  const [orderError, setOrderError] = useState("");
  const [lastPlacedCode, setLastPlacedCode] = useState<string | null>(null);

  useEffect(() => {
    if (urlTable) {
      setSelectedTable(urlTable);
    }
  }, [urlTable]);

  useEffect(() => {
    if (orderedParam) {
      setLastPlacedCode(orderedParam);
      setTrackerOpen(true);
    }
  }, [orderedParam]);

  useEffect(() => {
    if (draftOrder && Object.keys(cart).length === 0) {
      setCart(draftOrder.items);
      if (draftOrder.notes) setNotes(draftOrder.notes);
      if (draftOrder.customerName) setCustomerName(draftOrder.customerName);
    }
  }, [draftOrder]);

  const availableMenu = useMemo(
    () => menu.filter((m) => m.is_available),
    [menu]
  );

  const filteredMenu = useMemo(() => {
    const q = search.trim().toLowerCase();
    return availableMenu.filter((item) => {
      if (activeCategory !== "All" && item.category !== activeCategory) {
        return false;
      }
      if (dietFilter === "veg" && !item.is_veg) return false;
      if (dietFilter === "nonveg" && item.is_veg) return false;
      if (dietFilter === "special" && !item.is_special) return false;
      if (
        q &&
        !item.name.toLowerCase().includes(q) &&
        !item.description.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [availableMenu, activeCategory, dietFilter, search]);

  const cartItems = useMemo(() => {
    return Object.entries(cart)
      .map(([idStr, qty]) => {
        const dish = menu.find((m) => m.id === Number(idStr));
        return dish && qty > 0 ? { dish, qty } : null;
      })
      .filter((x): x is { dish: MenuItem; qty: number } => x !== null);
  }, [cart, menu]);

  const cartCount = cartItems.reduce((s, x) => s + x.qty, 0);
  const cartSubtotal = cartItems.reduce(
    (s, x) => s + x.dish.price * x.qty,
    0
  );
  const cartGst =
    Math.round(((cartSubtotal * settings.gstPercent) / 100) * 100) / 100;
  const cartTotal = Math.round((cartSubtotal + cartGst) * 100) / 100;

  const tableActiveOrders = useMemo(
    () =>
      orders.filter(
        (o) =>
          o.table_id === selectedTable &&
          o.payment_status === "unpaid" &&
          o.status !== "cancelled"
      ),
    [orders, selectedTable]
  );

  const tableRunningTotal = tableActiveOrders.reduce(
    (sum, o) => sum + o.total,
    0
  );

  function updateQty(dishId: number, delta: number) {
    setCart((prev) => {
      const nextQty = (prev[dishId] ?? 0) + delta;
      if (nextQty <= 0) {
        const copy = { ...prev };
        delete copy[dishId];
        return copy;
      }
      return { ...prev, [dishId]: nextQty };
    });
  }

  function handlePlaceOrder() {
    if (cartItems.length === 0) return;
    setOrderError("");

    if (!notes.trim()) {
      setOrderError(
        "Cooking instructions / spice preference bharna zaroori hai (e.g. Medium spicy, Regular)."
      );
      return;
    }

    if (!currentCustomer) {
      setDraftOrder({
        tableId: selectedTable,
        items: cart,
        notes: notes.trim(),
        customerName: customerName.trim(),
      });
      router.push(
        `/login?redirect=/menu&table=${encodeURIComponent(
          selectedTable
        )}&autoOrder=1`
      );
      return;
    }

    const finalName = customerName.trim() || currentCustomer.name;
    if (!finalName) {
      setOrderError("Your Name bharna zaroori hai.");
      return;
    }

    const order = placeOrder({
      tableId: selectedTable,
      customerName: finalName,
      customerPhone: currentCustomer.phone,
      notes: notes.trim(),
      items: cartItems.map(({ dish, qty }) => ({
        menu_item_id: dish.id,
        name: dish.name,
        price: dish.price,
        quantity: qty,
        is_veg: dish.is_veg,
      })),
    });
    setCart({});
    setDraftOrder(null);
    setNotes("");
    setLastPlacedCode(order.order_code);
    setTrackerOpen(true);
  }

  return (
    <div className="min-h-screen pb-28">
      <Navbar />

      {/* Table Context Bar */}
      <div className="border-b border-amber-200 bg-amber-900 text-amber-50">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          <div className="flex items-center gap-2 text-xs sm:text-sm">
            <QrCode className="h-4 w-4 text-amber-300" />
            <span>Ordering for:</span>
            <select
              value={selectedTable}
              onChange={(e) => setSelectedTable(e.target.value)}
              className="rounded-lg border border-amber-500/40 bg-amber-950 px-2.5 py-1 text-xs font-bold text-white outline-none"
            >
              {tables.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.id} — {t.label} ({t.area})
                </option>
              ))}
              <option value="TAKEAWAY">TAKEAWAY / Parcel</option>
            </select>
          </div>

          {tableActiveOrders.length > 0 && (
            <button
              onClick={() => setTrackerOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-white/15 px-3 py-1 text-xs font-semibold text-white transition hover:bg-white/25"
            >
              <Receipt className="h-3.5 w-3.5 text-amber-300" />
              <span>
                {tableActiveOrders.length} Active Order(s) · {settings.currency}
                {tableRunningTotal.toFixed(0)}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Confirmation Banner */}
      {lastPlacedCode && (
        <div className="mx-auto mt-4 max-w-7xl px-4 sm:px-6">
          <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-emerald-600" />
              <span>
                Order <strong>{lastPlacedCode}</strong> sent to kitchen for{" "}
                <strong>{selectedTable}</strong>! Track live progress anytime.
              </span>
            </div>
            <button
              onClick={() => setLastPlacedCode(null)}
              className="text-emerald-700 hover:text-emerald-950"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Search & Filters */}
      <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-extrabold text-stone-900 sm:text-3xl">
              Digital Menu
            </h1>
            <p className="text-xs text-stone-500 sm:text-sm">
              Tap + Add on dishes to build your table order. Prices exclude{" "}
              {settings.gstPercent}% GST.
            </p>
          </div>

          <div className="relative w-full md:w-80">
            <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-stone-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search paneer, biryani, naan..."
              className="w-full rounded-xl border border-stone-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-saffron-500 focus:ring-2 focus:ring-saffron-200"
            />
          </div>
        </div>

        {/* Diet Filter Chips */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {(
            [
              ["all", "All Dishes"],
              ["veg", "Pure Veg"],
              ["nonveg", "Non-Veg"],
              ["special", "Chef Specials"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              onClick={() => setDietFilter(key)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                dietFilter === key
                  ? "border-stone-900 bg-stone-900 text-white"
                  : "border-stone-200 bg-white text-stone-700 hover:bg-stone-100"
              }`}
            >
              {key === "veg" && <VegBadge isVeg={true} />}
              {key === "nonveg" && <VegBadge isVeg={false} />}
              {key === "special" && <Sparkles className="h-3.5 w-3.5 text-amber-500" />}
              <span>{label}</span>
            </button>
          ))}
        </div>

        {/* Category Tabs */}
        <div className="mt-4 flex gap-2 overflow-x-auto pb-2">
          {["All", ...MENU_CATEGORIES].map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`shrink-0 rounded-xl px-4 py-2 text-xs font-bold transition sm:text-sm ${
                activeCategory === cat
                  ? "bg-saffron-500 text-white shadow-sm"
                  : "bg-white text-stone-600 border border-stone-200 hover:bg-amber-50"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Dish Grid */}
        {filteredMenu.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-dashed border-stone-300 bg-white p-10 text-center text-sm text-stone-500">
            No dishes match your filter. Try clearing your search or category.
          </div>
        ) : (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredMenu.map((dish) => {
              const qty = cart[dish.id] ?? 0;
              return (
                <div
                  key={dish.id}
                  className="flex flex-col justify-between rounded-2xl border border-amber-200/70 bg-white p-5 shadow-sm transition hover:shadow-md"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <VegBadge isVeg={dish.is_veg} />
                        <span className="text-[11px] font-semibold text-stone-500">
                          {dish.category}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {dish.is_special && (
                          <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                            SPECIAL
                          </span>
                        )}
                        <span
                          className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                            dish.spice_level === "Spicy"
                              ? "bg-rose-50 text-rose-700"
                              : dish.spice_level === "Sweet"
                              ? "bg-purple-50 text-purple-700"
                              : "bg-stone-100 text-stone-600"
                          }`}
                        >
                          {dish.spice_level === "Spicy" && (
                            <Flame className="h-3 w-3" />
                          )}
                          {dish.spice_level}
                        </span>
                      </div>
                    </div>

                    <h3 className="mt-3 text-base font-bold text-stone-900">
                      {dish.name}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-stone-600">
                      {dish.description}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-stone-100 pt-3">
                    <div>
                      <span className="text-lg font-extrabold text-stone-900">
                        {settings.currency}
                        {dish.price}
                      </span>
                      <span className="ml-2 inline-flex items-center gap-1 text-[11px] text-stone-400">
                        <Clock className="h-3 w-3" />
                        {dish.prep_time}m
                      </span>
                    </div>

                    {qty === 0 ? (
                      <button
                        onClick={() => updateQty(dish.id, 1)}
                        className="inline-flex items-center gap-1 rounded-xl border border-saffron-500 bg-saffron-50 px-4 py-2 text-xs font-bold text-saffron-700 transition hover:bg-saffron-500 hover:text-white"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Add
                      </button>
                    ) : (
                      <div className="inline-flex items-center gap-2 rounded-xl bg-saffron-500 px-2 py-1 text-white shadow-sm">
                        <button
                          onClick={() => updateQty(dish.id, -1)}
                          className="rounded-lg p-1 hover:bg-saffron-600"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-4 text-center text-xs font-bold">
                          {qty}
                        </span>
                        <button
                          onClick={() => updateQty(dish.id, 1)}
                          className="rounded-lg p-1 hover:bg-saffron-600"
                          aria-label="Increase quantity"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Floating Cart Bar */}
      {cartCount > 0 && (
        <div className="fixed bottom-4 left-0 right-0 z-30 mx-auto max-w-2xl px-4">
          <button
            onClick={() => setTrackerOpen(true)}
            className="flex w-full items-center justify-between rounded-2xl bg-stone-900 px-5 py-4 text-white shadow-2xl transition hover:bg-stone-800"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-saffron-500 font-bold">
                <ShoppingBag className="h-4 w-4" />
              </span>
              <div className="text-left">
                <p className="text-sm font-bold">
                  {cartCount} {cartCount === 1 ? "Item" : "Items"} ·{" "}
                  {settings.currency}
                  {cartTotal.toFixed(2)}
                </p>
                <p className="text-[11px] text-stone-300">
                  Table: {selectedTable} (incl. {settings.gstPercent}% GST)
                </p>
              </div>
            </div>
            <span className="rounded-xl bg-saffron-500 px-4 py-2 text-xs font-bold text-white">
              Review &amp; Order →
            </span>
          </button>
        </div>
      )}

      {/* Unified Table Order & Live Kitchen Modal */}
      {trackerOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="flex max-h-[88vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b px-5 py-4">
              <div>
                <h2 className="text-lg font-bold text-stone-900">
                  Live Orders — {selectedTable}
                </h2>
                <p className="text-xs text-stone-500">
                  Review your dishes, add more items, or send order to kitchen
                </p>
              </div>
              <button
                onClick={() => setTrackerOpen(false)}
                className="rounded-lg p-1.5 text-stone-500 hover:bg-stone-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto p-5">
              {lastPlacedCode && (
                <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-900">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                  <span>
                    Order <strong>{lastPlacedCode}</strong> sent to kitchen!
                    Chefs can see it live in Staff POS → Kitchen Display.
                  </span>
                </div>
              )}

              {/* Ready to Order Cart Section */}
              {cartItems.length > 0 && (
                <div className="rounded-xl border-2 border-saffron-400 bg-saffron-50/40 p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-saffron-700">
                      New Items (Ready to Order)
                    </span>
                    <span className="rounded-full bg-saffron-500 px-2.5 py-0.5 text-[10px] font-bold text-white">
                      {cartCount} {cartCount === 1 ? "item" : "items"}
                    </span>
                  </div>

                  <div className="mt-3 space-y-2.5">
                    {cartItems.map(({ dish, qty }) => (
                      <div
                        key={dish.id}
                        className="flex items-center justify-between gap-2 rounded-lg bg-white p-2.5 border border-amber-200/70"
                      >
                        <div className="flex items-start gap-2">
                          <div className="mt-0.5">
                            <VegBadge isVeg={dish.is_veg} />
                          </div>
                          <div>
                            <p className="text-xs font-bold text-stone-900">
                              {dish.name}
                            </p>
                            <p className="text-[11px] text-stone-500">
                              {settings.currency}
                              {dish.price} × {qty} ={" "}
                              <strong className="text-stone-800">
                                {settings.currency}
                                {dish.price * qty}
                              </strong>
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1 rounded-lg border border-stone-200 bg-stone-50 px-1 py-0.5">
                          <button
                            onClick={() => updateQty(dish.id, -1)}
                            className="rounded p-1 hover:bg-stone-200"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="min-w-4 text-center text-xs font-bold">
                            {qty}
                          </span>
                          <button
                            onClick={() => updateQty(dish.id, 1)}
                            className="rounded p-1 hover:bg-stone-200"
                            aria-label="Increase quantity"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-3 grid gap-2 sm:grid-cols-2">
                    <input
                      required
                      type="text"
                      value={customerName || currentCustomer?.name || ""}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Your Name *"
                      className="w-full rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs outline-none focus:border-saffron-500"
                    />
                    <input
                      required
                      type="text"
                      value={notes}
                      onChange={(e) => {
                        setNotes(e.target.value);
                        if (orderError) setOrderError("");
                      }}
                      placeholder="Cooking instructions * (e.g. Medium spicy)"
                      className="w-full rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs outline-none focus:border-saffron-500"
                    />
                  </div>

                  {orderError && (
                    <p className="mt-2 rounded-lg bg-rose-50 px-2.5 py-1.5 text-[11px] font-semibold text-rose-700">
                      {orderError}
                    </p>
                  )}

                  {currentCustomer ? (
                    <div className="mt-2.5 flex items-center gap-1.5 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-800">
                      <UserCheck className="h-3.5 w-3.5 text-emerald-600" />
                      <span>
                        Ordering as {currentCustomer.name} (
                        {currentCustomer.phone})
                      </span>
                    </div>
                  ) : (
                    <div className="mt-2.5 flex items-center justify-between gap-2 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-[11px] font-semibold text-amber-900">
                      <span className="flex items-center gap-1.5">
                        <LogIn className="h-3.5 w-3.5 text-saffron-600" />
                        Order bhejne se pehle Login ya Register zaroori hai.
                      </span>
                      <Link
                        href={`/login?redirect=/menu&table=${encodeURIComponent(
                          selectedTable
                        )}&autoOrder=1`}
                        onClick={() =>
                          setDraftOrder({
                            tableId: selectedTable,
                            items: cart,
                            notes,
                            customerName,
                          })
                        }
                        className="shrink-0 font-bold text-saffron-700 underline hover:text-saffron-900"
                      >
                        Login Page →
                      </Link>
                    </div>
                  )}

                  <div className="mt-3 flex justify-between border-t border-amber-200/70 pt-2 text-xs font-bold text-stone-900">
                    <span>
                      New Order Total (incl. {settings.gstPercent}% GST)
                    </span>
                    <span>
                      {settings.currency}
                      {cartTotal.toFixed(2)}
                    </span>
                  </div>
                </div>
              )}

              {/* Already Sent KOTs */}
              {tableActiveOrders.length === 0 && cartItems.length === 0 ? (
                <p className="py-8 text-center text-sm text-stone-500">
                  No items selected or active orders for {selectedTable}. Click
                  &ldquo;Add More Items&rdquo; to pick dishes.
                </p>
              ) : (
                tableActiveOrders.map((ord) => {
                  const badge = STATUS_BADGE[ord.status];
                  return (
                    <div
                      key={ord.id}
                      className="rounded-xl border border-stone-200 p-4"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-stone-900">
                          {ord.order_code}
                        </span>
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${badge.className}`}
                        >
                          {badge.label}
                        </span>
                      </div>
                      <ul className="mt-2.5 space-y-1 text-xs text-stone-700">
                        {ord.items.map((it, idx) => (
                          <li key={idx} className="flex justify-between">
                            <span>
                              {it.quantity}× {it.name}
                            </span>
                            <span>
                              {settings.currency}
                              {it.price * it.quantity}
                            </span>
                          </li>
                        ))}
                      </ul>
                      {ord.notes && (
                        <p className="mt-2 rounded bg-amber-50 px-2.5 py-1 text-[11px] text-amber-800">
                          Note: {ord.notes}
                        </p>
                      )}
                      <div className="mt-2.5 flex justify-between border-t pt-2 text-xs font-bold text-stone-900">
                        <span>Order Total (incl. GST)</span>
                        <span>
                          {settings.currency}
                          {ord.total.toFixed(2)}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t bg-stone-50 px-5 py-4">
              <div>
                <p className="text-xs text-stone-500">Current Table Bill</p>
                <p className="text-lg font-extrabold text-stone-900">
                  {settings.currency}
                  {(
                    tableRunningTotal + (cartItems.length > 0 ? cartTotal : 0)
                  ).toFixed(2)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setTrackerOpen(false)}
                  className="rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-xs font-bold text-stone-900 transition hover:bg-stone-100"
                >
                  + Add Items
                </button>
                <button
                  onClick={handlePlaceOrder}
                  disabled={cartItems.length === 0}
                  className="rounded-xl bg-saffron-500 px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-saffron-600 disabled:cursor-not-allowed disabled:bg-stone-300 disabled:text-stone-500"
                >
                  {cartItems.length > 0
                    ? currentCustomer
                      ? "Order (Send to Kitchen)"
                      : "Order (Login Required)"
                    : "Order Sent ✓"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function MenuPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center text-sm text-stone-500">
          Loading Digital Menu...
        </div>
      }
    >
      <MenuContent />
    </Suspense>
  );
}
