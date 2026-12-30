"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from "lucide-react";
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
    errors.nama = "Isi nama lengkap minimal 2 huruf ya.";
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
            className="fixed inset-0 bg-[#111114]/45 backdrop-blur-[2px]"
          />

          {/* Drawer panel */}
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-zinc-100 px-5 py-4">
              <div className="flex items-center gap-2.5">
                {step === "checkout" && (
                  <button
                    type="button"
                    onClick={() => {
                      setStep("cart");
                      setWaOpened(false);
                    }}
                    aria-label="Kembali ke keranjang"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-zinc-200 text-[#111114] transition hover:border-[#E0849E] hover:bg-[#FCE4EC]"
                  >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
                <h2 className="font-display text-lg font-extrabold text-[#111114]">
                  {step === "cart" ? "Keranjang Kamu" : "Data Pengiriman"}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Tutup keranjang"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-zinc-200 text-[#111114] transition hover:border-[#E0849E] hover:bg-[#FCE4EC]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-5 py-4">
              {detailedItems.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center py-12 text-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#FCE4EC]">
                    <ShoppingBag
                      className="h-7 w-7 text-[#E0849E]"
                      aria-hidden="true"
                    />
                  </div>
                  <p className="mt-4 font-display text-lg font-bold text-[#111114]">
                    Keranjang masih kosong
                  </p>
                  <p className="mt-1 max-w-xs text-xs text-[#5F5F68]">
                    Coba gantung keychain di Studio dulu atau langsung pilih
                    dari katalog cepat.
                  </p>
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    className="mt-5 rounded-full bg-[#111114] px-6 py-2.5 text-xs font-bold text-white transition hover:bg-[#E0849E]"
                  >
                    Pilih keychain dulu
                  </button>
                </div>
              ) : step === "cart" ? (
                <ul className="space-y-3">
                  {detailedItems.map(({ product, qty }) => {
                    const atMax = qty >= product.stok;
                    return (
                      <li
                        key={product.id}
                        className="flex gap-3 rounded-2xl border border-zinc-100 bg-zinc-50/60 p-3"
                      >
                        <div
                          className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl p-2"
                          style={{ backgroundColor: product.warnaTema }}
                        >
                          <img
                            src={product.foto[0]}
                            alt={product.nama}
                            className="h-full w-full object-contain"
                          />
                        </div>

                        <div className="flex min-w-0 flex-1 flex-col justify-between">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="truncate text-sm font-bold text-[#111114]">
                                {product.nama}
                              </p>
                              <p className="text-xs font-semibold tabular-nums text-[#5F5F68]">
                                {formatRupiah(product.harga)} / pcs
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeItem(product.id)}
                              aria-label={`Hapus ${product.nama}`}
                              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-zinc-400 transition hover:bg-white hover:text-[#C66481]"
                            >
                              <Trash2 className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </div>

                          <div className="mt-2 flex items-center justify-between gap-2">
                            <div className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-1.5 py-0.5">
                              <button
                                type="button"
                                onClick={() => updateQty(product.id, qty - 1)}
                                disabled={qty <= 1}
                                aria-label={`Kurangi jumlah ${product.nama}`}
                                className="inline-flex h-6 w-6 items-center justify-center rounded-full text-[#111114] transition hover:bg-zinc-100 disabled:opacity-35"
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
                                className="inline-flex h-6 w-6 items-center justify-center rounded-full text-[#111114] transition hover:bg-zinc-100 disabled:opacity-35"
                              >
                                <Plus className="h-3 w-3" aria-hidden="true" />
                              </button>
                            </div>

                            <span className="text-sm font-extrabold tabular-nums text-[#111114]">
                              {formatRupiah(product.harga * qty)}
                            </span>
                          </div>

                          {atMax && (
                            <p className="mt-1 text-[10px] font-semibold text-[#C66481]">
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
                  <div className="rounded-2xl border border-[#E0849E]/30 bg-[#FCE4EC]/35 px-3.5 py-2.5 text-xs leading-relaxed text-[#111114]">
                    Ongkir dan pembayaran dikonfirmasi lewat WhatsApp. Stok
                    dipastikan oleh admin.
                  </div>

                  <div>
                    <label
                      htmlFor="co-nama"
                      className="mb-1 block text-xs font-bold text-[#111114]"
                    >
                      Nama lengkap <span className="text-[#C66481]">*</span>
                    </label>
                    <input
                      id="co-nama"
                      type="text"
                      value={form.nama}
                      onChange={(e) => handleFieldChange("nama", e.target.value)}
                      placeholder="Contoh: Nabila Putri"
                      className={`w-full rounded-2xl border px-3.5 py-2.5 text-sm outline-none transition ${
                        errors.nama
                          ? "border-red-400 bg-red-50/40"
                          : "border-zinc-200 focus:border-[#E0849E]"
                      }`}
                    />
                    {errors.nama && (
                      <p className="mt-1 text-[11px] font-semibold text-red-600">
                        {errors.nama}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="co-hp"
                      className="mb-1 block text-xs font-bold text-[#111114]"
                    >
                      Nomor HP / WhatsApp{" "}
                      <span className="text-[#C66481]">*</span>
                    </label>
                    <input
                      id="co-hp"
                      type="tel"
                      inputMode="tel"
                      value={form.hp}
                      onChange={(e) => handleFieldChange("hp", e.target.value)}
                      placeholder="081234567890"
                      className={`w-full rounded-2xl border px-3.5 py-2.5 text-sm outline-none transition ${
                        errors.hp
                          ? "border-red-400 bg-red-50/40"
                          : "border-zinc-200 focus:border-[#E0849E]"
                      }`}
                    />
                    {errors.hp && (
                      <p className="mt-1 text-[11px] font-semibold text-red-600">
                        {errors.hp}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="co-alamat"
                      className="mb-1 block text-xs font-bold text-[#111114]"
                    >
                      Alamat lengkap <span className="text-[#C66481]">*</span>
                    </label>
                    <textarea
                      id="co-alamat"
                      rows={3}
                      value={form.alamat}
                      onChange={(e) =>
                        handleFieldChange("alamat", e.target.value)
                      }
                      placeholder="Nama jalan, nomor rumah, RT/RW, patokan"
                      className={`w-full resize-none rounded-2xl border px-3.5 py-2.5 text-sm outline-none transition ${
                        errors.alamat
                          ? "border-red-400 bg-red-50/40"
                          : "border-zinc-200 focus:border-[#E0849E]"
                      }`}
                    />
                    {errors.alamat && (
                      <p className="mt-1 text-[11px] font-semibold text-red-600">
                        {errors.alamat}
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="co-kecamatan"
                        className="mb-1 block text-xs font-bold text-[#111114]"
                      >
                        Kecamatan <span className="text-[#C66481]">*</span>
                      </label>
                      <input
                        id="co-kecamatan"
                        type="text"
                        value={form.kecamatan}
                        onChange={(e) =>
                          handleFieldChange("kecamatan", e.target.value)
                        }
                        placeholder="Contoh: Kebayoran Baru"
                        className={`w-full rounded-2xl border px-3.5 py-2.5 text-sm outline-none transition ${
                          errors.kecamatan
                            ? "border-red-400 bg-red-50/40"
                            : "border-zinc-200 focus:border-[#E0849E]"
                        }`}
                      />
                      {errors.kecamatan && (
                        <p className="mt-1 text-[11px] font-semibold text-red-600">
                          {errors.kecamatan}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="co-kota"
                        className="mb-1 block text-xs font-bold text-[#111114]"
                      >
                        Kota / Kabupaten{" "}
                        <span className="text-[#C66481]">*</span>
                      </label>
                      <input
                        id="co-kota"
                        type="text"
                        value={form.kota}
                        onChange={(e) =>
                          handleFieldChange("kota", e.target.value)
                        }
                        placeholder="Contoh: Jakarta Selatan"
                        className={`w-full rounded-2xl border px-3.5 py-2.5 text-sm outline-none transition ${
                          errors.kota
                            ? "border-red-400 bg-red-50/40"
                            : "border-zinc-200 focus:border-[#E0849E]"
                        }`}
                      />
                      {errors.kota && (
                        <p className="mt-1 text-[11px] font-semibold text-red-600">
                          {errors.kota}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="co-kodepos"
                      className="mb-1 block text-xs font-bold text-[#111114]"
                    >
                      Kode pos <span className="text-[#C66481]">*</span>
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
                      className={`w-full rounded-2xl border px-3.5 py-2.5 text-sm outline-none transition ${
                        errors.kodePos
                          ? "border-red-400 bg-red-50/40"
                          : "border-zinc-200 focus:border-[#E0849E]"
                      }`}
                    />
                    {errors.kodePos && (
                      <p className="mt-1 text-[11px] font-semibold text-red-600">
                        {errors.kodePos}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="co-catatan"
                      className="mb-1 block text-xs font-bold text-[#111114]"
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
                      placeholder="Contoh: bungkus kado / minta foto sebelum kirim"
                      className="w-full rounded-2xl border border-zinc-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-[#E0849E]"
                    />
                  </div>

                  {waOpened && (
                    <p
                      role="status"
                      className="rounded-2xl bg-zinc-900 px-3.5 py-2.5 text-xs leading-relaxed text-white"
                    >
                      Format pesanan dibuka di WhatsApp. Kirim pesannya ke
                      admin untuk konfirmasi stok, ongkir, dan pembayaran ya.
                    </p>
                  )}

                  <p className="text-[11px] leading-relaxed text-[#5F5F68]">
                    Privasi: data form ini hanya dipakai untuk menyusun pesan
                    pesanan WhatsApp dan tidak dikirim ke server lain.
                  </p>
                </form>
              )}
            </div>

            {/* Footer totals & CTA */}
            {detailedItems.length > 0 && (
              <div className="border-t border-zinc-100 bg-white px-5 py-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#5F5F68]">
                    Subtotal (belum ongkir)
                  </span>
                  <span className="font-display text-xl font-extrabold tabular-nums text-[#111114]">
                    {formatRupiah(subtotal)}
                  </span>
                </div>

                {step === "cart" ? (
                  <>
                    <p className="mt-1 text-[11px] text-[#5F5F68]">
                      Ongkir dan pembayaran dikonfirmasi lewat WhatsApp. Stok
                      dipastikan oleh admin.
                    </p>
                    <button
                      type="button"
                      onClick={() => setStep("checkout")}
                      className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#111114] px-5 py-3.5 text-sm font-bold text-white transition hover:bg-[#E0849E] active:scale-[0.98]"
                    >
                      <span>Lanjut checkout WhatsApp</span>
                    </button>
                  </>
                ) : (
                  <button
                    type="submit"
                    form="wa-checkout-form"
                    className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#E0849E] px-5 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#C66481] active:scale-[0.98]"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    <span>Kirim pesanan lewat WhatsApp</span>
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
