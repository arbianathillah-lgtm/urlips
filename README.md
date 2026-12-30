# urlips — Etalase Keychain

Toko keychain online statis (tanpa backend, database, atau login) dengan etalase satu layar interaktif, tampilan dua sisi (flip 3D depan/belakang), dan checkout langsung ke **WhatsApp**.

## Menjalankan Lokal

```bash
npm install
npm run dev
```

Buka `http://localhost:3000`.

Untuk build statis siap deploy (folder `out/`):

```bash
npm run build
```

---

## Panduan Edit Data (Satu File)

Semua data brand dan produk dikelola dari **`src/data/store.ts`**.

### 1. Identitas Brand & Kontak

Edit bagian `brand`:
- `nama`: nama toko (`"urlips"`)
- `logo`: path logo di `public/images/` (kosongkan `""` jika pakai teks)
- `tagline`: kalimat singkat di bawah brand / metadata
- `whatsapp`: nomor admin format internasional tanpa `+` (contoh `"6281234567890"`)
- `instagram`, `tiktok`, `shopee`: tautan lengkap akun toko

### 2. Produk & Foto Depan/Belakang

Simpan foto produk ke folder `public/images/`, lalu edit array `products`:
- `kode`: nomor edisi singkat (contoh `"01"`)
- `nama`: nama produk
- `harga`: angka Rupiah tanpa titik (contoh `35000` tampil `Rp35.000`)
- `stok`: jika `0`, tampil **"Habis"** dan tidak bisa masuk keranjang
- `foto`: path **foto sisi depan** (contoh `"/images/keychain-1-front.jpg"`)
- `fotoBelakang`: path **foto sisi belakang** (contoh `"/images/keychain-1-back.jpg"`)
- `warnaCahaya`: warna radial glow latar etalase format `rgba(...)`
- `aktif`: set `false` untuk menyembunyikan produk sementara

### 3. Teks Cerita Brand & Kebijakan Retur

Cari teks `[PLACEHOLDER]` di `src/components/InfoSections.tsx`, lalu ganti dengan teks asli toko kamu.

---

## Deploy Gratis

Proyek sudah memakai `output: "export"` di `next.config.ts`.

### Cloudflare Pages
1. Push repository ke GitHub.
2. Buat project **Pages → Connect to Git**.
3. Isi:
   - **Build command:** `npm run build`
   - **Build output directory:** `out`

### Netlify
1. Import repository dari GitHub.
2. Isi:
   - **Build command:** `npm run build`
   - **Publish directory:** `out`
