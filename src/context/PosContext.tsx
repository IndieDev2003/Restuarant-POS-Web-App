"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  type CartItem,
  INITIAL_CART,
  INITIAL_CUSTOMERS,
  INITIAL_HELD_ORDERS,
  INITIAL_MENU_ITEMS,
  INITIAL_OFFLINE_ORDERS,
  INITIAL_ORDERS,
  INITIAL_TABLES,
  type MenuCategory,
  type MenuItem,
  type PosCustomer,
  type PosOrder,
  type PosTable,
  type PosTableStatus,
} from "@/data/mock-pos-data";
import { posPlatform } from "@/lib/platform/bridge";

export interface CartDiscount {
  type: "percent" | "amount";
  value: number;
}

interface PosContextValue {
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  isOnline: boolean;
  toggleOnline: () => void;
  menuItems: MenuItem[];
  addCustomProduct: (name: string, price: number, category?: MenuCategory) => void;
  addByBarcode: (barcode: string) => MenuItem | null;
  cart: CartItem[];
  addToCart: (item: MenuItem) => void;
  removeFromCart: (itemId: string) => void;
  updateCartItem: (
    itemId: string,
    patch: { quantity?: number; discountPercent?: number }
  ) => void;
  clearCart: () => void;
  cartDiscount: CartDiscount;
  setCartDiscount: (discount: CartDiscount) => void;
  couponCode: string;
  setCouponCode: (code: string) => void;
  orderNote: string;
  setOrderNote: (note: string) => void;
  taxRate: number;
  setTaxRate: (rate: number) => void;
  subtotal: number;
  taxAmount: number;
  discountAmount: number;
  payableAmount: number;
  customers: PosCustomer[];
  selectedCustomer: PosCustomer | null;
  setSelectedCustomer: (customer: PosCustomer | null) => void;
  addCustomer: (customer: Omit<PosCustomer, "id" | "code" | "joinedDate" | "initials">) => PosCustomer;
  deleteCustomer: (customerId: string) => void;
  tables: PosTable[];
  selectedTable: PosTable | null;
  setSelectedTable: (table: PosTable | null) => void;
  updateTableStatus: (tableId: string, status: PosTableStatus) => void;
  orders: PosOrder[];
  heldOrders: PosOrder[];
  offlineOrders: PosOrder[];
  holdCurrentCart: (note: string) => PosOrder | null;
  resumeHeldOrder: (orderId: string) => void;
  removeHeldOrder: (orderId: string) => void;
  syncOfflineOrder: (orderId: string) => void;
  syncAllOfflineOrders: () => void;
  completePayment: (
    mode: "Cash" | "Other",
    paidAmount: number,
    provider?: string
  ) => PosOrder | null;
  toastMessage: string | null;
  showToast: (message: string) => void;
}

const PosContext = createContext<PosContextValue | null>(null);

function makeInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || "")
    .join("");
}

