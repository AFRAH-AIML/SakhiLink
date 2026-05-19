import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Toaster } from "react-hot-toast";
import { OfflineBanner } from "@/components/layout/OfflineBanner";

export const metadata: Metadata = {
  title: {
    default: "SakhiLink — Handcrafted by Rural Women Artisans",
    template: "%s | SakhiLink",
  },
  description:
    "Discover authentic handcrafted products made by rural women artisans across India. Every purchase directly empowers artisan communities through fair wages and transparent commerce.",
  keywords: [
    "handmade",
    "artisan",
    "rural women",
    "fair trade",
    "ethical commerce",
    "PANS Foundation",
    "Indian crafts",
    "embroidery",
    "weaving",
    "pottery",
  ],
  authors: [{ name: "PANS Foundation" }],
  creator: "PANS Foundation",
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "https://sakhilink.in",
    title: "SakhiLink — Handcrafted by Rural Women Artisans",
    description: "Every purchase empowers rural women artisans with fair wages and dignity.",
    siteName: "SakhiLink",
  },
  twitter: {
    card: "summary_large_image",
    title: "SakhiLink",
    description: "Ethical artisan commerce platform by PANS Foundation.",
  },
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "SakhiLink",
  },
};

export const viewport: Viewport = {
  themeColor: "#6B2D2D",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="scroll-smooth" suppressHydrationWarning>
      <body className="bg-cream min-h-screen flex flex-col">
        <OfflineBanner />
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
        <Toaster
          position="bottom-right"
          toastOptions={{
            style: {
              background: "#3D2B1F",
              color: "#FFF8F0",
              borderRadius: "12px",
              fontSize: "14px",
            },
            success: {
              iconTheme: { primary: "#D4A853", secondary: "#3D2B1F" },
            },
          }}
        />
      </body>
    </html>
  );
}
