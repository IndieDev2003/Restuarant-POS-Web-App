"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Printer,
  RefreshCw,
  Search,
  Trash2,
  Play,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { usePos } from "@/context/PosContext";
import type { PosOrder } from "@/data/mock-pos-data";
import { posPlatform } from "@/lib/platform/bridge";
import { cn, formatCurrency } from "@/lib/utils";

function OrderReceiptPanel({
  order,
  onSync,
}: {
  order: PosOrder | null;
  onSync?: (id: string) => void;
}) {
  const { showToast } = usePos();

  if (!order) {
    return (
      <Card className="flex h-full items-center justify-center p-8 text-center">
        <p className="text-sm text-muted-foreground">
          Select an order to inspect its receipt.
        </p>
      </Card>
    );
  }

  async function handlePrint() {
    if (!order) return;
    await posPlatform.printReceipt({
      orderNumber: order.orderNumber,
      date: `${order.date}, ${order.time}`,
      customerName: order.customerName,
      tableLabel: order.tableLabel,
      items: order.items.map((item) => ({
        name: item.name,
        quantity: item.quantity,
        price: item.price,
      })),
      subtotal: order.subtotal,
      tax: order.tax,
      discount: order.discount,
      total: order.total,
    });
    showToast(`Receipt sent for ${order.orderNumber}`);
  }

  return (
    <Card className="flex h-full flex-col justify-between p-5">
      <div className="space-y-4">
        <div className="border-b border-border pb-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-foreground">
                Order ID {order.orderNumber}
              </h2>
              <p className="text-xs text-muted-foreground">
                {order.customerName}
              </p>
            </div>
            <p className="text-xs font-medium text-muted-foreground">
              {order.orderType}
              {order.tableLabel ? ` • ${order.tableLabel}` : ""}
            </p>
          </div>
        </div>

        <ul className="space-y-3">
          {order.items.map((item, i) => (
            <li
              key={`${item.itemId}-${i}`}
              className="flex items-start justify-between gap-3 text-sm"
            >
              <div className="flex gap-2.5 min-w-0">
                <span className="font-semibold text-foreground">{i + 1}</span>
                <div className="min-w-0">
                  <p className="font-semibold text-foreground truncate">
                    {item.name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {item.variant}
                    {item.quantity > 1 ? ` × ${item.quantity}` : ""}
                    {item.discountPercent > 0
                      ? ` • ${item.discountPercent}% Disc`
                      : ""}
                  </p>
                </div>
              </div>
              <span className="shrink-0 font-semibold text-foreground">
                {formatCurrency(item.price * item.quantity)}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-6 space-y-3 border-t border-border pt-4">
        <div className="space-y-1.5 text-sm">
          <div className="flex justify-between text-muted-foreground">
            <span>Subtotal</span>
            <span className="font-medium text-foreground">
              {formatCurrency(order.subtotal)}
            </span>
          </div>
          <div className="flex justify-between text-muted-foreground">
            <span>Tax</span>
            <span className="font-medium text-foreground">
              {formatCurrency(order.tax)}
            </span>
          </div>
          <div className="flex justify-between text-muted-foreground">
            <span>Discount</span>
            <span className="font-medium text-foreground">
              -{formatCurrency(order.discount)}
            </span>
          </div>
          <div className="flex justify-between pt-1 text-base font-bold text-foreground">
            <span>Grand Total</span>
            <span>{formatCurrency(order.total)}</span>
          </div>
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>{order.paymentMode}</span>
            <span>{formatCurrency(order.paidAmount)}</span>
          </div>
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Balance</span>
            <span>{formatCurrency(order.balance)}</span>
          </div>
        </div>

        <div className={cn("grid gap-2", onSync ? "grid-cols-2" : "grid-cols-1")}>
          {onSync ? (
            <Button onClick={() => onSync(order.id)}>
              <RefreshCw className="h-4 w-4" />
              Sync Order
            </Button>
          ) : null}
          <Button variant="success" onClick={handlePrint}>
            <Printer className="h-4 w-4" />
            Print Invoice
          </Button>
        </div>
      </div>
    </Card>
  );
}

export default function OrdersPage() {
  const router = useRouter();
  const {
    orders,
    heldOrders,
    offlineOrders,
    resumeHeldOrder,
    removeHeldOrder,
    syncOfflineOrder,
    syncAllOfflineOrders,
  } = usePos();

  const [tab, setTab] = useState("history");
  const [search, setSearch] = useState("");
  const [selectedHistoryId, setSelectedHistoryId] = useState<string | null>(
    orders[0]?.id ?? null
  );
  const [selectedOfflineId, setSelectedOfflineId] = useState<string | null>(
    offlineOrders[0]?.id ?? null
  );

  const filteredHistory = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return orders;
    return orders.filter(
      (o) =>
        o.orderNumber.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q)
    );
  }, [orders, search]);

  const filteredOffline = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return offlineOrders;
    return offlineOrders.filter((o) =>
      o.orderNumber.toLowerCase().includes(q)
    );
  }, [offlineOrders, search]);

  const activeHistoryOrder =
    filteredHistory.find((o) => o.id === selectedHistoryId) ??
    filteredHistory[0] ??
    null;

  const activeOfflineOrder =
    filteredOffline.find((o) => o.id === selectedOfflineId) ??
    filteredOffline[0] ??
    null;

  return (
    <div className="p-5">
      <Tabs value={tab} onValueChange={setTab} className="space-y-4">
        <TabsList>
          <TabsTrigger value="history">Order History</TabsTrigger>
          <TabsTrigger value="hold">
            Order On Hold ({heldOrders.length})
          </TabsTrigger>
          <TabsTrigger value="offline">
            Offline Order ({offlineOrders.length})
          </TabsTrigger>
        </TabsList>

        {/* Order History */}
        <TabsContent value="history">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.5fr_1fr]">
            <Card className="p-4 space-y-3">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search Order Id or Customers."
                  className="pl-9 bg-muted border-transparent focus-visible:bg-background focus-visible:border-primary"
                />
              </div>

              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Order ID</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead className="text-right">Total Sales</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredHistory.map((order) => (
                    <TableRow
                      key={order.id}
                      data-state={
                        activeHistoryOrder?.id === order.id
                          ? "selected"
                          : undefined
                      }
                      onClick={() => setSelectedHistoryId(order.id)}
                      className="cursor-pointer"
                    >
                      <TableCell className="font-medium">
                        {order.orderNumber}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {order.date}, {order.time}
                      </TableCell>
                      <TableCell className="text-right font-semibold">
                        {formatCurrency(order.total)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>

            <OrderReceiptPanel order={activeHistoryOrder} />
          </div>
        </TabsContent>

        {/* Order On Hold */}
        <TabsContent value="hold">
          {heldOrders.length === 0 ? (
            <Card className="p-12 text-center">
              <p className="text-base font-semibold">No orders on hold</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Use &ldquo;Hold Cart&rdquo; on the Home screen to park an order.
              </p>
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {heldOrders.map((order) => (
                <Card key={order.id} className="p-5 flex flex-col justify-between space-y-4">
                  <div className="space-y-3">
                    <div>
                      <h3 className="text-base font-bold text-foreground">
                        {order.customerName}
                        {order.tableLabel ? ` • ${order.tableLabel}` : ""}
                      </h3>
                      <p className="text-xs text-muted-foreground">
                        {order.date}, {order.time}
                      </p>
                    </div>

                    <div className="rounded-lg bg-secondary px-3 py-2">
                      <p className="text-[11px] font-semibold text-primary">
                        Note
                      </p>
                      <p className="text-sm font-medium text-foreground">
                        {order.note || "No note"}
                      </p>
                    </div>

                    <ul className="space-y-1.5 text-sm">
                      {order.items.map((item, idx) => (
                        <li
                          key={`${item.itemId}-${idx}`}
                          className="flex items-center justify-between text-foreground"
                        >
                          <span>{item.name}</span>
                          <span className="font-semibold text-muted-foreground">
                            {item.quantity}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-2">
                    <Button
                      variant="success"
                      onClick={() => {
                        resumeHeldOrder(order.id);
                        router.push("/");
                      }}
                    >
                      <Play className="h-4 w-4" />
                      Resume
                    </Button>
                    <Button
                      variant="outlineOrange"
                      onClick={() => removeHeldOrder(order.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                      Remove
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* Offline Orders */}
        <TabsContent value="offline">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.5fr_1fr]">
            <Card className="p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-foreground">
                  Offline Orders
                </h2>
                <Button size="sm" onClick={syncAllOfflineOrders}>
                  <RefreshCw className="h-4 w-4" />
                  Sync all Orders
                </Button>
              </div>

              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search Order Id"
                  className="pl-9 bg-muted border-transparent focus-visible:bg-background focus-visible:border-primary"
                />
              </div>

              {filteredOffline.length === 0 ? (
                <div className="py-10 text-center text-sm text-muted-foreground">
                  All offline orders are synced.
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Order ID</TableHead>
                      <TableHead>Date</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredOffline.map((order) => (
                      <TableRow
                        key={order.id}
                        data-state={
                          activeOfflineOrder?.id === order.id
                            ? "selected"
                            : undefined
                        }
                        onClick={() => setSelectedOfflineId(order.id)}
                        className="cursor-pointer"
                      >
                        <TableCell className="font-medium">
                          {order.orderNumber}
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {order.date}, {order.time}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </Card>

            <OrderReceiptPanel
              order={activeOfflineOrder}
              onSync={syncOfflineOrder}
            />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
