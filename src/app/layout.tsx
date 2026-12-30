import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Syne } from "next/font/google";
import { brand } from "@/data/store";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const syne = Syne({
  subsets: ["latin"],
  weight: ["700", "800"],
  variable: "--font-syne",
  display: "swap",
});

export const metadata: Metadata = {
  title: `${brand.nama} — Gantungin Dulu, Baru Checkout`,
  description:
    "Coba gantungin keychain ke tas, kunci motor, atau lanyard secara virtual dulu sebelum checkout via WhatsApp.",
  openGraph: {
    title: `${brand.nama} — Gantungin Dulu, Baru Checkout`,
    description:
      "Mix & match keychain langsung di tas, kunci motor, atau lanyard virtual, simpan gambar buat story, lalu order via WhatsApp.",
    type: "website",
    locale: "id_ID",
  },
  twitter: {
    card: "summary_large_image",
    title: `${brand.nama} — Gantungin Dulu`,
    description: "Gantungin dulu, baru checkout.",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#E0849E",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${plusJakarta.variable} ${syne.variable}`}
    >
      <body className="font-sans bg-white text-[#111114] antialiased min-h-screen overflow-x-hidden">
        {children}
      </body>
    </html>
  );
}
