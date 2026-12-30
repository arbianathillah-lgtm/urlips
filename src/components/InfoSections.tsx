"use client";

import { useState } from "react";
import {
  ChevronDown,
  Instagram,
  MessageCircle,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
} from "lucide-react";
import { brand } from "@/data/store";

const HOW_TO_ORDER = [
  {
    step: "01",
    title: "Gantungin & cocokin",
    desc: "Pilih tas, kunci motor, atau lanyard di Studio. Tap atau seret keychain sampai ketemu kombinasi favoritmu.",
  },
  {
    step: "02",
    title: "Masukin keranjang",
    desc: "Klik tombol masukin keranjang lalu isi nama, nomor HP, dan alamat pengiriman dengan lengkap.",
  },
  {
    step: "03",
    title: "Konfirmasi via WhatsApp",
    desc: "Pesan otomatis terbuka di WhatsApp. Admin bantu cek stok, ongkir, dan total pembayaran.",
  },
];

const FAQ_ITEMS = [
  {
    q: "Apakah bisa beli langsung tanpa main di Studio?",
    a: "Bisa banget! Scroll sedikit ke bagian Katalog Cepat lalu langsung klik Tambah atau Detail pada keychain yang kamu mau.",
  },
  {
    q: "Gimana cara tahu ongkir dan metode bayarnya?",
    a: "Setelah isi data pengiriman, pesanan otomatis dikirim ke WhatsApp admin. Admin akan menginformasikan ongkir, total bayar, dan pilihan pembayaran yang tersedia.",
  },
  {
    q: "Apakah stok di web pasti tersedia?",
    a: "Stok yang tampil adalah estimasi terbaru. Ketersediaan akhir selalu dipastikan ulang oleh admin lewat WhatsApp sebelum kamu transfer.",
  },
  {
    q: "Gambar 9:16 dari tombol Simpan gambar dipakai buat apa?",
    a: "Itu hasil kombinasi keychain kamu dalam ukuran Story (1080×1920) supaya gampang dibagikan ke Instagram/TikTok Story atau tanya pendapat teman dulu sebelum beli.",
  },
];

