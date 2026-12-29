"use client";

import Link from "next/link";
import {
  Grid2x2,
  RefreshCw,
  Search,
  Wifi,
  WifiOff,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { usePos } from "@/context/PosContext";
import { cn } from "@/lib/utils";

export function Header() {
  const {
    searchQuery,
    setSearchQuery,
    isOnline,
    toggleOnline,
    offlineOrders,
    syncAllOfflineOrders,
  } = usePos();

  return (
    <header className="no-print flex h-16 shrink-0 items-center justify-between gap-4 border-b border-border bg-background px-5">
      <div className="flex items-center gap-6 min-w-0 flex-1">
        <Link
          href="/"
          className="text-xl font-extrabold tracking-tight text-foreground whitespace-nowrap"
        >
          Restro POS
        </Link>

        <div className="relative w-full max-w-md">
          <Input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search products....."
            className="h-10 rounded-lg border-transparent bg-muted pr-10 text-sm focus-visible:border-primary focus-visible:bg-background"
          />
          <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        </div>
      </div>

      <div className="flex items-center gap-2.5 shrink-0">
        <Button
          variant="outline"
          size="icon"
          title={
            offlineOrders.length > 0
              ? `Sync ${offlineOrders.length} offline order(s)`
              : "All orders synced"
          }
          onClick={syncAllOfflineOrders}
          className="relative h-10 w-10 rounded-lg bg-muted border-transparent hover:border-border"
        >
          <RefreshCw className="h-4 w-4 text-foreground" />
          {offlineOrders.length > 0 ? (
            <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">
              {offlineOrders.length}
            </span>
          ) : null}
        </Button>

        <Button
          variant="outline"
          size="icon"
          onClick={toggleOnline}
          title={isOnline ? "Online — click to test offline mode" : "Offline mode active"}
          className={cn(
            "h-10 w-10 rounded-lg border-transparent",
            isOnline
              ? "bg-success/10 text-success hover:bg-success/20"
              : "bg-red-500/10 text-red-600 hover:bg-red-500/20"
          )}
        >
          {isOnline ? (
            <Wifi className="h-4 w-4" />
          ) : (
            <WifiOff className="h-4 w-4" />
          )}
        </Button>

        <Button asChild className="h-10 px-4">
          <Link href="/table">
            <Grid2x2 className="h-4 w-4" />
            Select Table
          </Link>
        </Button>
      </div>
    </header>
  );
}
