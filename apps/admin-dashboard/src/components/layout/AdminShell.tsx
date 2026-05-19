"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard, Users, ShoppingBag, MapPin, DollarSign,
  BarChart3, Bell, Settings, ChevronLeft, ChevronRight,
  FileText, Shield, Truck,
} from "lucide-react";
import { cn } from "@sakhilink/ui";

const NAV_ITEMS = [
  { href: "/dashboard", icon: LayoutDashboard, label: "Overview" },
  { href: "/dashboard/orders", icon: ShoppingBag, label: "Orders" },
  { href: "/dashboard/clusters", icon: MapPin, label: "Village Clusters" },
  { href: "/dashboard/artisans", icon: Users, label: "Artisans" },
  { href: "/dashboard/wages", icon: DollarSign, label: "Wages & Payments" },
  { href: "/dashboard/fulfillment", icon: Truck, label: "Fulfillment" },
  { href: "/dashboard/analytics", icon: BarChart3, label: "Analytics" },
  { href: "/dashboard/audit", icon: Shield, label: "Audit Logs" },
  { href: "/dashboard/reports", icon: FileText, label: "Reports" },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden bg-beige-light">
      {/* Sidebar */}
      <aside
        className={cn(
          "flex flex-col bg-maroon text-cream transition-all duration-300 flex-shrink-0",
          collapsed ? "w-16" : "w-60"
        )}
      >
        {/* Logo */}
        <div className={cn("flex items-center gap-3 px-4 py-5 border-b border-cream/10", collapsed && "justify-center px-0")}>
          <div className="w-8 h-8 rounded-full bg-gold/20 flex items-center justify-center flex-shrink-0">
            <span className="text-gold font-bold text-sm font-serif">S</span>
          </div>
          {!collapsed && (
            <div>
              <p className="text-cream font-bold font-serif text-sm leading-tight">SakhiLink</p>
              <p className="text-cream/40 text-[10px]">NGO Dashboard</p>
            </div>
          )}
        </div>

        {/* Nav */}
        <nav className="flex-1 py-4 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 px-4 py-2.5 mx-2 rounded-xl mb-0.5 text-sm transition-all",
                  collapsed && "justify-center px-2",
                  isActive
                    ? "bg-cream/15 text-cream font-medium"
                    : "text-cream/60 hover:bg-cream/10 hover:text-cream"
                )}
                title={collapsed ? item.label : undefined}
              >
                <item.icon className="w-4 h-4 flex-shrink-0" />
                {!collapsed && <span>{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        {/* Collapse toggle */}
        <div className="p-4 border-t border-cream/10">
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="w-full flex items-center justify-center text-cream/50 hover:text-cream transition-colors"
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <header className="h-14 bg-white border-b border-beige flex items-center justify-between px-6 flex-shrink-0">
          <div className="flex items-center gap-2">
            <span className="text-xs text-warm-gray">PANS Foundation</span>
            <span className="text-warm-gray/40">/</span>
            <span className="text-sm font-medium text-charcoal">Operations Dashboard</span>
          </div>
          <div className="flex items-center gap-3">
            <button className="relative p-2 rounded-xl text-warm-gray hover:text-charcoal hover:bg-beige transition-colors">
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-terracotta" />
            </button>
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-maroon/20 flex items-center justify-center">
                <span className="text-xs font-bold text-maroon">MK</span>
              </div>
              <span className="text-sm font-medium text-charcoal hidden sm:block">Meena Kumari</span>
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-auto p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