export function InfoSections() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const waDirect = `https://wa.me/${brand.whatsapp.replace(/[^\d]/g, "")}`;

  return (
    <div className="border-t border-zinc-100 bg-white">
      {/* Cara Order 3 Langkah */}
      <section
        id="cara-order"
        aria-labelledby="cara-order-heading"
        className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16"
      >
        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FCE4EC] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#C66481]">
            <Sparkles className="h-3 w-3" aria-hidden="true" />
            <span>Cara Order</span>
          </span>
          <h2
            id="cara-order-heading"
            className="mt-3 font-display text-2xl font-extrabold tracking-tight text-[#111114] sm:text-3xl"
          >
            3 langkah simpel sampai checkout
          </h2>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
          {HOW_TO_ORDER.map((item) => (
            <div
              key={item.step}
              className="rounded-[2rem] border border-zinc-100 bg-zinc-50/70 p-6"
            >
              <span className="inline-flex h-9 items-center rounded-full chrome-ring px-3.5 text-xs font-extrabold tracking-wider text-zinc-800">
                {item.step}
              </span>
              <h3 className="mt-4 font-display text-lg font-extrabold text-[#111114]">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#5F5F68]">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Cerita Brand */}
      <section
        id="cerita"
        aria-labelledby="cerita-heading"
        className="mx-auto max-w-6xl px-4 py-10 sm:px-6"
      >
        <div className="overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#FCE4EC] via-white to-[#F3F4F7] border border-[#E0849E]/20 p-6 sm:p-10">
          <div className="max-w-2xl">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#C66481]">
              Tentang {brand.nama}
            </p>
            <h2
              id="cerita-heading"
              className="mt-2 font-display text-2xl font-extrabold tracking-tight text-[#111114] sm:text-3xl"
            >
              Biar nggak salah pilih, coba gantungin dulu.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#5F5F68] sm:text-base">
              [PLACEHOLDER CERITA BRAND] {brand.nama} dibuat untuk kamu yang
              suka detail kecil di tas, kunci motor, atau lanyard. Setiap
              keychain dirancang ringan, manis, dan gampang dipadu-padan sesuai
              vibe harianmu — jadi sebelum checkout, kamu bisa lihat langsung
              kecocokannya di Studio.
            </p>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section
        id="faq"
        aria-labelledby="faq-heading"
        className="mx-auto max-w-3xl px-4 py-14 sm:px-6 sm:py-16"
      >
        <div className="text-center">
          <h2
            id="faq-heading"
            className="font-display text-2xl font-extrabold tracking-tight text-[#111114] sm:text-3xl"
          >
            Yang sering ditanyain
          </h2>
        </div>

        <div className="mt-7 space-y-3">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={item.q}
                className="overflow-hidden rounded-3xl border border-zinc-100 bg-white shadow-[0_8px_20px_-16px_rgba(17,17,20,0.12)]"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-bold text-[#111114] transition hover:bg-[#FCE4EC]/25"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[#E0849E] transition-transform duration-200 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {isOpen && (
                  <p className="border-t border-zinc-100 px-5 pb-4 pt-3 text-sm leading-relaxed text-[#5F5F68]">
                    {item.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Kebijakan Komplain / Retur & Privasi */}
      <section
        aria-label="Kebijakan komplain, retur, dan privasi"
        className="mx-auto max-w-6xl px-4 pb-14 sm:px-6"
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-[2rem] border border-zinc-100 bg-zinc-50/70 p-6">
            <h3 className="font-display text-base font-extrabold text-[#111114]">
              Kebijakan Komplain &amp; Retur
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-[#5F5F68] sm:text-sm">
              [PLACEHOLDER] Mohon rekam video unboxing sejak paket belum dibuka
              sebagai syarat pengajuan komplain jika barang rusak atau tidak
              sesuai. Hubungi admin lewat WhatsApp maksimal [X×24 jam] setelah
              paket diterima.
            </p>
          </div>

          <div className="rounded-[2rem] border border-zinc-100 bg-zinc-50/70 p-6">
            <div className="flex items-center gap-2">
              <ShieldCheck
                className="h-4 w-4 text-[#E0849E]"
                aria-hidden="true"
              />
              <h3 className="font-display text-base font-extrabold text-[#111114]">
                Info Privasi Singkat
              </h3>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[#5F5F68] sm:text-sm">
              Toko ini tidak memiliki akun atau database server. Data yang kamu
              isi di form checkout hanya digunakan untuk menyusun pesan pesanan
              ke WhatsApp admin. Keranjang disimpan lokal di browser HP kamu.
            </p>
          </div>
        </div>
      </section>

      {/* Footer / Kontak */}
      <footer
        id="kontak"
        className="border-t border-zinc-100 bg-zinc-50/60"
      >
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 px-4 py-10 text-center sm:px-6 md:flex-row md:text-left">
          <div>
            <p className="font-display text-xl font-extrabold text-[#E0849E]">
              {brand.nama}
            </p>
            <p className="mt-1 text-xs text-[#5F5F68]">{brand.tagline}</p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <a
              href={waDirect}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#111114] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#E0849E]"
            >
              <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>WhatsApp</span>
            </a>

            <a
              href={brand.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-4 py-2 text-xs font-bold text-[#111114] transition hover:border-[#E0849E]"
            >
              <Instagram className="h-3.5 w-3.5 text-[#E0849E]" aria-hidden="true" />
              <span>Instagram</span>
            </a>

            <a
              href={brand.tiktok}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-4 py-2 text-xs font-bold text-[#111114] transition hover:border-[#E0849E]"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#E0849E]" aria-hidden="true" />
              <span>TikTok</span>
            </a>

            <a
              href={brand.shopee}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-4 py-2 text-xs font-bold text-[#111114] transition hover:border-[#E0849E]"
            >
              <ShoppingBag className="h-3.5 w-3.5 text-[#E0849E]" aria-hidden="true" />
              <span>Shopee</span>
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
