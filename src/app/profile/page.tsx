"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Circle,
  Clock,
  Eye,
  EyeOff,
  History,
  KeyRound,
  LogOut,
  Receipt,
  RotateCcw,
  Save,
  UserCircle2,
} from "lucide-react";
import { BackToHome } from "@/components/BackToHome";
import { Navbar } from "@/components/Navbar";
import { VegBadge } from "@/components/VegBadge";
import { useRestaurant } from "@/context/RestaurantContext";
import { checkStrongPassword } from "@/lib/validation";

export default function ProfilePage() {
  const router = useRouter();
  const {
    settings,
    orders,
    menu,
    currentCustomer,
    updateCustomerProfile,
    logoutCustomer,
    setDraftOrder,
  } = useRestaurant();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [profileMsg, setProfileMsg] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  const [showPasswordBox, setShowPasswordBox] = useState(false);
  const [currentPass, setCurrentPass] = useState("");
  const [newPass, setNewPass] = useState("");
  const [showNewPass, setShowNewPass] = useState(false);
  const [passMsg, setPassMsg] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  useEffect(() => {
    if (currentCustomer) {
      setName(currentCustomer.name);
      setPhone(currentCustomer.phone);
      setEmail(currentCustomer.email || "");
    }
  }, [currentCustomer]);

  const myOrders = useMemo(() => {
    if (!currentCustomer) return [];
    return orders
      .filter(
        (o) =>
          o.customer_id === currentCustomer.id ||
          (o.customer_phone && o.customer_phone === currentCustomer.phone) ||
          o.customer_name.toLowerCase() === currentCustomer.name.toLowerCase()
      )
      .sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
  }, [orders, currentCustomer]);

  const totalSpent = useMemo(
    () =>
      myOrders
        .filter((o) => o.status !== "cancelled")
        .reduce((sum, o) => sum + o.total, 0),
    [myOrders]
  );

  const passwordStatus = useMemo(
    () => checkStrongPassword(newPass),
    [newPass]
  );

  function handleSaveDetails(e: React.FormEvent) {
    e.preventDefault();
    setProfileMsg(null);
    const res = updateCustomerProfile({ name, phone, email });
    if (!res.ok) {
      setProfileMsg({
        type: "err",
        text: res.error || "Could not update profile.",
      });
      return;
    }
    setProfileMsg({
      type: "ok",
      text: "Aapki details successfully update ho gayi hain!",
    });
  }

  function handleUpdatePassword(e: React.FormEvent) {
    e.preventDefault();
    setPassMsg(null);
    if (!currentCustomer) return;

    if (currentPass.trim() !== currentCustomer.password) {
      setPassMsg({
        type: "err",
        text: "Current password galat hai.",
      });
      return;
    }

    const res = updateCustomerProfile({
      name: currentCustomer.name,
      phone: currentCustomer.phone,
      email: currentCustomer.email || "",
      newPassword: newPass,
    });

    if (!res.ok) {
      setPassMsg({
        type: "err",
        text: res.error || "Password update nahi ho paya.",
      });
      return;
    }

    setCurrentPass("");
    setNewPass("");
    setShowPasswordBox(false);
    setPassMsg({
      type: "ok",
      text: "Password successfully update ho gaya!",
    });
  }

  function handleReorder(orderItems: (typeof myOrders)[number]["items"]) {
    const itemsMap: Record<number, number> = {};
    for (const it of orderItems) {
      const stillAvailable = menu.some(
        (m) => m.id === it.menu_item_id && m.is_available
      );
      if (stillAvailable) {
        itemsMap[it.menu_item_id] =
          (itemsMap[it.menu_item_id] ?? 0) + it.quantity;
      }
    }
    setDraftOrder({
      tableId: "T1",
      items: itemsMap,
      notes: "Reorder from previous meal",
      customerName: currentCustomer?.name || "",
    });
    router.push("/menu?table=T1");
  }

  if (!currentCustomer) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <div className="mx-auto max-w-md px-4 pt-6 pb-20 text-center">
          <BackToHome currentLabel="Profile" />
          <div className="mt-8 rounded-2xl border border-amber-200 bg-white p-8 shadow-sm">
            <UserCircle2 className="mx-auto h-12 w-12 text-saffron-500" />
            <h1 className="mt-3 text-xl font-extrabold text-stone-900">
              Please Login First
            </h1>
            <p className="mt-1 text-xs text-stone-500">
              Apni profile details aur order history dekhne ke liye login
              karein.
            </p>
            <Link
              href="/login?redirect=/profile"
              className="mt-5 inline-block rounded-xl bg-saffron-500 px-6 py-2.5 text-xs font-bold text-white hover:bg-saffron-600"
            >
              Go to Login Page
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-16">
      <Navbar />

      <div className="mx-auto max-w-7xl px-3 pt-4 sm:px-6 sm:pt-6">
        <BackToHome currentLabel="Profile & Order History" />
        {/* Header Card */}
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-amber-200 bg-gradient-to-r from-stone-900 to-amber-950 p-4 text-white shadow-sm sm:p-6 md:flex-row md:items-center">
          <div className="flex min-w-0 items-center gap-3.5 sm:gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-saffron-500 text-xl font-extrabold text-white sm:h-14 sm:w-14 sm:text-2xl">
              {currentCustomer.name.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <h1 className="truncate text-lg font-extrabold sm:text-2xl">
                {currentCustomer.name}
              </h1>
              <p className="truncate text-xs text-amber-200">
                {currentCustomer.phone} · {currentCustomer.email}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 sm:flex sm:flex-wrap sm:items-center sm:gap-3">
            <div className="rounded-xl bg-white/10 px-3 py-2 text-center sm:px-4">
              <p className="text-[10px] uppercase tracking-wider text-amber-200">
                Orders
              </p>
              <p className="text-base font-extrabold sm:text-lg">
                {myOrders.length}
              </p>
            </div>
            <div className="rounded-xl bg-white/10 px-3 py-2 text-center sm:px-4">
              <p className="text-[10px] uppercase tracking-wider text-amber-200">
                Spent
              </p>
              <p className="text-base font-extrabold sm:text-lg">
                {settings.currency}
                {totalSpent.toFixed(0)}
              </p>
            </div>
            <button
              onClick={() => {
                logoutCustomer();
                router.push("/login");
              }}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-xs font-bold text-white hover:bg-white/20 sm:px-4 sm:py-2.5"
            >
              <LogOut className="h-4 w-4" />
              <span>Logout</span>
            </button>
          </div>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          {/* Left: Update Profile Details */}
          <div className="space-y-5 lg:col-span-5">
            <form
              onSubmit={handleSaveDetails}
              className="rounded-2xl border border-amber-200 bg-white p-6 shadow-xs"
            >
              <h2 className="text-base font-extrabold text-stone-900">
                Update Your Details
              </h2>
              <p className="mt-0.5 text-xs text-stone-500">
                Apna naam, mobile number ya email yahan se update karein.
              </p>

              <div className="mt-4 space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-stone-700">
                    Full Name *
                  </label>
                  <input
                    required
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm outline-none focus:border-saffron-500 focus:ring-2 focus:ring-saffron-200"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700">
                    Mobile Number *
                  </label>
                  <input
                    required
                    type="tel"
                    pattern="\d{10}"
                    title="Enter 10-digit mobile number"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm outline-none focus:border-saffron-500 focus:ring-2 focus:ring-saffron-200"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700">
                    Email Address *
                  </label>
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm outline-none focus:border-saffron-500 focus:ring-2 focus:ring-saffron-200"
                  />
                </div>
              </div>

              {profileMsg && (
                <p
                  className={`mt-3 rounded-xl px-3 py-2 text-xs font-semibold ${
                    profileMsg.type === "ok"
                      ? "bg-emerald-50 text-emerald-800"
                      : "bg-rose-50 text-rose-700"
                  }`}
                >
                  {profileMsg.text}
                </p>
              )}

              <button
                type="submit"
                className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-saffron-500 py-3 text-xs font-bold text-white shadow-sm hover:bg-saffron-600"
              >
                <Save className="h-4 w-4" />
                Save Updated Details
              </button>
            </form>

            {/* Change Password Section */}
            <div className="rounded-2xl border border-amber-200 bg-white p-6 shadow-xs">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <KeyRound className="h-4 w-4 text-saffron-600" />
                  <h3 className="text-sm font-extrabold text-stone-900">
                    Password Security
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setShowPasswordBox((v) => !v);
                    setPassMsg(null);
                  }}
                  className="text-xs font-bold text-saffron-600 hover:underline"
                >
                  {showPasswordBox ? "Close" : "Change Password"}
                </button>
              </div>

              {passMsg && !showPasswordBox && (
                <p className="mt-3 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800">
                  {passMsg.text}
                </p>
              )}

              {showPasswordBox && (
                <form onSubmit={handleUpdatePassword} className="mt-4 space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-stone-700">
                      Current Password *
                    </label>
                    <input
                      required
                      type="password"
                      value={currentPass}
                      onChange={(e) => setCurrentPass(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-stone-200 px-3.5 py-2 text-sm outline-none focus:border-saffron-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-stone-700">
                      New Strong Password *
                    </label>
                    <div className="relative mt-1">
                      <input
                        required
                        type={showNewPass ? "text" : "password"}
                        minLength={8}
                        value={newPass}
                        onChange={(e) => setNewPass(e.target.value)}
                        placeholder="e.g. Apni@123"
                        className="w-full rounded-xl border border-stone-200 py-2 pl-3.5 pr-10 text-sm outline-none focus:border-saffron-500"
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPass((v) => !v)}
                        className="absolute right-3 top-2.5 text-stone-400"
                      >
                        {showNewPass ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                    <div className="mt-2 space-y-1 rounded-xl border border-stone-200 bg-stone-50 p-2.5 text-[11px]">
                      {(
                        [
                          [
                            passwordStatus.checks.startsWithCapital,
                            "Pehla letter Capital (A-Z)",
                          ],
                          [
                            passwordStatus.checks.minLength8,
                            "Kam se kam 8 characters",
                          ],
                          [
                            passwordStatus.checks.hasAlphabet,
                            "Lowercase alphabets (a-z)",
                          ],
                          [passwordStatus.checks.hasNumber, "Number (0-9)"],
                          [
                            passwordStatus.checks.hasSpecial,
                            "Special character (@ # $ % ! & *)",
                          ],
                        ] as const
                      ).map(([ok, label]) => (
                        <div
                          key={label}
                          className={`flex items-center gap-1.5 ${
                            ok
                              ? "font-semibold text-emerald-700"
                              : "text-stone-500"
                          }`}
                        >
                          {ok ? (
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                          ) : (
                            <Circle className="h-3.5 w-3.5 text-stone-300" />
                          )}
                          <span>{label}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {passMsg && (
                    <p
                      className={`rounded-xl px-3 py-2 text-xs font-semibold ${
                        passMsg.type === "ok"
                          ? "bg-emerald-50 text-emerald-800"
                          : "bg-rose-50 text-rose-700"
                      }`}
                    >
                      {passMsg.text}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="w-full rounded-xl bg-stone-900 py-2.5 text-xs font-bold text-white hover:bg-stone-800"
                  >
                    Update Password
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* Right: Complete Order History */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-amber-200 bg-white p-6 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-4">
                <div className="flex items-center gap-2">
                  <History className="h-5 w-5 text-saffron-600" />
                  <div>
                    <h2 className="text-base font-extrabold text-stone-900">
                      Your Order History ({myOrders.length})
                    </h2>
                    <p className="text-xs text-stone-500">
                      Aapne ab tak jo bhi dishes order ki hain unki poori history
                    </p>
                  </div>
                </div>
                <Link
                  href="/menu"
                  className="rounded-xl bg-amber-50 px-3.5 py-2 text-xs font-bold text-amber-900 hover:bg-amber-100"
                >
                  + New Order
                </Link>
              </div>

              {myOrders.length === 0 ? (
                <div className="py-14 text-center">
                  <Receipt className="mx-auto h-10 w-10 text-stone-300" />
                  <p className="mt-3 text-sm font-semibold text-stone-700">
                    Abhi tak koi order history nahi hai
                  </p>
                  <p className="mt-1 text-xs text-stone-500">
                    Apna pehla order place karne ke liye Digital Menu kholein.
                  </p>
                  <Link
                    href="/menu"
                    className="mt-4 inline-block rounded-xl bg-saffron-500 px-5 py-2.5 text-xs font-bold text-white"
                  >
                    Explore Menu
                  </Link>
                </div>
              ) : (
                <div className="mt-4 space-y-4">
                  {myOrders.map((ord) => (
                    <div
                      key={ord.id}
                      className="rounded-2xl border border-stone-200 p-4 transition hover:border-amber-300"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-extrabold text-stone-900">
                              {ord.order_code}
                            </span>
                            <span className="rounded-md bg-stone-100 px-2 py-0.5 text-[11px] font-bold text-stone-700">
                              {ord.table_id}
                            </span>
                          </div>
                          <p className="mt-0.5 flex items-center gap-1 text-[11px] text-stone-500">
                            <Clock className="h-3 w-3" />
                            {new Date(ord.created_at).toLocaleString()}
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                              ord.status === "served"
                                ? "bg-stone-100 text-stone-700"
                                : ord.status === "ready"
                                ? "bg-emerald-100 text-emerald-800"
                                : ord.status === "cancelled"
                                ? "bg-rose-100 text-rose-700"
                                : "bg-amber-100 text-amber-800"
                            }`}
                          >
                            {ord.status}
                          </span>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                              ord.payment_status === "paid"
                                ? "bg-emerald-100 text-emerald-800"
                                : "bg-orange-100 text-orange-800"
                            }`}
                          >
                            {ord.payment_status === "paid"
                              ? `Paid (${ord.payment_method || "Cash"})`
                              : "Unpaid"}
                          </span>
                        </div>
                      </div>

                      <ul className="mt-3 divide-y divide-stone-100 border-y py-2">
                        {ord.items.map((it, idx) => (
                          <li
                            key={idx}
                            className="flex items-center justify-between py-1.5 text-xs"
                          >
                            <div className="flex items-center gap-2">
                              <VegBadge isVeg={it.is_veg} />
                              <span className="font-semibold text-stone-800">
                                {it.quantity}× {it.name}
                              </span>
                            </div>
                            <span className="font-medium text-stone-700">
                              {settings.currency}
                              {(it.price * it.quantity).toFixed(2)}
                            </span>
                          </li>
                        ))}
                      </ul>

                      {ord.notes && (
                        <p className="mt-2 rounded-lg bg-amber-50 px-2.5 py-1 text-[11px] text-amber-900">
                          Note: {ord.notes}
                        </p>
                      )}

                      <div className="mt-3 flex flex-col items-stretch justify-between gap-2.5 sm:flex-row sm:items-center">
                        <div className="text-xs text-stone-600">
                          Subtotal: {settings.currency}
                          {ord.subtotal.toFixed(2)} · GST: {settings.currency}
                          {ord.gst_amount.toFixed(2)} ·{" "}
                          <strong className="text-sm text-stone-900">
                            Total: {settings.currency}
                            {ord.total.toFixed(2)}
                          </strong>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleReorder(ord.items)}
                          className="inline-flex w-full items-center justify-center gap-1 rounded-xl border border-saffron-300 bg-saffron-50 px-3 py-2 text-[11px] font-bold text-saffron-800 hover:bg-saffron-100 sm:w-auto sm:py-1.5"
                        >
                          <RotateCcw className="h-3 w-3" />
                          Reorder Same Items
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
