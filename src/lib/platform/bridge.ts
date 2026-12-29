/**
 * Platform bridge isolating hardware & offline storage APIs so the same Next.js
 * codebase runs cleanly on Vercel (Web) and inside the planned Electron desktop
 * client (`window.electronAPI` injected via preload script).
 */

export interface PrintableOrder {
  orderNumber: string;
  date: string;
  customerName: string;
  tableLabel?: string;
  items: Array<{
    name: string;
    quantity: number;
    price: number;
  }>;
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
}

export interface ElectronPosAPI {
  platform: "electron";
  printReceipt(order: PrintableOrder): Promise<{ ok: boolean }>;
  openCashDrawer(): Promise<{ ok: boolean }>;
  saveOfflineOrders(json: string): Promise<void>;
  loadOfflineOrders(): Promise<string | null>;
}

declare global {
  interface Window {
    electronAPI?: ElectronPosAPI;
  }
}

const OFFLINE_STORAGE_KEY = "restro-pos-offline-orders-v1";

export const posPlatform = {
  isDesktop(): boolean {
    return (
      typeof window !== "undefined" &&
      window.electronAPI?.platform === "electron"
    );
  },

  async printReceipt(order: PrintableOrder): Promise<void> {
    if (typeof window === "undefined") return;
    if (window.electronAPI?.printReceipt) {
      await window.electronAPI.printReceipt(order);
      return;
    }
    window.print();
  },

  async openCashDrawer(): Promise<void> {
    if (typeof window === "undefined") return;
    if (window.electronAPI?.openCashDrawer) {
      await window.electronAPI.openCashDrawer();
    }
  },

  async saveOfflineOrders(orders: unknown[]): Promise<void> {
    if (typeof window === "undefined") return;
    const serialized = JSON.stringify(orders);
    if (window.electronAPI?.saveOfflineOrders) {
      await window.electronAPI.saveOfflineOrders(serialized);
      return;
    }
    try {
      window.localStorage.setItem(OFFLINE_STORAGE_KEY, serialized);
    } catch {
      // Ignore storage quota errors in restricted browser contexts
    }
  },

  async loadOfflineOrders<T>(): Promise<T[] | null> {
    if (typeof window === "undefined") return null;
    try {
      const raw = window.electronAPI?.loadOfflineOrders
        ? await window.electronAPI.loadOfflineOrders()
        : window.localStorage.getItem(OFFLINE_STORAGE_KEY);
      if (!raw) return null;
      return JSON.parse(raw) as T[];
    } catch {
      return null;
    }
  },
};
