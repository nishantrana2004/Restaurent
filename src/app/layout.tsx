import type { Metadata } from "next";
import "./globals.css";
import { SplashScreen } from "@/components/SplashScreen";
import { RestaurantProvider } from "@/context/RestaurantContext";

export const metadata: Metadata = {
  title: "Apni Mehfil | Restaurant, Digital Menu & POS",
  description:
    "Apno Ki Mehfil, Ghar Jaisa Swaad — Customer Website, QR Digital Menu, Kitchen Display & Billing POS.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased selection:bg-saffron-200 selection:text-stone-900">
        <SplashScreen />
        <RestaurantProvider>{children}</RestaurantProvider>
      </body>
    </html>
  );
}
