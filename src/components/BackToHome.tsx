import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export function BackToHome({ currentLabel }: { currentLabel?: string }) {
  return (
    <nav
      aria-label="Breadcrumb"
      className="no-print mb-3 flex items-center gap-2 text-xs"
    >
      <Link
        href="/"
        className="group inline-flex items-center gap-1.5 font-semibold text-amber-900/80 transition hover:text-saffron-600"
      >
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-100 text-amber-800 transition group-hover:bg-saffron-500 group-hover:text-white">
          <ArrowLeft className="h-3.5 w-3.5" />
        </span>
        <span>Back to Home</span>
      </Link>
      {currentLabel && (
        <>
          <span className="text-stone-300">/</span>
          <span className="font-medium text-stone-500">{currentLabel}</span>
        </>
      )}
    </nav>
  );
}
