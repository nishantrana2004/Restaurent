"use client";

import { useState } from "react";
import { CheckCircle2, Printer, X } from "lucide-react";
import { useRestaurant } from "@/context/RestaurantContext";
import type { Order } from "@/lib/types";

interface ReceiptModalProps {
  tableId: string;
  orders: Order[];
  onClose: () => void;
}

export function ReceiptModal({ tableId, orders, onClose }: ReceiptModalProps) {
  const { settings, settleTableBill } = useRestaurant();
  const [discountPercent, setDiscountPercent] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState<"UPI" | "Cash" | "Card">(
    "UPI"
  );

  // Merge line items across all unpaid KOTs for this table
  const mergedMap = new Map<
    string,
    { name: string; price: number; quantity: number }
  >();
  for (const ord of orders) {
    for (const it of ord.items) {
      const key = `${it.name}-${it.price}`;
      const prev = mergedMap.get(key);
      if (prev) {
        prev.quantity += it.quantity;
      } else {
        mergedMap.set(key, {
          name: it.name,
          price: it.price,
          quantity: it.quantity,
        });
      }
    }
  }
  const mergedItems = Array.from(mergedMap.values());

  const subtotal =
    Math.round(
      mergedItems.reduce((s, x) => s + x.price * x.quantity, 0) * 100
    ) / 100;
  const discountAmt =
    Math.round(((subtotal * discountPercent) / 100) * 100) / 100;
  const taxable = Math.max(0, subtotal - discountAmt);
  const gstAmt =
    Math.round(((taxable * settings.gstPercent) / 100) * 100) / 100;
  const cgst = Math.round((gstAmt / 2) * 100) / 100;
  const sgst = Math.round((gstAmt - cgst) * 100) / 100;
  const grandTotal = Math.round((taxable + gstAmt) * 100) / 100;

  function handleSettle() {
    settleTableBill(tableId, paymentMethod, discountPercent);
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
      <div className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white shadow-2xl">
        <div className="no-print flex items-center justify-between border-b px-5 py-3.5">
          <h3 className="font-bold text-stone-900">
            Bill &amp; Settlement — {tableId}
          </h3>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-stone-500 hover:bg-stone-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Printable Receipt Body */}
        <div className="p-6 font-mono text-xs text-stone-800">
          <div className="border-b border-dashed border-stone-300 pb-3 text-center">
            <p className="text-base font-extrabold uppercase tracking-wide text-stone-900">
              {settings.restaurantName}
            </p>
            <p className="mt-0.5 text-[11px] text-stone-600">
              {settings.address}
            </p>
            <p className="text-[11px] text-stone-600">Ph: {settings.phone}</p>
          </div>

          <div className="flex justify-between border-b border-dashed border-stone-300 py-2.5">
            <span>Table: {tableId}</span>
            <span>{new Date().toLocaleString()}</span>
          </div>

          <table className="mt-2.5 w-full">
            <thead>
              <tr className="border-b border-stone-200 text-left text-[11px] text-stone-500">
                <th className="py-1">Item</th>
                <th className="py-1 text-center">Qty</th>
                <th className="py-1 text-right">Amt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {mergedItems.map((it, i) => (
                <tr key={i}>
                  <td className="py-1.5 pr-2 font-sans text-xs font-medium">
                    {it.name}
                  </td>
                  <td className="py-1.5 text-center">{it.quantity}</td>
                  <td className="py-1.5 text-right">
                    {settings.currency}
                    {(it.price * it.quantity).toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="mt-3 space-y-1 border-t border-dashed border-stone-300 pt-3">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>
                {settings.currency}
                {subtotal.toFixed(2)}
              </span>
            </div>
            {discountAmt > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Discount ({discountPercent}%)</span>
                <span>
                  -{settings.currency}
                  {discountAmt.toFixed(2)}
                </span>
              </div>
            )}
            <div className="flex justify-between text-stone-600">
              <span>CGST ({(settings.gstPercent / 2).toFixed(1)}%)</span>
              <span>
                {settings.currency}
                {cgst.toFixed(2)}
              </span>
            </div>
            <div className="flex justify-between text-stone-600">
              <span>SGST ({(settings.gstPercent / 2).toFixed(1)}%)</span>
              <span>
                {settings.currency}
                {sgst.toFixed(2)}
              </span>
            </div>
            <div className="flex justify-between border-t border-stone-300 pt-2 text-sm font-extrabold text-stone-900">
              <span>GRAND TOTAL</span>
              <span>
                {settings.currency}
                {grandTotal.toFixed(2)}
              </span>
            </div>
          </div>

          <p className="mt-4 text-center text-[11px] text-stone-500">
            Thank you for dining with us! Visit again.
          </p>
        </div>

        {/* Settlement Controls */}
        <div className="no-print space-y-3 border-t bg-stone-50 p-5">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-stone-700">
                Discount (%)
              </label>
              <input
                type="number"
                min={0}
                max={100}
                value={discountPercent}
                onChange={(e) =>
                  setDiscountPercent(
                    Math.max(0, Math.min(100, Number(e.target.value)))
                  )
                }
                className="mt-1 w-full rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs font-semibold outline-none focus:border-saffron-500"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-stone-700">
                Payment Mode
              </label>
              <select
                value={paymentMethod}
                onChange={(e) =>
                  setPaymentMethod(e.target.value as "UPI" | "Cash" | "Card")
                }
                className="mt-1 w-full rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs font-semibold outline-none focus:border-saffron-500"
              >
                <option value="UPI">UPI / QR</option>
                <option value="Cash">Cash</option>
                <option value="Card">Card</option>
              </select>
            </div>
          </div>

          <div className="flex gap-2.5 pt-1">
            <button
              onClick={() => window.print()}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-stone-300 bg-white py-2.5 text-xs font-bold text-stone-800 hover:bg-stone-100"
            >
              <Printer className="h-4 w-4" />
              Print Bill
            </button>
            <button
              onClick={handleSettle}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-emerald-700"
            >
              <CheckCircle2 className="h-4 w-4" />
              Mark Paid &amp; Free
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
