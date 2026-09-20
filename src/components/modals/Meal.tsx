"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Meal() {
  const [quantity, setQuantity] = useState(0);

  return (
    <div
      className="relative w-32 h-32 bg-gray-200 rounded-lg overflow-hidden cursor-pointer hover:shadow-lg transition-shadow"
      onClick={() => setQuantity(quantity + 1)}
    >
      <div className="absolute top-2 right-2 bg-orange text-white rounded-full w-6 h-6 flex items-center justify-center text-sm">
        <Plus className="h-4 w-4" />
      </div>
      <div className="absolute bottom-0 left-0 right-0 bg-white/90 p-2">
        <h3 className="font-semibold text-sm truncate">Pizza Margherita</h3>
        <p className="text-xs text-gray-600">$12.99</p>
      </div>
      {quantity > 0 && (
        <div className="absolute top-2 left-2 bg-green text-white rounded-full w-6 h-6 flex items-center justify-center text-sm">
          {quantity}
        </div>
      )}
    </div>
  );
}
