"use client";

import { useState } from "react";
import type { Product } from "@/data/store";
import { Header } from "@/components/Header";
import {
  StudioGantung,
  type ExternalHangRequest,
} from "@/components/StudioGantung";
import { CatalogSection } from "@/components/CatalogSection";
import { ProductDetailModal } from "@/components/ProductDetailModal";
import { CartDrawer } from "@/components/CartDrawer";
import { InfoSections } from "@/components/InfoSections";

export function StorefrontApp() {
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [hangRequest, setHangRequest] = useState<ExternalHangRequest | null>(
    null
  );

  const handleTryHang = (product: Product) => {
    setHangRequest({ product, token: Date.now() });
    const studioEl = document.getElementById("studio");
    if (studioEl) {
      studioEl.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div className="min-h-screen bg-white text-[#111114]">
      <Header />
      <main>
        <StudioGantung externalHangRequest={hangRequest} />
        <CatalogSection onSelectDetail={setSelectedProduct} />
        <InfoSections />
      </main>

      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onTryHang={handleTryHang}
      />

      <CartDrawer />
    </div>
  );
}
