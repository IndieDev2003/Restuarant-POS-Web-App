import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { PosShell } from "@/components/pos/PosShell";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Restro POS — Restaurant Table Booking & Point of Sale",
  description:
    "Fast, scalable restaurant POS web app built with Next.js, shadcn/ui, Better Auth, MongoDB, and pluggable payment processors.",
  icons: {
    icon: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="antialiased">
        <PosShell>{children}</PosShell>
      </body>
    </html>
  );
}
