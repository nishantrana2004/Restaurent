"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import { ExternalLink, Printer } from "lucide-react";
import { useRestaurant } from "@/context/RestaurantContext";

export function QrCodesTab() {
  const { tables, settings } = useRestaurant();
  const [origin, setOrigin] = useState("http://localhost:3000");
  const [qrUrls, setQrUrls] = useState<Record<string, string>>({});

  useEffect(() => {
    if (typeof window !== "undefined") {
      setOrigin(window.location.origin);
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function generateAll() {
      const next: Record<string, string> = {};
      for (const t of tables) {
        const target = `${origin}/menu?table=${encodeURIComponent(t.id)}`;
        try {
          next[t.id] = await QRCode.toDataURL(target, {
            width: 220,
            margin: 1,
            color: { dark: "#1f1a17", light: "#ffffff" },
          });
        } catch {
          // ignore
        }
      }
      if (active) setQrUrls(next);
    }
    generateAll();
    return () => {
      active = false;
    };
  }, [tables, origin]);

  return (
    <div>
      <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-stone-900">
            Table QR Tent Cards
          </h2>
          <p className="text-xs text-stone-500">
            Print these QR codes and place them on each table. Customers scan
            to order directly for that table!
          </p>
        </div>
        <button
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 rounded-xl bg-stone-900 px-4 py-2.5 text-xs font-bold text-white hover:bg-stone-800"
        >
          <Printer className="h-4 w-4" />
          Print All QR Cards
        </button>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {tables.map((t) => (
          <div
            key={t.id}
            className="flex flex-col items-center rounded-2xl border border-amber-200 bg-white p-5 text-center shadow-sm break-inside-avoid"
          >
            <span className="text-[11px] font-bold uppercase tracking-wider text-saffron-600">
              {settings.restaurantName}
            </span>
            <h3 className="mt-1 text-lg font-extrabold text-stone-900">
              {t.label} ({t.id})
            </h3>
            <p className="text-[11px] text-stone-500">
              {t.area} · {t.capacity} Seats
            </p>
            <div className="my-3 rounded-xl border border-stone-200 bg-white p-2">
              {qrUrls[t.id] ? (
                <img
                  src={qrUrls[t.id]}
                  alt={`QR Code for ${t.id}`}
                  className="h-40 w-40"
                />
              ) : (
                <div className="flex h-40 w-40 items-center justify-center text-xs text-stone-400">
                  Generating QR...
                </div>
              )}
            </div>
            <p className="text-xs font-semibold text-stone-700">
              Scan to View Menu &amp; Order
            </p>
            <Link
              href={`/menu?table=${t.id}`}
              className="no-print mt-3 inline-flex items-center gap-1 text-xs font-semibold text-saffron-600 hover:underline"
            >
              <span>Test Table Link</span>
              <ExternalLink className="h-3 w-3" />
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
