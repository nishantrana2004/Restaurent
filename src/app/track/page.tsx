"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  ChefHat,
  Clock,
  Flame,
  Plus,
  Receipt,
  RotateCcw,
  Sparkles,
  Timer,
  UtensilsCrossed,
  XCircle,
} from "lucide-react";
import { BackToHome } from "@/components/BackToHome";
import { Navbar } from "@/components/Navbar";
import { VegBadge } from "@/components/VegBadge";
import { useRestaurant } from "@/context/RestaurantContext";
import type { OrderStatus } from "@/lib/types";

const STEPS: Array<{
  key: OrderStatus;
  title: string;
  subtitle: string;
}> = [
    {
      key: "pending",
      title: "Order Sent",
      subtitle: "Kitchen received your KOT",
    },
    {
      key: "preparing",
      title: "Chef Preparing",
      subtitle: "Freshly cooking your dishes",
    },
    {
      key: "ready",
      title: "Ready to Serve",
      subtitle: "Plated & coming to table",
    },
    {
      key: "served",
      title: "Served",
      subtitle: "Enjoy your meal!",
    },
  ];

const CANCEL_WINDOW_MS = 5 * 60 * 1000;

function formatCountdown(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function getStepIndex(status: OrderStatus): number {
  const idx = STEPS.findIndex((s) => s.key === status);
  return idx === -1 ? 0 : idx;
}

function TrackContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const {
    settings,
    tables,
    orders,
    menu,
    currentCustomer,
    updateOrderStatus,
    setDraftOrder,
  } = useRestaurant();

  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [confirmCancelId, setConfirmCancelId] = useState<number | null>(null);
  const [cancelledCode, setCancelledCode] = useState<string | null>(null);

  useEffect(() => {
    const timer = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const urlTable = searchParams.get("table")?.toUpperCase() || "";
  const urlOrderCode = searchParams.get("order") || "";

  // Determine which table or customer orders to display
  const activeOrders = useMemo(() => {
    const unpaid = orders.filter(
      (o) => o.payment_status === "unpaid" && o.status !== "cancelled"
    );
    if (urlTable) {
      return unpaid.filter((o) => o.table_id === urlTable);
    }
    if (currentCustomer) {
      return unpaid.filter(
        (o) =>
          o.customer_id === currentCustomer.id ||
          (o.customer_phone && o.customer_phone === currentCustomer.phone)
      );
    }
    return unpaid;
  }, [orders, urlTable, currentCustomer]);

  const tableId = urlTable || activeOrders[0]?.table_id || "T1";
  const tableInfo = tables.find((t) => t.id === tableId);
  const [selectedOrderTable, setSelectedOrderTable] = useState<string>(tableId);

  useEffect(() => {
    if (urlTable) {
      setSelectedOrderTable(urlTable);
    }
  }, [urlTable]);

  const recentOrderForReorder = useMemo(() => {
    if (cancelledCode) {
      const match = orders.find((o) => o.order_code === cancelledCode);
      if (match) return match;
    }
    if (urlOrderCode) {
      const match = orders.find((o) => o.order_code === urlOrderCode);
      if (match) return match;
    }
    return orders[0] || null;
  }, [orders, cancelledCode, urlOrderCode]);

  function handleOrderAgain() {
    if (recentOrderForReorder) {
      const itemsMap: Record<number, number> = {};
      for (const it of recentOrderForReorder.items) {
        const available = menu.some(
          (m) => m.id === it.menu_item_id && m.is_available
        );
        if (available) {
          itemsMap[it.menu_item_id] =
            (itemsMap[it.menu_item_id] ?? 0) + it.quantity;
        }
      }
      setDraftOrder({
        tableId: selectedOrderTable,
        items: itemsMap,
        notes: "",
        customerName: currentCustomer?.name || "",
      });
    }
    router.push(`/menu?table=${encodeURIComponent(selectedOrderTable)}`);
  }

  const runningSubtotal = activeOrders.reduce((s, o) => s + o.subtotal, 0);
  const runningGst = activeOrders.reduce((s, o) => s + o.gst_amount, 0);
  const runningTotal = activeOrders.reduce((s, o) => s + o.total, 0);

  const urlOrderRecord = urlOrderCode
    ? orders.find((o) => o.order_code === urlOrderCode)
    : undefined;
  const effectiveCancelledCode =
    cancelledCode ||
    (urlOrderRecord?.status === "cancelled" ? urlOrderRecord.order_code : null);

  const isHeaderCancelled =
    activeOrders.length === 0 && Boolean(effectiveCancelledCode);

  return (
    <div className="min-h-screen pb-16">
      <Navbar />

      <div className="mx-auto max-w-4xl px-3 pt-4 sm:px-6 sm:pt-6">
        <BackToHome currentLabel="Order Tracking" />

        {/* Confirmation Header */}
        <div
          className={`rounded-2xl border p-5 text-white shadow-sm sm:p-6 ${isHeaderCancelled
            ? "border-rose-300 bg-gradient-to-r from-stone-900 to-rose-950"
            : "border-emerald-200 bg-gradient-to-r from-emerald-900 to-stone-900"
            }`}
        >
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3.5">
              <span
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-white ${isHeaderCancelled ? "bg-rose-600" : "bg-emerald-500"
                  }`}
              >
                {isHeaderCancelled ? (
                  <XCircle className="h-6 w-6" />
                ) : (
                  <CheckCircle2 className="h-6 w-6" />
                )}
              </span>
              <div>
                <span
                  className={`text-[11px] font-bold uppercase tracking-wider ${isHeaderCancelled ? "text-rose-300" : "text-emerald-300"
                    }`}
                >
                  Live Order Tracking
                </span>
                <h1 className="mt-0.5 text-xl font-extrabold sm:text-2xl">
                  {isHeaderCancelled
                    ? `Order ${effectiveCancelledCode} Cancelled`
                    : urlOrderCode
                      ? `Order ${urlOrderCode} Confirmed!`
                      : `Live Orders — ${tableId}`}
                </h1>
                <p className="mt-0.5 text-xs text-stone-300">
                  {tableInfo
                    ? `${tableInfo.label} (${tableInfo.area})`
                    : tableId}{" "}
                  {currentCustomer ? `· ${currentCustomer.name}` : ""} · Updates
                  live from our kitchen
                </p>
              </div>
            </div>

            <Link
              href={`/menu?table=${encodeURIComponent(selectedOrderTable)}`}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-saffron-500 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-saffron-600 sm:w-auto"
            >
              <Plus className="h-4 w-4" />
              Add More Items
            </Link>
          </div>
        </div>

        {cancelledCode && (
          <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-900">
            <span className="flex items-center gap-2">
              <XCircle className="h-4 w-4 shrink-0 text-rose-600" />
              Order <strong>{cancelledCode}</strong> cancel kar diya gaya hai.
            </span>
            <button
              type="button"
              onClick={() => setCancelledCode(null)}
              className="font-bold text-rose-700 hover:underline"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Orders Tracking Cards */}
        {activeOrders.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-stone-300 bg-white p-6 text-center sm:p-10">
            <UtensilsCrossed className="mx-auto h-10 w-10 text-stone-300" />
            <h2 className="mt-3 text-base font-bold text-stone-900">
              Abhi koi active order nahi hai
            </h2>
            <p className="mt-1 text-xs text-stone-500">
              Apna table select karein aur Order Again ya Digital Menu se naya
              order place karein.
            </p>

            <div className="mx-auto mt-5 max-w-md space-y-3">
              <div className="text-left">
                <label className="block text-[11px] font-semibold text-stone-600">
                  Select Table for Order
                </label>
                <select
                  value={selectedOrderTable}
                  onChange={(e) => setSelectedOrderTable(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2.5 text-xs font-bold text-stone-900 outline-none focus:border-saffron-500"
                >
                  {tables.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.label} ({t.id}) — {t.area}
                    </option>
                  ))}
                  <option value="TAKEAWAY">TAKEAWAY — Parcel</option>
                </select>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <Link
                  href={`/menu?table=${encodeURIComponent(
                    selectedOrderTable
                  )}`}
                  className="inline-flex items-center justify-center rounded-xl border border-stone-300 bg-white px-5 py-2.5 text-xs font-bold text-stone-900 transition hover:bg-stone-100"
                >
                  Open Digital Menu
                </Link>
                <button
                  type="button"
                  onClick={handleOrderAgain}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-saffron-500 px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-saffron-600"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Order Again ({selectedOrderTable})
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-6 space-y-5">
            {activeOrders.map((ord) => {
              const currentIdx = getStepIndex(ord.status);
              const maxPrep = ord.items.reduce((max, it) => {
                const dish = menu.find((m) => m.id === it.menu_item_id);
                return Math.max(max, dish?.prep_time ?? 15);
              }, 12);
              const createdMs = new Date(ord.created_at).getTime();
              const remainingSec = Math.max(
                0,
                Math.ceil((createdMs + CANCEL_WINDOW_MS - nowMs) / 1000)
              );
              const canCancel =
                remainingSec > 0 &&
                ord.status !== "served" &&
                ord.status !== "cancelled";

              return (
                <div
                  key={ord.id}
                  className={`overflow-hidden rounded-2xl border bg-white shadow-xs ${urlOrderCode === ord.order_code
                    ? "border-2 border-saffron-400"
                    : "border-amber-200"
                    }`}
                >
                  {/* Card Top */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b bg-amber-50/60 px-4 py-3.5 sm:px-6">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-base font-extrabold text-stone-900">
                          {ord.order_code}
                        </span>
                        <span className="rounded-md bg-stone-900 px-2 py-0.5 text-[10px] font-bold text-white">
                          {ord.table_id}
                        </span>
                        {ord.is_addon && (
                          <span className="rounded-full bg-saffron-100 px-2 py-0.5 text-[10px] font-bold text-saffron-800">
                            +Added Items
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-stone-500">
                        <Clock className="h-3 w-3" />
                        Placed at{" "}
                        {new Date(ord.created_at).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}{" "}
                        · Est. {maxPrep} mins
                      </p>
                    </div>

                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-extrabold text-saffron-700 border border-saffron-200">
                      {ord.status === "preparing" ? (
                        <Flame className="h-3.5 w-3.5 text-saffron-500" />
                      ) : ord.status === "ready" || ord.status === "served" ? (
                        <Sparkles className="h-3.5 w-3.5 text-emerald-600" />
                      ) : (
                        <ChefHat className="h-3.5 w-3.5 text-amber-600" />
                      )}
                      {STEPS[currentIdx].title}
                    </span>
                  </div>

                  {/* Step-by-Step Progress Tracker */}
                  <div className="border-b px-4 py-5 sm:px-6">
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                      {STEPS.map((step, idx) => {
                        const done = idx <= currentIdx;
                        const active = idx === currentIdx;
                        return (
                          <div
                            key={step.key}
                            className={`rounded-xl border p-3 transition ${active
                              ? "border-saffron-500 bg-saffron-50"
                              : done
                                ? "border-emerald-200 bg-emerald-50/60"
                                : "border-stone-200 bg-stone-50/50 opacity-65"
                              }`}
                          >
                            <div className="flex items-center gap-2">
                              <span
                                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-extrabold ${active
                                  ? "bg-saffron-500 text-white"
                                  : done
                                    ? "bg-emerald-600 text-white"
                                    : "bg-stone-200 text-stone-600"
                                  }`}
                              >
                                {done ? "✓" : idx + 1}
                              </span>
                              <p className="text-xs font-extrabold text-stone-900">
                                {step.title}
                              </p>
                            </div>
                            <p className="mt-1 text-[10px] text-stone-600">
                              {step.subtitle}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Dishes List */}
                  <div className="px-4 py-4 sm:px-6">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
                      Ordered Dishes
                    </p>
                    <ul className="mt-2 divide-y divide-stone-100">
                      {ord.items.map((it, idx) => (
                        <li
                          key={idx}
                          className="flex items-center justify-between py-2 text-xs sm:text-sm"
                        >
                          <div className="flex items-center gap-2">
                            <VegBadge isVeg={it.is_veg} />
                            <span className="font-semibold text-stone-800">
                              {it.quantity}× {it.name}
                            </span>
                          </div>
                          <span className="font-bold text-stone-900">
                            {settings.currency}
                            {(it.price * it.quantity).toFixed(2)}
                          </span>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-3 flex items-center justify-between border-t pt-3 text-xs font-bold text-stone-900">
                      <span>Order Total (incl. {settings.gstPercent}% GST)</span>
                      <span className="text-sm font-extrabold">
                        {settings.currency}
                        {ord.total.toFixed(2)}
                      </span>
                    </div>

                    {/* 5-Minute Cancel Timer Bar */}
                    {ord.status !== "served" && (
                      <div className="mt-3 flex flex-col items-stretch justify-between gap-2.5 rounded-xl border border-stone-200 bg-stone-50 p-3 sm:flex-row sm:items-center">
                        {canCancel ? (
                          <>
                            <div className="flex items-center gap-2 text-xs text-stone-700">
                              <Timer className="h-4 w-4 shrink-0 text-saffron-600" />
                              <span>
                                Cancel window:{" "}
                                <strong className="font-mono text-saffron-700">
                                  {formatCountdown(remainingSec)}
                                </strong>{" "}
                                bacha hai (5 min limit)
                              </span>
                            </div>

                            {confirmCancelId === ord.id ? (
                              <div className="grid grid-cols-2 gap-2 sm:flex">
                                <button
                                  type="button"
                                  onClick={() => setConfirmCancelId(null)}
                                  className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-bold text-stone-700 hover:bg-stone-100"
                                >
                                  Keep Order
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    updateOrderStatus(
                                      ord.id,
                                      "cancelled",
                                      "user"
                                    );
                                    setCancelledCode(ord.order_code);
                                    setConfirmCancelId(null);
                                  }}
                                  className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-rose-700"
                                >
                                  Confirm Cancel
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmCancelId(ord.id)}
                                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-300 bg-rose-50 px-3.5 py-2 text-xs font-bold text-rose-700 transition hover:bg-rose-100"
                              >
                                <XCircle className="h-3.5 w-3.5" />
                                Cancel Order ({formatCountdown(remainingSec)})
                              </button>
                            )}
                          </>
                        ) : (
                          <div className="flex items-center gap-2 text-xs text-stone-500">
                            <Timer className="h-4 w-4 shrink-0 text-stone-400" />
                            <span>
                              5-minute cancel timer khatam ho gaya hai (Order
                              kitchen mein lock hai).
                            </span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {/* Running Table Bill Summary */}
            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-amber-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
                  <Receipt className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-xs font-semibold text-stone-500">
                    Current Table Bill ({tableId} · {activeOrders.length}{" "}
                    {activeOrders.length === 1 ? "Order" : "Orders"})
                  </p>
                  <p className="text-xl font-extrabold text-stone-900">
                    {settings.currency}
                    {runningTotal.toFixed(2)}
                  </p>
                  <p className="text-[11px] text-stone-500">
                    Subtotal {settings.currency}
                    {runningSubtotal.toFixed(2)} + GST {settings.currency}
                    {runningGst.toFixed(2)}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 sm:flex">
                <Link
                  href={`/menu?table=${encodeURIComponent(tableId)}`}
                  className="inline-flex items-center justify-center rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-xs font-bold text-stone-900 hover:bg-stone-100"
                >
                  + Add More Items
                </Link>
                {currentCustomer && (
                  <Link
                    href="/profile"
                    className="inline-flex items-center justify-center rounded-xl bg-stone-900 px-4 py-2.5 text-xs font-bold text-white hover:bg-stone-800"
                  >
                    Order History
                  </Link>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function TrackPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center text-sm text-stone-500">
          Loading Order Tracker...
        </div>
      }
    >
      <TrackContent />
    </Suspense>
  );
}
