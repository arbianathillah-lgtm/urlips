import Link from "next/link";
import { brand } from "@/data/store";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#661B22] px-6 text-center text-[#F8EFD9]">
      <p className="font-hand text-3xl font-semibold text-[#F8EFD9]/85">
        404
      </p>
      <h1 className="mt-2 font-display text-4xl font-bold tracking-tight sm:text-5xl">
        Halaman tidak ditemukan
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-[#F8EFD9]/80">
        Alamat yang kamu buka tidak tersedia. Kembali ke beranda {brand.nama}{" "}
        untuk melihat koleksi keychain.
      </p>
      <Link
        href="/"
        className="mt-7 rounded-full bg-[#F8EFD9] px-7 py-3 text-sm font-semibold text-[#4A1218] transition hover:bg-white"
      >
        Kembali ke beranda
      </Link>
    </main>
  );
}
