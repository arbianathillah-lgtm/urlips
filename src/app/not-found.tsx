import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { brand } from "@/data/store";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-white via-[#FCE4EC]/50 to-white px-6 text-center">
      <span className="rounded-full chrome-ring px-4 py-1 text-xs font-extrabold tracking-widest text-zinc-800">
        404
      </span>
      <h1 className="mt-4 font-display text-3xl font-extrabold text-[#111114] sm:text-4xl">
        Halamannya nyangkut di mana ya?
      </h1>
      <p className="mt-2 max-w-md text-sm text-[#5F5F68]">
        Halaman yang kamu cari tidak ditemukan. Yuk balik ke Studio{" "}
        <span className="font-semibold text-[#111114]">{brand.nama}</span> untuk
        gantungin keychain lagi.
      </p>
      <Link
        href="/"
        className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#111114] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#E0849E]"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>Kembali ke Studio</span>
      </Link>
    </main>
  );
}
