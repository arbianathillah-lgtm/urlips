"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { MotionConfig, motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight, RotateCw } from "lucide-react";
import { getActiveProducts, type Product } from "@/data/store";
import { formatRupiah } from "@/lib/format";
import { useCartStore } from "@/store/cart";

interface ShowcaseProps {
  onSelectDetail: (product: Product) => void;
}

const SWIPE_THRESHOLD = 48;

export function Showcase({ onSelectDetail }: ShowcaseProps) {
  const products = useMemo(() => getActiveProducts(), []);
  const shouldReduceMotion = useReducedMotion();
  const addItem = useCartStore((state) => state.addItem);

  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [isFlipped, setIsFlipped] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [feedback, setFeedback] = useState<string | null>(null);

  const pointerStartRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });
  const didSwipeRef = useRef(false);
  const feedbackTimerRef = useRef<number | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  const activeProduct = products[activeIndex] ?? products[0];

  const showFeedback = useCallback((msg: string) => {
    setFeedback(msg);
    if (feedbackTimerRef.current) {
      window.clearTimeout(feedbackTimerRef.current);
    }
    feedbackTimerRef.current = window.setTimeout(() => {
      setFeedback(null);
    }, 2400);
  }, []);

  const changeProduct = useCallback(
    (delta: 1 | -1) => {
      if (products.length <= 1) return;
      setDirection(delta);
      setIsFlipped(false);
      setTilt({ rx: 0, ry: 0 });
      setActiveIndex((prev) => (prev + delta + products.length) % products.length);
    },
    [products.length]
  );

  const goToIndex = useCallback(
    (idx: number) => {
      if (idx === activeIndex || idx < 0 || idx >= products.length) return;
      setDirection(idx > activeIndex ? 1 : -1);
      setIsFlipped(false);
      setTilt({ rx: 0, ry: 0 });
      setActiveIndex(idx);
    },
    [activeIndex, products.length]
  );

  const handleToggleFlip = useCallback(() => {
    setIsFlipped((prev) => !prev);
  }, []);

  const handleAddToCart = useCallback(() => {
    if (!activeProduct || activeProduct.stok <= 0) return;
    const res = addItem(activeProduct.id, 1);
    if (res.added > 0) {
      showFeedback(
        res.capped
          ? `${activeProduct.nama} mencapai batas stok di keranjang.`
          : `${activeProduct.nama} masuk keranjang.`
      );
    } else {
      showFeedback(`Stok ${activeProduct.nama} di keranjang sudah maksimal.`);
    }
  }, [activeProduct, addItem, showFeedback]);

  // Keyboard navigation (ArrowLeft / ArrowRight)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT")
      ) {
        return;
      }
      if (e.key === "ArrowLeft") {
        changeProduct(-1);
      } else if (e.key === "ArrowRight") {
        changeProduct(1);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [changeProduct]);

  // Desktop cursor tilt
  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (shouldReduceMotion) return;
    const stage = stageRef.current;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = Math.max(-1, Math.min(1, (e.clientX - cx) / 260));
    const dy = Math.max(-1, Math.min(1, (e.clientY - cy) / 260));
    setTilt({
      rx: Number((-dy * 9).toFixed(2)),
      ry: Number((dx * 11).toFixed(2)),
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0 });
  };

  // Horizontal swipe (allows vertical page scroll smoothly via touch-pan-y)
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    pointerStartRef.current = { x: e.clientX, y: e.clientY, active: true };
    didSwipeRef.current = false;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pointerStartRef.current.active) return;
    const dx = e.clientX - pointerStartRef.current.x;
    const dy = e.clientY - pointerStartRef.current.y;
    pointerStartRef.current.active = false;

    if (Math.abs(dx) >= SWIPE_THRESHOLD && Math.abs(dx) > Math.abs(dy) * 1.25) {
      didSwipeRef.current = true;
      changeProduct(dx < 0 ? 1 : -1);
    }
  };

  const handleCardClick = () => {
    if (didSwipeRef.current) {
      didSwipeRef.current = false;
      return;
    }
    handleToggleFlip();
  };

  if (!activeProduct) {
    return (
      <section className="mx-auto max-w-4xl px-6 py-24 text-center text-sm text-[#5C5570]">
        Belum ada produk aktif di <code>src/data/store.ts</code>.
      </section>
    );
  }

  const outOfStock = activeProduct.stok <= 0;
  const ink = activeProduct.warnaTeks;
  const isLightInk = ink.toUpperCase() === "#FFFDF8" || ink.toUpperCase() === "#FFFFFF";
  const borderColor = isLightInk ? "rgba(255,253,248,0.42)" : "rgba(31,26,46,0.28)";
  const mutedInk = isLightInk ? "rgba(255,253,248,0.82)" : "rgba(31,26,46,0.75)";
  const subtleBg = isLightInk ? "rgba(255,253,248,0.14)" : "rgba(31,26,46,0.08)";
  const primaryBg = isLightInk ? "#FFFDF8" : "#1F1A2E";
  const primaryText = isLightInk ? "#1F1A2E" : "#FFFDF8";
  const totalLabel = String(products.length).padStart(2, "0");

  return (
    <MotionConfig reducedMotion="user">
      <section
        id="etalase"
        aria-label="Etalase keychain"
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className="relative flex min-h-[calc(100svh-4rem)] w-full flex-col items-center justify-center overflow-hidden px-4 pb-12 pt-10 transition-colors duration-500 ease-out sm:px-8 sm:pb-14 sm:pt-12"
        style={{
          backgroundColor: activeProduct.warnaLatar,
          color: ink,
        }}
      >
        <div className="relative z-10 flex w-full max-w-4xl flex-col items-center">
          {/* Edition counter (no wide-tracked uppercase) */}
          <p
            className="mb-5 text-sm font-bold tabular-nums"
            style={{ color: mutedInk }}
          >
            {activeProduct.kode} / {totalLabel}
          </p>

          {/* Centerpiece row: prev arrow, frameless 3D keychain stage, next arrow */}
          <div className="flex w-full items-center justify-between gap-2 sm:justify-center sm:gap-12">
            <button
              type="button"
              onClick={() => changeProduct(-1)}
              aria-label="Produk sebelumnya"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 transition active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
              style={{
                borderColor,
                backgroundColor: subtleBg,
                color: ink,
              }}
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>

            <div
              ref={stageRef}
              onPointerDown={handlePointerDown}
              onPointerUp={handlePointerUp}
              onPointerCancel={() => {
                pointerStartRef.current.active = false;
              }}
              className="perspective-stage flex touch-pan-y flex-col items-center select-none"
            >
              {/* Cursor tilt layer */}
              <div
                className="tilt-surface"
                style={{
                  transform: shouldReduceMotion
                    ? "none"
                    : `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
                }}
              >
                {/* Swing transition on product change */}
                <motion.div
                  key={activeProduct.id}
                  initial={
                    shouldReduceMotion
                      ? { opacity: 0 }
                      : {
                          opacity: 0.4,
                          rotate: direction * 9,
                          x: direction * 24,
                          scale: 0.96,
                        }
                  }
                  animate={
                    shouldReduceMotion
                      ? { opacity: 1 }
                      : {
                          opacity: 1,
                          rotate: [direction * 9, direction * -5, direction * 2, 0],
                          x: 0,
                          scale: 1,
                        }
                  }
                  transition={{
                    duration: shouldReduceMotion ? 0.2 : 0.72,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  style={{ transformOrigin: "50% 0%" }}
                  className="flex flex-col items-center"
                >
                  {/* 3D flip button — NO box, NO border, NO bg, NO rounded corners */}
                  <button
                    type="button"
                    onClick={handleCardClick}
                    aria-pressed={isFlipped}
                    aria-label={`${activeProduct.nama}, tampilkan sisi ${
                      isFlipped ? "depan" : "belakang"
                    }`}
                    className={`flip-card relative block w-[240px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F1A2E] sm:w-[330px] ${
                      isFlipped ? "is-flipped" : ""
                    }`}
                  >
                    {/* Front face: flow-relative image so ring hugs exact top edge of design */}
                    <div className="flip-face relative flex w-full flex-col items-center">
                      {/* Metal keyring anchored flush on top edge */}
                      <div
                        aria-hidden="true"
                        className="relative z-10 -mb-2 flex flex-col items-center"
                      >
                        <div className="h-7 w-7 rounded-full border-[3.5px] border-[#E5E7EB] shadow-[inset_0_1px_2px_rgba(31,26,46,0.35)] drop-shadow-[0_3px_4px_rgba(31,26,46,0.28)]" />
                        <div className="-mt-0.5 h-3 w-[3px] rounded-full bg-[#D1D5DB] drop-shadow-[0_2px_2px_rgba(31,26,46,0.25)]" />
                      </div>
                      <img
                        src={activeProduct.foto}
                        alt={`${activeProduct.nama} sisi depan`}
                        draggable={false}
                        className="max-h-[280px] w-full select-none object-contain drop-shadow-[0_22px_26px_rgba(31,26,46,0.32)] sm:max-h-[340px]"
                      />
                    </div>

                    {/* Back face: absolutely overlaid centered with matching keyring */}
                    <div className="flip-face flip-back absolute inset-0 flex w-full flex-col items-center justify-center">
                      <div
                        aria-hidden="true"
                        className="relative z-10 -mb-2 flex flex-col items-center"
                      >
                        <div className="h-7 w-7 rounded-full border-[3.5px] border-[#E5E7EB] shadow-[inset_0_1px_2px_rgba(31,26,46,0.35)] drop-shadow-[0_3px_4px_rgba(31,26,46,0.28)]" />
                        <div className="-mt-0.5 h-3 w-[3px] rounded-full bg-[#D1D5DB] drop-shadow-[0_2px_2px_rgba(31,26,46,0.25)]" />
                      </div>
                      <img
                        src={activeProduct.fotoBelakang}
                        alt={`${activeProduct.nama} sisi belakang`}
                        draggable={false}
                        className="max-h-[280px] w-full select-none object-contain drop-shadow-[0_22px_26px_rgba(31,26,46,0.32)] sm:max-h-[340px]"
                      />
                    </div>
                  </button>
                </motion.div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => changeProduct(1)}
              aria-label="Produk berikutnya"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 transition active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
              style={{
                borderColor,
                backgroundColor: subtleBg,
                color: ink,
              }}
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          {/* Product meta */}
          <div className="mt-8 max-w-md text-center">
            <h2 className="font-display text-3xl font-extrabold tracking-tight sm:text-5xl">
              {activeProduct.nama}
            </h2>

            <div
              className="mt-2.5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-sm font-medium"
              style={{ color: mutedInk }}
            >
              <span className="font-bold tabular-nums" style={{ color: ink }}>
                {formatRupiah(activeProduct.harga)}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {outOfStock ? "Habis" : `Stok ${activeProduct.stok}`}
              </span>
              <span aria-hidden="true">·</span>
              <span>{isFlipped ? "Sisi belakang" : "Sisi depan"}</span>
            </div>

            <p className="mt-2 text-xs font-medium" style={{ color: mutedInk }}>
              Geser atau tekan panah untuk ganti edisi · Tap desain untuk balik
            </p>
          </div>

          {/* Actions */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={handleToggleFlip}
              className="inline-flex items-center gap-1.5 rounded-full border-2 px-5 py-2.5 text-sm font-bold transition active:scale-[0.98]"
              style={{
                borderColor,
                backgroundColor: subtleBg,
                color: ink,
              }}
            >
              <RotateCw className="h-4 w-4" aria-hidden="true" />
              <span>Balik sisi</span>
            </button>

            <button
              type="button"
              onClick={() => onSelectDetail(activeProduct)}
              className="rounded-full border-2 px-5 py-2.5 text-sm font-bold transition active:scale-[0.98]"
              style={{
                borderColor,
                backgroundColor: subtleBg,
                color: ink,
              }}
            >
              Detail
            </button>

            <button
              type="button"
              disabled={outOfStock}
              onClick={handleAddToCart}
              className="rounded-full px-6 py-2.5 text-sm font-bold transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45"
              style={{
                backgroundColor: primaryBg,
                color: primaryText,
              }}
            >
              {outOfStock ? "Stok habis" : "Tambah ke keranjang"}
            </button>
          </div>

          {/* Inline feedback */}
          <div className="mt-4 min-h-5">
            {feedback && (
              <p
                role="status"
                aria-live="polite"
                className="text-xs font-bold"
                style={{ color: ink }}
              >
                {feedback}
              </p>
            )}
          </div>

          {/* Pagination dots */}
          <div
            role="tablist"
            aria-label="Pilih edisi keychain"
            className="mt-3 flex items-center gap-2"
          >
            {products.map((item, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`Tampilkan ${item.nama}`}
                  onClick={() => goToIndex(idx)}
                  className="h-2 rounded-full transition-all duration-300"
                  style={{
                    width: isActive ? 28 : 8,
                    backgroundColor: ink,
                    opacity: isActive ? 1 : 0.3,
                  }}
                />
              );
            })}
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
