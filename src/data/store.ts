/**
 * ============================================================
 *  SATU-SATUNYA FILE YANG PERLU DIEDIT PEMILIK TOKO
 * ============================================================
 *  Ganti nama brand, nomor WhatsApp, link sosial media, nama,
 *  harga, stok, deskripsi, gradasi, mood, dan path foto di sini.
 *  Taruh semua file gambar produk di folder /public/images/.
 */

export interface BrandInfo {
  nama: string;
  /** Path ke logo krem transparan di /public/images untuk latar maroon */
  logo?: string;
  tagline: string;
  /** Deskripsi singkat brand yang tampil di layar pembuka */
  tentang: string;
  /** Format internasional tanpa "+", contoh: "6281234567890" */
  whatsapp: string;
  instagram: string;
  tiktok: string;
  shopee: string;
}

export interface Product {
  id: string;
  /** Nomor urut edisi singkat untuk label etalase, contoh: "01" */
  kode: string;
  nama: string;
  /** Harga satuan dalam Rupiah (angka saja, tanpa titik atau "Rp") */
  harga: number;
  /** Jika 0, produk tampil "Habis" dan tidak bisa masuk keranjang */
  stok: number;
  deskripsi: string;
  ukuran: string;
  bahan: string;
  /** Foto sisi depan PNG transparan (path relatif ke /public) */
  foto: string;
  /** Foto sisi belakang PNG transparan (path relatif ke /public) */
  fotoBelakang: string;
  /** 3 warna hex untuk latar gradasi etalase yang melebur saat diganti */
  gradasi: [string, string, string];
  /** Kalimat mood tulisan tangan (font Caveat) di etalase */
  mood: string;
  /** Set false untuk menyembunyikan produk tanpa menghapus datanya */
  aktif: boolean;
}

export const brand: BrandInfo = {
  nama: "urlips",
  logo: "/images/logo-urlips-cream.png",
  tagline: "Keychain buat lagu yang lo puter terus.",
  tentang:
    "urlips bikin keychain dua sisi yang gampang dibawa ke mana-mana. Setiap edisi punya tampilan depan dan belakang yang bisa langsung lo balik, cek detailnya, lalu order cepat lewat WhatsApp.",
  whatsapp: "6281234567890",
  instagram: "https://instagram.com/placeholder_urlips",
  tiktok: "https://tiktok.com/@placeholder_urlips",
  shopee: "https://shopee.co.id/placeholder_urlips",
};

export const products: Product[] = [
  {
    id: "urlips-edisi-01",
    kode: "01",
    nama: "Edisi 01",
    harga: 35000,
    stok: 10,
    deskripsi:
      "Keychain cetak dua sisi dengan nuansa maroon gelap, krem hangat, dan tekstur kertas sobek. Ringan dan kokoh untuk kunci atau tas.",
    ukuran: "6 × 6 cm",
    bahan: "Akrilik bening 3mm cetak dua sisi + ring alloy",
    foto: "/images/keychain-1-front.png",
    fotoBelakang: "/images/keychain-1-back.png",
    gradasi: ["#C3B1E1", "#F4A08C", "#FFC98B"],
    mood: "buat yang kepisah kota",
    aktif: true,
  },
  {
    id: "urlips-edisi-02",
    kode: "02",
    nama: "Edisi 02",
    harga: 38000,
    stok: 6,
    deskripsi:
      "Keychain dua sisi dengan kontras merah crimson bertekstur, biru slate, dan aksen perkamen di bagian tengah.",
    ukuran: "6 × 6 cm",
    bahan: "Akrilik bening 3mm cetak dua sisi + ring alloy",
    foto: "/images/keychain-2-front.png",
    fotoBelakang: "/images/keychain-2-back.png",
    gradasi: ["#F09A9A", "#F6D9D0", "#9FC2E3"],
    mood: "buat yang masih pengen papasan",
    aktif: true,
  },
  {
    id: "urlips-edisi-03",
    kode: "03",
    nama: "Edisi 03",
    harga: 35000,
    stok: 0,
    deskripsi:
      "Keychain model tiket vintage warna kuning mentega pucat dan aksen terakota. Contoh produk stok habis untuk pengujian.",
    ukuran: "7 × 4 cm",
    bahan: "Akrilik bening 3mm cetak dua sisi + ring alloy",
    foto: "/images/keychain-3-front.png",
    fotoBelakang: "/images/keychain-3-back.png",
    gradasi: ["#FCEBB6", "#F2C14E", "#E99A6C"],
    mood: "buat yang akhirnya berani nyoba",
    aktif: true,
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
