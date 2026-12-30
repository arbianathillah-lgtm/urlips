"use client";

import { useMemo, useState } from "react";
import { getActiveProducts, type Product } from "@/data/store";
import { formatRupiah } from "@/lib/format";
import { useCartStore } from "@/store/cart";

interface CatalogSectionProps {
  onSelectDetail: (product: Product) => void;
}

const TILT_CLASSES = [
  "-rotate-3 group-hover:rotate-0",
  "rotate-2 group-hover:rotate-0",
  "-rotate-2 group-hover:rotate-0",
];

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
      className="bg-[#F8EFD9] text-[#4A1218]"
    >
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-8 sm:py-20">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-hand text-2xl font-semibold text-[#661B22]">
              semua koleksi
            </p>
            <h2
              id="katalog-heading"
              className="mt-0.5 font-display text-3xl font-bold tracking-tight text-[#4A1218] sm:text-4xl"
            >
              Pilih edisi favoritmu
            </h2>
          </div>

          {feedback ? (
            <p
              role="status"
              aria-live="polite"
              className="rounded-full bg-[#661B22] px-4 py-1.5 text-xs font-semibold text-[#F8EFD9]"
            >
              {feedback}
            </p>
          ) : (
            <p className="text-sm text-[#764046]">
              {products.length} edisi tersedia
            </p>
          )}
        </div>

        <div className="mt-12 grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product, idx) => {
            const outOfStock = product.stok <= 0;
            const justAdded = addedId === product.id;
            const tiltClass = TILT_CLASSES[idx % TILT_CLASSES.length];

            return (
              <article key={product.id} className="group flex flex-col">
                {/* Frameless photo — slightly tilted, straightens on hover */}
                <button
                  type="button"
                  onClick={() => onSelectDetail(product)}
                  aria-label={`Lihat detail ${product.nama}`}
                  className="flex aspect-square w-full cursor-pointer items-center justify-center p-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#661B22]"
                >
                  <img
                    src={product.foto}
                    alt={product.nama}
                    loading="lazy"
                    className={`max-h-full max-w-full object-contain drop-shadow-[0_18px_22px_rgba(74,18,24,0.22)] transition-transform duration-300 ease-out motion-reduce:rotate-0 motion-reduce:transform-none ${tiltClass} ${
                      outOfStock ? "opacity-60" : ""
                    }`}
                  />
                </button>

                {/* Info */}
                <div className="mt-4 flex flex-1 flex-col border-t border-[#4A1218]/15 pt-4">
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="font-display text-2xl font-bold text-[#4A1218]">
                      {product.nama}
                    </h3>
                    <p className="shrink-0 text-base font-bold tabular-nums text-[#4A1218]">
                      {formatRupiah(product.harga)}
                    </p>
                  </div>

                  <p className="mt-1 text-xs font-semibold text-[#661B22]">
                    {outOfStock ? "Habis" : `Stok ${product.stok}`}
                  </p>

                  <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#764046]">
                    {product.deskripsi}
                  </p>

                  <div className="mt-2.5 flex flex-wrap gap-x-2.5 gap-y-1 text-xs text-[#764046]">
                    <span>{product.ukuran}</span>
                    <span aria-hidden="true">·</span>
                    <span>{product.bahan}</span>
                  </div>

                  <div className="mt-5 flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => onSelectDetail(product)}
                      className="flex-1 rounded-full border border-[#4A1218]/30 bg-transparent px-4 py-2.5 text-sm font-semibold text-[#4A1218] transition hover:border-[#661B22] hover:bg-[#661B22]/5 active:scale-[0.98]"
                    >
                      Detail
                    </button>

                    <button
                      type="button"
                      disabled={outOfStock}
                      onClick={() => handleQuickAdd(product)}
                      className={`flex-1 rounded-full px-4 py-2.5 text-sm font-semibold transition ${
                        outOfStock
                          ? "cursor-not-allowed bg-[#4A1218]/10 text-[#4A1218]/40"
                          : justAdded
                          ? "bg-[#4A1218] text-[#F8EFD9]"
                          : "bg-[#661B22] text-[#F8EFD9] hover:bg-[#4A1218] active:scale-[0.98]"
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
