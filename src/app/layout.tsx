import type { Metadata } from "next";
import "./globals.css";
import { RestaurantProvider } from "@/context/RestaurantContext";

export const metadata: Metadata = {
  title: "Zaika Darbar | Restaurant, Digital Menu & POS",
  description:
    "Authentic Indian & Multi-Cuisine Family Restaurant — Customer Website, QR Digital Menu, Kitchen Display & Billing POS.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased selection:bg-saffron-200 selection:text-stone-900">
        <RestaurantProvider>{children}</RestaurantProvider>
      </body>
    </html>
  );
}
