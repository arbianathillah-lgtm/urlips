"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Minus, Plus, Trash2, X } from "lucide-react";
import { getProductById } from "@/data/store";
import { formatRupiah } from "@/lib/format";
import {
  buildWhatsAppOrderUrl,
  type CheckoutFormData,
} from "@/lib/whatsapp";
import { useCartStore } from "@/store/cart";

type FormErrors = Partial<Record<keyof CheckoutFormData, string>>;

const INITIAL_FORM: CheckoutFormData = {
  nama: "",
  hp: "",
  alamat: "",
  kecamatan: "",
  kota: "",
  kodePos: "",
  catatan: "",
};

function validateForm(form: CheckoutFormData): FormErrors {
  const errors: FormErrors = {};

  if (!form.nama.trim() || form.nama.trim().length < 2) {
    errors.nama = "Isi nama lengkap minimal 2 huruf.";
  }

  const digitsHp = form.hp.replace(/[^\d]/g, "");
  if (!digitsHp || digitsHp.length < 9 || digitsHp.length > 15) {
    errors.hp = "Nomor HP/WhatsApp tidak valid (contoh: 081234567890).";
  }

  if (!form.alamat.trim() || form.alamat.trim().length < 10) {
    errors.alamat = "Isi alamat lengkap (jalan, nomor rumah, RT/RW).";
  }

  if (!form.kecamatan.trim()) {
    errors.kecamatan = "Kecamatan wajib diisi.";
  }

  if (!form.kota.trim()) {
    errors.kota = "Kota / Kabupaten wajib diisi.";
  }

  const digitsZip = form.kodePos.replace(/[^\d]/g, "");
  if (!digitsZip || digitsZip.length !== 5) {
    errors.kodePos = "Kode pos harus 5 digit angka.";
  }

  return errors;
}

