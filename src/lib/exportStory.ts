import { formatRupiah } from "@/lib/format";
import type { Product, PropItem } from "@/data/store";

export interface StoryHungItem {
  slotId: string;
  product: Product;
  xPercent: number;
  yPercent: number;
}

interface ExportStoryParams {
  brandName: string;
  prop: PropItem;
  hungItems: StoryHungItem[];
  themeColor: string;
  totalPrice: number;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Gagal memuat gambar: ${src}`));
    img.src = src;
  });
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

/**
 * Render hasil kombinasi Studio Gantung ke PNG rasio 9:16 (1080 × 1920)
 * siap dipakai untuk Instagram / TikTok Story.
 */
export async function exportStoryPng({
  brandName,
  prop,
  hungItems,
  themeColor,
  totalPrice,
}: ExportStoryParams): Promise<void> {
  const W = 1080;
  const H = 1920;

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas tidak didukung di browser ini.");

  // Latar lembut mengikuti warna tema keychain aktif
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, "#FFFFFF");
  bg.addColorStop(0.55, themeColor || "#FCE4EC");
  bg.addColorStop(1, "#FFFFFF");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Accent soft glow circle di belakang barang
  const radial = ctx.createRadialGradient(W / 2, 860, 80, W / 2, 860, 480);
  radial.addColorStop(0, "rgba(255,255,255,0.92)");
  radial.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = radial;
  ctx.fillRect(0, 320, W, 1080);

  // Header brand pill
  ctx.fillStyle = "#E0849E";
  ctx.font = "800 44px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(brandName, W / 2, 160);

  // Headline
  ctx.fillStyle = "#111114";
  ctx.font = "800 68px sans-serif";
  ctx.fillText("Gantungin dulu,", W / 2, 260);
  ctx.fillText("baru checkout.", W / 2, 340);

  // Subtitle prop pill
  ctx.fillStyle = "rgba(255,255,255,0.88)";
  roundRect(ctx, W / 2 - 170, 404, 340, 64, 32);
  ctx.fill();
  ctx.strokeStyle = "rgba(17,17,20,0.08)";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = "#5F5F68";
  ctx.font = "600 28px sans-serif";
  ctx.fillText(`Dicoba di: ${prop.nama}`, W / 2, 437);

  // Render barang (prop) di tengah
  const stageSize = 780;
  const stageX = (W - stageSize) / 2;
  const stageY = 500;

  const propImg = await loadImage(prop.gambar);
  ctx.drawImage(propImg, stageX, stageY, stageSize, stageSize);

  // Render keychain yang tergantung pada titik koordinat masing-masing
  const charmW = 195;
  const charmH = (charmW * 300) / 220;

  for (const item of hungItems) {
    const src = item.product.foto[0];
    if (!src) continue;
    try {
      const charmImg = await loadImage(src);
      const anchorX = stageX + (item.xPercent / 100) * stageSize;
      const anchorY = stageY + (item.yPercent / 100) * stageSize;
      // Ring atas keychain berada di x=50%, y≈6%
      const drawX = anchorX - charmW / 2;
      const drawY = anchorY - charmH * 0.06;

      ctx.save();
      ctx.shadowColor = "rgba(17, 17, 20, 0.14)";
      ctx.shadowBlur = 22;
      ctx.shadowOffsetY = 12;
      ctx.drawImage(charmImg, drawX, drawY, charmW, charmH);
      ctx.restore();
    } catch {
      // Lewati jika satu gambar gagal dimuat
    }
  }

  // Panel ringkasan kombinasi di bawah
  const cardX = 88;
  const cardY = 1360;
  const cardW = W - 176;
  const cardH = 380;

  ctx.save();
  ctx.shadowColor = "rgba(17, 17, 20, 0.08)";
  ctx.shadowBlur = 36;
  ctx.shadowOffsetY = 14;
  ctx.fillStyle = "rgba(255,255,255,0.94)";
  roundRect(ctx, cardX, cardY, cardW, cardH, 44);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = "rgba(224, 132, 158, 0.25)";
  ctx.lineWidth = 2;
  roundRect(ctx, cardX, cardY, cardW, cardH, 44);
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.fillStyle = "#5F5F68";
  ctx.font = "700 26px sans-serif";
  ctx.fillText(
    `KOMBINASI PILIHAN (${hungItems.length}/3)`,
    cardX + 54,
    cardY + 64
  );

  // List keychain
  hungItems.slice(0, 3).forEach((item, idx) => {
    const rowY = cardY + 128 + idx * 54;
    ctx.fillStyle = "#E0849E";
    ctx.beginPath();
    ctx.arc(cardX + 64, rowY, 9, 0, Math.PI * 2);
    ctx.fill();

    ctx.textAlign = "left";
    ctx.fillStyle = "#111114";
    ctx.font = "600 32px sans-serif";
    ctx.fillText(item.product.nama, cardX + 90, rowY + 1);

    ctx.textAlign = "right";
    ctx.fillStyle = "#5F5F68";
    ctx.font = "600 30px sans-serif";
    ctx.fillText(formatRupiah(item.product.harga), cardX + cardW - 54, rowY + 1);
  });

  // Divider
  ctx.strokeStyle = "#EFEFF2";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cardX + 54, cardY + 292);
  ctx.lineTo(cardX + cardW - 54, cardY + 292);
  ctx.stroke();

  // Total
  ctx.textAlign = "left";
  ctx.fillStyle = "#5F5F68";
  ctx.font = "600 30px sans-serif";
  ctx.fillText("Total estimasi", cardX + 54, cardY + 336);

  ctx.textAlign = "right";
  ctx.fillStyle = "#111114";
  ctx.font = "800 40px sans-serif";
  ctx.fillText(formatRupiah(totalPrice), cardX + cardW - 54, cardY + 336);

  // Footer kecil
  ctx.textAlign = "center";
  ctx.fillStyle = "#5F5F68";
  ctx.font = "500 26px sans-serif";
  ctx.fillText(`Order via WhatsApp • ${brandName}`, W / 2, 1820);

  // Download file PNG
  const dataUrl = canvas.toDataURL("image/png");
  const link = document.createElement("a");
  const slug = prop.id;
  link.download = `gantungin-dulu-${slug}.png`;
  link.href = dataUrl;
  link.click();
}
