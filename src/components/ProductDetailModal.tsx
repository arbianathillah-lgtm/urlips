"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Minus, Plus, X } from "lucide-react";
import type { Product } from "@/data/store";
import { formatRupiah } from "@/lib/format";
import { useCartStore } from "@/store/cart";

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
}

export function ProductDetailModal({
  product,
  onClose,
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
  const photos = product
    ? [
        { src: product.foto, label: "Sisi depan" },
        { src: product.fotoBelakang, label: "Sisi belakang" },
      ]
    : [];

  const handleAdd = () => {
    if (!product || outOfStock) return;
    const res = addItem(product.id, qty);
    if (res.added > 0) {
      setNotice(
        res.capped
          ? `${res.added} item ditambahkan (mencapai batas stok).`
          : `${res.added}x ${product.nama} masuk keranjang.`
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
            className="fixed inset-0 bg-[#4A1218]/50 backdrop-blur-[2px]"
          />

          {/* Bottom sheet (mobile) / Modal (desktop) */}
          <motion.div
            initial={{ opacity: 0, y: 36, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 36, scale: 0.98 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl bg-[#F8EFD9] text-[#4A1218] shadow-2xl sm:rounded-3xl"
          >
            {/* Mobile grab bar */}
            <div className="flex justify-center pt-2.5 sm:hidden">
              <span className="h-1.5 w-12 rounded-full bg-[#4A1218]/20" />
            </div>

            {/* Close button */}
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup"
              className="absolute right-4 top-4 z-20 inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#4A1218]/20 bg-[#F8EFD9] text-[#4A1218] transition hover:border-[#661B22]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>

            <div className="overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2">
                {/* Frameless gallery */}
                <div className="relative flex flex-col items-center justify-center p-6 sm:p-8">
                  <div className="relative flex h-60 w-full items-center justify-center sm:h-72">
                    <motion.img
                      key={`${product.id}-${activeIndex}`}
                      src={photos[activeIndex]?.src ?? product.foto}
                      alt={`${product.nama} — ${
                        photos[activeIndex]?.label ?? "Sisi depan"
                      }`}
                      initial={{ opacity: 0, x: 14 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.22 }}
                      drag="x"
                      dragConstraints={{ left: 0, right: 0 }}
                      onDragEnd={(_, info) => {
                        if (info.offset.x < -48) {
                          setActiveIndex((i) => (i + 1) % photos.length);
                        } else if (info.offset.x > 48) {
                          setActiveIndex(
                            (i) => (i - 1 + photos.length) % photos.length
                          );
                        }
                      }}
                      className="max-h-full max-w-full cursor-grab select-none object-contain drop-shadow-[0_18px_24px_rgba(74,18,24,0.28)] active:cursor-grabbing"
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setActiveIndex(
                          (i) => (i - 1 + photos.length) % photos.length
                        )
                      }
                      aria-label="Sisi sebelumnya"
                      className="absolute left-0 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#4A1218]/25 bg-[#F8EFD9] text-[#4A1218] transition hover:border-[#661B22]"
                    >
                      <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveIndex((i) => (i + 1) % photos.length)
                      }
                      aria-label="Sisi berikutnya"
                      className="absolute right-0 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#4A1218]/25 bg-[#F8EFD9] text-[#4A1218] transition hover:border-[#661B22]"
                    >
                      <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>

                  {/* Side toggle pills */}
                  <div className="mt-5 flex items-center gap-2">
                    {photos.map((photo, idx) => (
                      <button
                        key={photo.label}
                        type="button"
                        onClick={() => setActiveIndex(idx)}
                        className={`rounded-full px-3.5 py-1 text-xs font-semibold transition ${
                          idx === activeIndex
                            ? "bg-[#661B22] text-[#F8EFD9]"
                            : "border border-[#4A1218]/20 text-[#764046] hover:border-[#661B22]"
                        }`}
                      >
                        {photo.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Details */}
                <div className="flex flex-col p-5 sm:p-6">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#661B22]">
                    <span>Edisi {product.kode}</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {outOfStock ? "Habis" : `Stok ${product.stok}`}
                    </span>
                  </div>

                  <h2
                    id="detail-modal-title"
                    className="mt-1.5 font-display text-3xl font-bold leading-tight text-[#4A1218]"
                  >
                    {product.nama}
                  </h2>

                  <p className="mt-1 text-xl font-bold tabular-nums text-[#4A1218]">
                    {formatRupiah(product.harga)}
                  </p>

                  <p className="mt-2 font-hand text-xl font-semibold text-[#661B22]">
                    {product.mood}
                  </p>

                  <p className="mt-2 text-sm leading-relaxed text-[#764046]">
                    {product.deskripsi}
                  </p>

                  <dl className="mt-4 space-y-2 border-y border-[#4A1218]/15 py-3 text-xs">
                    <div className="flex justify-between gap-4">
                      <dt className="text-[#764046]">Ukuran</dt>
                      <dd className="text-right font-semibold text-[#4A1218]">
                        {product.ukuran}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-[#764046]">Bahan</dt>
                      <dd className="text-right font-semibold text-[#4A1218]">
                        {product.bahan}
                      </dd>
                    </div>
                  </dl>

                  {/* Quantity selector */}
                  {!outOfStock && (
                    <div className="mt-4 flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#4A1218]">
                        Jumlah
                      </span>
                      <div className="inline-flex items-center gap-3 rounded-full border border-[#4A1218]/20 bg-[#F8EFD9] px-2 py-1">
                        <button
                          type="button"
                          onClick={() => setQty((q) => Math.max(1, q - 1))}
                          disabled={qty <= 1}
                          aria-label="Kurangi jumlah"
                          className="inline-flex h-7 w-7 items-center justify-center rounded-full text-[#4A1218] transition hover:bg-[#661B22]/10 disabled:opacity-35"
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
                          className="inline-flex h-7 w-7 items-center justify-center rounded-full text-[#4A1218] transition hover:bg-[#661B22]/10 disabled:opacity-35"
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  )}

                  {notice && (
                    <p
                      role="status"
                      className="mt-3 rounded-xl bg-[#661B22]/10 px-3.5 py-2 text-xs font-semibold text-[#4A1218]"
                    >
                      {notice}
                    </p>
                  )}

                  <button
                    type="button"
                    disabled={outOfStock}
                    onClick={handleAdd}
                    className={`mt-5 w-full rounded-full px-5 py-3 text-sm font-semibold transition ${
                      outOfStock
                        ? "cursor-not-allowed bg-[#4A1218]/10 text-[#4A1218]/40"
                        : "bg-[#661B22] text-[#F8EFD9] hover:bg-[#4A1218] active:scale-[0.98]"
                    }`}
                  >
                    {outOfStock ? "Stok habis" : "Tambah ke keranjang"}
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
