"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CreditCard,
  Grid2x2,
  Info,
  Plus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { usePos } from "@/context/PosContext";
import type { PosTableStatus } from "@/data/mock-pos-data";
import { cn } from "@/lib/utils";

type GuestFilter = "all" | "1-2" | "4-6" | "gt6";

const STATUS_BAR_CLASS: Record<PosTableStatus, string> = {
  vacant: "border-b-4 border-b-success",
  occupied: "border-b-4 border-b-red-500",
  hold: "border-b-4 border-b-blue-600",
  disabled: "border-b-4 border-b-zinc-300 opacity-60",
};

export default function TablesPage() {
  const router = useRouter();
  const {
    tables,
    selectedTable,
    setSelectedTable,
    updateTableStatus,
    showToast,
  } = usePos();

  const [statusTab, setStatusTab] = useState<"all" | PosTableStatus>("all");
  const [guestFilter, setGuestFilter] = useState<GuestFilter>("4-6");
  const [guestsModalOpen, setGuestsModalOpen] = useState(false);

  const visibleTables = useMemo(() => {
    return tables.filter((t) => {
      if (statusTab !== "all" && t.status !== statusTab) return false;
      if (guestFilter === "1-2") return t.capacity <= 2;
      if (guestFilter === "4-6") return t.capacity >= 4 && t.capacity <= 6;
      if (guestFilter === "gt6") return t.capacity > 6;
      return true;
    });
  }, [guestFilter, statusTab, tables]);

  const activeTable = selectedTable ?? visibleTables[0] ?? tables[0] ?? null;

  const guestFilterLabel =
    guestFilter === "1-2"
      ? "1–2 guests"
      : guestFilter === "4-6"
        ? "4–6 guests"
        : guestFilter === "gt6"
          ? "more than 6 guests"
          : "all capacities";

  return (
    <div className="flex h-full flex-col justify-between bg-background">
      <div className="flex-1 overflow-y-auto p-5 space-y-4">
        {/* Status Filter Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Tabs
            value={statusTab}
            onValueChange={(val) => setStatusTab(val as "all" | PosTableStatus)}
          >
            <TabsList>
              <TabsTrigger value="all">All Tables</TabsTrigger>
              <TabsTrigger value="vacant">Vacant</TabsTrigger>
              <TabsTrigger value="occupied">Occupied</TabsTrigger>
              <TabsTrigger value="hold">On Hold</TabsTrigger>
              <TabsTrigger value="disabled">Disabled</TabsTrigger>
            </TabsList>
          </Tabs>

          <Button
            variant="outlineOrange"
            size="sm"
            onClick={() => setGuestsModalOpen(true)}
          >
            Select Guests ({guestFilter === "gt6" ? ">6" : guestFilter})
          </Button>
        </div>

        {/* Info Banner */}
        <div className="flex items-center justify-between rounded-lg bg-muted/60 px-4 py-2.5 text-sm">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Info className="h-4 w-4 shrink-0" />
            <span>
              Tables visible are for{" "}
              <strong className="text-foreground">{guestFilterLabel}</strong>{" "}
              occupancy.
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              setGuestFilter("all");
              setStatusTab("all");
            }}
            className="text-sm font-semibold text-primary hover:underline cursor-pointer"
          >
            Show all tables
          </button>
        </div>

        {/* Table Grid */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {visibleTables.map((table) => {
            const isSelected = activeTable?.id === table.id;
            return (
              <button
                key={table.id}
                type="button"
                disabled={table.status === "disabled"}
                onClick={() => setSelectedTable(table)}
                className={cn(
                  "flex h-44 flex-col items-center justify-center rounded-xl border bg-background p-4 shadow-[0_1px_4px_rgba(23,24,38,0.04)] transition-all cursor-pointer disabled:cursor-not-allowed",
                  STATUS_BAR_CLASS[table.status],
                  isSelected
                    ? "border-primary ring-2 ring-primary/30"
                    : "border-border hover:border-primary/50"
                )}
              >
                <div className="flex h-24 w-28 flex-col items-center justify-center rounded-xl bg-muted">
                  <span className="text-xl font-bold text-foreground">
                    {table.label}
                  </span>
                  {table.activeOrderNumber ? (
                    <span className="mt-0.5 text-xs font-medium text-muted-foreground underline underline-offset-2">
                      {table.activeOrderNumber}
                    </span>
                  ) : (
                    <span className="mt-0.5 text-xs text-muted-foreground">
                      {table.capacity} seats
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Bottom Legend & Contextual Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border bg-background px-6 py-4">
        <div className="flex flex-wrap items-center gap-6 text-sm font-medium text-foreground">
          <span className="inline-flex items-center gap-2">
            <span className="h-3.5 w-3.5 rounded-full bg-red-500" />
            Occupied
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="h-3.5 w-3.5 rounded-full bg-blue-600" />
            Order on hold
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="h-3.5 w-3.5 rounded-full bg-success" />
            Vacant
          </span>
        </div>

        {activeTable ? (
          <div className="flex flex-wrap items-center gap-3">
            <div className="mr-2 text-right">
              <p className="text-base font-bold text-foreground leading-tight">
                Table {activeTable.label}
              </p>
              <p className="text-xs text-muted-foreground leading-tight">
                {activeTable.activeOrderNumber
                  ? `Order ${activeTable.activeOrderNumber}`
                  : `${activeTable.capacity} guests • ${activeTable.status}`}
              </p>
            </div>

            {activeTable.status === "occupied" ||
            activeTable.status === "hold" ? (
              <>
                <Button
                  variant="outlineOrange"
                  onClick={() => {
                    setSelectedTable(activeTable);
                    router.push("/");
                  }}
                >
                  <Plus className="h-4 w-4" />
                  Add Products
                </Button>
                <Button
                  variant="success"
                  onClick={() => {
                    setSelectedTable(activeTable);
                    router.push("/payments");
                  }}
                >
                  <CreditCard className="h-4 w-4" />
                  Proceed to Payment
                </Button>
              </>
            ) : (
              <Button
                onClick={() => {
                  updateTableStatus(activeTable.id, "occupied");
                  setSelectedTable({ ...activeTable, status: "occupied" });
                  showToast(`Selected Table ${activeTable.label}`);
                  router.push("/");
                }}
              >
                <Grid2x2 className="h-4 w-4" />
                Select &amp; Place Order
              </Button>
            )}
          </div>
        ) : null}
      </div>

      {/* Select Number of Guests Dialog (UI UX-6.png) */}
      <Dialog open={guestsModalOpen} onOpenChange={setGuestsModalOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Select Number of Guests</DialogTitle>
            <DialogDescription>
              Filter floor tables by party size.
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-3 gap-3 pt-2">
            {(
              [
                { id: "1-2", label: "1-2" },
                { id: "4-6", label: "4-6" },
                { id: "gt6", label: ">6" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setGuestFilter(opt.id);
                  setGuestsModalOpen(false);
                }}
                className={cn(
                  "flex h-16 items-center justify-center rounded-xl border text-lg font-bold transition-colors cursor-pointer",
                  guestFilter === opt.id
                    ? "border-primary bg-secondary text-primary"
                    : "border-border bg-background text-primary hover:bg-secondary/50"
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
