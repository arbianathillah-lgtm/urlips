"use client";

import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { brand } from "@/data/store";
import { useCartStore } from "@/store/cart";

export function Header() {
  const totalQty = useCartStore((state) =>
    state.items.reduce((sum, item) => sum + item.qty, 0)
  );
  const setOpen = useCartStore((state) => state.setOpen);

  return (
    <header className="sticky top-0 z-40 w-full bg-white/85 backdrop-blur-md border-b border-zinc-100">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E0849E] focus-visible:ring-offset-2"
          aria-label={`Beranda ${brand.nama}`}
        >
          {brand.logo ? (
            <img
              src={brand.logo}
              alt={brand.nama}
              className="h-8 w-auto object-contain"
            />
          ) : (
            <span className="font-display text-lg font-extrabold tracking-tight text-[#E0849E] sm:text-xl">
              {brand.nama}
            </span>
          )}
          <span className="hidden rounded-full chrome-ring px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-zinc-700 sm:inline-block">
            STUDIO
          </span>
        </Link>

        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={`Buka keranjang (${totalQty} item)`}
          className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#111114] shadow-xs transition hover:border-[#E0849E] hover:bg-[#FCE4EC]/40 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E0849E] sm:text-sm"
        >
          <ShoppingBag className="h-4 w-4 text-[#E0849E]" aria-hidden="true" />
          <span>Keranjang</span>
          <span
            className={`inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-bold tabular-nums transition ${
              totalQty > 0
                ? "bg-[#E0849E] text-white"
                : "bg-zinc-100 text-zinc-500"
            }`}
          >
            {totalQty}
          </span>
        </button>
      </div>
    </header>
  );
}
