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
    <header className="sticky top-0 z-40 w-full border-b border-[#F8EFD9]/15 bg-[#661B22] text-[#F8EFD9]">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-8">
        <Link
          href="#beranda"
          className="inline-flex items-center whitespace-nowrap rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8EFD9]"
          aria-label={`Beranda ${brand.nama}`}
        >
          {brand.logo ? (
            <img
              src={brand.logo}
              alt={brand.nama}
              className="h-9 w-auto object-contain"
            />
          ) : (
            <span className="font-display text-2xl font-bold tracking-tight text-[#F8EFD9]">
              {brand.nama}
            </span>
          )}
        </Link>

        <nav
          aria-label="Navigasi utama"
          className="hidden items-center gap-7 text-sm font-medium text-[#F8EFD9]/80 sm:flex"
        >
          <a href="#etalase" className="transition hover:text-[#F8EFD9]">
            Etalase
          </a>
          <a href="#katalog" className="transition hover:text-[#F8EFD9]">
            Katalog
          </a>
          <a href="#cara-order" className="transition hover:text-[#F8EFD9]">
            Cara order
          </a>
          <a href="#faq" className="transition hover:text-[#F8EFD9]">
            FAQ
          </a>
        </nav>

        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={`Buka keranjang (${totalQty} item)`}
          className="whitespace-nowrap rounded-full bg-[#F8EFD9] px-4 py-2 text-xs font-semibold text-[#4A1218] transition hover:bg-white active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8EFD9] sm:text-sm"
        >
          Keranjang (<span className="tabular-nums">{totalQty}</span>)
        </button>
      </div>
    </header>
  );
}
