"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { brand } from "@/data/store";

const HOW_TO_ORDER = [
  {
    step: "01",
    title: "Pilih edisi",
    desc: "Geser di etalase untuk lihat sisi depan dan belakang keychain, atau langsung pilih dari katalog.",
    color: "#FF5C8A",
  },
  {
    step: "02",
    title: "Isi keranjang",
    desc: "Atur jumlah sesuai stok yang tersedia, lalu lengkapi nama dan alamat pengiriman.",
    color: "#FFD23F",
  },
  {
    step: "03",
    title: "Konfirmasi lewat WhatsApp",
    desc: "Pesan otomatis terbuka di WhatsApp admin untuk memastikan stok, ongkir, dan pembayaran.",
    color: "#3D6BFF",
  },
];

const FAQ_ITEMS = [
  {
    q: "Apakah keychain ini cetak dua sisi?",
    a: "Ya, setiap edisi punya desain sisi depan dan sisi belakang yang berbeda. Klik desain di etalase atau tombol Balik sisi untuk melihat keduanya.",
  },
  {
    q: "Bagaimana cara mengetahui ongkir dan metode bayarnya?",
    a: "Setelah mengisi data pengiriman di keranjang, pesan otomatis diteruskan ke WhatsApp admin. Ongkir, total akhir, dan pilihan pembayaran dikonfirmasi langsung di sana.",
  },
  {
    q: "Apakah stok di web pasti tersedia?",
    a: "Stok yang tampil adalah catatan terbaru. Ketersediaan akhir selalu dipastikan ulang oleh admin lewat WhatsApp sebelum pembayaran.",
  },
  {
    q: "Apakah data alamat yang diisi disimpan di server?",
    a: "Tidak. Toko ini tidak memiliki akun atau database server. Data form hanya dipakai untuk menyusun pesan pesanan WhatsApp.",
  },
];

export function InfoSections() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const waDirect = `https://wa.me/${brand.whatsapp.replace(/[^\d]/g, "")}`;

  return (
    <div className="bg-[#FFFDF8] text-[#1F1A2E]">
      {/* Cara Order */}
      <section
        id="cara-order"
        aria-labelledby="cara-order-heading"
        className="border-t border-[#1F1A2E]/10"
      >
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-8 sm:py-20">
          <p className="text-sm font-bold text-[#FF5C8A]">Cara order</p>
          <h2
            id="cara-order-heading"
            className="mt-1 font-display text-3xl font-extrabold tracking-tight text-[#1F1A2E] sm:text-4xl"
          >
            Tiga langkah gampang
          </h2>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {HOW_TO_ORDER.map((item) => (
              <div
                key={item.step}
                className="border-t-4 pt-4"
                style={{ borderColor: item.color }}
              >
                <span className="font-display text-lg font-extrabold text-[#1F1A2E]">
                  {item.step}
                </span>
                <h3 className="mt-1 font-display text-2xl font-extrabold text-[#1F1A2E]">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#5C5570]">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section
        id="faq"
        aria-labelledby="faq-heading"
        className="border-t border-[#1F1A2E]/10"
      >
        <div className="mx-auto max-w-3xl px-4 py-16 sm:px-8 sm:py-20">
          <p className="text-sm font-bold text-[#3D6BFF]">FAQ</p>
          <h2
            id="faq-heading"
            className="mt-1 font-display text-3xl font-extrabold tracking-tight text-[#1F1A2E] sm:text-4xl"
          >
            Yang sering ditanyain
          </h2>

          <div className="mt-8 divide-y divide-[#1F1A2E]/12 border-y border-[#1F1A2E]/12">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-4 py-5 text-left text-base font-bold text-[#1F1A2E] transition hover:text-[#3D6BFF]"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-[#FF5C8A] transition-transform duration-200 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <p className="pb-5 text-sm leading-relaxed text-[#5C5570]">
                      {item.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Kebijakan & Privasi */}
      <section
        aria-label="Kebijakan komplain, retur, dan privasi"
        className="border-t border-[#1F1A2E]/10"
      >
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-4 py-14 sm:px-8 md:grid-cols-2 md:gap-12">
          <div>
            <h3 className="font-display text-xl font-extrabold text-[#1F1A2E]">
              Kebijakan komplain dan retur
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#5C5570]">
              Mohon rekam video unboxing sejak paket belum dibuka sebagai syarat
              pengajuan komplain apabila produk rusak atau tidak sesuai pesanan.
              Hubungi admin lewat WhatsApp maksimal 2×24 jam setelah paket
              diterima.
            </p>
          </div>

          <div>
            <h3 className="font-display text-xl font-extrabold text-[#1F1A2E]">
              Privasi singkat
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#5C5570]">
              Situs ini tidak menggunakan akun atau database server. Data yang
              kamu isi pada form checkout hanya digunakan untuk membuat pesan
              pesanan ke WhatsApp admin. Keranjang disimpan lokal di browser.
            </p>
          </div>
        </div>
      </section>

      {/* Footer / Kontak */}
      <footer
        id="kontak"
        className="border-t border-[#1F1A2E]/10 bg-[#FFD23F]/25"
      >
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 py-10 sm:flex-row sm:items-center sm:px-8">
          <div>
            <p className="font-display text-2xl font-extrabold text-[#1F1A2E]">
              {brand.nama}
            </p>
            <p className="mt-1 text-sm text-[#5C5570]">{brand.tagline}</p>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-bold text-[#1F1A2E]">
            <a
              href={waDirect}
              target="_blank"
              rel="noopener noreferrer"
              className="transition hover:text-[#FF5C8A]"
            >
              WhatsApp
            </a>
            <a
              href={brand.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="transition hover:text-[#FF5C8A]"
            >
              Instagram
            </a>
            <a
              href={brand.tiktok}
              target="_blank"
              rel="noopener noreferrer"
              className="transition hover:text-[#FF5C8A]"
            >
              TikTok
            </a>
            <a
              href={brand.shopee}
              target="_blank"
              rel="noopener noreferrer"
              className="transition hover:text-[#FF5C8A]"
            >
              Shopee
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
