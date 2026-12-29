"use client";

import { useState } from "react";
import { ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { usePos } from "@/context/PosContext";
import { posPlatform } from "@/lib/platform/bridge";

export default function SettingsPage() {
  const { taxRate, setTaxRate, isOnline, toggleOnline, showToast } = usePos();
  const [tab, setTab] = useState("account");

  const [firstName, setFirstName] = useState("Alex");
  const [lastName, setLastName] = useState("Clarke");
  const [email, setEmail] = useState("alex@gmail.com");
  const [prevPassword, setPrevPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [storeName, setStoreName] = useState("Restro POS");
  const [autoPrint, setAutoPrint] = useState(false);

  function handleUpdateAccount(e: React.FormEvent) {
    e.preventDefault();
    if (newPassword && newPassword !== confirmPassword) {
      showToast("New password and confirm password do not match");
      return;
    }
    showToast("Account settings saved");
    setPrevPassword("");
    setNewPassword("");
    setConfirmPassword("");
  }

  return (
    <div className="p-5">
      <Tabs value={tab} onValueChange={setTab} className="space-y-4">
        <TabsList>
          <TabsTrigger value="account">Account Settings</TabsTrigger>
          <TabsTrigger value="other">Other</TabsTrigger>
        </TabsList>

        <TabsContent value="account">
          <Card className="max-w-xl p-6">
            <form onSubmit={handleUpdateAccount} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="first-name">First Name</Label>
                <Input
                  id="first-name"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="last-name">Last Name</Label>
                <Input
                  id="last-name"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="prev-password">Previous Password</Label>
                <Input
                  id="prev-password"
                  type="password"
                  value={prevPassword}
                  onChange={(e) => setPrevPassword(e.target.value)}
                  placeholder="••••••••"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="new-password">New Password</Label>
                <Input
                  id="new-password"
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="••••••••"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="confirm-password">Confirm Password</Label>
                <Input
                  id="confirm-password"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                />
              </div>

              <Button type="submit" className="w-full sm:w-56 h-11">
                <ShieldCheck className="h-4 w-4" />
                Update Account
              </Button>
            </form>
          </Card>
        </TabsContent>

        <TabsContent value="other">
          <Card className="max-w-xl p-6 space-y-5">
            <div className="space-y-1.5">
              <Label htmlFor="store-name">Restaurant Name</Label>
              <Input
                id="store-name"
                value={storeName}
                onChange={(e) => setStoreName(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="tax-rate">Default Tax Rate (%)</Label>
              <Input
                id="tax-rate"
                type="number"
                step="0.5"
                min="0"
                max="50"
                value={(taxRate * 100).toFixed(1)}
                onChange={(e) => setTaxRate((Number(e.target.value) || 0) / 100)}
              />
            </div>

            <div className="flex items-center justify-between border-t border-border pt-4">
              <div>
                <p className="text-sm font-semibold text-foreground">
                  Online Mode
                </p>
                <p className="text-xs text-muted-foreground">
                  Toggle to test local offline order queueing.
                </p>
              </div>
              <Switch checked={isOnline} onCheckedChange={toggleOnline} />
            </div>

            <div className="flex items-center justify-between border-t border-border pt-4">
              <div>
                <p className="text-sm font-semibold text-foreground">
                  Auto-print receipts
                </p>
                <p className="text-xs text-muted-foreground">
                  Uses Electron thermal printer IPC when running in the desktop client.
                </p>
              </div>
              <Switch checked={autoPrint} onCheckedChange={setAutoPrint} />
            </div>

            <div className="rounded-lg bg-muted p-3 text-xs text-muted-foreground">
              Runtime detected:{" "}
              <strong className="text-foreground">
                {posPlatform.isDesktop() ? "Electron Desktop" : "Web Browser (Vercel)"}
              </strong>
              . Supported payment processors: Stripe, PayPal, Razorpay, PayU.
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
