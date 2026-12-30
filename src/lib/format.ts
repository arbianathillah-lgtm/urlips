/**
 * Format angka menjadi Rupiah yang rapi, contoh: 35000 -> "Rp35.000"
 */
export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })
    .format(amount)
    .replace(/\s+/g, "");
}

/**
 * Storage aman untuk Zustand persist (tidak error saat localStorage diblokir / SSR)
 */
export function createSafeStorage() {
  return {
    getItem: (name: string): string | null => {
      if (typeof window === "undefined") return null;
      try {
        return window.localStorage.getItem(name);
      } catch {
        return null;
      }
    },
    setItem: (name: string, value: string): void => {
      if (typeof window === "undefined") return;
      try {
        window.localStorage.setItem(name, value);
      } catch {
        // Abaikan jika storage penuh atau diblokir (mode privat ketat)
      }
    },
    removeItem: (name: string): void => {
      if (typeof window === "undefined") return;
      try {
        window.localStorage.removeItem(name);
      } catch {
        // Abaikan
      }
    },
  };
}
