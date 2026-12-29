"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  CircleDollarSign,
  Grid2x2,
  Home,
  LogOut,
  Settings,
  ShoppingBag,
  UserRound,
} from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { signOut, useSession } from "@/lib/auth-client";

const NAV_ITEMS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/customer", label: "Customers", icon: UserRound },
  { href: "/table", label: "Tables", icon: Grid2x2 },
  { href: "/cashier", label: "Cashier", icon: CircleDollarSign },
  { href: "/orders", label: "Orders", icon: ShoppingBag },
  { href: "/reports", label: "Reports", icon: BarChart3 },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function SidebarRail() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session } = useSession();

  const userInitials = session?.user?.name
    ? session.user.name
        .split(" ")
        .slice(0, 2)
        .map((n) => n[0]?.toUpperCase())
        .join("")
    : "AC";

  async function handleLogout() {
    try {
      await signOut();
    } catch {
      // Fall back to redirecting to login even if backend session isn't active
    }
    router.push("/login");
  }

  return (
    <aside className="no-print flex w-20 shrink-0 flex-col items-center justify-between border-r border-border bg-background py-3">
      <nav className="flex w-full flex-col items-center gap-1.5 px-2">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const active =
            href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex w-full flex-col items-center justify-center gap-1 rounded-xl border border-transparent py-2.5 text-[11px] font-medium transition-colors",
                active
                  ? "border-primary bg-secondary text-primary"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <Icon className="h-[18px] w-[18px]" strokeWidth={active ? 2.2 : 1.8} />
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="flex w-full flex-col items-center gap-2 px-2">
        <Link href="/settings" title={session?.user?.email || "Cashier Account"}>
          <Avatar className="h-9 w-9 border border-border">
            <AvatarFallback className="text-xs">{userInitials}</AvatarFallback>
          </Avatar>
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full flex-col items-center justify-center gap-1 rounded-xl py-2 text-[11px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground cursor-pointer"
        >
          <LogOut className="h-4 w-4" />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}
