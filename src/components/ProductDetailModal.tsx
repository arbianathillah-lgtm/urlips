"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  X,
} from "lucide-react";
import type { Product } from "@/data/store";
import { formatRupiah } from "@/lib/format";
import { useCartStore } from "@/store/cart";

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onTryHang: (product: Product) => void;
}

export function ProductDetailModal({
  product,
  onClose,
  onTryHang,
}: ProductDetailModalProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [qty, setQty] = useState(1);
  const [notice, setNotice] = useState<string | null>(null);
  const addItem = useCartStore((state) => state.addItem);

  useEffect(() => {
    setActiveIndex(0);
    setQty(1);
    setNotice(null);
  }, [product?.id]);

  useEffect(() => {
    if (!product) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [product, onClose]);

  const outOfStock = !product || product.stok <= 0;
  const photos = product?.foto.length ? product.foto : [];

  const handleAdd = () => {
    if (!product || outOfStock) return;
    const res = addItem(product.id, qty);
    if (res.added > 0) {
      setNotice(
        res.capped
          ? `${res.added} item ditambahkan (mencapai batas stok).`
          : `${res.added}x ${product.nama} masuk keranjang!`
      );
    } else {
      setNotice("Jumlah di keranjang sudah mencapai batas stok.");
    }
  };

  return (
    <AnimatePresence>
      {product && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="detail-modal-title"
        >
          {/* Backdrop */}
          <motion.button
            type="button"
            aria-label="Tutup detail produk"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#111114]/45 backdrop-blur-[2px]"
          />

          {/* Sheet (mobile) / Modal (desktop) */}
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.98 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-[2rem] bg-white shadow-2xl sm:rounded-[2rem]"
          >
            {/* Mobile grab bar */}
            <div className="flex justify-center pt-2.5 sm:hidden">
              <span className="h-1.5 w-12 rounded-full bg-zinc-200" />
            </div>

            {/* Close button */}
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup"
              className="absolute right-4 top-4 z-20 inline-flex h-9 w-9 items-center justify-center rounded-full border border-zinc-200 bg-white/90 text-[#111114] shadow-xs transition hover:border-[#E0849E] hover:bg-[#FCE4EC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E0849E]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>

            <div className="overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2">
                {/* Swipeable Gallery */}
                <div
                  className="relative flex flex-col items-center justify-center p-6 sm:p-8"
                  style={{ backgroundColor: product.warnaTema }}
                >
                  <div className="relative flex h-56 w-full items-center justify-center sm:h-72">
                    <motion.img
                      key={`${product.id}-${activeIndex}`}
                      src={photos[activeIndex] ?? product.foto[0]}
                      alt={`${product.nama} foto ${activeIndex + 1}`}
                      initial={{ opacity: 0, x: 16 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.22 }}
                      drag={photos.length > 1 ? "x" : false}
                      dragConstraints={{ left: 0, right: 0 }}
                      onDragEnd={(_, info) => {
                        if (photos.length <= 1) return;
                        if (info.offset.x < -50) {
                          setActiveIndex((i) => (i + 1) % photos.length);
                        } else if (info.offset.x > 50) {
                          setActiveIndex(
                            (i) => (i - 1 + photos.length) % photos.length
                          );
                        }
                      }}
                      className="h-full w-auto cursor-grab select-none object-contain drop-shadow-[0_18px_24px_rgba(17,17,20,0.16)] active:cursor-grabbing"
                    />

                    {photos.length > 1 && (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            setActiveIndex(
                              (i) => (i - 1 + photos.length) % photos.length
                            )
                          }
                          aria-label="Foto sebelumnya"
                          className="absolute left-0 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-[#111114] shadow-xs transition hover:bg-[#E0849E] hover:text-white"
                        >
                          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setActiveIndex((i) => (i + 1) % photos.length)
                          }
                          aria-label="Foto berikutnya"
                          className="absolute right-0 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-[#111114] shadow-xs transition hover:bg-[#E0849E] hover:text-white"
                        >
                          <ChevronRight className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </>
                    )}
                  </div>

                  {photos.length > 1 && (
                    <div className="mt-4 flex items-center gap-1.5">
                      {photos.map((_, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setActiveIndex(idx)}
                          aria-label={`Lihat foto ${idx + 1}`}
                          className={`h-2 rounded-full transition-all ${
                            idx === activeIndex
                              ? "w-6 bg-[#111114]"
                              : "w-2 bg-[#111114]/25 hover:bg-[#111114]/50"
                          }`}
                        />
                      ))}
                    </div>
                  )}
                </div>

                {/* Info & actions */}
                <div className="flex flex-col p-5 sm:p-6">
                  <div className="flex flex-wrap items-center gap-2">
                    {product.tag && (
                      <span className="rounded-full chrome-ring px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-zinc-800">
                        {product.tag}
                      </span>
                    )}
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        outOfStock
                          ? "bg-[#111114] text-white"
                          : "bg-[#FCE4EC] text-[#C66481]"
                      }`}
                    >
                      {outOfStock ? "Habis" : `Stok tersedia: ${product.stok}`}
                    </span>
                  </div>

                  <h2
                    id="detail-modal-title"
                    className="mt-3 font-display text-2xl font-extrabold leading-tight text-[#111114]"
                  >
                    {product.nama}
                  </h2>

                  <p className="mt-1 font-display text-2xl font-extrabold tabular-nums text-[#E0849E]">
                    {formatRupiah(product.harga)}
                  </p>

                  <p className="mt-3 text-sm leading-relaxed text-[#5F5F68]">
                    {product.deskripsi}
                  </p>

                  <dl className="mt-4 space-y-2 rounded-2xl border border-zinc-100 bg-zinc-50/70 p-3.5 text-xs">
                    <div className="flex justify-between gap-3">
                      <dt className="font-semibold text-[#5F5F68]">Ukuran</dt>
                      <dd className="text-right font-bold text-[#111114]">
                        {product.ukuran}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-3 border-t border-zinc-200/60 pt-2">
                      <dt className="font-semibold text-[#5F5F68]">Bahan</dt>
                      <dd className="text-right font-bold text-[#111114]">
                        {product.bahan}
                      </dd>
                    </div>
                  </dl>

                  {/* Quantity selector */}
                  {!outOfStock && (
                    <div className="mt-4 flex items-center justify-between">
                      <span className="text-xs font-bold text-[#111114]">
                        Jumlah
                      </span>
                      <div className="inline-flex items-center gap-3 rounded-full border border-zinc-200 bg-white px-2 py-1">
                        <button
                          type="button"
                          onClick={() => setQty((q) => Math.max(1, q - 1))}
                          disabled={qty <= 1}
                          aria-label="Kurangi jumlah"
                          className="inline-flex h-7 w-7 items-center justify-center rounded-full text-[#111114] transition hover:bg-zinc-100 disabled:opacity-35"
                        >
                          <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <span className="min-w-6 text-center text-sm font-bold tabular-nums">
                          {qty}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setQty((q) => Math.min(product.stok, q + 1))
                          }
                          disabled={qty >= product.stok}
                          aria-label="Tambah jumlah"
                          className="inline-flex h-7 w-7 items-center justify-center rounded-full text-[#111114] transition hover:bg-zinc-100 disabled:opacity-35"
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  )}

                  {notice && (
                    <p
                      role="status"
                      className="mt-3 rounded-2xl bg-[#FCE4EC] px-3.5 py-2 text-xs font-semibold text-[#111114]"
                    >
                      {notice}
                    </p>
                  )}

                  {/* Actions */}
                  <div className="mt-5 flex flex-col gap-2.5">
                    <button
                      type="button"
                      disabled={outOfStock}
                      onClick={handleAdd}
                      className={`inline-flex w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E0849E] ${
                        outOfStock
                          ? "cursor-not-allowed bg-zinc-100 text-zinc-400"
                          : "bg-[#111114] text-white hover:bg-[#E0849E] active:scale-[0.98]"
                      }`}
                    >
                      <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                      <span>
                        {outOfStock ? "Stok habis" : "Tambah ke keranjang"}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        onTryHang(product);
                        onClose();
                      }}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#E0849E] bg-[#FCE4EC]/50 px-5 py-2.5 text-sm font-bold text-[#111114] transition hover:bg-[#E0849E] hover:text-white active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E0849E]"
                    >
                      <Sparkles className="h-4 w-4" aria-hidden="true" />
                      <span>Coba gantung di Studio</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
