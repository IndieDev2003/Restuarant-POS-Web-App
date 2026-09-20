"use client";

import CustomerList from "@/components/Customers/CustomerList";
import AddNewCustomer from "@/components/Customers/AddNewCustomer";
import Navbar from "@/components/Navbar";
import Sidebar from "@/components/Sidebar";

export default function CustomersPage() {
  return (
    <div className="pt-4 px-2">
      <Navbar />
      <div className="h-[91vh] flex flex-row justify-between">
        <div className="flex flex-row">
          <Sidebar />
          <div className="w-full p-4">
            <div className="flex justify-between items-center mb-4">
              <h1 className="text-2xl font-bold">Customers</h1>
              <AddNewCustomer />
            </div>
            <CustomerList />
          </div>
        </div>
      </div>
    </div>
  );
}
