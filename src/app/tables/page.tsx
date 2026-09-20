"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { Table } from "@/types";
import Navbar from "@/components/Navbar";
import Sidebar from "@/components/Sidebar";
import { Button } from "@/components/ui/button";
import { Grid3X3, Plus } from "lucide-react";

export default function TablesPage() {
  const [tables, setTables] = useState<Table[]>([]);

  useEffect(() => {
    const fetchTables = async () => {
      const { data, error } = await supabase.from("tables").select("*");
      if (error) {
        console.error("Error fetching tables:", error);
      } else {
        setTables(data || []);
      }
    };
    fetchTables();
  }, []);

  const addTable = async () => {
    const newTableNumber = tables.length > 0 ? Math.max(...tables.map(t => t.table_number)) + 1 : 1;
    const { data, error } = await supabase.from("tables").insert([
      { table_number: newTableNumber, occupied: false, chairs: 4 },
    ]);
    if (error) {
      console.error("Error adding table:", error);
    } else {
      window.location.reload();
    }
  };

  return (
    <div className="pt-4 px-2">
      <Navbar />
      <div className="h-[91vh] flex flex-row justify-between">
        <div className="flex flex-row">
          <Sidebar />
          <div className="w-full p-4">
            <div className="flex justify-between items-center mb-4">
              <h1 className="text-2xl font-bold">Tables</h1>
              <Button variant="orange" onClick={addTable} className="flex items-center gap-2">
                <Plus className="h-4 w-4" />
                Add Table
              </Button>
            </div>
            <div className="grid grid-cols-4 gap-4">
              {tables.map((table) => (
                <div
                  key={table.id}
                  className={`p-6 border rounded-lg cursor-pointer transition-colors ${
                    table.occupied ? "bg-red-50 border-red-200" : "hover:bg-gray-50"
                  }`}
                >
                  <Grid3X3 className="h-8 w-8 mb-2" />
                  <h3 className="font-semibold">Table {table.table_number}</h3>
                  <p className="text-sm text-gray-600">
                    {table.occupied ? "Occupied" : "Available"}
                  </p>
                  <p className="text-sm text-gray-600">{table.chairs} chairs</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
