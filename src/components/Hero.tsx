"use client";

import { ArrowDown } from "lucide-react";
import { brand, getActiveProducts } from "@/data/store";

const CHAIN_CONFIG = [
  {
    chainClass: "h-12 sm:h-20 lg:h-28",
    posClass: "left-3 sm:left-[7%] lg:left-[10%]",
    sizeClass: "w-14 sm:w-24 lg:w-28",
    swayClass: "hero-sway-a",
  },
  {
    chainClass: "h-20 sm:h-32 lg:h-44",
    posClass: "right-3 sm:right-[7%] lg:right-[11%]",
    sizeClass: "w-16 sm:w-24 lg:w-32",
    swayClass: "hero-sway-b",
  },
  {
    chainClass: "h-8 sm:h-16 lg:h-20",
    posClass: "left-[24%] sm:left-[23%] lg:left-[26%] hidden sm:flex",
    sizeClass: "w-20 lg:w-24",
    swayClass: "hero-sway-c",
  },
];

export function Hero() {
  const products = getActiveProducts().slice(0, 3);

  return (
    <section
      id="beranda"
      aria-label={`Layar pembuka ${brand.nama}`}
      className="relative flex min-h-[calc(100svh-4rem)] w-full flex-col items-center justify-center overflow-hidden bg-[#661B22] px-5 pb-14 pt-28 text-center text-[#F8EFD9] sm:px-8 sm:pt-32 lg:sticky lg:top-16 lg:z-10"
    >
      {/* Three front keychains hanging from the top on different chain lengths */}
      {products.map((product, idx) => {
        const cfg = CHAIN_CONFIG[idx];
        if (!cfg) return null;
        return (
          <div
            key={product.id}
            aria-hidden="true"
            className={`pointer-events-none absolute top-0 z-0 flex-col items-center ${
              idx === 2 ? cfg.posClass : `flex ${cfg.posClass}`
            }`}
          >
            <div className={cfg.swayClass}>
              <div className="flex flex-col items-center">
                {/* Metallic chain line */}
                <div
                  className={`w-[2px] bg-gradient-to-b from-[#F8EFD9]/25 via-[#F8EFD9]/75 to-[#F8EFD9]/90 ${cfg.chainClass}`}
                />
                {/* Jump ring */}
                <div className="-mb-1.5 h-4 w-4 rounded-full border-2 border-[#F8EFD9]/85 sm:h-5 sm:w-5" />
                {/* Keychain front photo */}
                <img
                  src={product.foto}
                  alt=""
                  draggable={false}
                  className={`${cfg.sizeClass} h-auto object-contain drop-shadow-[0_14px_20px_rgba(0,0,0,0.42)]`}
                />
              </div>
            </div>
          </div>
        );
      })}

      {/* Mobile compact third keychain gently hanging top-center */}
      {products[2] && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-0 z-0 flex -translate-x-1/2 flex-col items-center sm:hidden"
        >
          <div className="hero-sway-c">
            <div className="flex flex-col items-center">
              <div className="h-9 w-[2px] bg-gradient-to-b from-[#F8EFD9]/25 to-[#F8EFD9]/85" />
              <div className="-mb-1 h-3.5 w-3.5 rounded-full border-2 border-[#F8EFD9]/85" />
              <img
                src={products[2].foto}
                alt=""
                draggable={false}
                className="h-auto w-20 object-contain drop-shadow-[0_12px_18px_rgba(0,0,0,0.42)]"
              />
            </div>
          </div>
        </div>
      )}

      {/* Main hero content */}
      <div className="relative z-10 mx-auto flex max-w-2xl flex-col items-center">
        {brand.logo ? (
          <img
            src={brand.logo}
            alt={brand.nama}
            className="h-auto w-56 max-w-[72vw] object-contain drop-shadow-[0_10px_24px_rgba(0,0,0,0.28)] sm:w-72 lg:w-80"
          />
        ) : (
          <span className="font-display text-6xl font-bold leading-none text-[#F8EFD9] sm:text-8xl">
            {brand.nama}
          </span>
        )}

        <h1 className="mt-6 font-display text-3xl font-semibold leading-[1.12] tracking-tight text-[#F8EFD9] sm:text-5xl">
          {brand.tagline}
        </h1>

        <p className="mt-4 max-w-lg text-sm leading-relaxed text-[#F8EFD9]/85 sm:text-base">
          {brand.tentang}
        </p>

        <a
          href="#etalase"
          className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#F8EFD9] px-7 py-3 text-sm font-semibold text-[#4A1218] shadow-lg transition hover:bg-white active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F8EFD9]"
        >
          <span>Lihat koleksinya</span>
          <ArrowDown className="h-4 w-4" aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
