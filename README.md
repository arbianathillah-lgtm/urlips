# Gantungin Dulu — Web Toko Keychain

Toko keychain online statis (tanpa backend/database/login) berbahasa Indonesia, mobile-first, dengan fitur interaktif **Studio Gantung** dan checkout langsung ke **WhatsApp**.

## Menjalankan di Komputer Lokal

```bash
npm install
npm run dev
```

Buka `http://localhost:3000`.

Untuk build versi siap upload (`out/`):

```bash
npm run build
```

---

## Panduan Pemilik Toko (Satu File Data)

Semua data toko ada di **satu file**: `src/data/store.ts`.

### 1. Ganti Nama Brand, Logo, Nomor WA & Link Sosial Media

Edit bagian `export const brand = { ... }` di `src/data/store.ts`:

```ts
export const brand: BrandInfo = {
  nama: "Nama Brand Kamu",
  logo: "/images/logo.png", // kosongkan "" jika ingin pakai teks saja
  tagline: "Gantungin dulu, baru checkout.",
  whatsapp: "6281234567890", // format internasional tanpa "+", awali 62
  instagram: "https://instagram.com/akun_kamu",
  tiktok: "https://tiktok.com/@akun_kamu",
  shopee: "https://shopee.co.id/toko_kamu",
};
```

### 2. Ganti Produk, Harga, Stok & Foto

Simpan foto produk (format **PNG transparan** sangat disarankan, rasio potret mirip `220×300`, dengan posisi **ring gantung tepat di bagian atas tengah gambar**) ke dalam folder:

```text
public/images/
```

Lalu edit array `export const products = [ ... ]` di `src/data/store.ts`:

- `harga`: angka Rupiah saja tanpa titik (contoh `35000` akan tampil `Rp35.000`).
- `stok`: jika diisi `0`, produk otomatis tampil **"Habis"** dan tidak bisa masuk keranjang.
- `foto`: array 1–3 path relatif ke `public/` (contoh `["/images/pita-1.png", "/images/pita-2.png"]`).
- `warnaTema`: kode hex warna lembut latar studio saat keychain ini dipilih (contoh `"#FCE4EC"`).
- `aktif`: set `false` jika ingin menyembunyikan produk tanpa menghapus datanya.

### 3. Mengatur Titik Gantung Barang (`props`)

Foto barang (tas, kunci motor, lanyard) diletakkan di `public/images/` dengan rasio persegi `1:1` (misal `800×800`).

Pada `src/data/store.ts`, tiap barang punya `titikGantung`:

```ts
titikGantung: [
  { id: "tas-kiri", x: 30, y: 40, label: "Ring tali kiri tas" },
  { id: "tas-kanan", x: 70, y: 40, label: "Ring tali kanan tas" },
  { id: "tas-tengah", x: 50, y: 49, label: "Pengait resleting depan tas" },
],
```

- `x`: posisi dari **kiri ke kanan** dalam persen (`0` = paling kiri, `50` = tengah, `100` = paling kanan).
- `y`: posisi dari **atas ke bawah** dalam persen (`0` = paling atas, `50` = tengah, `100` = paling bawah).

Tips: sesuaikan angka `x` dan `y` sampai titik pink berdenyut tepat berada di ring/pengait foto barang kamu.

### 4. Mengganti Teks Cerita Brand & Kebijakan Retur

Cari teks `[PLACEHOLDER]` di `src/components/InfoSections.tsx`, lalu ganti dengan cerita brand dan kebijakan komplain/retur asli kamu.

---

## Deploy Gratis ke Cloudflare Pages atau Netlify

Karena proyek ini sudah menggunakan `output: "export"` di `next.config.ts`, hasil build berupa file statis di folder `out/`.

### Cloudflare Pages
1. Push folder proyek ke GitHub.
2. Buka **Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git**.
3. Pilih repository, lalu isi:
   - **Framework preset:** `Next.js (Static HTML Export)`
   - **Build command:** `npm run build`
   - **Build output directory:** `out`
4. Klik **Save and Deploy**.

### Netlify
1. Push folder proyek ke GitHub.
2. Buka **Netlify → Add new site → Import an existing project**.
3. Pilih repository, lalu isi:
   - **Build command:** `npm run build`
   - **Publish directory:** `out`
4. Klik **Deploy site**.

---

## Catatan Keamanan & Privasi
- Toko tidak memiliki backend, database, akun pengguna, atau payment gateway.
- Data keranjang disimpan di `localStorage` browser pembeli.
- Data form checkout hanya dipakai untuk menyusun pesan WhatsApp ke admin.
