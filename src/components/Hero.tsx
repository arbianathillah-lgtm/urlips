"use client";

import { ArrowDown } from "lucide-react";
import { brand } from "@/data/store";

export function Hero() {
  return (
    <section
      id="beranda"
      aria-label={`Layar pembuka ${brand.nama}`}
      className="relative flex min-h-[calc(100svh-4rem)] w-full flex-col items-center justify-center bg-[#FFFDF8] px-5 py-12 text-center text-[#1F1A2E] sm:px-8"
    >
      <div className="mx-auto flex max-w-2xl flex-col items-center">
        {/* Brand logo or large display wordmark */}
        {brand.logo ? (
          <img
            src={brand.logo}
            alt={brand.nama}
            className="h-auto w-56 max-w-[72vw] object-contain drop-shadow-[0_12px_20px_rgba(31,26,46,0.10)] sm:w-72"
          />
        ) : (
          <h1 className="font-display text-6xl font-extrabold leading-none tracking-tight text-[#1F1A2E] sm:text-8xl">
            {brand.nama}
          </h1>
        )}

        {/* Headline */}
        <h1 className="mt-7 font-display text-3xl font-extrabold leading-[1.1] tracking-tight text-[#1F1A2E] sm:text-5xl">
          {brand.tagline}
        </h1>

        {/* Tentang urlips (moved from footer/info, no placeholders) */}
        <div className="mt-6 max-w-xl border-t border-[#1F1A2E]/12 pt-5">
          <p className="text-sm font-bold text-[#FF5C8A]">
            Tentang {brand.nama}
          </p>
          <p className="mt-2 text-sm leading-relaxed text-[#5C5570] sm:text-base">
            {brand.tentang}
          </p>
        </div>

        {/* Playful scroll cue */}
        <a
          href="#etalase"
          className="mt-9 inline-flex items-center gap-2 rounded-full bg-[#FFD23F] px-6 py-3 text-sm font-bold text-[#1F1A2E] transition hover:bg-[#FF5C8A] hover:text-[#FFFDF8] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3D6BFF]"
        >
          <span>Scroll lihat koleksi</span>
          <ArrowDown className="h-4 w-4" aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
