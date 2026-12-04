"use client";

import { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  ChefHat,
  Circle,
  Eye,
  EyeOff,
  LogIn,
  Phone,
  ShoppingBag,
  UserPlus,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { useRestaurant } from "@/context/RestaurantContext";
import type { CustomerUser } from "@/lib/types";
import { checkStrongPassword } from "@/lib/validation";

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const {
    settings,
    menu,
    draftOrder,
    setDraftOrder,
    placeOrder,
    loginCustomer,
    registerCustomer,
  } = useRestaurant();

  const redirectPath = searchParams.get("redirect") || "/menu";
  const tableParam = searchParams.get("table") || draftOrder?.tableId || "T1";
  const autoOrder = searchParams.get("autoOrder") === "1";

  const [mode, setMode] = useState<"login" | "register">("login");
  const [loginPhone, setLoginPhone] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  const [regName, setRegName] = useState("");
  const [regPhone, setRegPhone] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [showLoginPass, setShowLoginPass] = useState(false);
  const [showRegPass, setShowRegPass] = useState(false);
  const [error, setError] = useState("");

  const passwordStatus = useMemo(
    () => checkStrongPassword(regPassword),
    [regPassword]
  );

  const pendingItems = useMemo(() => {
    if (!draftOrder) return [];
    return Object.entries(draftOrder.items)
      .map(([idStr, qty]) => {
        const dish = menu.find((m) => m.id === Number(idStr));
        return dish && qty > 0 ? { dish, qty } : null;
      })
      .filter((x): x is { dish: (typeof menu)[number]; qty: number } => x !== null);
  }, [draftOrder, menu]);

  const pendingCount = pendingItems.reduce((s, x) => s + x.qty, 0);
  const pendingSubtotal = pendingItems.reduce(
    (s, x) => s + x.dish.price * x.qty,
    0
  );
  const pendingTotal =
    Math.round(
      (pendingSubtotal + (pendingSubtotal * settings.gstPercent) / 100) * 100
    ) / 100;

  function completeAuth(customer: CustomerUser) {
    if (autoOrder && pendingItems.length > 0 && draftOrder) {
      const created = placeOrder({
        tableId: draftOrder.tableId || tableParam,
        customerName: draftOrder.customerName.trim() || customer.name,
        customerPhone: customer.phone,
        notes: draftOrder.notes || "",
        items: pendingItems.map(({ dish, qty }) => ({
          menu_item_id: dish.id,
          name: dish.name,
          price: dish.price,
          quantity: qty,
          is_veg: dish.is_veg,
        })),
      });
      setDraftOrder(null);
      router.push(
        `/track?table=${encodeURIComponent(
          draftOrder.tableId || tableParam
        )}&order=${encodeURIComponent(created.order_code)}`
      );
      return;
    }

    const target =
      redirectPath === "/menu"
        ? `/menu?table=${encodeURIComponent(tableParam)}`
        : redirectPath;
    router.push(target);
  }

  function handleLoginSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const res = loginCustomer(loginPhone, loginPassword);
    if (!res.ok || !res.customer) {
      setError(res.error || "Invalid mobile number or password.");
      return;
    }
    completeAuth(res.customer);
  }

  function handleRegisterSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const res = registerCustomer({
      name: regName,
      phone: regPhone,
      email: regEmail,
      password: regPassword,
    });
    if (!res.ok || !res.customer) {
      setError(res.error || "Could not create account.");
      return;
    }
    completeAuth(res.customer);
  }

  return (
    <div className="min-h-screen pb-16">
      <Navbar />

      <div className="mx-auto max-w-md px-3 pt-4 sm:px-4 sm:pt-8">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs">
          <Link
            href="/"
            className="group inline-flex items-center gap-1.5 font-semibold text-amber-900/80 transition hover:text-saffron-600"
          >
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-100 text-amber-800 transition group-hover:bg-saffron-500 group-hover:text-white">
              <ArrowLeft className="h-3.5 w-3.5" />
            </span>
            <span>Back to Home</span>
          </Link>
          <Link
            href={`/menu?table=${encodeURIComponent(tableParam)}`}
            className="inline-flex items-center gap-1 font-semibold text-stone-500 transition hover:text-saffron-600"
          >
            <span>Back to Digital Menu →</span>
          </Link>
        </div>

        {autoOrder && pendingCount > 0 && (
          <div className="mb-4 flex items-center justify-between gap-3 rounded-2xl border border-saffron-300 bg-saffron-50 px-4 py-3 text-xs text-saffron-900">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-saffron-500 text-white">
                <ShoppingBag className="h-4 w-4" />
              </span>
              <div>
                <p className="font-bold">
                  Table {draftOrder?.tableId || tableParam} · {pendingCount}{" "}
                  item(s) ready
                </p>
                <p className="text-[11px] text-saffron-800">
                  Login ya Register karte hi aapka order Kitchen mein chala
                  jayega!
                </p>
              </div>
            </div>
            <span className="font-extrabold text-stone-900">
              {settings.currency}
              {pendingTotal.toFixed(2)}
            </span>
          </div>
        )}

        <div className="overflow-hidden rounded-2xl border border-amber-200 bg-white shadow-sm">
          <div className="border-b bg-gradient-to-br from-stone-900 to-amber-950 px-6 py-5 text-white">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-saffron-500 text-white">
                <ChefHat className="h-5 w-5" />
              </span>
              <div>
                <h1 className="text-lg font-extrabold leading-tight">
                  {settings.restaurantName}
                </h1>
                <p className="text-xs text-amber-200">
                  Customer Login &amp; New User Registration
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 border-b bg-stone-50 p-1.5">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError("");
              }}
              className={`inline-flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-bold transition ${mode === "login"
                ? "bg-white text-stone-900 shadow-xs"
                : "text-stone-500 hover:text-stone-800"
                }`}
            >
              <LogIn className="h-3.5 w-3.5" />
              Login
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("register");
                setError("");
              }}
              className={`inline-flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-bold transition ${mode === "register"
                ? "bg-white text-stone-900 shadow-xs"
                : "text-stone-500 hover:text-stone-800"
                }`}
            >
              <UserPlus className="h-3.5 w-3.5" />
              New User Register
            </button>
          </div>

          <div className="p-4 sm:p-6">
            {error && (
              <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
                {error}
              </div>
            )}

            {mode === "login" ? (
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-stone-700">
                    Mobile Number or Email *
                  </label>
                  <div className="relative mt-1">
                    <Phone className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-stone-400" />
                    <input
                      required
                      type="text"
                      value={loginPhone}
                      onChange={(e) => setLoginPhone(e.target.value)}
                      placeholder="e.g. 9720656190 or nishantrana9720@gmail.com"
                      className="w-full rounded-xl border border-stone-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-saffron-500 focus:ring-2 focus:ring-saffron-200"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-700">
                    Password *
                  </label>
                  <div className="relative mt-1">
                    <input
                      required
                      type={showLoginPass ? "text" : "password"}
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full rounded-xl border border-stone-200 py-2.5 pl-3.5 pr-10 text-sm outline-none focus:border-saffron-500 focus:ring-2 focus:ring-saffron-200"
                    />
                    <button
                      type="button"
                      onClick={() => setShowLoginPass((v) => !v)}
                      className="absolute right-3 top-2.5 text-stone-400 hover:text-stone-700"
                      aria-label="Toggle password visibility"
                    >
                      {showLoginPass ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-amber-50 px-3 py-2 text-[11px] text-amber-900">
                  <span>
                    Demo: <strong>9720656190</strong> ya{" "}
                    <strong>nishantrana9720@gmail.com</strong> ·{" "}
                    <strong>Apni@123</strong>
                  </span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setLoginPhone("9720656190");
                        setLoginPassword("Apni@123");
                        setError("");
                      }}
                      className="font-bold text-saffron-700 underline hover:text-saffron-900"
                    >
                      Use Phone
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setLoginPhone("nishantrana9720@gmail.com");
                        setLoginPassword("Apni@123");
                        setError("");
                      }}
                      className="font-bold text-saffron-700 underline hover:text-saffron-900"
                    >
                      Use Email
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full rounded-xl bg-saffron-500 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-saffron-600"
                >
                  {autoOrder && pendingCount > 0
                    ? "Login & Send Order to Kitchen"
                    : "Login"}
                </button>

                <p className="text-center text-xs text-stone-500">
                  Naye customer hain?{" "}
                  <button
                    type="button"
                    onClick={() => {
                      setMode("register");
                      setError("");
                    }}
                    className="font-bold text-saffron-600 hover:underline"
                  >
                    New User Register karein
                  </button>
                </p>
              </form>
            ) : (
              <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-stone-700">
                    Full Name *
                  </label>
                  <input
                    required
                    type="text"
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="e.g. Nishant Rana"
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
                    value={regPhone}
                    onChange={(e) => setRegPhone(e.target.value)}
                    placeholder="10-digit mobile number"
                    className="mt-1 w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm outline-none focus:border-saffron-500 focus:ring-2 focus:ring-saffron-200"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700">
                    Email *
                  </label>
                  <input
                    required
                    type="email"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="mt-1 w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm outline-none focus:border-saffron-500 focus:ring-2 focus:ring-saffron-200"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700">
                    Create Strong Password *
                  </label>
                  <div className="relative mt-1">
                    <input
                      required
                      type={showRegPass ? "text" : "password"}
                      minLength={8}
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      placeholder="e.g. Apni@123"
                      className="w-full rounded-xl border border-stone-200 py-2.5 pl-3.5 pr-10 text-sm outline-none focus:border-saffron-500 focus:ring-2 focus:ring-saffron-200"
                    />
                    <button
                      type="button"
                      onClick={() => setShowRegPass((v) => !v)}
                      className="absolute right-3 top-2.5 text-stone-400 hover:text-stone-700"
                      aria-label="Toggle password visibility"
                    >
                      {showRegPass ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>

                  {/* Live Password Rules Checklist */}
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
                        className={`flex items-center gap-1.5 ${ok ? "font-semibold text-emerald-700" : "text-stone-500"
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

                <button
                  type="submit"
                  className="mt-1 w-full rounded-xl bg-saffron-500 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-saffron-600"
                >
                  {autoOrder && pendingCount > 0
                    ? "Register & Send Order to Kitchen"
                    : "Create Account"}
                </button>

                <p className="text-center text-xs text-stone-500">
                  Already registered?{" "}
                  <button
                    type="button"
                    onClick={() => {
                      setMode("login");
                      setError("");
                    }}
                    className="font-bold text-saffron-600 hover:underline"
                  >
                    Login here
                  </button>
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center text-sm text-stone-500">
          Loading Login Page...
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  );
}
