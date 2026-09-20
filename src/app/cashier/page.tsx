"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { Order } from "@/types";
import Navbar from "@/components/Navbar";
import Sidebar from "@/components/Sidebar";
import { Button } from "@/components/ui/button";
import { CashRegister, DollarSign, CreditCard, Clock } from "lucide-react";

export default function CashierPage() {
  const [recentTransactions, setRecentTransactions] = useState<Order[]>([]);
  const [totalSales, setTotalSales] = useState(0);

  useEffect(() => {
    const fetchRecentTransactions = async () => {
      const { data, error } = await supabase
        .from("orders")
        .select("*")
        .eq("paid", true)
        .order("created_at", { ascending: false })
        .limit(10);
      if (error) {
        console.error("Error fetching transactions:", error);
      } else {
        setRecentTransactions(data || []);
        const total = (data || []).reduce((sum, order) => sum + order.total, 0);
        setTotalSales(total);
      }
    };
    fetchRecentTransactions();
  }, []);

  return (
    <div className="pt-4 px-2">
      <Navbar />
      <div className="h-[91vh] flex flex-row justify-between">
        <div className="flex flex-row">
          <Sidebar />
          <div className="w-full p-4">
            <h1 className="text-2xl font-bold mb-6">Cashier</h1>
            
            {/* Summary Cards */}
            <div className="grid grid-cols-3 gap-4 mb-6">
              <div className="p-6 border rounded-lg bg-white shadow-sm">
                <div className="flex items-center gap-2 mb-2">
                  <DollarSign className="h-5 w-5 text-green-600" />
                  <h3 className="font-semibold">Today's Sales</h3>
                </div>
                <p className="text-2xl font-bold text-green-600">${totalSales.toFixed(2)}</p>
              </div>
              <div className="p-6 border rounded-lg bg-white shadow-sm">
                <div className="flex items-center gap-2 mb-2">
                  <CreditCard className="h-5 w-5 text-blue-600" />
                  <h3 className="font-semibold">Transactions</h3>
                </div>
                <p className="text-2xl font-bold text-blue-600">{recentTransactions.length}</p>
              </div>
              <div className="p-6 border rounded-lg bg-white shadow-sm">
                <div className="flex items-center gap-2 mb-2">
                  <Clock className="h-5 w-5 text-orange-600" />
                  <h3 className="font-semibold">Pending</h3>
                </div>
                <p className="text-2xl font-bold text-orange-600">0</p>
              </div>
            </div>

            {/* Recent Transactions */}
            <div className="border rounded-lg p-4 bg-white shadow-sm">
              <h2 className="text-lg font-semibold mb-4">Recent Transactions</h2>
              <div className="space-y-3 max-h-[40vh] overflow-y-auto">
                {recentTransactions.map((transaction) => (
                  <div
                    key={transaction.id}
                    className="flex items-center justify-between p-3 border rounded-lg"
                  >
                    <div>
                      <h3 className="font-medium">Order #{transaction.id.slice(0, 8)}</h3>
                      <p className="text-sm text-gray-600">
                        {new Date(transaction.created_at).toLocaleTimeString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold">${transaction.total.toFixed(2)}</p>
                      <p className="text-sm text-green-600">Paid</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Cash Drawer */}
            <div className="mt-6 p-6 border rounded-lg bg-white shadow-sm">
              <h2 className="text-lg font-semibold mb-4">Cash Drawer</h2>
              <Button variant="orange" className="w-full">
                <CashRegister className="h-5 w-5 mr-2" />
                Open Cash Drawer
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
