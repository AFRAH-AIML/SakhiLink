"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Search, Loader2, Package, MapPin, CheckCircle, Clock } from "lucide-react";
import { useTrackOrder } from "@/lib/hooks/useOrders";

const STATUS_STEPS = ["PENDING", "CONFIRMED", "ALLOCATED", "IN_PRODUCTION", "QUALITY_CHECK", "PACKED", "SHIPPED", "DELIVERED"];

const STATUS_LABELS: Record<string, string> = {
  PENDING: "Order Received", CONFIRMED: "Confirmed", ALLOCATED: "Assigned to Artisan",
  IN_PRODUCTION: "In Production", QUALITY_CHECK: "Quality Check", PACKED: "Packed",
  SHIPPED: "On Its Way", DELIVERED: "Delivered",
};

export default function TrackOrderPage() {
  const [input, setInput] = useState("");
  const { order, loading, error, track } = useTrackOrder();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim()) track(input.trim().toUpperCase());
  };

  const currentStepIndex = order ? STATUS_STEPS.indexOf(order.status) : -1;

  return (
    <div className="bg-cream min-h-screen py-10">
      <div className="container-wide max-w-2xl">
        <div className="text-center mb-8">
          <Package className="w-10 h-10 text-terracotta mx-auto mb-3" />
          <h1 className="text-2xl font-bold font-serif text-maroon">Track Your Order</h1>
          <p className="text-warm-gray text-sm mt-1">Enter your order number to see real-time production status</p>
        </div>

        <form onSubmit={handleSubmit} className="flex gap-2 mb-8">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-warm-gray" />
            <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="e.g. SL-M89XK"
              className="w-full pl-11 pr-4 py-3 rounded-xl border border-beige bg-white text-charcoal focus:outline-none focus:ring-2 focus:ring-terracotta/30" />
          </div>
          <button type="submit" disabled={!input.trim() || loading}
            className="bg-maroon text-cream px-5 py-3 rounded-xl font-medium hover:bg-maroon-light transition-colors disabled:opacity-60 flex items-center gap-2">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Track"}
          </button>
        </form>

        {error && (
          <div className="bg-red-50 border border-red-100 rounded-2xl p-4 text-center text-sm text-red-600">{error}</div>
        )}

        {order && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
            {/* Summary */}
            <div className="bg-white rounded-2xl border border-beige p-5">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <p className="font-mono font-bold text-maroon text-lg">{order.orderNumber}</p>
                  <p className="text-xs text-warm-gray">Placed {new Date(order.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}</p>
                </div>
                <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                  order.status === "DELIVERED" ? "bg-leaf-green/10 text-leaf-green" :
                  order.status === "SHIPPED" ? "bg-maroon/10 text-maroon" :
                  "bg-gold/10 text-gold-dark"}`}>
                  {STATUS_LABELS[order.status] ?? order.status}
                </span>
              </div>

              {/* Items */}
              <div className="space-y-1.5 mb-4">
                {order.items.map((item) => (
                  <div key={item.id} className="flex justify-between text-sm">
                    <span className="text-charcoal">{item.product.name} <span className="text-warm-gray">×{item.quantity}</span></span>
                    <span className="font-medium text-maroon">₹{item.totalPrice.toLocaleString("en-IN")}</span>
                  </div>
                ))}
              </div>

              {/* Cluster / leader */}
              {(order.cluster || order.leader) && (
                <div className="bg-beige-light rounded-xl p-3 text-xs text-warm-gray flex items-center gap-2">
                  <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
                  <span>
                    {order.cluster?.name && <span className="font-medium text-charcoal">{order.cluster.name}</span>}
                    {order.leader?.user.name && <span> · Leader: {order.leader.user.name}</span>}
                    {order.shippingCity && <span> · Delivering to {order.shippingCity}</span>}
                  </span>
                </div>
              )}
            </div>

            {/* Progress timeline */}
            <div className="bg-white rounded-2xl border border-beige p-5">
              <h2 className="font-semibold text-charcoal mb-4 flex items-center gap-2">
                <Clock className="w-4 h-4 text-terracotta" />
                Order Progress
              </h2>
              <div className="space-y-3">
                {STATUS_STEPS.map((step, i) => {
                  const done = i <= currentStepIndex;
                  const current = i === currentStepIndex;
                  const update = order.productionUpdates?.find((u) => u.stage === step);
                  return (
                    <div key={step} className={`flex items-start gap-3 ${!done ? "opacity-40" : ""}`}>
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 ${done ? (current ? "bg-terracotta" : "bg-leaf-green") : "bg-beige"}`}>
                        {done && !current ? <CheckCircle className="w-3.5 h-3.5 text-white" /> : <span className={`w-2 h-2 rounded-full ${current ? "bg-white animate-pulse" : "bg-warm-gray"}`} />}
                      </div>
                      <div>
                        <p className={`text-sm font-medium ${current ? "text-terracotta" : done ? "text-charcoal" : "text-warm-gray"}`}>{STATUS_LABELS[step]}</p>
                        {update && <p className="text-xs text-warm-gray">{update.notes} · {new Date(update.timestamp).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</p>}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
