import type { Metadata } from "next";
import { AdminShell } from "@/components/layout/AdminShell";
import "../globals.css";

export const metadata: Metadata = {
  title: {
    default: "SakhiLink Admin — PANS Foundation",
    template: "%s | SakhiLink Admin",
  },
  description: "NGO Operations Dashboard for PANS Foundation — Monitor artisan clusters, wages, and orders.",
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="bg-beige-light text-charcoal">
        <AdminShell>{children}</AdminShell>
      </body>
    </html>
  );
}
