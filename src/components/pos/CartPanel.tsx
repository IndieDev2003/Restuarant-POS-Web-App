"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChevronRight,
  CirclePause,
  CirclePlay,
  Plus,
  PlusCircle,
  RotateCcw,
  ScanBarcode,
  X,
} from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Textarea } from "@/components/ui/textarea";
import { usePos } from "@/context/PosContext";
import { cn, formatCurrency } from "@/lib/utils";

export function CartPanel() {
  const router = useRouter();
  const {
    cart,
    selectedCustomer,
    removeFromCart,
    updateCartItem,
    clearCart,
    addCustomProduct,
    addByBarcode,
    cartDiscount,
    setCartDiscount,
    couponCode,
    setCouponCode,
    orderNote,
    setOrderNote,
    subtotal,
    taxAmount,
    discountAmount,
    payableAmount,
    holdCurrentCart,
    showToast,
  } = usePos();

  const [expandedItemId, setExpandedItemId] = useState<string | null>(null);
  const [discountOpen, setDiscountOpen] = useState(false);
  const [discountDraftType, setDiscountDraftType] = useState<"percent" | "amount">(
    cartDiscount.type
  );
  const [discountDraftValue, setDiscountDraftValue] = useState(
    String(cartDiscount.value)
  );
  const [couponOpen, setCouponOpen] = useState(false);
  const [couponDraft, setCouponDraft] = useState(couponCode);
  const [noteOpen, setNoteOpen] = useState(false);
  const [noteDraft, setNoteDraft] = useState(orderNote);

  const [addProductOpen, setAddProductOpen] = useState(false);
  const [newProdName, setNewProdName] = useState("");
  const [newProdPrice, setNewProdPrice] = useState("");

  const [barcodeOpen, setBarcodeOpen] = useState(false);
  const [barcodeValue, setBarcodeValue] = useState("");

  const [holdOpen, setHoldOpen] = useState(false);
  const [holdNote, setHoldNote] = useState("");

  function handleAddProductSubmit(e: React.FormEvent) {
    e.preventDefault();
    const price = Number(newProdPrice);
    if (!newProdName.trim() || Number.isNaN(price) || price <= 0) return;
    addCustomProduct(newProdName, price);
    setNewProdName("");
    setNewProdPrice("");
    setAddProductOpen(false);
  }

  function handleBarcodeSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!barcodeValue.trim()) return;
    const found = addByBarcode(barcodeValue);
    if (found) {
      setBarcodeValue("");
      setBarcodeOpen(false);
    }
  }

  function handleHoldSubmit() {
    const held = holdCurrentCart(holdNote);
    if (held) {
      setHoldNote("");
      setHoldOpen(false);
    }
  }

  return (
    <aside className="no-print flex h-full w-[340px] xl:w-[370px] shrink-0 flex-col border-l border-border bg-background">
      {/* Cart Top Bar */}
      <div className="flex h-14 shrink-0 items-center justify-between border-b border-border px-4">
        <Link
          href="/customer"
          className="flex items-center gap-2.5 min-w-0 hover:opacity-80 transition-opacity"
        >
          {selectedCustomer ? (
            <>
              <Avatar className="h-8 w-8">
                <AvatarFallback className="text-xs">
                  {selectedCustomer.initials}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold leading-tight">
                  {selectedCustomer.name}
                </p>
                <p className="text-[11px] text-muted-foreground leading-tight">
                  {selectedCustomer.code}
                </p>
              </div>
            </>
          ) : (
            <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <PlusCircle className="h-4 w-4 text-foreground" />
              <span>Add Customer</span>
            </div>
          )}
        </Link>

        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            title="Add new product"
            onClick={() => setAddProductOpen(true)}
          >
            <Plus className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            title="Enter barcode"
            onClick={() => setBarcodeOpen(true)}
          >
            <ScanBarcode className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            title="Clear cart"
            onClick={() => {
              clearCart();
              showToast("Cart cleared");
            }}
          >
            <RotateCcw className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Cart Line Items */}
      <div className="pos-scroll flex-1 overflow-y-auto px-3 py-2">
        {cart.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center text-center px-6 py-12">
            <p className="text-sm font-medium text-foreground">Cart is empty</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Tap a dish on the left or scan a barcode to start an order.
            </p>
          </div>
        ) : (
          <ul className="space-y-1">
            {cart.map((item, idx) => {
              const isExpanded = expandedItemId === item.itemId;
              const lineGross = item.price * item.quantity;
              const lineNet = lineGross * (1 - item.discountPercent / 100);
              return (
                <li
                  key={item.itemId}
                  className={cn(
                    "rounded-lg border-l-4 border-transparent px-2.5 py-2.5 transition-colors",
                    isExpanded
                      ? "border-l-success bg-muted/70"
                      : "hover:bg-muted/40"
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedItemId(isExpanded ? null : item.itemId)
                      }
                      className="flex flex-1 items-start gap-2 text-left min-w-0 cursor-pointer"
                    >
                      <ChevronRight
                        className={cn(
                          "mt-0.5 h-4 w-4 shrink-0 text-muted-foreground transition-transform",
                          isExpanded && "rotate-90 text-foreground"
                        )}
                      />
                      <span className="text-sm font-semibold text-foreground">
                        {idx + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-foreground leading-snug">
                          {item.name}
                        </p>
                        <p className="truncate text-[11px] text-muted-foreground">
                          {item.variant}
                          {item.quantity > 1 ? ` × ${item.quantity}` : ""}
                        </p>
                      </div>
                    </button>

                    <div className="flex items-start gap-2 shrink-0">
                      <div className="text-right">
                        <p className="text-sm font-semibold text-foreground">
                          {formatCurrency(lineNet)}
                        </p>
                        {item.discountPercent > 0 ? (
                          <p className="text-[11px] text-muted-foreground line-through">
                            {formatCurrency(lineGross)}
                          </p>
                        ) : null}
                      </div>
                      <button
                        type="button"
                        aria-label={`Remove ${item.name}`}
                        onClick={() => removeFromCart(item.itemId)}
                        className="mt-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-muted text-muted-foreground hover:bg-red-100 hover:text-red-600 cursor-pointer"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  </div>

                  {isExpanded ? (
                    <div className="mt-3 grid grid-cols-2 gap-3 pl-6">
                      <div className="space-y-1">
                        <Label className="text-xs text-muted-foreground">
                          Quantity
                        </Label>
                        <Input
                          type="number"
                          min={1}
                          value={item.quantity}
                          onChange={(e) =>
                            updateCartItem(item.itemId, {
                              quantity: Number(e.target.value),
                            })
                          }
                          className="h-9 bg-background"
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs text-muted-foreground">
                          Discount(%)
                        </Label>
                        <Input
                          type="number"
                          min={0}
                          max={100}
                          value={item.discountPercent}
                          onChange={(e) =>
                            updateCartItem(item.itemId, {
                              discountPercent: Number(e.target.value),
                            })
                          }
                          className="h-9 bg-background"
                        />
                      </div>
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Checkout Footer */}
      <div className="shrink-0 border-t border-border bg-background p-4 space-y-3">
        {/* Linen Add Action Bar */}
        <div className="flex items-center justify-between rounded-lg bg-secondary px-3 py-2 text-xs font-semibold">
          <span className="text-foreground">Add</span>
          <div className="flex items-center gap-4 text-primary">
            <Popover open={discountOpen} onOpenChange={setDiscountOpen}>
              <PopoverTrigger asChild>
                <button type="button" className="hover:underline cursor-pointer">
                  Discount
                </button>
              </PopoverTrigger>
              <PopoverContent align="end" side="left">
                <h4 className="text-sm font-semibold mb-3">Add Discount</h4>
                <div className="flex items-center gap-2 mb-3">
                  <button
                    type="button"
                    onClick={() => setDiscountDraftType("amount")}
                    className={cn(
                      "h-9 w-9 rounded-lg border text-sm font-semibold cursor-pointer",
                      discountDraftType === "amount"
                        ? "border-primary bg-secondary text-primary"
                        : "border-border bg-muted text-foreground"
                    )}
                  >
                    $
                  </button>
                  <button
                    type="button"
                    onClick={() => setDiscountDraftType("percent")}
                    className={cn(
                      "h-9 w-9 rounded-lg border text-sm font-semibold cursor-pointer",
                      discountDraftType === "percent"
                        ? "border-primary bg-secondary text-primary"
                        : "border-border bg-muted text-foreground"
                    )}
                  >
                    %
                  </button>
                  <Input
                    type="number"
                    min={0}
                    value={discountDraftValue}
                    onChange={(e) => setDiscountDraftValue(e.target.value)}
                    placeholder="Amount"
                    className="h-9"
                  />
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outlineOrange"
                    size="sm"
                    className="flex-1"
                    onClick={() => setDiscountOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="success"
                    size="sm"
                    className="flex-1"
                    onClick={() => {
                      setCartDiscount({
                        type: discountDraftType,
                        value: Number(discountDraftValue) || 0,
                      });
                      setDiscountOpen(false);
                      showToast("Discount applied");
                    }}
                  >
                    Add
                  </Button>
                </div>
              </PopoverContent>
            </Popover>

            <Popover open={couponOpen} onOpenChange={setCouponOpen}>
              <PopoverTrigger asChild>
                <button type="button" className="hover:underline cursor-pointer">
                  Coupon Code
                </button>
              </PopoverTrigger>
              <PopoverContent align="end" side="left">
                <h4 className="text-sm font-semibold mb-3">Add Coupon Code</h4>
                <Input
                  value={couponDraft}
                  onChange={(e) => setCouponDraft(e.target.value)}
                  placeholder="Enter coupon code"
                  className="mb-3 h-9"
                />
                <div className="flex gap-2">
                  <Button
                    variant="outlineOrange"
                    size="sm"
                    className="flex-1"
                    onClick={() => setCouponOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="success"
                    size="sm"
                    className="flex-1"
                    onClick={() => {
                      setCouponCode(couponDraft.trim());
                      setCouponOpen(false);
                      showToast(
                        couponDraft.trim()
                          ? `Coupon ${couponDraft.trim()} applied`
                          : "Coupon cleared"
                      );
                    }}
                  >
                    Add
                  </Button>
                </div>
              </PopoverContent>
            </Popover>

            <Popover open={noteOpen} onOpenChange={setNoteOpen}>
              <PopoverTrigger asChild>
                <button type="button" className="hover:underline cursor-pointer">
                  Note
                </button>
              </PopoverTrigger>
              <PopoverContent align="end" side="left">
                <h4 className="text-sm font-semibold mb-3">Order Note</h4>
                <Textarea
                  value={noteDraft}
                  onChange={(e) => setNoteDraft(e.target.value)}
                  placeholder="Add kitchen or delivery note..."
                  className="mb-3"
                />
                <div className="flex gap-2">
                  <Button
                    variant="outlineOrange"
                    size="sm"
                    className="flex-1"
                    onClick={() => setNoteOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="success"
                    size="sm"
                    className="flex-1"
                    onClick={() => {
                      setOrderNote(noteDraft.trim());
                      setNoteOpen(false);
                      showToast("Order note saved");
                    }}
                  >
                    Add
                  </Button>
                </div>
              </PopoverContent>
            </Popover>
          </div>
        </div>

        {/* Totals */}
        <div className="space-y-1.5 text-sm">
          <div className="flex justify-between text-muted-foreground">
            <span>Subtotal</span>
            <span className="font-medium text-foreground">
              {formatCurrency(subtotal)}
            </span>
          </div>
          <div className="flex justify-between text-muted-foreground">
            <span>Tax</span>
            <span className="font-medium text-foreground">
              {formatCurrency(taxAmount)}
            </span>
          </div>
          {discountAmount > 0 ? (
            <div className="flex justify-between text-muted-foreground">
              <span>Discount</span>
              <span className="font-medium text-foreground">
                -{formatCurrency(discountAmount)}
              </span>
            </div>
          ) : null}
          <div className="flex justify-between border-t border-border pt-2 text-base font-bold text-foreground">
            <span>Payable Amount</span>
            <span>{formatCurrency(payableAmount)}</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-2.5">
          <Button
            className="h-11"
            disabled={cart.length === 0}
            onClick={() => setHoldOpen(true)}
          >
            <CirclePause className="h-4 w-4" />
            Hold Cart
          </Button>
          <Button
            variant="success"
            className="h-11"
            disabled={cart.length === 0}
            onClick={() => router.push("/payments")}
          >
            <CirclePlay className="h-4 w-4" />
            Proceed
          </Button>
        </div>
      </div>

      {/* Add New Product Dialog */}
      <Dialog open={addProductOpen} onOpenChange={setAddProductOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Product</DialogTitle>
            <DialogDescription>
              Quickly add a custom dish or special directly to the menu and cart.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAddProductSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="prod-name">Product Name</Label>
              <Input
                id="prod-name"
                required
                value={newProdName}
                onChange={(e) => setNewProdName(e.target.value)}
                placeholder="Enter the custom product name"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="prod-price">Product Price</Label>
              <Input
                id="prod-price"
                type="number"
                step="0.01"
                min="0.01"
                required
                value={newProdPrice}
                onChange={(e) => setNewProdPrice(e.target.value)}
                placeholder="Enter the product price"
              />
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outlineOrange"
                onClick={() => setAddProductOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit">Proceed</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Enter Barcode Dialog */}
      <Dialog open={barcodeOpen} onOpenChange={setBarcodeOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Enter Barcode</DialogTitle>
            <DialogDescription>
              Enter or scan a product barcode (e.g., 8901001) or item name.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleBarcodeSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="barcode-input">Barcode</Label>
              <Input
                id="barcode-input"
                autoFocus
                required
                value={barcodeValue}
                onChange={(e) => setBarcodeValue(e.target.value)}
                placeholder="Enter the barcode of the product"
              />
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outlineOrange"
                onClick={() => setBarcodeOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit">Proceed</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Hold Cart Dialog */}
      <Dialog open={holdOpen} onOpenChange={setHoldOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Hold Cart</DialogTitle>
            <DialogDescription>
              Save this order temporarily so you can assist the next customer.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-1.5">
            <Label htmlFor="hold-note">Cart Note</Label>
            <Textarea
              id="hold-note"
              value={holdNote}
              onChange={(e) => setHoldNote(e.target.value)}
              placeholder="Enter the note for holding cart"
            />
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outlineOrange"
              onClick={() => setHoldOpen(false)}
            >
              Cancel
            </Button>
            <Button type="button" onClick={handleHoldSubmit}>
              Proceed
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </aside>
  );
}
