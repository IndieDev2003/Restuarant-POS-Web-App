"use client";

import { useMemo, useState } from "react";
import { Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { usePos } from "@/context/PosContext";
import { INITIAL_SALES_HISTORY } from "@/data/mock-pos-data";
import { posPlatform } from "@/lib/platform/bridge";
import { formatCurrency } from "@/lib/utils";

export default function CashierPage() {
  const { orders, showToast } = usePos();
  const [tab, setTab] = useState("drawer");

  const [openingAmount, setOpeningAmount] = useState("10000");
  const [cashSale, setCashSale] = useState("320");
  const [otherSale, setOtherSale] = useState("980");
  const [expectedAmount, setExpectedAmount] = useState("10320");
  const [remarks, setRemarks] = useState("");

  const difference = useMemo(() => {
    const open = Number(openingAmount) || 0;
    const cash = Number(cashSale) || 0;
    const expected = Number(expectedAmount) || 0;
    return open + cash - expected;
  }, [cashSale, expectedAmount, openingAmount]);

  async function handleCloseDrawer() {
    await posPlatform.openCashDrawer();
    showToast("Cash drawer closed & summary recorded");
    setRemarks("");
  }

  return (
    <div className="p-5">
      <Tabs value={tab} onValueChange={setTab} className="space-y-4">
        <TabsList>
          <TabsTrigger value="drawer">Cash Drawer</TabsTrigger>
          <TabsTrigger value="today">Today&apos;s Sale</TabsTrigger>
          <TabsTrigger value="history">Sale History</TabsTrigger>
        </TabsList>

        {/* Cash Drawer */}
        <TabsContent value="drawer">
          <Card className="max-w-3xl p-6 space-y-5">
            <h1 className="text-xl font-bold text-foreground">
              Drawer Amount Summary
            </h1>

            <div className="space-y-3 rounded-xl bg-muted/60 p-4">
              <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between">
                <Label htmlFor="opening">Opening Drawer Amount</Label>
                <Input
                  id="opening"
                  type="number"
                  min={0}
                  value={openingAmount}
                  onChange={(e) => setOpeningAmount(e.target.value)}
                  className="sm:w-56 bg-background"
                />
              </div>

              <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between">
                <Label htmlFor="cash-sale">Cash Payment Sale</Label>
                <Input
                  id="cash-sale"
                  type="number"
                  min={0}
                  value={cashSale}
                  onChange={(e) => setCashSale(e.target.value)}
                  className="sm:w-56 bg-background"
                />
              </div>

              <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between">
                <Label htmlFor="other-sale">Other Payments Sale</Label>
                <Input
                  id="other-sale"
                  type="number"
                  min={0}
                  value={otherSale}
                  onChange={(e) => setOtherSale(e.target.value)}
                  className="sm:w-56 bg-background"
                />
              </div>

              <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between">
                <Label htmlFor="expected">Expected Drawer Amount</Label>
                <Input
                  id="expected"
                  type="number"
                  min={0}
                  value={expectedAmount}
                  onChange={(e) => setExpectedAmount(e.target.value)}
                  className="sm:w-56 bg-background"
                />
              </div>

              <div className="flex items-center justify-between border-t border-border pt-3">
                <span className="text-lg font-bold text-foreground">
                  Difference
                </span>
                <span className="text-2xl font-extrabold text-foreground">
                  {formatCurrency(difference)}
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="remarks" className="text-base font-semibold">
                Remarks
              </Label>
              <Textarea
                id="remarks"
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                placeholder="Enter counter closure remarks"
                className="min-h-[100px]"
              />
            </div>

            <Button
              variant="success"
              size="lg"
              onClick={handleCloseDrawer}
              className="w-full sm:w-64"
            >
              Close Drawer
            </Button>
          </Card>
        </TabsContent>

        {/* Today's Sale */}
        <TabsContent value="today" className="space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <Card className="p-5">
              <p className="text-sm text-muted-foreground">
                Opening Drawer Amount
              </p>
              <p className="mt-2 text-3xl font-extrabold text-primary">
                {formatCurrency(Number(openingAmount) || 0)}
              </p>
            </Card>
            <Card className="p-5">
              <p className="text-sm text-muted-foreground">
                Cash Payment Sale
              </p>
              <p className="mt-2 text-3xl font-extrabold text-success">
                {formatCurrency(Number(cashSale) || 0)}
              </p>
            </Card>
            <Card className="p-5">
              <p className="text-sm text-muted-foreground">
                Other Payment Sale
              </p>
              <p className="mt-2 text-3xl font-extrabold text-success">
                {formatCurrency(Number(otherSale) || 0)}
              </p>
            </Card>
          </div>

          <Card className="p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-foreground">
                Sale History
              </h2>
              <Button variant="outlineOrange" size="sm">
                <Filter className="h-3.5 w-3.5" />
                Filters
              </Button>
            </div>

            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order Id</TableHead>
                  <TableHead>Time</TableHead>
                  <TableHead>Order Total</TableHead>
                  <TableHead>Payment Mode</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell className="font-medium">
                      {order.orderNumber}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {order.time}
                    </TableCell>
                    <TableCell className="font-semibold">
                      {formatCurrency(order.total)}
                    </TableCell>
                    <TableCell>{order.paymentMode}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>

        {/* Sale History */}
        <TabsContent value="history">
          <Card className="p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-foreground">
                Sale History
              </h2>
              <Button variant="outlineOrange" size="sm">
                <Filter className="h-3.5 w-3.5" />
                Filters
              </Button>
            </div>

            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Cash Payments</TableHead>
                  <TableHead>Other Payments</TableHead>
                  <TableHead>Total Sale</TableHead>
                  <TableHead>Drawer Note</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {INITIAL_SALES_HISTORY.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell className="font-medium">{row.date}</TableCell>
                    <TableCell>{formatCurrency(row.cashPayments)}</TableCell>
                    <TableCell>{formatCurrency(row.otherPayments)}</TableCell>
                    <TableCell className="font-semibold">
                      {formatCurrency(row.totalSale)}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {row.drawerNote}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
