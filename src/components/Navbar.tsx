"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { Button } from "./ui/button";

export default function Navbar() {
  const router = useRouter();

  return (
    <div className="flex justify-between border-b-2 pb-2">
      {/* Left Side */}
      <Link href="/" className="flex gap-3 items-center">
        <h2 className="text-2xl font-bold">Restro POS</h2>
        <div className="flex items-center bg-gray-300 rounded-full">
          <input
            type="text"
            placeholder="Search Products..."
            className="text-sm outline-none bg-transparent px-3 py-2 w-64"
          />
          <Search className="h-5 w-5 px-2 text-gray-600" />
        </div>
      </Link>

      {/* Right Side */}
      <div>
        <Button
          variant="orange"
          className="px-5 py-2 rounded-2xl"
          onClick={() => router.push("/login")}
        >
          Logout
        </Button>
      </div>
    </div>
  );
}
