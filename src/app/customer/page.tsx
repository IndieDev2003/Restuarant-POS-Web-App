"use client";

import { useMemo, useState } from "react";
import {
  ArrowLeft,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { usePos } from "@/context/PosContext";
import { cn } from "@/lib/utils";

export default function CustomersPage() {
  const {
    customers,
    selectedCustomer,
    setSelectedCustomer,
    addCustomer,
    deleteCustomer,
    showToast,
  } = usePos();

  const [addingNew, setAddingNew] = useState(false);
  const [customerSearch, setCustomerSearch] = useState("");

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [country, setCountry] = useState("");
  const [stateVal, setStateVal] = useState("");
  const [city, setCity] = useState("");
  const [pincode, setPincode] = useState("");

  const spotlight = selectedCustomer ?? customers[0] ?? null;

  const filteredCustomers = useMemo(() => {
    const q = customerSearch.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q)
    );
  }, [customerSearch, customers]);

  function handleAddCustomer(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !email.trim()) return;
    addCustomer({
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim(),
      address: address.trim(),
      country: country.trim(),
      state: stateVal.trim(),
      city: city.trim(),
      pincode: pincode.trim(),
    });
    setName("");
    setPhone("");
    setEmail("");
    setAddress("");
    setCountry("");
    setStateVal("");
    setCity("");
    setPincode("");
    setAddingNew(false);
  }

  if (addingNew) {
    return (
      <div className="p-6">
        <div className="mb-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setAddingNew(false)}
              className="gap-1.5"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </Button>
            <h1 className="text-2xl font-bold text-foreground">
              Add New Customer
            </h1>
          </div>
        </div>

        <Card className="max-w-2xl p-6">
          <form onSubmit={handleAddCustomer} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="cust-name">Name</Label>
              <Input
                id="cust-name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Alex"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="cust-phone">Phone Number</Label>
              <Input
                id="cust-phone"
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 415 555 0192"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="cust-email">Email</Label>
              <Input
                id="cust-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="alex@gmail.com"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="cust-address">Address</Label>
              <Input
                id="cust-address"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="42 Market Street"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="cust-country">Country</Label>
                <Input
                  id="cust-country"
                  required
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  placeholder="United States"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="cust-state">State</Label>
                <Input
                  id="cust-state"
                  required
                  value={stateVal}
                  onChange={(e) => setStateVal(e.target.value)}
                  placeholder="California"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="cust-city">City</Label>
                <Input
                  id="cust-city"
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="San Francisco"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="cust-pin">Pincode</Label>
                <Input
                  id="cust-pin"
                  type="text"
                  required
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  placeholder="94105"
                />
              </div>
            </div>

            <div className="pt-2">
              <Button type="submit" className="px-8 h-11">
                <Plus className="h-4 w-4" />
                Add Customer
              </Button>
            </div>
          </form>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-foreground">Customers</h1>
        <Button onClick={() => setAddingNew(true)}>
          <Plus className="h-4 w-4" />
          Add New Customer
        </Button>
      </div>

      <Card className="p-5 space-y-5">
        {/* Search Input */}
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={customerSearch}
            onChange={(e) => setCustomerSearch(e.target.value)}
            placeholder="Search Customers...."
            className="pl-9 bg-muted border-transparent focus-visible:bg-background focus-visible:border-primary"
          />
        </div>

        {/* Selected Customer Spotlight */}
        {spotlight ? (
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-muted/30 p-4">
            <div className="flex items-center gap-4">
              <Avatar className="h-24 w-24 rounded-xl">
                <AvatarFallback className="rounded-xl text-2xl font-bold">
                  {spotlight.initials}
                </AvatarFallback>
              </Avatar>
              <div className="space-y-1">
                <div className="flex flex-wrap items-baseline gap-2">
                  <h2 className="text-2xl font-bold text-foreground">
                    {spotlight.name}
                  </h2>
                  <span className="text-sm font-medium text-muted-foreground">
                    {spotlight.code}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground">{spotlight.email}</p>
                <p className="text-sm text-muted-foreground">{spotlight.phone}</p>
                <div className="flex items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => showToast("Edit mode ready to wire to PATCH /api/customers/[id]")}
                    className="inline-flex items-center gap-1 text-xs font-medium text-foreground hover:text-primary cursor-pointer"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteCustomer(spotlight.id)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-red-600 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {selectedCustomer?.id !== spotlight.id ? (
                <Button
                  variant="success"
                  onClick={() => {
                    setSelectedCustomer(spotlight);
                    showToast(`${spotlight.name} attached to cart`);
                  }}
                >
                  Attach to Order
                </Button>
              ) : (
                <Button
                  variant="outlineOrange"
                  onClick={() => {
                    setSelectedCustomer(null);
                    showToast("Customer detached from cart");
                  }}
                >
                  Remove
                </Button>
              )}
            </div>
          </div>
        ) : null}

        {/* Recent Customers */}
        <div className="space-y-2">
          <h3 className="text-base font-semibold text-foreground">
            Recent Customers
          </h3>
          <ul className="divide-y divide-border rounded-lg border border-border">
            {filteredCustomers.map((customer) => {
              const active = spotlight?.id === customer.id;
              return (
                <li key={customer.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCustomer(customer);
                      showToast(`Selected ${customer.name}`);
                    }}
                    className={cn(
                      "flex w-full items-center justify-between gap-4 px-4 py-3 text-left transition-colors hover:bg-muted/60 cursor-pointer",
                      active && "bg-secondary/60"
                    )}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <Avatar className="h-10 w-10 rounded-lg">
                        <AvatarFallback className="rounded-lg text-xs">
                          {customer.initials}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-foreground">
                          {customer.name}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {customer.email}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 text-xs text-muted-foreground">
                      {customer.joinedDate}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </Card>
    </div>
  );
}
