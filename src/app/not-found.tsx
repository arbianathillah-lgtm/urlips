import Link from "next/link";
import { brand } from "@/data/store";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#FFFDF8] px-6 text-center text-[#1F1A2E]">
      <p className="text-sm font-bold text-[#FF5C8A]">404</p>
      <h1 className="mt-2 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
        Halaman tidak ditemukan
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-[#5C5570]">
        Alamat yang kamu buka tidak tersedia. Kembali ke etalase {brand.nama}{" "}
        untuk melihat koleksi keychain.
      </p>
      <Link
        href="/"
        className="mt-7 rounded-full bg-[#FFD23F] px-6 py-3 text-sm font-bold text-[#1F1A2E] transition hover:bg-[#FF5C8A] hover:text-[#FFFDF8]"
      >
        Kembali ke beranda
      </Link>
    </main>
  );
}
