"use client";

import { useMemo, useState } from "react";
import {
  MENU_CATEGORIES,
  type MenuCategory,
} from "@/data/mock-pos-data";
import { usePos } from "@/context/PosContext";
import { cn, formatCurrency } from "@/lib/utils";

export default function HomePage() {
  const { menuItems, searchQuery, cart, addToCart } = usePos();
  const [activeCategory, setActiveCategory] = useState<MenuCategory>("Lunch");

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return menuItems.filter((item) => {
      if (q) {
        return (
          item.name.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q) ||
          item.barcode.includes(q)
        );
      }
      return item.category === activeCategory;
    });
  }, [activeCategory, menuItems, searchQuery]);

  const cartQtyMap = useMemo(() => {
    const map = new Map<string, number>();
    for (const entry of cart) {
      map.set(entry.itemId, entry.quantity);
    }
    return map;
  }, [cart]);

  return (
    <div className="flex min-h-full flex-col">
      {/* Category Pills Bar */}
      <div className="sticky top-0 z-10 flex items-center gap-2 overflow-x-auto border-b border-border bg-background px-5 py-3">
        {MENU_CATEGORIES.map((category) => {
          const active = !searchQuery.trim() && activeCategory === category;
          return (
            <button
              key={category}
              type="button"
              onClick={() => setActiveCategory(category)}
              className={cn(
                "whitespace-nowrap rounded-lg border px-4 py-1.5 text-sm font-medium transition-colors cursor-pointer",
                active
                  ? "border-primary bg-secondary text-primary"
                  : "border-transparent bg-background text-foreground hover:bg-muted"
              )}
            >
              {category}
            </button>
          );
        })}
      </div>

      {/* Product Grid */}
      <div className="p-5">
        {filteredItems.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-background p-12 text-center">
            <p className="text-base font-semibold text-foreground">
              No menu items found
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Try a different category or clear your search query.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
            {filteredItems.map((item) => {
              const qtyInCart = cartQtyMap.get(item.id) ?? 0;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => addToCart(item)}
                  className={cn(
                    "group relative flex flex-col items-center rounded-xl border bg-background p-4 text-center shadow-[0_1px_4px_rgba(23,24,38,0.05)] transition-all hover:border-primary/60 hover:shadow-md cursor-pointer",
                    qtyInCart > 0 ? "border-primary/60" : "border-border"
                  )}
                >
                  {qtyInCart > 0 ? (
                    <span className="absolute right-2.5 top-2.5 flex h-6 min-w-6 items-center justify-center rounded-full bg-primary px-1.5 text-xs font-bold text-primary-foreground">
                      {qtyInCart}
                    </span>
                  ) : null}

                  <div className="mb-3 h-28 w-28 overflow-hidden rounded-full bg-muted p-1 transition-transform group-hover:scale-[1.03]">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-full w-full rounded-full object-cover"
                    />
                  </div>

                  <h3 className="line-clamp-2 min-h-[2.5rem] text-sm font-semibold text-foreground">
                    {item.name}
                  </h3>
                  <p className="mt-1 text-base font-bold text-foreground">
                    {formatCurrency(item.price)}
                  </p>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