export function PosProvider({ children }: { children: React.ReactNode }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [isOnline, setIsOnline] = useState(true);
  const [menuItems, setMenuItems] = useState<MenuItem[]>(INITIAL_MENU_ITEMS);
  const [cart, setCart] = useState<CartItem[]>(INITIAL_CART);
  const [cartDiscount, setCartDiscount] = useState<CartDiscount>({
    type: "amount",
    value: 50,
  });
  const [couponCode, setCouponCode] = useState("");
  const [orderNote, setOrderNote] = useState("");
  const [taxRate, setTaxRate] = useState(0.225); // matches UI UX-6 ($45 tax on $200 subtotal)
  const [customers, setCustomers] = useState<PosCustomer[]>(INITIAL_CUSTOMERS);
  const [selectedCustomer, setSelectedCustomer] = useState<PosCustomer | null>(
    null
  );
  const [tables, setTables] = useState<PosTable[]>(INITIAL_TABLES);
  const [selectedTable, setSelectedTable] = useState<PosTable | null>(
    INITIAL_TABLES[0]
  );
  const [orders, setOrders] = useState<PosOrder[]>(INITIAL_ORDERS);
  const [heldOrders, setHeldOrders] = useState<PosOrder[]>(INITIAL_HELD_ORDERS);
  const [offlineOrders, setOfflineOrders] = useState<PosOrder[]>(
    INITIAL_OFFLINE_ORDERS
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    window.setTimeout(() => {
      setToastMessage((curr) => (curr === message ? null : curr));
    }, 2800);
  }, []);

  // Load persisted offline queue from platform bridge (localStorage on web, IPC on Electron)
  useEffect(() => {
    let active = true;
    posPlatform.loadOfflineOrders<PosOrder>().then((stored) => {
      if (active && stored && stored.length > 0) {
        setOfflineOrders(stored);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    posPlatform.saveOfflineOrders(offlineOrders);
  }, [offlineOrders]);

  const toggleOnline = useCallback(() => {
    setIsOnline((prev) => {
      const next = !prev;
      showToast(
        next ? "Back online — ready to sync orders" : "Offline mode enabled"
      );
      return next;
    });
  }, [showToast]);

  const addCustomProduct = useCallback(
    (name: string, price: number, category: MenuCategory = "Lunch") => {
      const item: MenuItem = {
        id: `custom-${Date.now()}`,
        name: name.trim(),
        variant: "Custom Item",
        price,
        category,
        image: "/dishes/noodles-egg.svg",
        barcode: String(Math.floor(8909000 + Math.random() * 999)),
      };
      setMenuItems((prev) => [item, ...prev]);
      setCart((prev) => [
        ...prev,
        {
          itemId: item.id,
          name: item.name,
          variant: item.variant,
          price: item.price,
          quantity: 1,
          discountPercent: 0,
        },
      ]);
      showToast(`Added "${item.name}" to menu & cart`);
    },
    [showToast]
  );

  const addToCart = useCallback((item: MenuItem) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.itemId === item.id);
      if (existing) {
        return prev.map((c) =>
          c.itemId === item.id ? { ...c, quantity: c.quantity + 1 } : c
        );
      }
      return [
        ...prev,
        {
          itemId: item.id,
          name: item.name,
          variant: item.variant,
          price: item.price,
          quantity: 1,
          discountPercent: 0,
        },
      ];
    });
  }, []);

  const addByBarcode = useCallback(
    (barcode: string): MenuItem | null => {
      const normalized = barcode.trim();
      const found = menuItems.find(
        (m) =>
          m.barcode === normalized ||
          m.name.toLowerCase().includes(normalized.toLowerCase())
      );
      if (found) {
        addToCart(found);
        showToast(`Added ${found.name}`);
        return found;
      }
      showToast(`No product found for barcode "${normalized}"`);
      return null;
    },
    [addToCart, menuItems, showToast]
  );

  const removeFromCart = useCallback((itemId: string) => {
    setCart((prev) => prev.filter((c) => c.itemId !== itemId));
  }, []);

  const updateCartItem = useCallback(
    (
      itemId: string,
      patch: { quantity?: number; discountPercent?: number }
    ) => {
      setCart((prev) =>
        prev.map((c) => {
          if (c.itemId !== itemId) return c;
          return {
            ...c,
            quantity:
              patch.quantity !== undefined
                ? Math.max(1, Math.floor(patch.quantity))
                : c.quantity,
            discountPercent:
              patch.discountPercent !== undefined
                ? Math.min(100, Math.max(0, patch.discountPercent))
                : c.discountPercent,
          };
        })
      );
    },
    []
  );

  const clearCart = useCallback(() => {
    setCart([]);
    setCartDiscount({ type: "amount", value: 0 });
    setCouponCode("");
    setOrderNote("");
  }, []);

  const { subtotal, taxAmount, discountAmount, payableAmount } = useMemo(() => {
    const rawSubtotal = cart.reduce((sum, item) => {
      const lineTotal = item.price * item.quantity;
      const discounted = lineTotal * (1 - item.discountPercent / 100);
      return sum + discounted;
    }, 0);
    const computedDiscount =
      cartDiscount.type === "percent"
        ? (rawSubtotal * Math.min(100, Math.max(0, cartDiscount.value))) / 100
        : Math.min(rawSubtotal, Math.max(0, cartDiscount.value));
    const computedTax = rawSubtotal * taxRate;
    const total = Math.max(0, rawSubtotal + computedTax - computedDiscount);
    return {
      subtotal: Number(rawSubtotal.toFixed(2)),
      taxAmount: Number(computedTax.toFixed(2)),
      discountAmount: Number(computedDiscount.toFixed(2)),
      payableAmount: Number(total.toFixed(2)),
    };
  }, [cart, cartDiscount, taxRate]);

  const addCustomer = useCallback(
    (
      data: Omit<PosCustomer, "id" | "code" | "joinedDate" | "initials">
    ): PosCustomer => {
      const newCustomer: PosCustomer = {
        ...data,
        id: `c-${Date.now()}`,
        code: `#${Math.floor(542900 + Math.random() * 900)}`,
        joinedDate: new Date().toLocaleDateString("en-GB"),
        initials: makeInitials(data.name),
      };
      setCustomers((prev) => [newCustomer, ...prev]);
      setSelectedCustomer(newCustomer);
      showToast(`Added customer ${newCustomer.name}`);
      return newCustomer;
    },
    [showToast]
  );

  const deleteCustomer = useCallback(
    (customerId: string) => {
      setCustomers((prev) => prev.filter((c) => c.id !== customerId));
      setSelectedCustomer((curr) => (curr?.id === customerId ? null : curr));
      showToast("Customer removed");
    },
    [showToast]
  );

  const updateTableStatus = useCallback(
    (tableId: string, status: PosTableStatus) => {
      setTables((prev) =>
        prev.map((t) =>
          t.id === tableId
            ? {
                ...t,
                status,
                activeOrderNumber:
                  status === "vacant" ? undefined : t.activeOrderNumber,
              }
            : t
        )
      );
      setSelectedTable((curr) =>
        curr?.id === tableId ? { ...curr, status } : curr
      );
    },
    []
  );

  const holdCurrentCart = useCallback(
    (note: string): PosOrder | null => {
      if (cart.length === 0) {
        showToast("Cart is empty");
        return null;
      }
      const orderNum = `#${Math.floor(457900 + Math.random() * 900)}`;
      const held: PosOrder = {
        id: `h-${Date.now()}`,
        orderNumber: orderNum,
        date: new Date().toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }),
        time: new Date().toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
        }),
        customerName: selectedCustomer?.name || "Walk-in Guest",
        customerCode: selectedCustomer?.code,
        orderType: selectedTable ? "Dine In" : "Takeaway",
        tableLabel: selectedTable?.label,
        note: note || orderNote || "No note",
        items: [...cart],
        subtotal,
        tax: taxAmount,
        discount: discountAmount,
        total: payableAmount,
        paidAmount: 0,
        balance: payableAmount,
        paymentMode: "Cash",
        status: "hold",
      };
      setHeldOrders((prev) => [held, ...prev]);
      if (selectedTable) {
        setTables((prev) =>
          prev.map((t) =>
            t.id === selectedTable.id
              ? { ...t, status: "hold", activeOrderNumber: orderNum }
              : t
          )
        );
      }
      clearCart();
      showToast(`Order ${orderNum} placed on hold`);
      return held;
    },
    [
      cart,
      clearCart,
      discountAmount,
      orderNote,
      payableAmount,
      selectedCustomer,
      selectedTable,
      showToast,
      subtotal,
      taxAmount,
    ]
  );

  const resumeHeldOrder = useCallback(
    (orderId: string) => {
      const target = heldOrders.find((o) => o.id === orderId);
      if (!target) return;
      setCart(target.items);
      setOrderNote(target.note || "");
      setHeldOrders((prev) => prev.filter((o) => o.id !== orderId));
      showToast(`Resumed order ${target.orderNumber}`);
    },
    [heldOrders, showToast]
  );

  const removeHeldOrder = useCallback(
    (orderId: string) => {
      setHeldOrders((prev) => prev.filter((o) => o.id !== orderId));
      showToast("Held order removed");
    },
    [showToast]
  );

  const syncOfflineOrder = useCallback(
    (orderId: string) => {
      const target = offlineOrders.find((o) => o.id === orderId);
      if (!target) return;
      setOfflineOrders((prev) => prev.filter((o) => o.id !== orderId));
      setOrders((prev) => [{ ...target, status: "completed" }, ...prev]);
      showToast(`Synced order ${target.orderNumber}`);
    },
    [offlineOrders, showToast]
  );

  const syncAllOfflineOrders = useCallback(() => {
    if (offlineOrders.length === 0) {
      showToast("No offline orders to sync");
      return;
    }
    const synced = offlineOrders.map((o) => ({
      ...o,
      status: "completed" as const,
    }));
    setOrders((prev) => [...synced, ...prev]);
    setOfflineOrders([]);
    showToast(`Synced ${synced.length} offline order(s)`);
  }, [offlineOrders, showToast]);

  const completePayment = useCallback(
    (
      mode: "Cash" | "Other",
      paidAmount: number,
      provider?: string
    ): PosOrder | null => {
      if (cart.length === 0) {
        showToast("Cart is empty");
        return null;
      }
      const orderNum = `#05${Math.floor(42200 + Math.random() * 900)}`;
      const completed: PosOrder = {
        id: `o-${Date.now()}`,
        orderNumber: orderNum,
        date: new Date().toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }),
        time: new Date().toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
        }),
        customerName: selectedCustomer?.name || "Walk-in Guest",
        customerCode: selectedCustomer?.code,
        orderType: selectedTable ? "Dine In" : "Takeaway",
        tableLabel: selectedTable?.label,
        items: [...cart],
        subtotal,
        tax: taxAmount,
        discount: discountAmount,
        total: payableAmount,
        paidAmount,
        balance: Number((payableAmount - paidAmount).toFixed(2)),
        paymentMode: mode,
        provider,
        note: orderNote || undefined,
        status: isOnline ? "completed" : "offline",
      };

      if (isOnline) {
        setOrders((prev) => [completed, ...prev]);
      } else {
        setOfflineOrders((prev) => [completed, ...prev]);
      }

      if (selectedTable) {
        updateTableStatus(selectedTable.id, "vacant");
      }

      clearCart();
      showToast(
        isOnline
          ? `Payment confirmed — ${orderNum}`
          : `Saved offline — ${orderNum}`
      );
      return completed;
    },
    [
      cart,
      clearCart,
      discountAmount,
      isOnline,
      orderNote,
      payableAmount,
      selectedCustomer,
      selectedTable,
      showToast,
      subtotal,
      taxAmount,
      updateTableStatus,
    ]
  );

  const value: PosContextValue = {
    searchQuery,
    setSearchQuery,
    isOnline,
    toggleOnline,
    menuItems,
    addCustomProduct,
    addByBarcode,
    cart,
    addToCart,
    removeFromCart,
    updateCartItem,
    clearCart,
    cartDiscount,
    setCartDiscount,
    couponCode,
    setCouponCode,
    orderNote,
    setOrderNote,
    taxRate,
    setTaxRate,
    subtotal,
    taxAmount,
    discountAmount,
    payableAmount,
    customers,
    selectedCustomer,
    setSelectedCustomer,
    addCustomer,
    deleteCustomer,
    tables,
    selectedTable,
    setSelectedTable,
    updateTableStatus,
    orders,
    heldOrders,
    offlineOrders,
    holdCurrentCart,
    resumeHeldOrder,
    removeHeldOrder,
    syncOfflineOrder,
    syncAllOfflineOrders,
    completePayment,
    toastMessage,
    showToast,
  };

  return <PosContext.Provider value={value}>{children}</PosContext.Provider>;
}

export function usePos(): PosContextValue {
  const ctx = useContext(PosContext);
  if (!ctx) {
    throw new Error("usePos must be used within a PosProvider");
  }
  return ctx;
}
