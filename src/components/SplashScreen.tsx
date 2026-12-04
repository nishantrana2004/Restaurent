"use client";

import { useEffect, useState } from "react";
import { ChefHat, Sparkles } from "lucide-react";

export function SplashScreen() {
  const [fading, setFading] = useState(false);
  const [done, setDone] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(3);

  useEffect(() => {
    const countdown = setInterval(() => {
      setSecondsLeft((prev) => (prev > 1 ? prev - 1 : 1));
    }, 1000);

    const fadeTimer = setTimeout(() => setFading(true), 2500);
    const hideTimer = setTimeout(() => setDone(true), 3000);

    return () => {
      clearInterval(countdown);
      clearTimeout(fadeTimer);
      clearTimeout(hideTimer);
    };
  }, []);

  if (done) return null;

  return (
    <div
      className={`no-print fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-stone-950 via-amber-950 to-stone-900 px-6 text-center text-white transition-opacity duration-500 ${
        fading ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      {/* Subtle Golden Pattern & Glow */}
      <div className="pointer-events-none absolute inset-0 opacity-20 bg-[radial-gradient(#ffb94a_1px,transparent_1px)] [background-size:24px_24px]" />
      <div className="pointer-events-none absolute h-80 w-80 rounded-full bg-saffron-500/20 blur-3xl sm:h-[28rem] sm:w-[28rem]" />

      <div className="relative z-10 flex max-w-2xl flex-col items-center">
        <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-saffron-400 to-amber-700 text-white shadow-2xl shadow-saffron-500/30 ring-4 ring-amber-400/20 sm:h-24 sm:w-24">
          <ChefHat className="h-10 w-10 sm:h-12 sm:w-12" />
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-500/15 px-4 py-1 text-[11px] font-bold uppercase tracking-widest text-amber-300 sm:text-xs">
          <Sparkles className="h-3.5 w-3.5" />
          Welcome To
        </span>

        <div className="mt-4 inline-flex flex-col items-end">
          <h1 className="text-4xl font-extrabold leading-none tracking-tight text-white sm:text-6xl lg:text-7xl">
            Apni Mehfil
          </h1>
          <p className="mt-1.5 text-xs font-semibold tracking-wider text-amber-300/95 sm:text-sm">
            — by Nishant Rana
          </p>
        </div>

        <p className="mt-5 max-w-md text-xs text-amber-100/80 sm:text-sm">
          Apno Ki Mehfil, Ghar Jaisa Swaad — Family Dining &amp; Smart Kitchen
        </p>

        {/* 5-Second Progress Bar */}
        <div className="mt-8 w-56 sm:w-72">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/15">
            <div className="splash-progress h-full rounded-full bg-gradient-to-r from-amber-300 via-saffron-500 to-amber-400" />
          </div>
          <p className="mt-2.5 text-[11px] font-medium text-amber-200/75">
            Opening in {secondsLeft}s...
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={() => {
          setFading(true);
          setTimeout(() => setDone(true), 250);
        }}
        className="absolute bottom-6 right-6 rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold text-amber-100 backdrop-blur transition hover:bg-white/20"
      >
        Skip →
      </button>
    </div>
  );
}
