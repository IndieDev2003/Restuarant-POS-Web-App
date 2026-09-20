"use client";

import { useState } from "react";
import { Plus, Minus, Trash2 } from "lucide-react";
import { Button } from "./button";

export default function AddOrder() {
  const [orderItems, setOrderItems] = useState([
    { id: 1, name: "Pizza", price: 10.99, quantity: 1 },
    { id: 2, name: "Burger", price: 8.99, quantity: 1 },
  ]);

  const increaseQuantity = (id: number) => {
    setOrderItems(
      orderItems.map((item) =>
        item.id === id ? { ...item, quantity: item.quantity + 1 } : item
      )
    );
  };

  const decreaseQuantity = (id: number) => {
    setOrderItems(
      orderItems.map((item) =>
        item.id === id && item.quantity > 1
          ? { ...item, quantity: item.quantity - 1 }
          : item
      )
    );
  };

  const removeItem = (id: number) => {
    setOrderItems(orderItems.filter((item) => item.id !== id));
  };

  const total = orderItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  return (
    <div className="w-[30vw] h-[90vh] bg-white border-l-2 p-4 shadow-lg">
      <h2 className="text-xl font-bold mb-4">Current Order</h2>
      <div className="space-y-4 max-h-[70vh] overflow-y-auto">
        {orderItems.map((item) => (
          <div
            key={item.id}
            className="flex items-center justify-between p-3 border rounded-lg"
          >
            <div className="flex-1">
              <h3 className="font-semibold">{item.name}</h3>
              <p className="text-sm text-gray-600">${item.price.toFixed(2)}</p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => decreaseQuantity(item.id)}
              >
                <Minus className="h-4 w-4" />
              </Button>
              <span className="px-3 py-1 border rounded">{item.quantity}</span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => increaseQuantity(item.id)}
              >
                <Plus className="h-4 w-4" />
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={() => removeItem(item.id)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-4 pt-4 border-t-2">
        <div className="flex justify-between items-center mb-4">
          <span className="text-lg font-semibold">Total:</span>
          <span className="text-xl font-bold">${total.toFixed(2)}</span>
        </div>
        <Button className="w-full bg-orange hover:bg-orange/90 text-white">
          Place Order
        </Button>
      </div>
    </div>
  );
}
