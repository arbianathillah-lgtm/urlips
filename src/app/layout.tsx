import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, DM_Sans } from "next/font/google";
import { brand } from "@/data/store";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["700", "800"],
  variable: "--font-bricolage",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-dm-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: `${brand.nama} — ${brand.tagline}`,
  description: brand.tentang,
  openGraph: {
    title: `${brand.nama} — ${brand.tagline}`,
    description: brand.tentang,
    type: "website",
    locale: "id_ID",
  },
  twitter: {
    card: "summary_large_image",
    title: `${brand.nama}`,
    description: brand.tagline,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#FF5C8A",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${bricolage.variable} ${dmSans.variable}`}
    >
      <body className="font-sans bg-[#FFFDF8] text-[#1F1A2E] antialiased min-h-screen overflow-x-hidden">
        {children}
      </body>
    </html>
  );
}
