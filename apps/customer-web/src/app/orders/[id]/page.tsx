"use client";

import React, { use } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { MapPin, Package, Clock, CheckCircle, Loader2, ArrowLeft } from "lucide-react";
import { useOrder } from "@/lib/hooks/useOrders";
import { WageBreakdown, ProductionTimeline } from "@sakhilink/ui";
import { useAuthStore } from "@/store/authStore";

const STATUS_LABELS: Record<string, { label: string; color: string; bg: string }> = {
  PENDING: { label: "Pending", color: "text-warm-gray", bg: "bg-beige" },
  CONFIRMED: { label: "Confirmed", color: "text-sky", bg: "bg-sky/10" },
  ALLOCATED: { label: "Assigned to Artisan", color: "text-gold-dark", bg: "bg-gold/10" },
  IN_PRODUCTION: { label: "In Production", color: "text-terracotta", bg: "bg-terracotta/10" },
  QUALITY_CHECK: { label: "Quality Check", color: "text-leaf-green", bg: "bg-leaf-green/10" },
  PACKED: { label: "Packed", color: "text-maroon", bg: "bg-maroon/10" },
  SHIPPED: { label: "Shipped", color: "text-maroon", bg: "bg-maroon/15" },
  DELIVERED: { label: "Delivered", color: "text-leaf-green", bg: "bg-leaf-green/15" },
};

export default function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { order, loading, error } = useOrder(id);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  if (!isAuthenticated) {
    return (
      <div className="bg-cream min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-warm-gray mb-4">Please sign in to view your order.</p>
          <Link href="/account" className="bg-maroon text-cream px-5 py-2.5 rounded-xl text-sm font-medium">Sign In</Link>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="bg-cream min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-terracotta animate-spin" />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="bg-cream min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-warm-gray mb-2">{error ?? "Order not found"}</p>
          <Link href="/account" className="text-terracotta hover:underline text-sm">← My Account</Link>
        </div>
      </div>
    );
  }

  const statusConf = STATUS_LABELS[order.status] ?? STATUS_LABELS.PENDING;

  // Build timeline from production updates
  const timeline = order.productionUpdates?.map((u) => ({
    stage: u.stage,
    label: u.label,
    completed: true,
    timestamp: new Date(u.timestamp).toLocaleDateString("en-IN"),
    notes: u.notes,
  })) ?? [];

  // Build wage breakdown
  const artisanEarnings = Math.round(order.totalAmount * 0.60);
  const wb = {
    totalAmount: order.totalAmount,
    artisanEarnings,
    materials: Math.round(order.totalAmount * 0.20),
    transport: Math.round(order.totalAmount * 0.067),
    leaderFee: Math.round(order.totalAmount * 0.067),
    platformFee: Math.round(order.totalAmount * 0.067),
    artisanSplits: order.wageSplits?.map((ws) => ({
      name: ws.artisan.user.name,
      craft: "Handcraft",
      amount: ws.amount,
    })) ?? [{ name: "Artisan", craft: "Handcraft", amount: artisanEarnings }],
  };

  return (
    <div className="bg-cream min-h-screen py-10">
      <div className="container-wide">
        {/* Header */}
        <div className="mb-6">
          <Link href="/account" className="flex items-center gap-1.5 text-sm text-warm-gray hover:text-terracotta transition-colors mb-3">
            <ArrowLeft className="w-3.5 h-3.5" /> My Orders
          </Link>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-terracotta text-xs font-medium uppercase tracking-wide">Order</p>
              <h1 className="text-2xl font-bold font-serif text-maroon">{order.orderNumber}</h1>
              <p className="text-warm-gray text-sm mt-0.5">Placed {new Date(order.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}</p>
            </div>
            <span className={`text-sm font-semibold px-3 py-1.5 rounded-xl ${statusConf.bg} ${statusConf.color}`}>{statusConf.label}</span>
          </div>
        </div>

        {/* Status banner */}
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
          className="bg-white border border-beige rounded-2xl p-5 mb-6 grid sm:grid-cols-3 gap-4">
          {[
            { label: "Artisan Cluster", value: order.cluster?.name ?? "Assigning…" },
            { label: "Village Leader", value: order.leader?.user.name ?? "—" },
            { label: "Order Total", value: `₹${order.totalAmount.toLocaleString("en-IN")}` },
          ].map((s) => (
            <div key={s.label}>
              <p className="text-xs text-warm-gray">{s.label}</p>
              <p className="font-semibold text-charcoal text-sm mt-0.5">{s.value}</p>
            </div>
          ))}
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            {/* Timeline */}
            {timeline.length > 0 && (
              <div className="bg-white rounded-2xl border border-beige p-6">
                <h2 className="font-semibold text-charcoal mb-5 flex items-center gap-2">
                  <Clock className="w-4 h-4 text-terracotta" /> Production Journey
                </h2>
                <ProductionTimeline steps={timeline} />
              </div>
            )}

            {/* Items */}
            <div className="bg-white rounded-2xl border border-beige p-6">
              <h2 className="font-semibold text-charcoal mb-4 flex items-center gap-2">
                <Package className="w-4 h-4 text-terracotta" /> Order Items
              </h2>
              {order.items.map((item) => (
                <div key={item.id} className="flex justify-between items-center py-3 border-b border-beige last:border-0">
                  <div>
                    <p className="font-medium text-charcoal text-sm">{item.product.name}</p>
                    <p className="text-xs text-warm-gray">Qty: {item.quantity} · {item.product.craftType}</p>
                  </div>
                  <p className="font-bold text-maroon">₹{item.totalPrice.toLocaleString("en-IN")}</p>
                </div>
              ))}
              <div className="flex justify-between font-bold text-charcoal pt-3">
                <span>Total</span>
                <span className="text-maroon">₹{order.totalAmount.toLocaleString("en-IN")}</span>
              </div>
            </div>

            {/* Shipping */}
            <div className="bg-white rounded-2xl border border-beige p-6">
              <h2 className="font-semibold text-charcoal mb-3 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-terracotta" /> Shipping Address
              </h2>
              <p className="font-medium text-charcoal text-sm">{order.shippingName}</p>
              <p className="text-sm text-warm-gray">{order.shippingAddress}, {order.shippingCity}, {order.shippingState}</p>
            </div>
          </div>

          {/* Wage breakdown */}
          <div className="space-y-4">
            <WageBreakdown {...wb} />
            <div className="bg-leaf-green/10 border border-leaf-green/20 rounded-2xl p-4 text-sm">
              <p className="font-medium text-leaf-green flex items-center gap-1.5 mb-1">
                <CheckCircle className="w-4 h-4" /> Authenticity Tracked
              </p>
              <p className="text-warm-gray text-xs">Production photos uploaded by the village leader are attached to each update.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
