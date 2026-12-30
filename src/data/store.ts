/**
 * ============================================================
 *  SATU-SATUNYA FILE YANG PERLU DIEDIT PEMILIK TOKO
 * ============================================================
 *  Ganti semua teks placeholder ([NAMA BRAND], harga, stok,
 *  nomor WA, link sosial media, foto, dan titik gantung)
 *  sesuai produk asli kamu.
 */

export interface BrandInfo {
  nama: string;
  /** Path ke logo PNG/SVG transparan di folder /public, atau kosongkan untuk teks */
  logo?: string;
  tagline: string;
  /** Format internasional tanpa "+", contoh: "6281234567890" */
  whatsapp: string;
  instagram: string;
  tiktok: string;
  shopee: string;
}

export interface Product {
  id: string;
  nama: string;
  /** Harga satuan dalam Rupiah (angka saja, tanpa titik atau "Rp") */
  harga: number;
  /** Jika 0, produk tampil "Habis" dan tidak bisa dimasukkan keranjang */
  stok: number;
  deskripsi: string;
  ukuran: string;
  bahan: string;
  /** 1 sampai 3 foto PNG transparan (path relatif ke folder /public) */
  foto: string[];
  /** Warna tema latar studio (format hex) saat keychain ini dipilih */
  warnaTema: string;
  /** Set ke false untuk menyembunyikan produk dari toko */
  aktif: boolean;
  /** Label singkat opsional di kartu katalog / rak studio */
  tag?: string;
}

export interface HangPoint {
  id: string;
  /** Posisi horizontal dalam persen (0 - 100) relatif terhadap gambar barang */
  x: number;
  /** Posisi vertikal dalam persen (0 - 100) relatif terhadap gambar barang */
  y: number;
  /** Label kecil aksesibilitas */
  label: string;
}

export interface PropItem {
  id: "tas" | "kunci-motor" | "lanyard";
  nama: string;
  gambar: string;
  alt: string;
  /** Rasio lebar:tinggi gambar barang agar posisi titik gantung presisi */
  aspectRatio: string;
  /** Daftar 1–3 titik gantung pada barang */
  titikGantung: HangPoint[];
}

export const brand: BrandInfo = {
  nama: "[NAMA BRAND]",
  logo: "",
  tagline: "Gantungin dulu, baru checkout.",
  whatsapp: "6281234567890",
  instagram: "https://instagram.com/placeholder_brand",
  tiktok: "https://tiktok.com/@placeholder_brand",
  shopee: "https://shopee.co.id/placeholder_brand",
};

export const products: Product[] = [
  {
    id: "kc-pita-chrome",
    nama: "Pita Chrome Pink",
    harga: 35000,
    stok: 12,
    deskripsi:
      "[PLACEHOLDER] Keychain pita akrilik glossy dengan ring chrome tebal. Ringan, tahan gores, cocok buat tas sekolah, tote bag, atau kunci motor.",
    ukuran: "6 × 5 cm",
    bahan: "Akrilik bening 3mm + ring alloy chrome",
    foto: [
      "/images/keychain-pita.svg",
      "/images/keychain-pita.svg",
    ],
    warnaTema: "#FCE4EC",
    aktif: true,
    tag: "BEST PICK",
  },
  {
    id: "kc-bintang-silver",
    nama: "Bintang Silver Melt",
    harga: 42000,
    stok: 8,
    deskripsi:
      "[PLACEHOLDER] Charm bintang efek liquid chrome yang mengkilap kena cahaya. Pas banget buat digantung bareng charm pink atau dipakai sendirian.",
    ukuran: "5,5 × 5,5 cm",
    bahan: "Resin metallic + clasp carabiner chrome",
    foto: [
      "/images/keychain-bintang.svg",
      "/images/keychain-bintang.svg",
    ],
    warnaTema: "#EFEFF5",
    aktif: true,
    tag: "CHROME",
  },
  {
    id: "kc-hati-jelly",
    nama: "Hati Jelly Blush",
    harga: 39000,
    stok: 0,
    deskripsi:
      "[PLACEHOLDER] Keychain bentuk hati transparan warna pink blush dengan manik mutiara mini. Contoh produk stok habis untuk pengujian.",
    ukuran: "5 × 4,5 cm",
    bahan: "Akrilik jelly pastel + rantai manik silver",
    foto: [
      "/images/keychain-hati.svg",
      "/images/keychain-hati.svg",
    ],
    warnaTema: "#F9E0EA",
    aktif: true,
    tag: "JELLY",
  },
];

export const props: PropItem[] = [
  {
    id: "tas",
    nama: "Tas",
    gambar: "/images/prop-tas.svg",
    alt: "Ilustrasi tas pink placeholder untuk mencoba gantung keychain",
    aspectRatio: "1 / 1",
    titikGantung: [
      { id: "tas-kiri", x: 30, y: 40, label: "Ring tali kiri tas" },
      { id: "tas-kanan", x: 70, y: 40, label: "Ring tali kanan tas" },
      { id: "tas-tengah", x: 50, y: 49, label: "Pengait resleting depan tas" },
    ],
  },
  {
    id: "kunci-motor",
    nama: "Kunci Motor",
    gambar: "/images/prop-kunci.svg",
    alt: "Ilustrasi kunci motor placeholder untuk mencoba gantung keychain",
    aspectRatio: "1 / 1",
    titikGantung: [
      { id: "kunci-1", x: 46, y: 31, label: "Ring utama kiri" },
      { id: "kunci-2", x: 54, y: 31, label: "Ring utama kanan" },
      { id: "kunci-3", x: 50, y: 41, label: "Ring tengah kunci" },
    ],
  },
  {
    id: "lanyard",
    nama: "Lanyard",
    gambar: "/images/prop-lanyard.svg",
    alt: "Ilustrasi lanyard placeholder untuk mencoba gantung keychain",
    aspectRatio: "1 / 1",
    titikGantung: [
      { id: "lanyard-1", x: 45, y: 45, label: "Carabiner kiri lanyard" },
      { id: "lanyard-2", x: 55, y: 45, label: "Carabiner kanan lanyard" },
      { id: "lanyard-3", x: 50, y: 52, label: "Pengait tengah lanyard" },
    ],
  },
];

/** Helper: ambil hanya produk yang aktif */
export function getActiveProducts(): Product[] {
  return products.filter((p) => p.aktif);
}

/** Helper: cari produk berdasarkan id */
export function getProductById(id: string): Product | undefined {
  return products.find((p) => p.id === id);
}
