"use client";

import Link from "next/link";
import { brand } from "@/data/store";
import { useCartStore } from "@/store/cart";

export function Header() {
  const totalQty = useCartStore((state) =>
    state.items.reduce((sum, item) => sum + item.qty, 0)
  );
  const setOpen = useCartStore((state) => state.setOpen);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#1F1A2E]/10 bg-[#FFFDF8]/92 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-8">
        <Link
          href="#beranda"
          className="inline-flex items-center gap-2 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3D6BFF] rounded-lg"
          aria-label={`Beranda ${brand.nama}`}
        >
          {brand.logo ? (
            <img
              src={brand.logo}
              alt={brand.nama}
              className="h-9 w-auto object-contain"
            />
          ) : (
            <span className="font-display text-2xl font-extrabold tracking-tight text-[#1F1A2E]">
              {brand.nama}
            </span>
          )}
        </Link>

        <nav
          aria-label="Navigasi utama"
          className="hidden items-center gap-7 text-sm font-medium text-[#5C5570] sm:flex"
        >
          <a href="#etalase" className="transition hover:text-[#1F1A2E]">
            Etalase
          </a>
          <a href="#katalog" className="transition hover:text-[#1F1A2E]">
            Katalog
          </a>
          <a href="#cara-order" className="transition hover:text-[#1F1A2E]">
            Cara order
          </a>
          <a href="#faq" className="transition hover:text-[#1F1A2E]">
            FAQ
          </a>
        </nav>

        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={`Buka keranjang (${totalQty} item)`}
          className="whitespace-nowrap rounded-full bg-[#1F1A2E] px-4 py-2 text-xs font-bold text-[#FFFDF8] transition hover:bg-[#3D6BFF] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3D6BFF] sm:text-sm"
        >
          Keranjang (<span className="tabular-nums">{totalQty}</span>)
        </button>
      </div>
    </header>
  );
}
