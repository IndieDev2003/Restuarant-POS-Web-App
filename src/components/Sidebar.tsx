"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Users, Grid3X3, CashRegister, ShoppingCart, PieChart, Settings, User, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";

export default function Sidebar() {
  const pathname = usePathname();

  const navItems = [
    { href: "/", icon: Home, label: "Home" },
    { href: "/customers", icon: Users, label: "Customers" },
    { href: "/tables", icon: Grid3X3, label: "Tables" },
    { href: "/cashier", icon: CashRegister, label: "Cashier" },
    { href: "/orders", icon: ShoppingCart, label: "Orders" },
    { href: "/reports", icon: PieChart, label: "Reports" },
    { href: "/settings", icon: Settings, label: "Settings" },
  ];

  return (
    <div className="h-[91vh] w-20 border-r-2">
      <div className="h-full flex flex-col justify-between">
        {/* Upper Side */}
        <div className="mt-1 flex flex-col gap-1 items-center justify-center">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "w-[80%] py-2.5 p-1 rounded-lg flex flex-col items-center justify-center transition-colors",
                pathname === item.href ? "bg-[#FFF2E8] border-[#FC8019] border" : "hover:bg-gray-100"
              )}
            >
              <item.icon className="h-5 w-5" />
              <h3 className="text-center text-xs mt-1">{item.label}</h3>
            </Link>
          ))}
        </div>

        {/* Bottom Side */}
        <div className="mb-2 flex flex-col items-center gap-2 justify-center">
          <div className="w-10 rounded-full p-2 bg-gray-300 cursor-pointer hover:bg-gray-400 transition-colors">
            <User className="h-5 w-5" />
          </div>
          <div className="w-10 rounded-full p-2 bg-gray-300 cursor-pointer hover:bg-gray-400 transition-colors">
            <LogOut className="h-5 w-5" />
          </div>
        </div>
      </div>
    </div>
  );
}
