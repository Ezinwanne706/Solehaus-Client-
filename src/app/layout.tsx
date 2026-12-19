import type { Metadata, Viewport } from "next";
import { Anton, Cormorant_Garamond, Jost } from "next/font/google";
import "./globals.css";
import { config } from "@/lib/config";
import { CartProvider } from "@/components/CartProvider";
import IntroOverlay from "@/components/IntroOverlay";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

const anton = Anton({ subsets: ["latin"], weight: "400", variable: "--font-anton", display: "swap" });
const cormorant = Cormorant_Garamond({ subsets: ["latin"], weight: ["400", "500"], style: ["normal", "italic"], variable: "--font-cormorant", display: "swap" });
const jost = Jost({ subsets: ["latin"], variable: "--font-jost", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(config.siteUrl),
  title: { default: "SOLEHAUS — Every step, a statement.", template: "%s · SOLEHAUS" },
  description: "SOLEHAUS is an online footwear store, always open. Shop sneakers, sandals, slides, formal and casual footwear 24/7 with delivery across Nigeria.",
  icons: { icon: "/logo.jpg" },
  openGraph: { title: "SOLEHAUS", description: "Every step, a statement.", images: ["/logo.jpg"] },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#0c0c0c" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${anton.variable} ${cormorant.variable} ${jost.variable}`}>
      <body>
        <CartProvider>
          <IntroOverlay />
          <Header />
          <main id="main">{children}</main>
          <Footer />
        </CartProvider>
      </body>
    </html>
  );
}