export function CartDrawer() {
  const isOpen = useCartStore((state) => state.isOpen);
  const setOpen = useCartStore((state) => state.setOpen);
  const items = useCartStore((state) => state.items);
  const updateQty = useCartStore((state) => state.updateQty);
  const removeItem = useCartStore((state) => state.removeItem);

  const [step, setStep] = useState<"cart" | "checkout">("cart");
  const [form, setForm] = useState<CheckoutFormData>(INITIAL_FORM);
  const [errors, setErrors] = useState<FormErrors>({});
  const [waOpened, setWaOpened] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen, setOpen]);

  useEffect(() => {
    if (items.length === 0) {
      setStep("cart");
      setWaOpened(false);
    }
  }, [items.length]);

  const detailedItems = useMemo(() => {
    return items
      .map((item) => {
        const product = getProductById(item.productId);
        if (!product) return null;
        return { ...item, product };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);
  }, [items]);

  const subtotal = useMemo(
    () =>
      detailedItems.reduce(
        (sum, item) => sum + item.product.harga * item.qty,
        0
      ),
    [detailedItems]
  );

  const handleFieldChange = (
    field: keyof CheckoutFormData,
    value: string
  ) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmitWhatsApp = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors = validateForm(form);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const url = buildWhatsAppOrderUrl(items, form);
    setWaOpened(true);
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const inputBase =
    "w-full rounded-xl border-2 bg-white px-3.5 py-2.5 text-sm text-[#1F1A2E] placeholder:text-[#5C5570]/60 outline-none transition";

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Keranjang dan checkout WhatsApp"
        >
          {/* Backdrop */}
          <motion.button
            type="button"
            aria-label="Tutup keranjang"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
            className="fixed inset-0 bg-[#1F1A2E]/45 backdrop-blur-[2px]"
          />

          {/* Drawer */}
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex h-full w-full max-w-md flex-col bg-[#FFFDF8] text-[#1F1A2E] shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#1F1A2E]/10 px-5 py-4">
              <div className="flex items-center gap-2.5">
                {step === "checkout" && (
                  <button
                    type="button"
                    onClick={() => {
                      setStep("cart");
                      setWaOpened(false);
                    }}
                    aria-label="Kembali ke keranjang"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#1F1A2E]/15 text-[#1F1A2E] transition hover:border-[#1F1A2E]"
                  >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
                <h2 className="font-display text-2xl font-extrabold text-[#1F1A2E]">
                  {step === "cart" ? "Keranjang" : "Data pengiriman"}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Tutup keranjang"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#1F1A2E]/15 text-[#1F1A2E] transition hover:border-[#1F1A2E]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-5 py-5">
              {detailedItems.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center py-12 text-center">
                  <p className="font-display text-2xl font-extrabold text-[#1F1A2E]">
                    Keranjang kosong
                  </p>
                  <p className="mt-2 max-w-xs text-sm text-[#5C5570]">
                    Pilih edisi keychain dari etalase atau katalog untuk mulai
                    memesan.
                  </p>
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    className="mt-6 rounded-full bg-[#FFD23F] px-6 py-2.5 text-sm font-bold text-[#1F1A2E] transition hover:bg-[#FF5C8A] hover:text-[#FFFDF8]"
                  >
                    Lihat koleksi
                  </button>
                </div>
              ) : step === "cart" ? (
                <ul className="divide-y divide-[#1F1A2E]/10">
                  {detailedItems.map(({ product, qty }) => {
                    const atMax = qty >= product.stok;
                    return (
                      <li key={product.id} className="flex gap-4 py-4 first:pt-0">
                        {/* Frameless thumbnail — object-contain + CSS drop-shadow only */}
                        <div className="flex h-20 w-20 shrink-0 items-center justify-center">
                          <img
                            src={product.foto}
                            alt={product.nama}
                            className="max-h-full max-w-full object-contain drop-shadow-[0_6px_10px_rgba(31,26,46,0.22)]"
                          />
                        </div>

                        <div className="flex min-w-0 flex-1 flex-col justify-between">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="truncate font-display text-lg font-extrabold leading-tight text-[#1F1A2E]">
                                {product.nama}
                              </p>
                              <p className="mt-0.5 text-xs font-medium tabular-nums text-[#5C5570]">
                                {formatRupiah(product.harga)} / pcs
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeItem(product.id)}
                              aria-label={`Hapus ${product.nama}`}
                              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[#5C5570] transition hover:bg-[#FF5C8A]/15 hover:text-[#FF5C8A]"
                            >
                              <Trash2 className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </div>

                          <div className="mt-2.5 flex items-center justify-between gap-2">
                            <div className="inline-flex items-center gap-2 rounded-full border-2 border-[#1F1A2E]/15 bg-white px-1.5 py-0.5">
                              <button
                                type="button"
                                onClick={() => updateQty(product.id, qty - 1)}
                                disabled={qty <= 1}
                                aria-label={`Kurangi jumlah ${product.nama}`}
                                className="inline-flex h-6 w-6 items-center justify-center rounded-full text-[#1F1A2E] transition hover:bg-[#FFD23F] disabled:opacity-35"
                              >
                                <Minus className="h-3 w-3" aria-hidden="true" />
                              </button>
                              <span className="min-w-5 text-center text-xs font-bold tabular-nums">
                                {qty}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateQty(product.id, qty + 1)}
                                disabled={atMax}
                                aria-label={`Tambah jumlah ${product.nama}`}
                                className="inline-flex h-6 w-6 items-center justify-center rounded-full text-[#1F1A2E] transition hover:bg-[#FFD23F] disabled:opacity-35"
                              >
                                <Plus className="h-3 w-3" aria-hidden="true" />
                              </button>
                            </div>

                            <span className="text-sm font-bold tabular-nums text-[#1F1A2E]">
                              {formatRupiah(product.harga * qty)}
                            </span>
                          </div>

                          {atMax && (
                            <p className="mt-1.5 text-[11px] font-bold text-[#FF5C8A]">
                              Maksimal stok tersedia ({product.stok} pcs).
                            </p>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <form
                  id="wa-checkout-form"
                  onSubmit={handleSubmitWhatsApp}
                  noValidate
                  className="space-y-3.5"
                >
                  <p className="rounded-xl bg-[#FFD23F]/40 px-3.5 py-2.5 text-xs font-medium leading-relaxed text-[#1F1A2E]">
                    Ongkir dan pembayaran dikonfirmasi lewat WhatsApp. Stok
                    dipastikan oleh admin.
                  </p>

                  <div>
                    <label
                      htmlFor="co-nama"
                      className="mb-1 block text-xs font-bold text-[#1F1A2E]"
                    >
                      Nama lengkap
                    </label>
                    <input
                      id="co-nama"
                      type="text"
                      value={form.nama}
                      onChange={(e) => handleFieldChange("nama", e.target.value)}
                      placeholder="Contoh: Nabila Putri"
                      className={`${inputBase} ${
                        errors.nama
                          ? "border-[#FF5C8A]"
                          : "border-[#1F1A2E]/15 focus:border-[#3D6BFF]"
                      }`}
                    />
                    {errors.nama && (
                      <p className="mt-1 text-[11px] font-bold text-[#FF5C8A]">
                        {errors.nama}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="co-hp"
                      className="mb-1 block text-xs font-bold text-[#1F1A2E]"
                    >
                      Nomor HP / WhatsApp
                    </label>
                    <input
                      id="co-hp"
                      type="tel"
                      inputMode="tel"
                      value={form.hp}
                      onChange={(e) => handleFieldChange("hp", e.target.value)}
                      placeholder="081234567890"
                      className={`${inputBase} ${
                        errors.hp
                          ? "border-[#FF5C8A]"
                          : "border-[#1F1A2E]/15 focus:border-[#3D6BFF]"
                      }`}
                    />
                    {errors.hp && (
                      <p className="mt-1 text-[11px] font-bold text-[#FF5C8A]">
                        {errors.hp}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="co-alamat"
                      className="mb-1 block text-xs font-bold text-[#1F1A2E]"
                    >
                      Alamat lengkap
                    </label>
                    <textarea
                      id="co-alamat"
                      rows={3}
                      value={form.alamat}
                      onChange={(e) =>
                        handleFieldChange("alamat", e.target.value)
                      }
                      placeholder="Nama jalan, nomor rumah, RT/RW, patokan"
                      className={`${inputBase} resize-none ${
                        errors.alamat
                          ? "border-[#FF5C8A]"
                          : "border-[#1F1A2E]/15 focus:border-[#3D6BFF]"
                      }`}
                    />
                    {errors.alamat && (
                      <p className="mt-1 text-[11px] font-bold text-[#FF5C8A]">
                        {errors.alamat}
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="co-kecamatan"
                        className="mb-1 block text-xs font-bold text-[#1F1A2E]"
                      >
                        Kecamatan
                      </label>
                      <input
                        id="co-kecamatan"
                        type="text"
                        value={form.kecamatan}
                        onChange={(e) =>
                          handleFieldChange("kecamatan", e.target.value)
                        }
                        placeholder="Kebayoran Baru"
                        className={`${inputBase} ${
                          errors.kecamatan
                            ? "border-[#FF5C8A]"
                            : "border-[#1F1A2E]/15 focus:border-[#3D6BFF]"
                        }`}
                      />
                      {errors.kecamatan && (
                        <p className="mt-1 text-[11px] font-bold text-[#FF5C8A]">
                          {errors.kecamatan}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="co-kota"
                        className="mb-1 block text-xs font-bold text-[#1F1A2E]"
                      >
                        Kota / Kabupaten
                      </label>
                      <input
                        id="co-kota"
                        type="text"
                        value={form.kota}
                        onChange={(e) =>
                          handleFieldChange("kota", e.target.value)
                        }
                        placeholder="Jakarta Selatan"
                        className={`${inputBase} ${
                          errors.kota
                            ? "border-[#FF5C8A]"
                            : "border-[#1F1A2E]/15 focus:border-[#3D6BFF]"
                        }`}
                      />
                      {errors.kota && (
                        <p className="mt-1 text-[11px] font-bold text-[#FF5C8A]">
                          {errors.kota}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="co-kodepos"
                      className="mb-1 block text-xs font-bold text-[#1F1A2E]"
                    >
                      Kode pos
                    </label>
                    <input
                      id="co-kodepos"
                      type="text"
                      inputMode="numeric"
                      maxLength={5}
                      value={form.kodePos}
                      onChange={(e) =>
                        handleFieldChange(
                          "kodePos",
                          e.target.value.replace(/[^\d]/g, "")
                        )
                      }
                      placeholder="12150"
                      className={`${inputBase} ${
                        errors.kodePos
                          ? "border-[#FF5C8A]"
                          : "border-[#1F1A2E]/15 focus:border-[#3D6BFF]"
                      }`}
                    />
                    {errors.kodePos && (
                      <p className="mt-1 text-[11px] font-bold text-[#FF5C8A]">
                        {errors.kodePos}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="co-catatan"
                      className="mb-1 block text-xs font-bold text-[#1F1A2E]"
                    >
                      Catatan (opsional)
                    </label>
                    <input
                      id="co-catatan"
                      type="text"
                      value={form.catatan}
                      onChange={(e) =>
                        handleFieldChange("catatan", e.target.value)
                      }
                      placeholder="Contoh: bungkus rapi untuk hadiah"
                      className={`${inputBase} border-[#1F1A2E]/15 focus:border-[#3D6BFF]`}
                    />
                  </div>

                  {waOpened && (
                    <p
                      role="status"
                      className="rounded-xl bg-[#3D6BFF] px-3.5 py-2.5 text-xs font-medium leading-relaxed text-[#FFFDF8]"
                    >
                      Format pesanan dibuka di WhatsApp. Kirim pesannya ke
                      admin untuk konfirmasi stok, ongkir, dan pembayaran.
                    </p>
                  )}

                  <p className="text-[11px] leading-relaxed text-[#5C5570]">
                    Privasi: data form hanya digunakan untuk menyusun pesan
                    pesanan WhatsApp dan tidak dikirim ke server lain.
                  </p>
                </form>
              )}
            </div>

            {/* Footer */}
            {detailedItems.length > 0 && (
              <div className="border-t border-[#1F1A2E]/10 bg-[#FFFDF8] px-5 py-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-[#5C5570]">
                    Subtotal (belum ongkir)
                  </span>
                  <span className="font-display text-2xl font-extrabold tabular-nums text-[#1F1A2E]">
                    {formatRupiah(subtotal)}
                  </span>
                </div>

                {step === "cart" ? (
                  <>
                    <p className="mt-1 text-[11px] text-[#5C5570]">
                      Ongkir dan pembayaran dikonfirmasi lewat WhatsApp. Stok
                      dipastikan oleh admin.
                    </p>
                    <button
                      type="button"
                      onClick={() => setStep("checkout")}
                      className="mt-3.5 w-full rounded-full bg-[#1F1A2E] px-5 py-3 text-sm font-bold text-[#FFFDF8] transition hover:bg-[#3D6BFF] active:scale-[0.98]"
                    >
                      Lanjut checkout WhatsApp
                    </button>
                  </>
                ) : (
                  <button
                    type="submit"
                    form="wa-checkout-form"
                    className="mt-3.5 w-full rounded-full bg-[#FF5C8A] px-5 py-3 text-sm font-bold text-[#FFFDF8] transition hover:bg-[#1F1A2E] active:scale-[0.98]"
                  >
                    Kirim pesanan lewat WhatsApp
                  </button>
                )}
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
