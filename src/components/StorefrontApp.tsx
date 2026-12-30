"use client";

import { useState } from "react";
import type { Product } from "@/data/store";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { Showcase } from "@/components/Showcase";
import { CatalogSection } from "@/components/CatalogSection";
import { ProductDetailModal } from "@/components/ProductDetailModal";
import { CartDrawer } from "@/components/CartDrawer";
import { InfoSections } from "@/components/InfoSections";

export function StorefrontApp() {
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  return (
    <div className="min-h-screen bg-[#F8EFD9] text-[#4A1218]">
      <Header />
      <main>
        <Hero />
        {/* On desktop, content slides up to cover sticky maroon Hero */}
        <div className="relative z-20">
          <Showcase onSelectDetail={setSelectedProduct} />
          <CatalogSection onSelectDetail={setSelectedProduct} />
          <InfoSections />
        </div>
      </main>

      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />

      <CartDrawer />
    </div>
  );
}
