import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import CartDrawer from "@/components/CartDrawer";
import CartProvider from "@/components/CartProvider";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import Sky from "@/components/Sky";
import { getProducts } from "@/lib/store";
import "./globals.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Astral SMP Store — Ranks, Crates & Coins",
  description:
    "Support Astral SMP and unlock perks. Grab a rank, crate keys or Astral Coins — every item rendered in glorious block-built 3D.",
};

export const viewport: Viewport = { themeColor: "#0a0714" };

export default async function RootLayout({ children }: { children: ReactNode }) {
  const products = await getProducts();
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Montserrat:wght@700;800;900&family=Pixelify+Sans:wght@500;600;700&display=swap"
        />
      </head>
      <body>
        <CartProvider products={products}>
          <div id="top" style={{ position: "relative", overflow: "clip", background: "#0a0714" }}>
            <Sky />
            <div style={{ position: "relative" }}>
              <SiteHeader />
              {children}
              <SiteFooter />
            </div>
          </div>
          <CartDrawer />
        </CartProvider>
      </body>
    </html>
  );
}
