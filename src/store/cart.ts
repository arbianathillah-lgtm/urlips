"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { createSafeStorage } from "@/lib/format";
import { getProductById } from "@/data/store";

export interface CartItem {
  productId: string;
  qty: number;
}

interface CartState {
  items: CartItem[];
  isOpen: boolean;
  lastAddedCount: number;
  setOpen: (open: boolean) => void;
  addItem: (productId: string, qty?: number) => { added: number; capped: boolean };
  addMany: (productIds: string[]) => { added: number; skippedOutOfStock: number };
  updateQty: (productId: string, qty: number) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
  getTotalQty: () => number;
  getSubtotal: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,
      lastAddedCount: 0,

      setOpen: (open) => set({ isOpen: open }),

      addItem: (productId, qty = 1) => {
        const product = getProductById(productId);
        if (!product || !product.aktif || product.stok <= 0) {
          return { added: 0, capped: true };
        }

        const existing = get().items.find((i) => i.productId === productId);
        const currentQty = existing ? existing.qty : 0;
        const targetQty = Math.min(product.stok, currentQty + qty);
        const added = Math.max(0, targetQty - currentQty);
        const capped = currentQty + qty > product.stok;

        if (added > 0) {
          set((state) => {
            const exists = state.items.some((i) => i.productId === productId);
            return {
              items: exists
                ? state.items.map((i) =>
                    i.productId === productId ? { ...i, qty: targetQty } : i
                  )
                : [...state.items, { productId, qty: targetQty }],
              lastAddedCount: state.lastAddedCount + added,
            };
          });
        }

        return { added, capped };
      },

      addMany: (productIds) => {
        let added = 0;
        let skippedOutOfStock = 0;

        for (const id of productIds) {
          const product = getProductById(id);
          if (!product || !product.aktif || product.stok <= 0) {
            skippedOutOfStock += 1;
            continue;
          }
          const res = get().addItem(id, 1);
          added += res.added;
          if (res.added === 0 && res.capped) {
            skippedOutOfStock += 1;
          }
        }

        return { added, skippedOutOfStock };
      },

      updateQty: (productId, qty) => {
        const product = getProductById(productId);
        if (!product || product.stok <= 0) {
          set((state) => ({
            items: state.items.filter((i) => i.productId !== productId),
          }));
          return;
        }
        const safeQty = Math.min(product.stok, Math.max(1, qty));
        set((state) => ({
          items: state.items.map((i) =>
            i.productId === productId ? { ...i, qty: safeQty } : i
          ),
        }));
      },

      removeItem: (productId) => {
        set((state) => ({
          items: state.items.filter((i) => i.productId !== productId),
        }));
      },

      clearCart: () => set({ items: [] }),

      getTotalQty: () => get().items.reduce((acc, item) => acc + item.qty, 0),

      getSubtotal: () =>
        get().items.reduce((acc, item) => {
          const p = getProductById(item.productId);
          return acc + (p ? p.harga * item.qty : 0);
        }, 0),
    }),
    {
      name: "gantungin-dulu-cart-v1",
      storage: createJSONStorage(() => createSafeStorage()),
      partialize: (state) => ({ items: state.items }),
    }
  )
);
