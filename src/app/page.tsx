"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CalendarCheck,
  Clock,
  Flame,
  MapPin,
  Phone,
  QrCode,
  Receipt,
  Sparkles,
  Users,
  UtensilsCrossed,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { VegBadge } from "@/components/VegBadge";
import { useRestaurant } from "@/context/RestaurantContext";

export default function HomePage() {
  const { settings, menu, tables, addReservation } = useRestaurant();

  const availableDishes = menu.filter((m) => m.is_available);
  const specials = availableDishes.filter((m) => m.is_special);
  const featured = specials.length > 0 ? specials : availableDishes.slice(0, 8);

  const todayStr = new Date().toISOString().split("T")[0];
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [guests, setGuests] = useState(4);
  const [date, setDate] = useState(todayStr);
  const [time, setTime] = useState("19:30");
  const [notes, setNotes] = useState("");
  const [bookingId, setBookingId] = useState<number | null>(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [quickTable, setQuickTable] = useState<string>(tables[0]?.id || "T1");

  function handleReserve(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg("");
    if (!name.trim() || !phone.trim() || !notes.trim()) {
      setErrorMsg("Please fill all required fields including Special Request.");
      return;
    }
    const created = addReservation({
      customer_name: name.trim(),
      phone: phone.trim(),
      guests,
      date,
      time,
      notes: notes.trim(),
    });
    setBookingId(created.id);
    setName("");
    setPhone("");
    setNotes("");
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-stone-900 via-amber-950 to-stone-900 text-white">
        <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#ffb94a_1px,transparent_1px)] [background-size:20px_20px]" />
        <div className="relative mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 sm:py-16 lg:grid-cols-12 lg:items-center lg:py-24">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-500/15 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-amber-300 sm:text-xs">
              <Sparkles className="h-3.5 w-3.5" />
              Fresh From Our Tandoor &amp; Wok
            </span>
            <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:mt-5 sm:text-5xl lg:text-6xl">
              {settings.restaurantName}
            </h1>
            <p className="mt-3 max-w-2xl text-base text-amber-100/85 sm:mt-4 sm:text-lg">
              {settings.tagline}. Enjoy rich North Indian curries, smoky
              tandoori kebabs, aromatic dum biryani, and sizzling Indo-Chinese
              favorites with instant QR table ordering.
            </p>

            <div className="mt-6 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:flex-wrap">
              <Link
                href="/menu"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-saffron-500 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-saffron-500/25 transition hover:bg-saffron-600 sm:w-auto"
              >
                <UtensilsCrossed className="h-4 w-4" />
                Open Digital Menu &amp; Order
              </Link>
              <a
                href="#reserve"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-amber-300/35 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/20 sm:w-auto"
              >
                <CalendarCheck className="h-4 w-4" />
                Book a Family Table
              </a>
              <Link
                href="/dashboard"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-stone-600 bg-stone-800/80 px-5 py-3.5 text-sm font-medium text-stone-200 transition hover:bg-stone-800 sm:w-auto"
              >
                Staff / Kitchen POS
              </Link>
            </div>

            <div className="mt-10 grid grid-cols-3 gap-4 border-t border-white/10 pt-6 sm:max-w-lg">
              <div>
                <p className="text-2xl font-bold text-amber-300">
                  {availableDishes.length}+
                </p>
                <p className="text-xs text-stone-300">Freshly Cooked Dishes</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-amber-300">
                  {tables.length}
                </p>
                <p className="text-xs text-stone-300">QR-Enabled Tables</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-amber-300">Live</p>
                <p className="text-xs text-stone-300">Kitchen Order Tracking</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-amber-400/20 bg-white/10 p-6 backdrop-blur-md">
              <h2 className="text-lg font-bold text-amber-200">
                Smart Dine-In Experience
              </h2>
              <p className="mt-1 text-sm text-stone-300">
                Seamless ordering from your table directly to our kitchen.
              </p>
              <div className="mt-5 space-y-4">
                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-500/20 text-amber-300">
                    <QrCode className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-semibold text-white">
                      1. Scan Table QR Code
                    </p>
                    <p className="text-xs text-stone-300">
                      Browse veg &amp; non-veg dishes with spice levels &amp;
                      prep times.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-500/20 text-amber-300">
                    <Flame className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-semibold text-white">
                      2. Direct Kitchen Ticket (KOT)
                    </p>
                    <p className="text-xs text-stone-300">
                      Orders go directly to chefs with custom cooking notes.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-500/20 text-amber-300">
                    <Receipt className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-semibold text-white">
                      3. Instant GST Bill &amp; Easy Pay
                    </p>
                    <p className="text-xs text-stone-300">
                      Add dishes anytime during your meal and pay via Cash, UPI,
                      or Card.
                    </p>
                  </div>
                </div>
              </div>
              <div className="mt-6 rounded-xl border border-amber-400/20 bg-stone-950/65 p-4">
                <p className="text-xs font-semibold text-amber-200">
                  Unable to scan QR? Select your table to order:
                </p>
                <div className="mt-2.5 flex flex-col gap-2 sm:flex-row">
                  <select
                    value={quickTable}
                    onChange={(e) => setQuickTable(e.target.value)}
                    aria-label="Select your table"
                    className="flex-1 rounded-xl border border-amber-400/30 bg-stone-900 px-3 py-2 text-xs font-semibold text-white outline-none focus:border-saffron-400"
                  >
                    {tables.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.label} ({t.id}) — {t.area}
                      </option>
                    ))}
                    <option value="TAKEAWAY">TAKEAWAY — Parcel</option>
                  </select>
                  <Link
                    href={`/menu?table=${encodeURIComponent(quickTable)}`}
                    className="inline-flex items-center justify-center rounded-xl bg-saffron-500 px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-saffron-600"
                  >
                    Order for {quickTable} →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Chef's Specials */}
      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-saffron-600">
              Guest Favorites
            </span>
            <h2 className="mt-1 text-3xl font-bold text-stone-900">
              Chef&apos;s Signature Specials
            </h2>
          </div>
          <Link
            href="/menu"
            className="text-sm font-semibold text-saffron-600 hover:text-saffron-700"
          >
            View Full Menu →
          </Link>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {featured.slice(0, 8).map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between rounded-2xl border border-amber-200/70 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <VegBadge isVeg={item.is_veg} />
                    <span className="text-xs font-medium text-stone-500">
                      {item.category}
                    </span>
                  </div>
                  <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                    SPECIAL
                  </span>
                </div>
                <h3 className="mt-3 text-base font-bold text-stone-900">
                  {item.name}
                </h3>
                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-stone-600">
                  {item.description}
                </p>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-stone-100 pt-3">
                <span className="text-base font-extrabold text-stone-900">
                  {settings.currency}
                  {item.price}
                </span>
                <Link
                  href="/menu"
                  className="rounded-lg bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800 transition hover:bg-saffron-500 hover:text-white"
                >
                  Order Now
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Table Reservation Section */}
      <section
        id="reserve"
        className="border-y border-amber-200/70 bg-amber-50/70 py-16"
      >
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5">
            <span className="text-xs font-bold uppercase tracking-wider text-saffron-600">
              Reserve Ahead
            </span>
            <h2 className="mt-2 text-3xl font-bold text-stone-900">
              Book Your Family Table
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-stone-600">
              Planning a family dinner, birthday celebration, or weekend feast?
              Reserve your table in seconds and view it live in our Staff POS
              dashboard.
            </p>
            <div className="mt-6 space-y-3 text-sm text-stone-700">
              <div className="flex items-center gap-2.5">
                <MapPin className="h-4 w-4 text-saffron-600" />
                <span>{settings.address}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Clock className="h-4 w-4 text-saffron-600" />
                <span>{settings.hours}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-saffron-600" />
                <span>{settings.phone}</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <form
              onSubmit={handleReserve}
              className="rounded-2xl border border-amber-200 bg-white p-6 shadow-sm sm:p-8"
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-stone-700">
                    Full Name *
                  </label>
                  <input
                    required
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Nishant Rana"
                    className="mt-1.5 w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm outline-none focus:border-saffron-500 focus:ring-2 focus:ring-saffron-200"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700">
                    Phone Number *
                  </label>
                  <input
                    required
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="e.g. 9720656190"
                    className="mt-1.5 w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm outline-none focus:border-saffron-500 focus:ring-2 focus:ring-saffron-200"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700">
                    Number of Guests *
                  </label>
                  <div className="relative mt-1.5">
                    <Users className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-stone-400" />
                    <input
                      required
                      type="number"
                      min={1}
                      max={25}
                      value={guests}
                      onChange={(e) => setGuests(Number(e.target.value))}
                      className="w-full rounded-xl border border-stone-200 py-2.5 pl-9 pr-3.5 text-sm outline-none focus:border-saffron-500 focus:ring-2 focus:ring-saffron-200"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-stone-700">
                      Date *
                    </label>
                    <input
                      required
                      type="date"
                      value={date}
                      min={todayStr}
                      onChange={(e) => setDate(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-stone-200 px-3 py-2.5 text-sm outline-none focus:border-saffron-500 focus:ring-2 focus:ring-saffron-200"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-stone-700">
                      Time *
                    </label>
                    <input
                      required
                      type="time"
                      value={time}
                      onChange={(e) => setTime(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-stone-200 px-3 py-2.5 text-sm outline-none focus:border-saffron-500 focus:ring-2 focus:ring-saffron-200"
                    />
                  </div>
                </div>
              </div>

              <div className="mt-4">
                <label className="block text-xs font-semibold text-stone-700">
                  Special Request / Occasion *
                </label>
                <input
                  required
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Window seat, regular family dinner, birthday cake..."
                  className="mt-1.5 w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm outline-none focus:border-saffron-500 focus:ring-2 focus:ring-saffron-200"
                />
              </div>

              {errorMsg && (
                <p className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                  {errorMsg}
                </p>
              )}

              {bookingId !== null && (
                <p className="mt-3 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800">
                  Table reservation #{bookingId} submitted! You can confirm and
                  assign a table in the Staff POS dashboard.
                </p>
              )}

              <button
                type="submit"
                className="mt-5 w-full rounded-xl bg-saffron-500 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-saffron-600"
              >
                Confirm Table Request
              </button>
            </form>
          </div>
        </div>
      </section>

      <footer className="mt-auto bg-stone-900 py-8 text-stone-400">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-xs sm:flex-row sm:px-6">
          <p>
            © {new Date().getFullYear()} {settings.restaurantName}. All rights
            reserved.
          </p>
          <div className="flex items-center gap-4">
            <Link href="/menu" className="hover:text-white">
              QR Menu
            </Link>
            <Link href="/#reserve" className="hover:text-white">
              Reservations
            </Link>
            <Link href="/dashboard" className="hover:text-white">
              Staff &amp; Kitchen Portal
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
