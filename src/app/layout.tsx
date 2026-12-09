import type { Metadata } from "next";
import type { ReactNode } from "react";
import { DemoBanner } from "@/components/DemoBanner";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { ShopProvider } from "@/components/ShopProvider";
import { Toast } from "@/components/Toast";
import "./globals.css";

// The banner reads server env, so nothing under this layout may be prerendered at build time.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "TeeStore · BoomFi checkout session demo",
  description: "A demo T-shirt shop paid through a BoomFi checkout session (TEST).",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <ShopProvider>
          <DemoBanner />
          <Header />
          <main>{children}</main>
          <Footer />
          <Toast />
        </ShopProvider>
      </body>
    </html>
  );
}
