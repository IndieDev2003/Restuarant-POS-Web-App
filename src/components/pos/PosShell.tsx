"use client";

import { usePathname } from "next/navigation";
import { CartPanel } from "@/components/pos/CartPanel";
import { Header } from "@/components/pos/Header";
import { SidebarRail } from "@/components/pos/SidebarRail";
import { PosProvider, usePos } from "@/context/PosContext";

function PosToast() {
  const { toastMessage } = usePos();
  if (!toastMessage) return null;
  return (
    <div
      role="status"
      className="no-print fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-lg bg-foreground px-4 py-2.5 text-sm font-medium text-background shadow-lg"
    >
      {toastMessage}
    </div>
  );
}

function PosShellInner({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  if (pathname === "/login") {
    return <main className="min-h-screen bg-muted">{children}</main>;
  }

  const showCart = pathname === "/" || pathname.startsWith("/customer");

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-muted">
      <Header />
      <div className="flex min-h-0 flex-1 overflow-hidden">
        <SidebarRail />
        <main className="pos-scroll flex-1 min-w-0 overflow-y-auto">
          {children}
        </main>
        {showCart ? <CartPanel /> : null}
      </div>
      <PosToast />
    </div>
  );
}

export function PosShell({ children }: { children: React.ReactNode }) {
  return (
    <PosProvider>
      <PosShellInner>{children}</PosShellInner>
    </PosProvider>
  );
}
