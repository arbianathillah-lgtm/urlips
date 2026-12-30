"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  Check,
  Download,
  RotateCcw,
  ShoppingBag,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import {
  brand,
  getActiveProducts,
  getProductById,
  props as storeProps,
  type HangPoint,
  type Product,
  type PropItem,
} from "@/data/store";
import { formatRupiah } from "@/lib/format";
import { playCringSound } from "@/lib/sound";
import { exportStoryPng } from "@/lib/exportStory";
import { useCartStore } from "@/store/cart";
import { HangingCharm } from "@/components/HangingCharm";

interface HungCharm {
  instanceId: string;
  slotId: string;
  productId: string;
  swingTrigger: number;
  direction: number;
}

interface DragState {
  product: Product;
  x: number;
  y: number;
  hoveredSlotId: string | null;
}

export interface ExternalHangRequest {
  product: Product;
  token: number;
}

interface StudioGantungProps {
  externalHangRequest?: ExternalHangRequest | null;
}

const MAX_HANG = 3;

export function StudioGantung({ externalHangRequest }: StudioGantungProps = {}) {
  const activeProducts = useMemo(() => getActiveProducts(), []);
  const [selectedPropId, setSelectedPropId] = useState<PropItem["id"]>(
    storeProps[0].id
  );
  const [hungCharms, setHungCharms] = useState<HungCharm[]>([]);
  const [themeColor, setThemeColor] = useState<string>(
    activeProducts[0]?.warnaTema ?? "#FCE4EC"
  );
  const [soundOn, setSoundOn] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [toast, setToast] = useState<{ text: string; tone: "ok" | "warn" } | null>(
    null
  );
  const [dragState, setDragState] = useState<DragState | null>(null);

  const stageRef = useRef<HTMLDivElement>(null);
  const toastTimerRef = useRef<number | null>(null);
  const instanceCounterRef = useRef(0);

  const addMany = useCartStore((state) => state.addMany);

  const selectedProp = useMemo(
    () => storeProps.find((p) => p.id === selectedPropId) ?? storeProps[0],
    [selectedPropId]
  );

  const showToast = useCallback((text: string, tone: "ok" | "warn" = "ok") => {
    setToast({ text, tone });
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 2800);
  }, []);

  const triggerSound = useCallback(() => {
    if (soundOn) {
      playCringSound();
    }
  }, [soundOn]);

  const occupiedSlots = useMemo(
    () => new Set(hungCharms.map((h) => h.slotId)),
    [hungCharms]
  );

  const findNearestSlot = useCallback(
    (clientX: number, clientY: number): HangPoint | null => {
      const stage = stageRef.current;
      if (!stage) return null;
      const rect = stage.getBoundingClientRect();

      // Toleransi area drop sedikit lebih luas dari kotak stage agar ramah di HP
      const padding = 42;
      if (
        clientX < rect.left - padding ||
        clientX > rect.right + padding ||
        clientY < rect.top - padding ||
        clientY > rect.bottom + padding
      ) {
        return null;
      }

      const emptySlots = selectedProp.titikGantung.filter(
        (slot) => !occupiedSlots.has(slot.id)
      );
      if (emptySlots.length === 0) return null;

      let best: HangPoint = emptySlots[0];
      let bestDist = Infinity;

      for (const slot of emptySlots) {
        const sx = rect.left + (slot.x / 100) * rect.width;
        const sy = rect.top + (slot.y / 100) * rect.height;
        const dist = Math.hypot(clientX - sx, clientY - sy);
        if (dist < bestDist) {
          bestDist = dist;
          best = slot;
        }
      }

      return best;
    },
    [selectedProp.titikGantung, occupiedSlots]
  );

  const hangProduct = useCallback(
    (product: Product, preferredSlotId?: string) => {
      setThemeColor(product.warnaTema);

      if (hungCharms.length >= MAX_HANG) {
        showToast("Maksimal 3 keychain sekaligus. Lepas satu dulu ya.", "warn");
        return;
      }

      const emptySlots = selectedProp.titikGantung.filter(
        (s) => !occupiedSlots.has(s.id)
      );
      if (emptySlots.length === 0) {
        showToast("Semua titik gantung sudah terisi.", "warn");
        return;
      }

      const targetSlot =
        emptySlots.find((s) => s.id === preferredSlotId) ?? emptySlots[0];

      instanceCounterRef.current += 1;
      const newCharm: HungCharm = {
        instanceId: `hung-${instanceCounterRef.current}`,
        slotId: targetSlot.id,
        productId: product.id,
        swingTrigger: 1,
        direction: instanceCounterRef.current % 2 === 0 ? 1 : -1,
      };

      setHungCharms((prev) => [...prev, newCharm]);
      triggerSound();
    },
    [hungCharms.length, occupiedSlots, selectedProp.titikGantung, showToast, triggerSound]
  );

  // Terima permintaan "Coba gantung" dari Detail Produk
  const lastHandledTokenRef = useRef<number | null>(null);
  useEffect(() => {
    if (!externalHangRequest) return;
    if (lastHandledTokenRef.current === externalHangRequest.token) return;
    lastHandledTokenRef.current = externalHangRequest.token;
    hangProduct(externalHangRequest.product);
  }, [externalHangRequest, hangProduct]);

  const handlePropChange = useCallback(
    (propId: PropItem["id"]) => {
      if (propId === selectedPropId) return;
      const nextProp = storeProps.find((p) => p.id === propId) ?? storeProps[0];
      setSelectedPropId(propId);

      // Pindahkan keychain yang sudah tergantung ke koordinat barang baru
      setHungCharms((prev) =>
        prev.map((item, idx) => {
          const nextSlot =
            nextProp.titikGantung[idx] ?? nextProp.titikGantung[0];
          return {
            ...item,
            slotId: nextSlot.id,
            swingTrigger: item.swingTrigger + 1,
          };
        })
      );
      triggerSound();
    },
    [selectedPropId, triggerSound]
  );

  const handleNudge = useCallback(
    (instanceId: string) => {
      setHungCharms((prev) =>
        prev.map((item) =>
          item.instanceId === instanceId
            ? { ...item, swingTrigger: item.swingTrigger + 1 }
            : item
        )
      );
      triggerSound();
    },
    [triggerSound]
  );

  const handleRemove = useCallback((instanceId: string) => {
    setHungCharms((prev) => prev.filter((item) => item.instanceId !== instanceId));
  }, []);

  const handleReset = useCallback(() => {
    setHungCharms([]);
    setThemeColor(activeProducts[0]?.warnaTema ?? "#FCE4EC");
    showToast("Studio di-reset. Silakan gantung ulang.", "ok");
  }, [activeProducts, showToast]);

  const hungDetails = useMemo(() => {
    return hungCharms
      .map((item) => {
        const product = getProductById(item.productId);
        const slot =
          selectedProp.titikGantung.find((s) => s.id === item.slotId) ??
          selectedProp.titikGantung[0];
        if (!product || !slot) return null;
        return { ...item, product, slot };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);
  }, [hungCharms, selectedProp.titikGantung]);

  const totalPrice = useMemo(
    () => hungDetails.reduce((sum, item) => sum + item.product.harga, 0),
    [hungDetails]
  );

  const handleAddComboToCart = useCallback(() => {
    if (hungDetails.length === 0) {
      showToast("Gantung minimal 1 keychain dulu ya.", "warn");
      return;
    }

    const ids = hungDetails.map((h) => h.product.id);
    const { added, skippedOutOfStock } = addMany(ids);

    if (added > 0 && skippedOutOfStock > 0) {
      showToast(
        `${added} item masuk keranjang. ${skippedOutOfStock} item stok habis/maksimal dilewati.`,
        "warn"
      );
    } else if (added > 0) {
      showToast(`${added} keychain masuk keranjang!`, "ok");
      triggerSound();
    } else {
      showToast(
        "Item ini sedang habis atau sudah mencapai batas stok di keranjang.",
        "warn"
      );
    }
  }, [hungDetails, addMany, showToast, triggerSound]);

  const handleExportStory = useCallback(async () => {
    if (isExporting) return;
    setIsExporting(true);
    try {
      await exportStoryPng({
        brandName: brand.nama,
        prop: selectedProp,
        hungItems: hungDetails.map((h) => ({
          slotId: h.slotId,
          product: h.product,
          xPercent: h.slot.x,
          yPercent: h.slot.y,
        })),
        themeColor,
        totalPrice,
      });
      showToast("Gambar story 9:16 berhasil disimpan!", "ok");
    } catch {
      showToast("Gagal membuat gambar. Coba lagi ya.", "warn");
    } finally {
      setIsExporting(false);
    }
  }, [isExporting, selectedProp, hungDetails, themeColor, totalPrice, showToast]);

  // Pointer drag dari rak ke stage (khusus handle gambar, jadi scroll halaman aman)
  const startPointerDrag = (
    e: React.PointerEvent<HTMLButtonElement>,
    product: Product
  ) => {
    // Biarkan klik keyboard/middle-click berjalan normal
    if (e.button !== 0 && e.pointerType === "mouse") return;

    const startX = e.clientX;
    const startY = e.clientY;
    let moved = false;

    const handleMove = (ev: PointerEvent) => {
      const dist = Math.hypot(ev.clientX - startX, ev.clientY - startY);
      if (!moved && dist < 8) return;
      moved = true;
      const slot = findNearestSlot(ev.clientX, ev.clientY);
      setDragState({
        product,
        x: ev.clientX,
        y: ev.clientY,
        hoveredSlotId: slot?.id ?? null,
      });
    };

    const handleUp = (ev: PointerEvent) => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", handleUp);
      window.removeEventListener("pointercancel", handleUp);

      if (moved) {
        const slot = findNearestSlot(ev.clientX, ev.clientY);
        if (slot) {
          hangProduct(product, slot.id);
        }
        setDragState(null);
      } else {
        // Jika hanya tap cepat, langsung gantung ke titik kosong berikutnya
        hangProduct(product);
      }
    };

    window.addEventListener("pointermove", handleMove, { passive: true });
    window.addEventListener("pointerup", handleUp);
    window.addEventListener("pointercancel", handleUp);
  };

  return (
    <MotionConfig reducedMotion="user">
      <section
        id="studio"
        aria-label="Studio Gantung Keychain"
        className="relative w-full transition-colors duration-700"
        style={{
          background: `linear-gradient(180deg, #FFFFFF 0%, ${themeColor} 58%, #FFFFFF 100%)`,
        }}
      >
        <div className="mx-auto max-w-6xl px-4 pb-10 pt-6 sm:px-6 sm:pt-10 lg:pb-16">
          {/* Headline */}
          <div className="mx-auto max-w-2xl text-center">
            <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-[#E0849E]/30 bg-white/85 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#C66481] shadow-xs backdrop-blur-xs">
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              <span>Studio Interaktif</span>
            </div>
            <h1 className="font-display text-3xl font-extrabold leading-[1.08] tracking-tight text-[#111114] sm:text-5xl">
              Gantungin dulu,
              <span className="block text-[#E0849E]">baru checkout</span>
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-[#5F5F68] sm:text-base">
              Pilih barang di bawah, lalu tap atau seret keychain ke titik
              berdenyut. Coba sampai 3 charm sekaligus!
            </p>
          </div>

          {/* Prop switcher & quick utility pills */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <div
              role="tablist"
              aria-label="Pilih barang untuk digantung"
              className="inline-flex w-full items-center justify-center rounded-full border border-zinc-200/80 bg-white/90 p-1 shadow-xs backdrop-blur-xs sm:w-auto"
            >
              {storeProps.map((prop) => {
                const isActive = prop.id === selectedProp.id;
                return (
                  <button
                    key={prop.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => handlePropChange(prop.id)}
                    className={`flex-1 whitespace-nowrap rounded-full px-4 py-2 text-xs font-bold transition sm:flex-none sm:px-5 sm:text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E0849E] ${
                      isActive
                        ? "bg-[#111114] text-white shadow-sm"
                        : "text-[#5F5F68] hover:text-[#111114]"
                    }`}
                  >
                    {prop.nama}
                  </button>
                );
              })}
            </div>

            <div className="flex w-full items-center justify-center gap-2 sm:w-auto sm:justify-end">
              <button
                type="button"
                onClick={() => {
                  const next = !soundOn;
                  setSoundOn(next);
                  if (next) {
                    setTimeout(() => playCringSound(), 40);
                  }
                }}
                aria-pressed={soundOn}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E0849E] ${
                  soundOn
                    ? "border-[#E0849E] bg-[#FCE4EC] text-[#111114]"
                    : "border-zinc-200/80 bg-white/90 text-[#5F5F68] hover:border-zinc-300"
                }`}
              >
                {soundOn ? (
                  <Volume2 className="h-3.5 w-3.5 text-[#C66481]" aria-hidden="true" />
                ) : (
                  <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>{soundOn ? "Suara nyala" : "Suara mati"}</span>
              </button>

              <button
                type="button"
                onClick={handleReset}
                disabled={hungCharms.length === 0}
                className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200/80 bg-white/90 px-3.5 py-2 text-xs font-semibold text-[#5F5F68] transition hover:border-zinc-300 hover:text-[#111114] disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E0849E]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset</span>
              </button>
            </div>
          </div>

          {/* Main Studio Grid */}
          <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start lg:gap-7">
            {/* Stage Area */}
            <div className="lg:col-span-7">
              <div className="relative overflow-hidden rounded-[2rem] border border-white/80 bg-white/70 p-4 shadow-[0_20px_50px_-24px_rgba(17,17,20,0.16)] backdrop-blur-md sm:p-6">
                {/* Decorative top status chips */}
                <div className="mb-2 flex items-center justify-between gap-2 text-[11px] font-semibold text-[#5F5F68]">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 shadow-xs">
                    <span className="h-2 w-2 rounded-full bg-[#E0849E]" />
                    <span>{selectedProp.nama}</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 tabular-nums shadow-xs">
                    <span>{hungCharms.length}/{MAX_HANG} tergantung</span>
                  </span>
                </div>

                {/* Prop & Hang Points Stage */}
                <div
                  ref={stageRef}
                  className="relative mx-auto w-full max-w-[430px] select-none"
                  style={{ aspectRatio: selectedProp.aspectRatio }}
                >
                  <motion.img
                    key={selectedProp.id}
                    src={selectedProp.gambar}
                    alt={selectedProp.alt}
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.35, ease: "easeOut" }}
                    draggable={false}
                    className="h-full w-full select-none object-contain"
                  />

                  {/* Pulsing Hang Points */}
                  {selectedProp.titikGantung.map((slot) => {
                    const isOccupied = occupiedSlots.has(slot.id);
                    const isHovered = dragState?.hoveredSlotId === slot.id;

                    if (isOccupied) return null;

                    return (
                      <div
                        key={slot.id}
                        aria-hidden="true"
                        className="pointer-events-none absolute z-10"
                        style={{
                          left: `${slot.x}%`,
                          top: `${slot.y}%`,
                        }}
                      >
                        <div
                          className={`hang-pulse-ring rounded-full border-2 transition-all duration-150 ${
                            isHovered
                              ? "h-12 w-12 border-[#C66481] bg-[#E0849E]/45 scale-110"
                              : "h-8 w-8 border-[#E0849E] bg-white/75"
                          }`}
                        />
                        <div
                          className={`absolute left-0 top-0 -translate-x-1/2 -translate-y-1/2 rounded-full transition-all ${
                            isHovered
                              ? "h-3.5 w-3.5 bg-[#C66481]"
                              : "h-2.5 w-2.5 bg-[#E0849E]"
                          }`}
                        />
                      </div>
                    );
                  })}

                  {/* Hanging Charms */}
                  {hungDetails.map((item) => (
                    <HangingCharm
                      key={item.instanceId}
                      instanceId={item.instanceId}
                      product={item.product}
                      xPercent={item.slot.x}
                      yPercent={item.slot.y}
                      swingTrigger={item.swingTrigger}
                      initialDirection={item.direction}
                      onNudge={handleNudge}
                      onRemove={handleRemove}
                    />
                  ))}
                </div>

                {/* Friendly hint below prop */}
                <p className="mt-2 text-center text-xs text-[#5F5F68]">
                  {hungCharms.length === 0
                    ? "Titik pink berdenyut siap digantung. Tap keychain di rak!"
                    : "Tip: tap keychain yang tergantung untuk menyenggolnya."}
                </p>

                {/* Toast notification inside stage */}
                <AnimatePresence>
                  {toast && (
                    <motion.div
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 8 }}
                      transition={{ duration: 0.2 }}
                      role="status"
                      aria-live="polite"
                      className={`pointer-events-none mx-auto mt-3 flex w-fit max-w-full items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold shadow-md ${
                        toast.tone === "warn"
                          ? "bg-[#111114] text-white"
                          : "bg-[#E0849E] text-white"
                      }`}
                    >
                      {toast.tone === "ok" && (
                        <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      )}
                      <span>{toast.text}</span>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Rack & Summary Panel */}
            <div className="flex flex-col gap-4 lg:col-span-5">
              {/* Rak 3 Keychain */}
              <div className="rounded-[2rem] border border-white/80 bg-white/85 p-4 shadow-[0_18px_40px_-24px_rgba(17,17,20,0.14)] backdrop-blur-md sm:p-5">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <h2 className="font-display text-sm font-extrabold uppercase tracking-wider text-[#111114]">
                    Rak Keychain
                  </h2>
                  <span className="text-[11px] font-medium text-[#5F5F68]">
                    Tap atau seret
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2.5 lg:grid-cols-1 lg:gap-2.5">
                  {activeProducts.map((product) => {
                    const outOfStock = product.stok <= 0;
                    const countHung = hungCharms.filter(
                      (h) => h.productId === product.id
                    ).length;

                    return (
                      <div
                        key={product.id}
                        className="group relative flex flex-col items-center rounded-2xl border border-zinc-100 bg-white p-2.5 transition hover:border-[#E0849E]/60 hover:shadow-sm lg:flex-row lg:justify-between lg:gap-3 lg:p-3"
                      >
                        {/* Drag + tap area */}
                        <button
                          type="button"
                          onPointerDown={(e) => startPointerDrag(e, product)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              hangProduct(product);
                            }
                          }}
                          aria-label={`Gantung ${product.nama}${
                            outOfStock ? " (stok habis, hanya preview)" : ""
                          }`}
                          className="flex w-full touch-none cursor-grab flex-col items-center gap-1.5 rounded-xl active:cursor-grabbing focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E0849E] lg:w-auto lg:flex-1 lg:flex-row lg:gap-3 lg:text-left"
                        >
                          <div
                            className="relative flex h-20 w-full items-center justify-center rounded-xl p-1.5 transition-transform duration-200 group-hover:scale-[1.03] lg:h-16 lg:w-16 lg:shrink-0"
                            style={{ backgroundColor: product.warnaTema }}
                          >
                            <img
                              src={product.foto[0]}
                              alt={product.nama}
                              draggable={false}
                              className="h-full w-full select-none object-contain drop-shadow-sm"
                            />
                            {countHung > 0 && (
                              <span className="absolute right-1 top-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#111114] px-1 text-[10px] font-bold text-white">
                                {countHung}
                              </span>
                            )}
                          </div>

                          <div className="min-w-0 flex-1 text-center lg:text-left">
                            <p className="truncate text-xs font-bold text-[#111114] sm:text-[13px]">
                              {product.nama}
                            </p>
                            <p className="mt-0.5 text-[11px] font-semibold text-[#5F5F68] tabular-nums">
                              {formatRupiah(product.harga)}
                            </p>
                            {outOfStock && (
                              <span className="mt-1 inline-block rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] font-bold text-zinc-500">
                                Habis
                              </span>
                            )}
                          </div>
                        </button>

                        {/* Explicit desktop tap pill */}
                        <button
                          type="button"
                          onClick={() => hangProduct(product)}
                          className="mt-2 hidden shrink-0 rounded-full border border-[#E0849E]/40 bg-[#FCE4EC]/55 px-3 py-1.5 text-[11px] font-bold text-[#111114] transition hover:bg-[#E0849E] hover:text-white lg:mt-0 lg:inline-flex focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E0849E]"
                        >
                          Gantung
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Panel Bawah: Daftar tergantung + Total + CTA */}
              <div className="rounded-[2rem] border border-white/80 bg-white/95 p-4 shadow-[0_18px_40px_-24px_rgba(17,17,20,0.16)] sm:p-5">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-sm font-extrabold uppercase tracking-wider text-[#111114]">
                    Kombinasi Kamu
                  </h2>
                  <span className="text-xs font-bold tabular-nums text-[#E0849E]">
                    {hungDetails.length}/{MAX_HANG}
                  </span>
                </div>

                {hungDetails.length === 0 ? (
                  <p className="mt-3 rounded-2xl border border-dashed border-zinc-200 bg-zinc-50/70 px-4 py-4 text-center text-xs text-[#5F5F68]">
                    Belum ada keychain yang digantung. Pilih dari rak di atas ya.
                  </p>
                ) : (
                  <ul className="mt-3 space-y-2">
                    {hungDetails.map((item) => (
                      <li
                        key={item.instanceId}
                        className="flex items-center justify-between gap-2 rounded-2xl bg-[#FCE4EC]/35 px-3 py-2"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <img
                            src={item.product.foto[0]}
                            alt=""
                            className="h-8 w-8 shrink-0 object-contain"
                          />
                          <div className="min-w-0">
                            <p className="truncate text-xs font-bold text-[#111114]">
                              {item.product.nama}
                            </p>
                            {item.product.stok <= 0 && (
                              <p className="text-[10px] font-semibold text-zinc-500">
                                Stok habis (hanya preview)
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-2">
                          <span className="text-xs font-bold tabular-nums text-[#111114]">
                            {formatRupiah(item.product.harga)}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleRemove(item.instanceId)}
                            aria-label={`Lepas ${item.product.nama} dari daftar`}
                            className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-white text-zinc-500 transition hover:bg-[#E0849E] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E0849E]"
                          >
                            <X className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}

                <div className="mt-4 flex items-center justify-between border-t border-zinc-100 pt-3">
                  <span className="text-xs font-semibold text-[#5F5F68]">
                    Total estimasi
                  </span>
                  <span className="font-display text-lg font-extrabold tabular-nums text-[#111114]">
                    {formatRupiah(totalPrice)}
                  </span>
                </div>

                <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
                  <button
                    type="button"
                    onClick={handleAddComboToCart}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#111114] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#E0849E] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E0849E] focus-visible:ring-offset-2"
                  >
                    <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                    <span>Masukin keranjang</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleExportStory}
                    disabled={isExporting}
                    className="inline-flex items-center justify-center gap-2 rounded-full border border-zinc-200 bg-white px-4 py-3 text-sm font-bold text-[#111114] transition hover:border-[#E0849E] hover:bg-[#FCE4EC]/50 active:scale-[0.98] disabled:cursor-wait disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E0849E]"
                  >
                    <Download className="h-4 w-4 text-[#C66481]" aria-hidden="true" />
                    <span>{isExporting ? "Menyimpan..." : "Simpan gambar"}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Floating Drag Ghost Preview */}
        {dragState && (
          <div
            aria-hidden="true"
            className="pointer-events-none fixed z-50 w-24 -translate-x-1/2 -translate-y-1/2 opacity-95 drop-shadow-[0_18px_28px_rgba(17,17,20,0.28)]"
            style={{
              left: dragState.x,
              top: dragState.y,
            }}
          >
            <img
              src={dragState.product.foto[0]}
              alt=""
              className="h-auto w-full object-contain"
            />
          </div>
        )}
      </section>
    </MotionConfig>
  );
}
