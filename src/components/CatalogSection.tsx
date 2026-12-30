"use client";

import { useMemo, useState } from "react";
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
      window.setTimeout(() => setFeedback(null), 2400);
    } else {
      setFeedback(`Stok ${product.nama} di keranjang sudah maksimal.`);
      window.setTimeout(() => setFeedback(null), 2400);
    }
  };

  return (
    <section
      id="katalog"
      aria-labelledby="katalog-heading"
      className="bg-[#FFFDF8] text-[#1F1A2E]"
    >
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-8 sm:py-20">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-bold text-[#3D6BFF]">Katalog</p>
            <h2
              id="katalog-heading"
              className="mt-1 font-display text-3xl font-extrabold tracking-tight text-[#1F1A2E] sm:text-4xl"
            >
              Semua edisi
            </h2>
          </div>

          {feedback ? (
            <p
              role="status"
              aria-live="polite"
              className="rounded-full bg-[#FFD23F] px-4 py-1.5 text-xs font-bold text-[#1F1A2E]"
            >
              {feedback}
            </p>
          ) : (
            <p className="text-sm font-medium text-[#5C5570]">
              {products.length} edisi tersedia
            </p>
          )}
        </div>

        <div className="mt-12 grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => {
            const outOfStock = product.stok <= 0;
            const justAdded = addedId === product.id;

            return (
              <article
                key={product.id}
                className="group flex flex-col"
              >
                {/* Frameless product photo — object-contain + CSS drop-shadow only */}
                <button
                  type="button"
                  onClick={() => onSelectDetail(product)}
                  aria-label={`Lihat detail ${product.nama}`}
                  className="flex aspect-square w-full cursor-pointer items-center justify-center p-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3D6BFF]"
                >
                  <img
                    src={product.foto}
                    alt={product.nama}
                    loading="lazy"
                    className={`max-h-full max-w-full object-contain drop-shadow-[0_18px_22px_rgba(31,26,46,0.22)] transition-transform duration-300 ease-out group-hover:-translate-y-1 group-hover:scale-[1.03] ${
                      outOfStock ? "opacity-60" : ""
                    }`}
                  />
                </button>

                {/* Info */}
                <div className="mt-4 flex flex-1 flex-col border-t border-[#1F1A2E]/10 pt-4">
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="font-display text-2xl font-extrabold text-[#1F1A2E]">
                      {product.nama}
                    </h3>
                    <p className="shrink-0 text-base font-bold tabular-nums text-[#1F1A2E]">
                      {formatRupiah(product.harga)}
                    </p>
                  </div>

                  <p className="mt-1 text-xs font-bold text-[#FF5C8A]">
                    {outOfStock ? "Habis" : `Stok ${product.stok}`}
                  </p>

                  <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#5C5570]">
                    {product.deskripsi}
                  </p>

                  <div className="mt-2.5 flex flex-wrap gap-x-2.5 gap-y-1 text-xs text-[#5C5570]">
                    <span>{product.ukuran}</span>
                    <span aria-hidden="true">·</span>
                    <span>{product.bahan}</span>
                  </div>

                  <div className="mt-5 flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => onSelectDetail(product)}
                      className="flex-1 rounded-full border-2 border-[#1F1A2E]/20 bg-transparent px-4 py-2.5 text-sm font-bold text-[#1F1A2E] transition hover:border-[#1F1A2E] active:scale-[0.98]"
                    >
                      Detail
                    </button>

                    <button
                      type="button"
                      disabled={outOfStock}
                      onClick={() => handleQuickAdd(product)}
                      className={`flex-1 rounded-full px-4 py-2.5 text-sm font-bold transition ${
                        outOfStock
                          ? "cursor-not-allowed bg-[#1F1A2E]/10 text-[#1F1A2E]/40"
                          : justAdded
                          ? "bg-[#FFD23F] text-[#1F1A2E]"
                          : "bg-[#1F1A2E] text-[#FFFDF8] hover:bg-[#3D6BFF] active:scale-[0.98]"
                      }`}
                    >
                      {outOfStock
                        ? "Habis"
                        : justAdded
                        ? "Ditambah"
                        : "Tambah"}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
