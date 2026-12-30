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

  // Horizontal swipe (touch-pan-y prevents vertical page scroll conflict)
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
      <section className="mx-auto max-w-4xl px-6 py-24 text-center text-sm text-[#4A1218]/75">
        Belum ada produk aktif di <code>src/data/store.ts</code>.
      </section>
    );
  }

  const outOfStock = activeProduct.stok <= 0;
  const totalLabel = String(products.length).padStart(2, "0");

  return (
    <MotionConfig reducedMotion="user">
      <section
        id="etalase"
        aria-label="Etalase keychain"
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className="relative flex min-h-[calc(100svh-4rem)] w-full flex-col items-center justify-center overflow-hidden px-4 pb-12 pt-10 text-[#4A1218] sm:px-8 sm:pb-14 sm:pt-12"
      >
        {/* Cross-fading gradient background layers per product */}
        {products.map((product, idx) => (
          <div
            key={product.id}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 transition-opacity duration-700 ease-out"
            style={{
              opacity: idx === activeIndex ? 1 : 0,
              background: `linear-gradient(135deg, ${product.gradasi[0]} 0%, ${product.gradasi[1]} 52%, ${product.gradasi[2]} 100%)`,
            }}
          />
        ))}

        {/* Giant translucent white "urlips" marquee drifting slowly behind keychain */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-1/2 z-[1] -translate-y-1/2 overflow-hidden select-none"
        >
          <div className="urlips-marquee-track">
            {Array.from({ length: 8 }).map((_, i) => (
              <span
                key={i}
                className="font-display pr-12 text-[28vw] font-bold leading-none text-white/35 sm:pr-20 sm:text-[18rem]"
              >
                urlips
              </span>
            ))}
          </div>
        </div>

        <div className="relative z-10 flex w-full max-w-5xl flex-col items-center">
          {/* Edition counter */}
          <p className="mb-4 text-sm font-semibold text-[#4A1218]/75 tabular-nums">
            {activeProduct.kode} / {totalLabel}
          </p>

          {/* Mobile mood text (Caveat) shown ABOVE keychain */}
          <p className="mb-4 text-center font-hand text-2xl font-semibold leading-snug text-[#4A1218] lg:hidden">
            {activeProduct.mood}
          </p>

          {/* Main row: left mood (desktop) + arrows + 3D keychain */}
          <div className="grid w-full grid-cols-1 items-center lg:grid-cols-[1fr_auto_1fr] lg:gap-8">
            {/* Desktop mood phrase (Caveat) on LEFT of keychain */}
            <div className="hidden lg:flex lg:justify-end lg:pr-2">
              <motion.p
                key={`mood-${activeProduct.id}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, ease: "easeOut" }}
                className="max-w-[240px] text-right font-hand text-4xl font-semibold leading-[1.15] text-[#4A1218]"
              >
                {activeProduct.mood}
              </motion.p>
            </div>

            {/* Arrows + Keychain Centerpiece */}
            <div className="flex w-full items-center justify-between gap-2 sm:justify-center sm:gap-10">
              <button
                type="button"
                onClick={() => changeProduct(-1)}
                aria-label="Produk sebelumnya"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#4A1218]/25 bg-[#F8EFD9]/55 text-[#4A1218] backdrop-blur-xs transition hover:bg-[#F8EFD9] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A1218]"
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
                  {/* Swing transition on product switch */}
                  <motion.div
                    key={activeProduct.id}
                    initial={
                      shouldReduceMotion
                        ? { opacity: 0 }
                        : {
                            opacity: 0.45,
                            rotate: direction * 9,
                            x: direction * 22,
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
                    {/* Frameless 3D flip button */}
                    <button
                      type="button"
                      onClick={handleCardClick}
                      aria-pressed={isFlipped}
                      aria-label={`${activeProduct.nama}, tampilkan sisi ${
                        isFlipped ? "depan" : "belakang"
                      }`}
                      className={`flip-card relative block w-[235px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A1218] sm:w-[320px] ${
                        isFlipped ? "is-flipped" : ""
                      }`}
                    >
                      {/* Front face */}
                      <div className="flip-face relative flex w-full flex-col items-center">
                        <div
                          aria-hidden="true"
                          className="relative z-10 -mb-2 flex flex-col items-center"
                        >
                          <div className="h-7 w-7 rounded-full border-[3.5px] border-[#F8EFD9] drop-shadow-[0_3px_4px_rgba(74,18,24,0.3)]" />
                          <div className="-mt-0.5 h-3 w-[3px] rounded-full bg-[#F8EFD9] drop-shadow-[0_2px_2px_rgba(74,18,24,0.25)]" />
                        </div>
                        <img
                          src={activeProduct.foto}
                          alt={`${activeProduct.nama} sisi depan`}
                          draggable={false}
                          className="max-h-[280px] w-full select-none object-contain drop-shadow-[0_22px_26px_rgba(74,18,24,0.32)] sm:max-h-[340px]"
                        />
                      </div>

                      {/* Back face */}
                      <div className="flip-face flip-back absolute inset-0 flex w-full flex-col items-center justify-center">
                        <div
                          aria-hidden="true"
                          className="relative z-10 -mb-2 flex flex-col items-center"
                        >
                          <div className="h-7 w-7 rounded-full border-[3.5px] border-[#F8EFD9] drop-shadow-[0_3px_4px_rgba(74,18,24,0.3)]" />
                          <div className="-mt-0.5 h-3 w-[3px] rounded-full bg-[#F8EFD9] drop-shadow-[0_2px_2px_rgba(74,18,24,0.25)]" />
                        </div>
                        <img
                          src={activeProduct.fotoBelakang}
                          alt={`${activeProduct.nama} sisi belakang`}
                          draggable={false}
                          className="max-h-[280px] w-full select-none object-contain drop-shadow-[0_22px_26px_rgba(74,18,24,0.32)] sm:max-h-[340px]"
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
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#4A1218]/25 bg-[#F8EFD9]/55 text-[#4A1218] backdrop-blur-xs transition hover:bg-[#F8EFD9] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A1218]"
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {/* Balance column on desktop */}
            <div className="hidden lg:block" aria-hidden="true" />
          </div>

          {/* Product meta */}
          <div className="mt-7 max-w-md text-center">
            <h2 className="font-display text-3xl font-bold tracking-tight text-[#4A1218] sm:text-5xl">
              {activeProduct.nama}
            </h2>

            <div className="mt-2 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-sm font-medium text-[#4A1218]/80">
              <span className="font-bold text-[#4A1218] tabular-nums">
                {formatRupiah(activeProduct.harga)}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {outOfStock ? "Habis" : `Stok ${activeProduct.stok}`}
              </span>
              <span aria-hidden="true">·</span>
              <span>{isFlipped ? "Sisi belakang" : "Sisi depan"}</span>
            </div>

            <p className="mt-2 text-xs text-[#4A1218]/70">
              Geser atau tekan panah untuk ganti edisi · Tap desain untuk balik
            </p>
          </div>

          {/* Actions */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={handleToggleFlip}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#4A1218]/25 bg-[#F8EFD9]/65 px-5 py-2.5 text-sm font-semibold text-[#4A1218] backdrop-blur-xs transition hover:bg-[#F8EFD9] active:scale-[0.98]"
            >
              <RotateCw className="h-4 w-4" aria-hidden="true" />
              <span>Balik sisi</span>
            </button>

            <button
              type="button"
              onClick={() => onSelectDetail(activeProduct)}
              className="rounded-full border border-[#4A1218]/25 bg-[#F8EFD9]/65 px-5 py-2.5 text-sm font-semibold text-[#4A1218] backdrop-blur-xs transition hover:bg-[#F8EFD9] active:scale-[0.98]"
            >
              Detail
            </button>

            <button
              type="button"
              disabled={outOfStock}
              onClick={handleAddToCart}
              className="rounded-full bg-[#661B22] px-6 py-2.5 text-sm font-semibold text-[#F8EFD9] shadow-sm transition hover:bg-[#4A1218] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45"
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
                className="text-xs font-semibold text-[#4A1218]"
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
                  className={`h-2 rounded-full bg-[#4A1218] transition-all duration-300 ${
                    isActive ? "w-7 opacity-100" : "w-2 opacity-30 hover:opacity-60"
                  }`}
                />
              );
            })}
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
