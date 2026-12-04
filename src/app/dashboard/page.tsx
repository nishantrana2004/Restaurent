"use client";

import { useMemo, useState } from "react";
import {
  BarChart3,
  CalendarCheck,
  ChefHat,
  Clock,
  Lock,
  Plus,
  QrCode,
  Receipt,
  RotateCcw,
  Settings,
  ShoppingBag,
  Trash2,
  UtensilsCrossed,
  X,
} from "lucide-react";
import { BackToHome } from "@/components/BackToHome";
import { Navbar } from "@/components/Navbar";
import { VegBadge } from "@/components/VegBadge";
import { MenuManagerTab } from "@/components/dashboard/MenuManagerTab";
import { QrCodesTab } from "@/components/dashboard/QrCodesTab";
import { ReceiptModal } from "@/components/dashboard/ReceiptModal";
import { useRestaurant } from "@/context/RestaurantContext";
import type { OrderStatus, TableStatus } from "@/lib/types";

type DashTab =
  | "tables"
  | "kitchen"
  | "menu"
  | "qr"
  | "reservations"
  | "settings";

const TABLE_STYLE: Record<
  TableStatus,
  { badge: string; card: string; label: string }
> = {
  available: {
    badge: "bg-emerald-100 text-emerald-800",
    card: "border-emerald-200 bg-white",
    label: "Available",
  },
  occupied: {
    badge: "bg-amber-100 text-amber-900",
    card: "border-saffron-400 bg-amber-50/40",
    label: "Occupied",
  },
  reserved: {
    badge: "bg-indigo-100 text-indigo-800",
    card: "border-indigo-200 bg-indigo-50/30",
    label: "Reserved",
  },
  billing: {
    badge: "bg-rose-100 text-rose-800",
    card: "border-rose-300 bg-rose-50/30",
    label: "Billing",
  },
};

