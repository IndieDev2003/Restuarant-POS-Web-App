"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  Delete,
} from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { usePos } from "@/context/PosContext";
import { cn, formatCurrency } from "@/lib/utils";

interface ProviderInfo {
  name: string;
  label: string;
  description: string;
  supportedCurrencies: string[];
  configured: boolean;
  isDefault: boolean;
}

const KEYPAD_KEYS = [
  "1",
  "2",
  "3",
  "4",
  "5",
  "6",
  "7",
  "8",
  "9",
  "00",
  "0",
  "BACK",
];

export default function PaymentsPage() {
  const router = useRouter();
  const {
    cart,
    selectedCustomer,
    selectedTable,
    subtotal,
    taxAmount,
    discountAmount,
    payableAmount,
    completePayment,
    showToast,
  } = usePos();

  const [modeTab, setModeTab] = useState<"cash" | "other">("cash");
  const [tenderedInput, setTenderedInput] = useState(
    payableAmount > 0 ? String(Math.ceil(payableAmount)) : "200.00"
  );
  const [providers, setProviders] = useState<ProviderInfo[]>([]);
  const [selectedProvider, setSelectedProvider] = useState<string>("stripe");
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    fetch("/api/payments/providers")
      .then((res) => res.json())
      .then((data: { providers?: ProviderInfo[]; defaultProvider?: string }) => {
        if (data.providers) {
          setProviders(data.providers);
        }
        if (data.defaultProvider) {
          setSelectedProvider(data.defaultProvider);
        }
      })
      .catch(() => {
        // Fallback if offline
        setProviders([
          {
            name: "stripe",
            label: "Stripe",
            description: "Cards & wallets",
            supportedCurrencies: ["USD"],
            configured: false,
            isDefault: true,
          },
          {
            name: "paypal",
            label: "PayPal",
            description: "PayPal checkout",
            supportedCurrencies: ["USD"],
            configured: false,
            isDefault: false,
          },
          {
            name: "razorpay",
            label: "Razorpay",
            description: "UPI, QR & cards",
            supportedCurrencies: ["INR"],
            configured: false,
            isDefault: false,
          },
          {
            name: "payu",
            label: "PayU",
            description: "Hosted checkout",
            supportedCurrencies: ["INR"],
            configured: false,
            isDefault: false,
          },
        ]);
      });
  }, []);

  const numericTendered = Number(tenderedInput) || 0;
  const balance = Number((payableAmount - numericTendered).toFixed(2));

  function handleKeyPress(key: string) {
    setTenderedInput((prev) => {
      if (key === "BACK") {
        return prev.length <= 1 ? "0" : prev.slice(0, -1);
      }
      if (key === ".") {
        return prev.includes(".") ? prev : `${prev}.`;
      }
      if (prev === "0") {
        return key === "00" ? "0" : key;
      }
      return `${prev}${key}`;
    });
  }

  async function handleConfirmPayment() {
    if (cart.length === 0) {
      showToast("No items in cart");
      return;
    }

    if (modeTab === "other") {
      setProcessing(true);
      try {
        const res = await fetch("/api/payments/create-intent", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            provider: selectedProvider,
            amount: payableAmount,
            currency: selectedProvider === "razorpay" || selectedProvider === "payu" ? "INR" : "USD",
            orderNumber: `#05${Math.floor(42200 + Math.random() * 900)}`,
            customerName: selectedCustomer?.name,
            customerEmail: selectedCustomer?.email,
          }),
        });
        const data = (await res.json()) as { success?: boolean; message?: string };
        if (!res.ok) {
          showToast(
            data.message ||
              `Demo mode: recorded payment via ${selectedProvider.toUpperCase()}`
          );
        }
      } catch {
        // Proceed with local POS confirmation when offline
      } finally {
        setProcessing(false);
      }
    }

    const done = completePayment(
      modeTab === "cash" ? "Cash" : "Other",
      modeTab === "cash" ? numericTendered : payableAmount,
      modeTab === "other" ? selectedProvider : undefined
    );
    if (done) {
      router.push("/orders");
    }
  }

  return (
    <div className="p-5 space-y-4">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        Back
      </Link>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_1.1fr]">
        {/* Left: Order Summary */}
        <Card className="flex flex-col justify-between p-6">
          <div className="space-y-4">
            <div className="border-b border-border pb-3">
              <div className="flex items-start justify-between">
                <div>
                  <h1 className="text-xl font-bold text-foreground">
                    Order Summary
                  </h1>
                  <p className="text-xs text-muted-foreground">
                    {selectedCustomer?.name || "Walk-in Guest"}
                  </p>
                </div>
                <p className="text-xs font-medium text-muted-foreground">
                  {selectedTable ? `Dine In • ${selectedTable.label}` : "Takeaway"}
                </p>
              </div>
            </div>

            {cart.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">
                Your cart is empty. Add items from the Home menu to check out.
              </p>
            ) : (
              <ul className="space-y-3">
                {cart.map((item, idx) => (
                  <li
                    key={item.itemId}
                    className="flex items-start justify-between text-sm"
                  >
                    <div className="flex gap-2.5">
                      <span className="font-semibold text-foreground">
                        {idx + 1}
                      </span>
                      <div>
                        <p className="font-semibold text-foreground">
                          {item.name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {item.variant}
                          {item.quantity > 1 ? ` × ${item.quantity}` : ""}
                        </p>
                      </div>
                    </div>
                    <span className="font-semibold">
                      {formatCurrency(
                        item.price *
                          item.quantity *
                          (1 - item.discountPercent / 100)
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="mt-8 space-y-3 border-t border-border pt-4">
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
              <div className="flex justify-between text-muted-foreground">
                <span>Discount</span>
                <span className="font-medium text-foreground">
                  -{formatCurrency(discountAmount)}
                </span>
              </div>
              <div className="flex justify-between pt-1 text-base font-bold text-foreground">
                <span>Grand Total</span>
                <span>{formatCurrency(payableAmount)}</span>
              </div>
              <div className="flex justify-between pt-2 text-sm text-muted-foreground">
                <span>Credit</span>
                <span className="font-medium text-foreground">
                  {formatCurrency(
                    modeTab === "cash" ? numericTendered : payableAmount
                  )}
                </span>
              </div>
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>Balance</span>
                <span className="font-semibold text-foreground">
                  {formatCurrency(modeTab === "cash" ? balance : 0)}
                </span>
              </div>
            </div>

            <Button
              variant="success"
              size="lg"
              disabled={cart.length === 0 || processing}
              onClick={handleConfirmPayment}
              className="w-full"
            >
              <CheckCircle2 className="h-4 w-4" />
              {processing ? "Processing..." : "Confirm Payment"}
            </Button>
          </div>
        </Card>

        {/* Right: Payment Controls */}
        <Card className="p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
            <div>
              <p className="text-sm text-muted-foreground">Payable Amount</p>
              <p className="text-3xl font-extrabold text-success">
                {formatCurrency(payableAmount)}
              </p>
            </div>

            <div className="flex items-center gap-2.5 rounded-xl bg-muted px-3 py-2">
              <Avatar className="h-9 w-9">
                <AvatarFallback className="text-xs">
                  {selectedCustomer?.initials || "WG"}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="text-sm font-semibold leading-tight text-foreground">
                  {selectedCustomer?.name || "Walk-in Guest"}
                </p>
                <p className="text-xs text-muted-foreground leading-tight">
                  {selectedCustomer?.code || "Counter Order"}
                </p>
              </div>
            </div>
          </div>

          <Tabs
            value={modeTab}
            onValueChange={(v) => setModeTab(v as "cash" | "other")}
          >
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="cash">Cash</TabsTrigger>
              <TabsTrigger value="other">Other Modes</TabsTrigger>
            </TabsList>

            <TabsContent value="cash" className="space-y-4">
              <div className="flex h-14 items-center justify-end rounded-xl border border-border bg-muted/40 px-5 text-2xl font-bold text-foreground">
                {formatCurrency(numericTendered)}
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                {KEYPAD_KEYS.map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => handleKeyPress(key)}
                    className="flex h-14 items-center justify-center rounded-xl border border-border bg-muted/60 text-lg font-semibold text-foreground transition-colors hover:bg-muted active:bg-secondary cursor-pointer"
                  >
                    {key === "BACK" ? (
                      <Delete className="h-5 w-5" />
                    ) : (
                      key
                    )}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => handleKeyPress(".")}
                  className="flex h-14 items-center justify-center rounded-xl border border-border bg-muted/60 text-lg font-bold text-foreground hover:bg-muted cursor-pointer"
                >
                  .
                </button>
                <button
                  type="button"
                  onClick={() => setTenderedInput("0")}
                  className="col-span-2 flex h-14 items-center justify-center rounded-xl border border-border bg-muted/60 text-base font-semibold text-foreground hover:bg-muted cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </TabsContent>

            <TabsContent value="other" className="space-y-3">
              <p className="text-sm text-muted-foreground">
                Select a pluggable payment processor configured via{" "}
                <code className="rounded bg-muted px-1 py-0.5 text-xs">
                  src/lib/payments
                </code>
                :
              </p>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {providers.map((provider) => {
                  const active = selectedProvider === provider.name;
                  return (
                    <button
                      key={provider.name}
                      type="button"
                      onClick={() => setSelectedProvider(provider.name)}
                      className={cn(
                        "flex flex-col items-start gap-1.5 rounded-xl border p-4 text-left transition-colors cursor-pointer",
                        active
                          ? "border-primary bg-secondary"
                          : "border-border bg-background hover:bg-muted/50"
                      )}
                    >
                      <div className="flex w-full items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-2 text-sm font-bold text-foreground">
                          <CreditCard className="h-4 w-4 text-primary" />
                          {provider.label}
                        </span>
                        <Badge
                          variant={provider.configured ? "success" : "outline"}
                        >
                          {provider.configured ? "Live" : "Env Needed"}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {provider.description}
                      </p>
                      <p className="text-[11px] font-medium text-muted-foreground">
                        {provider.supportedCurrencies.join(", ")}
                      </p>
                    </button>
                  );
                })}
              </div>
            </TabsContent>
          </Tabs>
        </Card>
      </div>
    </div>
  );
}
