"use client";

import { useMemo, useState } from "react";
import { Check, Eye, Plus, ShoppingBag } from "lucide-react";
import { getActiveProducts, type Product } from "@/data/store";
import { formatRupiah } from "@/lib/format";
import { useCartStore } from "@/store/cart";

interface CatalogSectionProps {
  onSelectDetail: (product: Product) => void;
}

export function CatalogSection({ onSelectDetail }: CatalogSectionProps) {
  const products = useMemo(() => getActiveProducts(), []);
  const addItem = useCartStore((state) => state.addItem);
  const [addedId, setAddedId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleQuickAdd = (product: Product) => {
    const res = addItem(product.id, 1);
    if (res.added > 0) {
      setAddedId(product.id);
      setFeedback(
        res.capped
          ? `${product.nama} sudah mencapai batas stok di keranjang.`
          : `${product.nama} ditambahkan ke keranjang.`
      );
      window.setTimeout(() => setAddedId(null), 1500);
      window.setTimeout(() => setFeedback(null), 2600);
    } else {
      setFeedback(`Stok ${product.nama} di keranjang sudah maksimal.`);
      window.setTimeout(() => setFeedback(null), 2600);
    }
  };

  return (
    <section
      id="katalog"
      aria-labelledby="katalog-heading"
      className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20"
    >
      <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FCE4EC] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#C66481]">
            <ShoppingBag className="h-3 w-3" aria-hidden="true" />
            <span>Katalog Cepat</span>
          </span>
          <h2
            id="katalog-heading"
            className="mt-3 font-display text-2xl font-extrabold tracking-tight text-[#111114] sm:text-4xl"
          >
            Langsung pilih, tanpa ribet
          </h2>
          <p className="mt-1.5 max-w-xl text-sm text-[#5F5F68] sm:text-base">
            Sudah tahu mau yang mana? Langsung cek detail atau tambah ke
            keranjang di bawah ini.
          </p>
        </div>

        {feedback && (
          <p
            role="status"
            aria-live="polite"
            className="rounded-full bg-[#111114] px-4 py-2 text-xs font-semibold text-white shadow-sm"
          >
            {feedback}
          </p>
        )}
      </div>

      <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((product) => {
          const outOfStock = product.stok <= 0;
          const justAdded = addedId === product.id;

          return (
            <article
              key={product.id}
              className="group flex flex-col overflow-hidden rounded-[2rem] border border-zinc-100 bg-white shadow-[0_14px_34px_-22px_rgba(17,17,20,0.16)] transition hover:-translate-y-0.5 hover:border-[#E0849E]/45"
            >
              {/* Product visual box */}
              <div
                className="relative flex aspect-[4/3] items-center justify-center p-6 transition-colors"
                style={{ backgroundColor: product.warnaTema }}
              >
                {product.tag && (
                  <span className="absolute left-4 top-4 rounded-full chrome-ring px-3 py-1 text-[10px] font-bold tracking-wider text-zinc-800">
                    {product.tag}
                  </span>
                )}

                <span
                  className={`absolute right-4 top-4 rounded-full px-3 py-1 text-[11px] font-bold ${
                    outOfStock
                      ? "bg-[#111114] text-white"
                      : "bg-white/90 text-[#111114] shadow-xs"
                  }`}
                >
                  {outOfStock ? "Habis" : `Stok ${product.stok}`}
                </span>

                <button
                  type="button"
                  onClick={() => onSelectDetail(product)}
                  aria-label={`Lihat detail ${product.nama}`}
                  className="flex h-full w-full cursor-pointer items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E0849E] rounded-2xl"
                >
                  <img
                    src={product.foto[0]}
                    alt={product.nama}
                    loading="lazy"
                    className={`h-44 w-auto object-contain drop-shadow-[0_16px_22px_rgba(17,17,20,0.14)] transition-transform duration-300 group-hover:scale-105 ${
                      outOfStock ? "opacity-65 grayscale-[20%]" : ""
                    }`}
                  />
                </button>
              </div>

              {/* Card info */}
              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-display text-lg font-extrabold leading-snug text-[#111114]">
                    {product.nama}
                  </h3>
                  <p className="shrink-0 font-display text-lg font-extrabold tabular-nums text-[#E0849E]">
                    {formatRupiah(product.harga)}
                  </p>
                </div>

                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#5F5F68] sm:text-sm">
                  {product.deskripsi}
                </p>

                <div className="mt-3 flex flex-wrap gap-1.5 text-[11px] font-medium text-[#5F5F68]">
                  <span className="rounded-full bg-zinc-50 px-2.5 py-1 border border-zinc-100">
                    {product.ukuran}
                  </span>
                  <span className="rounded-full bg-zinc-50 px-2.5 py-1 border border-zinc-100">
                    {product.bahan}
                  </span>
                </div>

                {/* Actions */}
                <div className="mt-5 flex items-center gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => onSelectDetail(product)}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-zinc-200 bg-white px-4 py-2.5 text-xs font-bold text-[#111114] transition hover:border-[#E0849E] hover:bg-[#FCE4EC]/40 active:scale-[0.98] sm:text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E0849E]"
                  >
                    <Eye className="h-3.5 w-3.5 text-[#C66481]" aria-hidden="true" />
                    <span>Detail</span>
                  </button>

                  <button
                    type="button"
                    disabled={outOfStock}
                    onClick={() => handleQuickAdd(product)}
                    className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-bold transition sm:text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E0849E] ${
                      outOfStock
                        ? "cursor-not-allowed bg-zinc-100 text-zinc-400"
                        : justAdded
                        ? "bg-[#E0849E] text-white"
                        : "bg-[#111114] text-white hover:bg-[#E0849E] active:scale-[0.98]"
                    }`}
                  >
                    {outOfStock ? (
                      <span>Habis</span>
                    ) : justAdded ? (
                      <>
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Ditambah</span>
                      </>
                    ) : (
                      <>
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Tambah</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
