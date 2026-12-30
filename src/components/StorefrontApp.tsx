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
    <div className="min-h-screen bg-[#FFFDF8] text-[#1F1A2E]">
      <Header />
      <main>
        <Hero />
        <Showcase onSelectDetail={setSelectedProduct} />
        <CatalogSection onSelectDetail={setSelectedProduct} />
        <InfoSections />
      </main>

      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />

      <CartDrawer />
    </div>
  );
}
