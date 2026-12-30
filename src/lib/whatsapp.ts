import { brand, getProductById } from "@/data/store";
import { formatRupiah } from "@/lib/format";
import type { CartItem } from "@/store/cart";

export interface CheckoutFormData {
  nama: string;
  hp: string;
  alamat: string;
  kecamatan: string;
  kota: string;
  kodePos: string;
  catatan: string;
}

export function buildWhatsAppOrderUrl(
  items: CartItem[],
  form: CheckoutFormData
): string {
  const lines: string[] = [];
  lines.push(`Halo admin ${brand.nama}! Mau order keychain nih:`);
  lines.push("");

  let subtotal = 0;
  items.forEach((item, idx) => {
    const product = getProductById(item.productId);
    if (!product) return;
    const lineTotal = product.harga * item.qty;
    subtotal += lineTotal;
    lines.push(
      `${idx + 1}. ${product.nama} x${item.qty} (${formatRupiah(
        product.harga
      )}) = ${formatRupiah(lineTotal)}`
    );
  });

  lines.push("");
  lines.push(`Subtotal: ${formatRupiah(subtotal)}`);
  lines.push("");
  lines.push("Data pengiriman:");
  lines.push(`Nama: ${form.nama.trim()}`);
  lines.push(`No. HP: ${form.hp.trim()}`);
  lines.push(`Alamat: ${form.alamat.trim()}`);
  lines.push(`Kecamatan: ${form.kecamatan.trim()}`);
  lines.push(`Kota: ${form.kota.trim()}`);
  lines.push(`Kode Pos: ${form.kodePos.trim()}`);
  if (form.catatan.trim()) {
    lines.push(`Catatan: ${form.catatan.trim()}`);
  }
  lines.push("");
  lines.push("Mohon info ketersediaan stok, ongkir, dan total bayarnya ya. Makasih!");

  const phone = brand.whatsapp.replace(/[^\d]/g, "");
  const encoded = encodeURIComponent(lines.join("\n"));
  return `https://wa.me/${phone}?text=${encoded}`;
}
