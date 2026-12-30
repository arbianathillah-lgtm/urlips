"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { brand } from "@/data/store";

const HOW_TO_ORDER = [
  {
    step: "01",
    title: "Pilih edisi",
    desc: "Geser di etalase untuk lihat sisi depan dan belakang keychain, atau langsung pilih dari katalog.",
  },
  {
    step: "02",
    title: "Isi keranjang",
    desc: "Atur jumlah sesuai stok yang tersedia, lalu lengkapi nama dan alamat pengiriman.",
  },
  {
    step: "03",
    title: "Konfirmasi lewat WhatsApp",
    desc: "Pesan otomatis terbuka di WhatsApp admin untuk memastikan stok, ongkir, dan pembayaran.",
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
    <div className="bg-[#F8EFD9] text-[#4A1218]">
      {/* Cara Order */}
      <section
        id="cara-order"
        aria-labelledby="cara-order-heading"
        className="border-t border-[#4A1218]/12"
      >
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-8 sm:py-20">
          <p className="font-hand text-2xl font-semibold text-[#661B22]">
            cara order
          </p>
          <h2
            id="cara-order-heading"
            className="mt-0.5 font-display text-3xl font-bold tracking-tight text-[#4A1218] sm:text-4xl"
          >
            Tiga langkah simpel
          </h2>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {HOW_TO_ORDER.map((item) => (
              <div
                key={item.step}
                className="border-t-2 border-[#661B22] pt-4"
              >
                <span className="font-display text-lg font-bold text-[#661B22]">
                  {item.step}
                </span>
                <h3 className="mt-1 font-display text-2xl font-bold text-[#4A1218]">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#764046]">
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
        className="border-t border-[#4A1218]/12"
      >
        <div className="mx-auto max-w-3xl px-4 py-16 sm:px-8 sm:py-20">
          <p className="font-hand text-2xl font-semibold text-[#661B22]">
            tanya jawab
          </p>
          <h2
            id="faq-heading"
            className="mt-0.5 font-display text-3xl font-bold tracking-tight text-[#4A1218] sm:text-4xl"
          >
            Yang sering ditanyain
          </h2>

          <div className="mt-8 divide-y divide-[#4A1218]/15 border-y border-[#4A1218]/15">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-4 py-5 text-left text-base font-semibold text-[#4A1218] transition hover:text-[#661B22]"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-[#661B22] transition-transform duration-200 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <p className="pb-5 text-sm leading-relaxed text-[#764046]">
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
        className="border-t border-[#4A1218]/12"
      >
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-4 py-14 sm:px-8 md:grid-cols-2 md:gap-12">
          <div>
            <h3 className="font-display text-xl font-bold text-[#4A1218]">
              Kebijakan komplain dan retur
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#764046]">
              Mohon rekam video unboxing sejak paket belum dibuka sebagai syarat
              pengajuan komplain apabila produk rusak atau tidak sesuai pesanan.
              Hubungi admin lewat WhatsApp maksimal 2×24 jam setelah paket
              diterima.
            </p>
          </div>

          <div>
            <h3 className="font-display text-xl font-bold text-[#4A1218]">
              Privasi singkat
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#764046]">
              Situs ini tidak menggunakan akun atau database server. Data yang
              kamu isi pada form checkout hanya digunakan untuk membuat pesan
              pesanan ke WhatsApp admin. Keranjang disimpan lokal di browser.
            </p>
          </div>
        </div>
      </section>

      {/* Footer maroon dengan teks krem */}
      <footer
        id="kontak"
        className="bg-[#661B22] text-[#F8EFD9]"
      >
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 py-12 sm:flex-row sm:items-center sm:px-8">
          <div>
            {brand.logo ? (
              <img
                src={brand.logo}
                alt={brand.nama}
                className="h-10 w-auto object-contain"
              />
            ) : (
              <p className="font-display text-2xl font-bold text-[#F8EFD9]">
                {brand.nama}
              </p>
            )}
            <p className="mt-2 text-sm text-[#F8EFD9]/80">{brand.tagline}</p>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm font-medium text-[#F8EFD9]/90">
            <a
              href={waDirect}
              target="_blank"
              rel="noopener noreferrer"
              className="transition hover:text-white"
            >
              WhatsApp
            </a>
            <a
              href={brand.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="transition hover:text-white"
            >
              Instagram
            </a>
            <a
              href={brand.tiktok}
              target="_blank"
              rel="noopener noreferrer"
              className="transition hover:text-white"
            >
              TikTok
            </a>
            <a
              href={brand.shopee}
              target="_blank"
              rel="noopener noreferrer"
              className="transition hover:text-white"
            >
              Shopee
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