export default function DashboardPage() {
  const {
    settings,
    tables,
    menu,
    orders,
    reservations,
    placeOrder,
    updateOrderStatus,
    updateTableStatus,
    addTable,
    deleteTable,
    updateReservation,
    deleteReservation,
    updateSettings,
    clearAllOrdersHistory,
    resetDemoData,
  } = useRestaurant();

  const [unlocked, setUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState("");
  const [pinError, setPinError] = useState("");
  const [activeTab, setActiveTab] = useState<DashTab>("tables");
  const [kitchenFilter, setKitchenFilter] = useState<
    "all" | "active" | "cancelled" | "served"
  >("all");

  // Modals
  const [billTableId, setBillTableId] = useState<string | null>(null);
  const [posTableId, setPosTableId] = useState<string | null>(null);
  const [posCart, setPosCart] = useState<Record<number, number>>({});
  const [posNotes, setPosNotes] = useState("");

  // Settings form state
  const [newTableLabel, setNewTableLabel] = useState("");
  const [newTableCapacity, setNewTableCapacity] = useState(4);
  const [newTableArea, setNewTableArea] = useState("Main Hall");
  const [savedMsg, setSavedMsg] = useState("");

  const unpaidOrders = useMemo(
    () =>
      orders.filter(
        (o) => o.payment_status === "unpaid" && o.status !== "cancelled"
      ),
    [orders]
  );

  const paidOrders = useMemo(
    () => orders.filter((o) => o.payment_status === "paid"),
    [orders]
  );

  const kitchenOrders = useMemo(
    () =>
      orders.filter(
        (o) =>
          o.status === "pending" ||
          o.status === "preparing" ||
          o.status === "ready"
      ),
    [orders]
  );

  const cancelledKitchenOrders = useMemo(
    () => orders.filter((o) => o.status === "cancelled"),
    [orders]
  );

  const servedKitchenOrders = useMemo(
    () => orders.filter((o) => o.status === "served"),
    [orders]
  );

  const visibleKitchenOrders = useMemo(() => {
    if (kitchenFilter === "active") return kitchenOrders;
    if (kitchenFilter === "cancelled") return cancelledKitchenOrders;
    if (kitchenFilter === "served") return servedKitchenOrders;
    return orders;
  }, [
    kitchenFilter,
    orders,
    kitchenOrders,
    cancelledKitchenOrders,
    servedKitchenOrders,
  ]);

  const activeOrderTableCount = useMemo(() => {
    const keys = new Set(
      unpaidOrders
        .filter(
          (o) =>
            o.table_id === "TAKEAWAY" || tables.some((t) => t.id === o.table_id)
        )
        .map((o) => o.table_id)
    );
    return keys.size;
  }, [unpaidOrders, tables]);

  const updatedTableIds = useMemo(() => {
    const counts = new Map<string, number>();
    for (const o of unpaidOrders) {
      counts.set(o.table_id, (counts.get(o.table_id) ?? 0) + 1);
    }
    return Array.from(counts.entries())
      .filter(([, cnt]) => cnt > 1)
      .map(([id]) => id);
  }, [unpaidOrders]);

  const todayRevenue = useMemo(
    () => paidOrders.reduce((s, o) => s + o.total, 0),
    [paidOrders]
  );

  const unpaidRunningTotal = useMemo(
    () => unpaidOrders.reduce((s, o) => s + o.total, 0),
    [unpaidOrders]
  );

  function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    if (pinInput === settings.staffPin) {
      setUnlocked(true);
      setPinError("");
    } else {
      setPinError("Incorrect PIN. Default demo PIN is 1234.");
    }
  }

  function handlePosSubmit() {
    if (!posTableId) return;
    const items = Object.entries(posCart)
      .filter(([, q]) => q > 0)
      .map(([idStr, quantity]) => {
        const dish = menu.find((m) => m.id === Number(idStr))!;
        return {
          menu_item_id: dish.id,
          name: dish.name,
          price: dish.price,
          quantity,
          is_veg: dish.is_veg,
        };
      });
    if (items.length === 0) return;
    placeOrder({ tableId: posTableId, notes: posNotes, items });
    setPosCart({});
    setPosNotes("");
    setPosTableId(null);
  }

  function handleAddTable(e: React.FormEvent) {
    e.preventDefault();
    const nextNum =
      tables.reduce((max, t) => {
        const n = parseInt(t.id.replace(/\D/g, ""), 10) || 0;
        return Math.max(max, n);
      }, 0) + 1;
    const id = `T${nextNum}`;
    addTable({
      id,
      label: newTableLabel.trim() || `Table ${nextNum}`,
      capacity: newTableCapacity,
      area: newTableArea,
    });
    setNewTableLabel("");
  }

  if (!unlocked) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <div className="mx-auto flex max-w-md flex-col px-4 pt-6 pb-20">
          <BackToHome currentLabel="Staff POS Login" />
          <form
            onSubmit={handleLogin}
            className="mt-6 w-full rounded-2xl border border-amber-200 bg-white p-7 shadow-sm"
          >
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-stone-900 text-amber-300">
              <Lock className="h-5 w-5" />
            </div>
            <h1 className="mt-4 text-center text-xl font-extrabold text-stone-900">
              Staff &amp; Kitchen POS Login
            </h1>
            <p className="mt-1 text-center text-xs text-stone-500">
              Enter your 4-digit staff PIN (Demo PIN: <strong>1234</strong>)
            </p>

            <input
              type="password"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              placeholder="Enter PIN (1234)"
              className="mt-5 w-full rounded-xl border border-stone-200 px-4 py-3 text-center text-lg font-bold tracking-widest outline-none focus:border-saffron-500 focus:ring-2 focus:ring-saffron-200"
            />
            {pinError && (
              <p className="mt-2 text-center text-xs font-medium text-rose-600">
                {pinError}
              </p>
            )}

            <button
              type="submit"
              className="mt-4 w-full rounded-xl bg-stone-900 py-3 text-sm font-bold text-white transition hover:bg-stone-800"
            >
              Unlock Dashboard
            </button>
            <button
              type="button"
              onClick={() => setUnlocked(true)}
              className="mt-2.5 w-full rounded-xl border border-amber-200 bg-amber-50 py-2.5 text-xs font-bold text-amber-900 transition hover:bg-amber-100"
            >
              Quick Demo Access (Skip PIN)
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-16">
      <Navbar />

      <div className="mx-auto max-w-7xl px-3 pt-4 sm:px-6 sm:pt-6">
        <BackToHome currentLabel="Staff POS" />
        {/* Top Metrics Bar */}
        <div className="no-print grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4">
          <div className="rounded-2xl border border-amber-200/70 bg-white p-4 shadow-xs">
            <p className="text-xs font-semibold text-stone-500">
              Active Order Tables
            </p>
            <p className="mt-1 text-2xl font-extrabold text-stone-900">
              {activeOrderTableCount} / {tables.length}
            </p>
          </div>
          <div className="rounded-2xl border border-amber-200/70 bg-white p-4 shadow-xs">
            <p className="text-xs font-semibold text-stone-500">
              Kitchen Active KOTs
            </p>
            <div className="mt-1 flex items-baseline gap-2">
              <p className="text-2xl font-extrabold text-saffron-600">
                {kitchenOrders.length}
              </p>
              {updatedTableIds.length > 0 && (
                <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900">
                  {updatedTableIds.length} Updated Table
                </span>
              )}
            </div>
          </div>
          <div className="rounded-2xl border border-amber-200/70 bg-white p-4 shadow-xs">
            <p className="text-xs font-semibold text-stone-500">
              Open Table Bills
            </p>
            <p className="mt-1 text-2xl font-extrabold text-stone-900">
              {settings.currency}
              {unpaidRunningTotal.toFixed(0)}
            </p>
          </div>
          <div className="rounded-2xl border border-amber-200/70 bg-white p-4 shadow-xs">
            <p className="text-xs font-semibold text-stone-500">
              Settled Sales Today
            </p>
            <p className="mt-1 text-2xl font-extrabold text-emerald-700">
              {settings.currency}
              {todayRevenue.toFixed(0)}
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="no-print mt-5 flex gap-2 overflow-x-auto border-b border-stone-200 pb-3">
          {(
            [
              ["tables", `Tables & POS (${activeOrderTableCount})`, UtensilsCrossed],
              [
                "kitchen",
                `Kitchen & History (${orders.length})`,
                ChefHat,
              ],
              ["menu", "Menu Manager", ShoppingBag],
              ["qr", "Table QR Codes", QrCode],
              ["reservations", "Reservations & Sales", BarChart3],
              ["settings", "Settings", Settings],
            ] as const
          ).map(([id, label, Icon]) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition sm:text-sm ${activeTab === id
                ? "bg-stone-900 text-white shadow-sm"
                : "bg-white text-stone-600 border border-stone-200 hover:bg-stone-100"
                }`}
            >
              <Icon className="h-4 w-4" />
              <span>{label}</span>
            </button>
          ))}
        </div>

        {/* TAB 1: TABLES & POS */}
        <div className="mt-6">
          {activeTab === "tables" && (
            <div>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold text-stone-900">
                    Floor &amp; Table Billing
                  </h2>
                  <p className="text-xs text-stone-500">
                    Take waiter orders, monitor active tables, and print GST
                    bills.
                  </p>
                </div>
                <button
                  onClick={() => {
                    setPosTableId("TAKEAWAY");
                    setPosCart({});
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-saffron-500 px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-saffron-600"
                >
                  <Plus className="h-4 w-4" />
                  New Takeaway Order
                </button>
              </div>

              {updatedTableIds.length > 0 && (
                <div className="mb-4 flex flex-wrap items-center gap-2 rounded-xl border border-saffron-300 bg-saffron-50 px-4 py-2.5 text-xs font-semibold text-saffron-900">
                  <span className="rounded-full bg-saffron-500 px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                    Updated
                  </span>
                  <span>
                    New items added after initial order on:{" "}
                    <strong>{updatedTableIds.join(", ")}</strong>
                  </span>
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {tables.map((t) => {
                  const tableOrders = unpaidOrders
                    .filter((o) => o.table_id === t.id)
                    .sort((a, b) => b.id - a.id);
                  const total = tableOrders.reduce((s, o) => s + o.total, 0);
                  const isUpdated = tableOrders.length > 1;
                  const latestOrder = tableOrders[0];
                  const style = TABLE_STYLE[t.status];

                  // Consolidate items across all unpaid KOTs for this table
                  const mergedItems: Array<{
                    name: string;
                    quantity: number;
                    isNew: boolean;
                  }> = [];
                  for (const ord of tableOrders) {
                    const isLatestKot = isUpdated && ord.id === latestOrder.id;
                    for (const it of ord.items) {
                      const existing = mergedItems.find(
                        (m) => m.name === it.name && m.isNew === isLatestKot
                      );
                      if (existing) {
                        existing.quantity += it.quantity;
                      } else {
                        mergedItems.push({
                          name: it.name,
                          quantity: it.quantity,
                          isNew: isLatestKot,
                        });
                      }
                    }
                  }

                  return (
                    <div
                      key={t.id}
                      className={`flex flex-col justify-between rounded-2xl border p-4 shadow-xs transition ${isUpdated
                        ? "border-2 border-saffron-500 bg-saffron-50/40"
                        : style.card
                        }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-base font-extrabold text-stone-900">
                            {t.label}{" "}
                            <span className="text-xs font-semibold text-stone-500">
                              ({t.id})
                            </span>
                          </span>
                          <div className="flex items-center gap-1">
                            {isUpdated && (
                              <span className="rounded-full bg-saffron-500 px-2 py-0.5 text-[10px] font-bold text-white">
                                UPDATED
                              </span>
                            )}
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${style.badge}`}
                            >
                              {style.label}
                            </span>
                          </div>
                        </div>
                        <p className="mt-1 text-xs text-stone-500">
                          {t.area} · {t.capacity} Seats
                        </p>

                        {tableOrders.length > 0 ? (
                          <div className="mt-3 rounded-xl border border-amber-200/80 bg-white/95 p-2.5">
                            <div className="flex items-center justify-between text-[11px] font-semibold text-stone-600">
                              <span>
                                {isUpdated
                                  ? `Updated Order (${tableOrders.length} KOTs)`
                                  : latestOrder.order_code}
                              </span>
                              <span className="text-[10px] text-stone-400">
                                {latestOrder.order_code}
                              </span>
                            </div>

                            <ul className="mt-2 max-h-28 space-y-1 overflow-y-auto border-y border-stone-100 py-1.5 text-[11px] text-stone-800">
                              {mergedItems.map((it, idx) => (
                                <li
                                  key={idx}
                                  className="flex items-center justify-between gap-1.5"
                                >
                                  <span className="truncate font-medium">
                                    {it.quantity}× {it.name}
                                  </span>
                                  {it.isNew && (
                                    <span className="shrink-0 rounded bg-saffron-100 px-1.5 py-0.5 text-[9px] font-extrabold text-saffron-800">
                                      +Added
                                    </span>
                                  )}
                                </li>
                              ))}
                            </ul>

                            <div className="mt-1.5 flex items-center justify-between">
                              <span className="text-[10px] font-medium text-stone-500">
                                Total Bill
                              </span>
                              <span className="text-base font-extrabold text-stone-900">
                                {settings.currency}
                                {total.toFixed(2)}
                              </span>
                            </div>
                          </div>
                        ) : (
                          <div className="mt-3 rounded-xl bg-stone-50 p-2.5 text-xs text-stone-400">
                            No active bill
                          </div>
                        )}
                      </div>

                      <div className="mt-4 flex gap-2">
                        <button
                          onClick={() => {
                            setPosTableId(t.id);
                            setPosCart({});
                          }}
                          className="flex-1 rounded-xl border border-stone-200 bg-white py-2 text-xs font-bold text-stone-800 hover:bg-stone-100"
                        >
                          + Add Order
                        </button>
                        {tableOrders.length > 0 ? (
                          <button
                            onClick={() => setBillTableId(t.id)}
                            className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl bg-stone-900 py-2 text-xs font-bold text-white hover:bg-stone-800"
                          >
                            <Receipt className="h-3.5 w-3.5" />
                            Bill
                          </button>
                        ) : (
                          <select
                            value={t.status}
                            onChange={(e) =>
                              updateTableStatus(
                                t.id,
                                e.target.value as TableStatus
                              )
                            }
                            className="rounded-xl border border-stone-200 bg-white px-2 py-2 text-[11px] font-semibold text-stone-600 outline-none"
                          >
                            <option value="available">Available</option>
                            <option value="reserved">Reserved</option>
                            <option value="occupied">Occupied</option>
                          </select>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Takeaway Unpaid Orders */}
              {unpaidOrders.some((o) => o.table_id === "TAKEAWAY") && (
                <div className="mt-8 rounded-2xl border border-amber-200 bg-white p-5">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-stone-900">
                      Active Takeaway / Parcel Bills
                    </h3>
                    <button
                      onClick={() => setBillTableId("TAKEAWAY")}
                      className="rounded-xl bg-stone-900 px-4 py-2 text-xs font-bold text-white"
                    >
                      Settle Takeaway Bill
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: KITCHEN DISPLAY (KOT) & HISTORY */}
          {activeTab === "kitchen" && (
            <div>
              <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold text-stone-900">
                    Kitchen Display &amp; Order History
                  </h2>
                  <p className="text-xs text-stone-500">
                    Live tickets &amp; full kitchen history (including cancelled
                    orders updated live).
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {(
                    [
                      ["all", `All (${orders.length})`],
                      ["active", `Active (${kitchenOrders.length})`],
                      [
                        "cancelled",
                        `Cancelled (${cancelledKitchenOrders.length})`,
                      ],
                      ["served", `Served (${servedKitchenOrders.length})`],
                    ] as const
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setKitchenFilter(key)}
                      className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition ${kitchenFilter === key
                        ? key === "cancelled"
                          ? "border-rose-600 bg-rose-600 text-white"
                          : "border-stone-900 bg-stone-900 text-white"
                        : "border-stone-200 bg-white text-stone-700 hover:bg-stone-100"
                        }`}
                    >
                      {label}
                    </button>
                  ))}
                  {orders.length > 0 && (
                    <button
                      type="button"
                      onClick={clearAllOrdersHistory}
                      className="inline-flex items-center gap-1 rounded-xl border border-rose-300 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700 transition hover:bg-rose-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Clear All History
                    </button>
                  )}
                </div>
              </div>

              {cancelledKitchenOrders.length > 0 && (
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-rose-300 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-900">
                  <span>
                    ⚠{" "}
                    <strong>
                      {cancelledKitchenOrders.length} Cancelled Order(s)
                    </strong>{" "}
                    in Kitchen History — please check red tickets before
                    cooking!
                  </span>
                </div>
              )}

              {visibleKitchenOrders.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-12 text-center text-sm text-stone-500">
                  No orders in this kitchen view yet.
                </div>
              ) : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {visibleKitchenOrders.map((ord) => {
                    const sameTableUnpaid = unpaidOrders.filter(
                      (u) => u.table_id === ord.table_id
                    );
                    const earliestOnTableId = sameTableUnpaid.reduce(
                      (min, u) => Math.min(min, u.id),
                      Infinity
                    );
                    const isTableAddon =
                      ord.status !== "cancelled" &&
                      (ord.is_addon ||
                        (sameTableUnpaid.length > 1 &&
                          ord.id !== earliestOnTableId));
                    const isCancelled = ord.status === "cancelled";
                    const isServed = ord.status === "served";

                    return (
                      <div
                        key={ord.id}
                        className={`flex flex-col justify-between rounded-2xl border-2 p-5 shadow-sm ${isCancelled
                          ? "border-rose-400 bg-rose-50/40"
                          : isServed
                            ? "border-stone-200 bg-stone-50/70"
                            : ord.status === "pending"
                              ? "border-amber-400 bg-white"
                              : ord.status === "preparing"
                                ? "border-saffron-500 bg-white"
                                : "border-emerald-500 bg-white"
                          }`}
                      >
                        <div>
                          {isCancelled && (
                            <div className="mb-2.5 rounded-lg bg-rose-600 px-2.5 py-1.5 text-[11px] font-extrabold text-white">
                              {ord.cancelled_by === "staff"
                                ? "CANCEL BY STAFF"
                                : "CANCEL BY USER"}{" "}
                              · STOP COOKING
                            </div>
                          )}
                          {isTableAddon && (
                            <div className="mb-2.5 rounded-lg bg-saffron-100 px-2.5 py-1 text-[11px] font-extrabold text-saffron-900">
                              UPDATED ORDER · +Added Items for {ord.table_id}
                            </div>
                          )}
                          <div className="flex items-center justify-between">
                            <div>
                              <span className="text-xs font-bold text-stone-500">
                                {ord.order_code}
                              </span>
                              <h3 className="text-lg font-extrabold text-stone-900">
                                {ord.table_id}
                                {ord.customer_name
                                  ? ` · ${ord.customer_name}`
                                  : ""}
                              </h3>
                            </div>
                            <span
                              className={`rounded-full px-2.5 py-1 text-[11px] font-bold uppercase ${isCancelled
                                ? "bg-rose-100 text-rose-800"
                                : isServed
                                  ? "bg-stone-200 text-stone-700"
                                  : ord.status === "pending"
                                    ? "bg-amber-100 text-amber-800"
                                    : ord.status === "preparing"
                                      ? "bg-orange-100 text-orange-800"
                                      : "bg-emerald-100 text-emerald-800"
                                }`}
                            >
                              {ord.status}
                            </span>
                          </div>

                          <p className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-stone-400">
                            <Clock className="h-3 w-3" />
                            <span>
                              Ordered:{" "}
                              {new Date(ord.created_at).toLocaleTimeString([], {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </span>
                            {ord.updated_at && (
                              <span>
                                · Updated:{" "}
                                {new Date(ord.updated_at).toLocaleTimeString([], {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}
                              </span>
                            )}
                          </p>

                          <ul className="mt-3 divide-y divide-stone-100 border-t pt-2">
                            {ord.items.map((it, idx) => (
                              <li
                                key={idx}
                                className="flex items-center justify-between py-1.5 text-sm"
                              >
                                <div className="flex items-center gap-2">
                                  <VegBadge isVeg={it.is_veg} />
                                  <span
                                    className={`font-semibold ${isCancelled
                                      ? "line-through text-stone-400"
                                      : "text-stone-800"
                                      }`}
                                  >
                                    {it.name}
                                  </span>
                                </div>
                                <span
                                  className={`rounded-md px-2 py-0.5 text-xs font-extrabold ${isCancelled
                                    ? "bg-rose-100 text-rose-700 line-through"
                                    : "bg-stone-100 text-stone-900"
                                    }`}
                                >
                                  ×{it.quantity}
                                </span>
                              </li>
                            ))}
                          </ul>

                          {ord.notes && (
                            <div className="mt-3 rounded-xl bg-amber-50 p-2.5 text-xs font-medium text-amber-900">
                              Note: {ord.notes}
                            </div>
                          )}
                        </div>

                        {!isCancelled && !isServed ? (
                          <div className="mt-4 flex gap-2 border-t pt-3">
                            {ord.status === "pending" && (
                              <button
                                onClick={() =>
                                  updateOrderStatus(ord.id, "preparing", "staff")
                                }
                                className="flex-1 rounded-xl bg-saffron-500 py-2.5 text-xs font-bold text-white hover:bg-saffron-600"
                              >
                                Start Preparing
                              </button>
                            )}
                            {ord.status === "preparing" && (
                              <button
                                onClick={() =>
                                  updateOrderStatus(ord.id, "ready", "staff")
                                }
                                className="flex-1 rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white hover:bg-emerald-700"
                              >
                                Mark Ready
                              </button>
                            )}
                            {ord.status === "ready" && (
                              <button
                                onClick={() =>
                                  updateOrderStatus(ord.id, "served", "staff")
                                }
                                className="flex-1 rounded-xl bg-stone-900 py-2.5 text-xs font-bold text-white hover:bg-stone-800"
                              >
                                Mark Served
                              </button>
                            )}
                            <button
                              onClick={() =>
                                updateOrderStatus(
                                  ord.id,
                                  "cancelled" as OrderStatus,
                                  "staff"
                                )
                              }
                              className="rounded-xl border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <div className="mt-4 flex items-center justify-between border-t pt-3 text-[11px] font-semibold text-stone-500">
                            <span>
                              {isCancelled
                                ? ord.cancelled_by === "staff"
                                  ? "Cancel by Staff (not billed)"
                                  : "Cancel by User (not billed)"
                                : `Completed · ${ord.payment_status === "paid"
                                  ? `Paid (${ord.payment_method || "Cash"})`
                                  : "Bill Open"
                                }`}
                            </span>
                            <span>
                              {settings.currency}
                              {ord.total.toFixed(2)}
                            </span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: MENU MANAGER */}
          {activeTab === "menu" && <MenuManagerTab />}

          {/* TAB 4: QR CODES */}
          {activeTab === "qr" && <QrCodesTab />}

          {/* TAB 5: RESERVATIONS & SALES */}
          {activeTab === "reservations" && (
            <div className="grid gap-6 lg:grid-cols-12">
              <div className="rounded-2xl border border-amber-200 bg-white p-5 shadow-sm lg:col-span-7">
                <div className="flex items-center gap-2 border-b pb-3">
                  <CalendarCheck className="h-5 w-5 text-saffron-600" />
                  <h3 className="text-base font-bold text-stone-900">
                    Table Reservations ({reservations.length})
                  </h3>
                </div>
                <div className="mt-3 divide-y divide-stone-100">
                  {reservations.length === 0 ? (
                    <p className="py-6 text-center text-xs text-stone-500">
                      No reservations yet.
                    </p>
                  ) : (
                    reservations.map((r) => (
                      <div
                        key={r.id}
                        className="flex flex-wrap items-center justify-between gap-3 py-3"
                      >
                        <div>
                          <p className="text-sm font-bold text-stone-900">
                            {r.customer_name}{" "}
                            <span className="text-xs font-normal text-stone-500">
                              ({r.guests} Guests · {r.phone})
                            </span>
                          </p>
                          <p className="text-xs text-stone-500">
                            {r.date} at {r.time}
                            {r.notes ? ` · "${r.notes}"` : ""}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <select
                            value={r.table_id}
                            onChange={(e) =>
                              updateReservation(r.id, {
                                table_id: e.target.value,
                              })
                            }
                            className="rounded-lg border border-stone-200 px-2 py-1 text-xs"
                          >
                            <option value="">Assign Table</option>
                            {tables.map((t) => (
                              <option key={t.id} value={t.id}>
                                {t.id} ({t.capacity}p)
                              </option>
                            ))}
                          </select>
                          <select
                            value={r.status}
                            onChange={(e) =>
                              updateReservation(r.id, {
                                status: e.target.value as typeof r.status,
                              })
                            }
                            className="rounded-lg border border-stone-200 bg-stone-50 px-2 py-1 text-xs font-semibold"
                          >
                            <option value="pending">Pending</option>
                            <option value="confirmed">Confirmed</option>
                            <option value="seated">Seated</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                          <button
                            onClick={() => deleteReservation(r.id)}
                            className="rounded-lg p-1 text-stone-400 hover:text-rose-600"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="rounded-2xl border border-amber-200 bg-white p-5 shadow-sm lg:col-span-5">
                <h3 className="border-b pb-3 text-base font-bold text-stone-900">
                  Recent Settled Bills ({paidOrders.length})
                </h3>
                <div className="mt-3 divide-y divide-stone-100">
                  {paidOrders.length === 0 ? (
                    <p className="py-6 text-center text-xs text-stone-500">
                      Settle a table bill to see sales history here.
                    </p>
                  ) : (
                    paidOrders.slice(0, 10).map((ord) => (
                      <div
                        key={ord.id}
                        className="flex items-center justify-between py-2.5 text-xs"
                      >
                        <div>
                          <p className="font-bold text-stone-900">
                            {ord.order_code} · {ord.table_id}
                          </p>
                          <p className="text-stone-500">
                            Paid via {ord.payment_method || "Cash"}
                          </p>
                        </div>
                        <span className="text-sm font-extrabold text-emerald-700">
                          {settings.currency}
                          {ord.total.toFixed(2)}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: SETTINGS */}
          {activeTab === "settings" && (
            <div className="grid gap-6 lg:grid-cols-12">
              <div className="rounded-2xl border border-amber-200 bg-white p-6 shadow-sm lg:col-span-7">
                <h3 className="text-base font-bold text-stone-900">
                  Restaurant Profile &amp; Tax Settings
                </h3>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-stone-700">
                      Restaurant Name
                    </label>
                    <input
                      type="text"
                      value={settings.restaurantName}
                      onChange={(e) =>
                        updateSettings({ restaurantName: e.target.value })
                      }
                      className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2 text-sm outline-none focus:border-saffron-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-stone-700">
                      Phone Number
                    </label>
                    <input
                      type="text"
                      value={settings.phone}
                      onChange={(e) =>
                        updateSettings({ phone: e.target.value })
                      }
                      className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2 text-sm outline-none focus:border-saffron-500"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-stone-700">
                      Tagline
                    </label>
                    <input
                      type="text"
                      value={settings.tagline}
                      onChange={(e) =>
                        updateSettings({ tagline: e.target.value })
                      }
                      className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2 text-sm outline-none focus:border-saffron-500"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-stone-700">
                      Address
                    </label>
                    <input
                      type="text"
                      value={settings.address}
                      onChange={(e) =>
                        updateSettings({ address: e.target.value })
                      }
                      className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2 text-sm outline-none focus:border-saffron-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-stone-700">
                      GST (%)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={30}
                      value={settings.gstPercent}
                      onChange={(e) =>
                        updateSettings({
                          gstPercent: Number(e.target.value) || 0,
                        })
                      }
                      className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2 text-sm outline-none focus:border-saffron-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-stone-700">
                      Staff POS PIN
                    </label>
                    <input
                      type="text"
                      value={settings.staffPin}
                      onChange={(e) =>
                        updateSettings({ staffPin: e.target.value })
                      }
                      className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2 text-sm outline-none focus:border-saffron-500"
                    />
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-2.5 border-t pt-4">
                  <button
                    onClick={() => {
                      setSavedMsg("Changes auto-saved in browser!");
                      setTimeout(() => setSavedMsg(""), 2500);
                    }}
                    className="rounded-xl bg-stone-900 px-5 py-2.5 text-xs font-bold text-white"
                  >
                    Save Settings
                  </button>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => {
                        clearAllOrdersHistory();
                        setSavedMsg("All users' order history deleted!");
                        setTimeout(() => setSavedMsg(""), 2500);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-rose-300 bg-rose-50 px-4 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Clear Order History
                    </button>
                    <button
                      onClick={resetDemoData}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 px-4 py-2 text-xs font-bold text-stone-700 hover:bg-stone-100"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Reset Demo Data
                    </button>
                  </div>
                </div>
                {savedMsg && (
                  <p className="mt-2 text-xs font-semibold text-emerald-700">
                    {savedMsg}
                  </p>
                )}
              </div>

              <div className="rounded-2xl border border-amber-200 bg-white p-6 shadow-sm lg:col-span-5">
                <h3 className="text-base font-bold text-stone-900">
                  Manage Tables ({tables.length})
                </h3>
                <form onSubmit={handleAddTable} className="mt-3 space-y-2.5">
                  <div className="grid grid-cols-3 gap-2">
                    <input
                      type="text"
                      value={newTableLabel}
                      onChange={(e) => setNewTableLabel(e.target.value)}
                      placeholder="Label (e.g. Table 11)"
                      className="col-span-2 rounded-xl border border-stone-200 px-3 py-2 text-xs outline-none"
                    />
                    <input
                      type="number"
                      min={1}
                      max={20}
                      value={newTableCapacity}
                      onChange={(e) =>
                        setNewTableCapacity(Number(e.target.value))
                      }
                      className="rounded-xl border border-stone-200 px-3 py-2 text-xs outline-none"
                    />
                  </div>
                  <div className="flex gap-2">
                    <select
                      value={newTableArea}
                      onChange={(e) => setNewTableArea(e.target.value)}
                      className="flex-1 rounded-xl border border-stone-200 px-3 py-2 text-xs outline-none"
                    >
                      <option value="Main Hall">Main Hall</option>
                      <option value="Family Lounge">Family Lounge</option>
                      <option value="Garden Patio">Garden Patio</option>
                    </select>
                    <button
                      type="submit"
                      className="rounded-xl bg-saffron-500 px-4 py-2 text-xs font-bold text-white"
                    >
                      + Add Table
                    </button>
                  </div>
                </form>

                <div className="mt-4 max-h-64 divide-y divide-stone-100 overflow-y-auto">
                  {tables.map((t) => (
                    <div
                      key={t.id}
                      className="flex items-center justify-between py-2 text-xs"
                    >
                      <span>
                        <strong>{t.id}</strong> — {t.label} ({t.capacity}p ·{" "}
                        {t.area})
                      </span>
                      <button
                        onClick={() => deleteTable(t.id)}
                        className="text-stone-400 hover:text-rose-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Waiter / POS Quick Order Modal */}
      {posTableId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
          <div className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b px-5 py-4">
              <div>
                <h3 className="text-base font-bold text-stone-900">
                  Add Order for {posTableId}
                </h3>
                <p className="text-xs text-stone-500">
                  Tap items to create a new Kitchen Order Ticket (KOT)
                </p>
              </div>
              <button
                onClick={() => setPosTableId(null)}
                className="rounded-lg p-1 text-stone-500 hover:bg-stone-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid flex-1 gap-2 overflow-y-auto p-5 sm:grid-cols-2">
              {menu
                .filter((m) => m.is_available)
                .map((dish) => {
                  const qty = posCart[dish.id] ?? 0;
                  return (
                    <div
                      key={dish.id}
                      className="flex items-center justify-between rounded-xl border border-stone-200 p-3"
                    >
                      <div className="pr-2">
                        <div className="flex items-center gap-1.5">
                          <VegBadge isVeg={dish.is_veg} />
                          <span className="text-xs font-bold text-stone-900">
                            {dish.name}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[11px] text-stone-500">
                          {settings.currency}
                          {dish.price}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {qty > 0 && (
                          <>
                            <button
                              onClick={() =>
                                setPosCart((p) => ({
                                  ...p,
                                  [dish.id]: Math.max(0, (p[dish.id] ?? 0) - 1),
                                }))
                              }
                              className="h-7 w-7 rounded-lg border border-stone-200 text-xs font-bold"
                            >
                              -
                            </button>
                            <span className="w-5 text-center text-xs font-bold">
                              {qty}
                            </span>
                          </>
                        )}
                        <button
                          onClick={() =>
                            setPosCart((p) => ({
                              ...p,
                              [dish.id]: (p[dish.id] ?? 0) + 1,
                            }))
                          }
                          className="h-7 rounded-lg bg-saffron-500 px-2.5 text-xs font-bold text-white"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  );
                })}
            </div>

            <div className="border-t bg-stone-50 p-4">
              <input
                required
                type="text"
                value={posNotes}
                onChange={(e) => setPosNotes(e.target.value)}
                placeholder="Kitchen / spice notes * (e.g. Regular, Dine-in)"
                className="mb-3 w-full rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs outline-none focus:border-saffron-500"
              />
              <button
                onClick={handlePosSubmit}
                disabled={
                  Object.values(posCart).every((q) => q === 0) ||
                  !posNotes.trim()
                }
                className="w-full rounded-xl bg-stone-900 py-3 text-xs font-bold text-white hover:bg-stone-800 disabled:opacity-50"
              >
                Send KOT to Kitchen (
                {Object.values(posCart).reduce((s, q) => s + q, 0)} items)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bill & Receipt Modal */}
      {billTableId && (
        <ReceiptModal
          tableId={billTableId}
          orders={unpaidOrders.filter((o) => o.table_id === billTableId)}
          onClose={() => setBillTableId(null)}
        />
      )}
    </div>
  );
}
