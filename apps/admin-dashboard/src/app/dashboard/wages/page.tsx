"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle, Clock, AlertCircle, Download } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

const WAGE_DATA = [
  { month: "Jan", disbursed: 380000, pending: 42000 },
  { month: "Feb", disbursed: 520000, pending: 38000 },
  { month: "Mar", disbursed: 610000, pending: 55000 },
  { month: "Apr", disbursed: 580000, pending: 30000 },
  { month: "May", disbursed: 420000, pending: 48000 },
];

const PENDING_PAYMENTS = [
  { id: "ws1", artisan: "Sunita Waghmare", cluster: "Nandgaon", order: "SL-M89XK", craft: "Embroidery", amount: 899, days: 2 },
  { id: "ws2", artisan: "Gayatri Mandal", cluster: "Karigari", order: "SL-Q77KL", craft: "Weaving", amount: 5100, days: 1 },
  { id: "ws3", artisan: "Meera Prajapati", cluster: "Mitti Kala", order: "SL-X91CD", craft: "Pottery", amount: 1080, days: 3 },
  { id: "ws4", artisan: "Champa Devi", cluster: "Rangoli", order: "SL-B44EF", craft: "Block Printing", amount: 720, days: 0 },
];

const RECENT_PAID = [
  { artisan: "Lalita Devi", order: "SL-T72AB", amount: 5100, date: "May 13", method: "UPI" },
  { artisan: "Sukhi Bai", order: "SL-P11GH", amount: 2100, date: "May 11", method: "Bank Transfer" },
  { artisan: "Pramila Khatun", order: "SL-Z33IJ", amount: 1320, date: "May 10", method: "UPI" },
];

export default function WagesPage() {
  const [releasedIds, setReleasedIds] = useState<string[]>([]);

  const handleRelease = (id: string) => setReleasedIds((p) => [...p, id]);

  const totalPending = PENDING_PAYMENTS.filter(p => !releasedIds.includes(p.id)).reduce((s, p) => s + p.amount, 0);

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold font-serif text-maroon">Wages & Payments</h1>
          <p className="text-warm-gray text-sm mt-1">Full transparency on artisan earnings and payment release</p>
        </div>
        <button className="flex items-center gap-2 text-sm bg-white border border-beige px-4 py-2 rounded-xl hover:bg-beige transition-colors text-warm-gray">
          <Download className="w-4 h-4" />
          Export Report
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Total Disbursed (2024)", value: "₹25.1L", icon: CheckCircle, color: "text-leaf-green", bg: "bg-leaf-green/10" },
          { label: "Pending Release", value: `₹${(totalPending / 1000).toFixed(1)}k`, icon: Clock, color: "text-gold-dark", bg: "bg-gold/10" },
          { label: "Artisans Paid", value: "1,247", icon: AlertCircle, color: "text-terracotta", bg: "bg-terracotta/10" },
        ].map((s) => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-2xl border border-beige p-4">
            <div className={`w-9 h-9 ${s.bg} rounded-xl flex items-center justify-center mb-3`}>
              <s.icon className={`w-4 h-4 ${s.color}`} />
            </div>
            <p className="text-xl font-bold font-serif text-charcoal">{s.value}</p>
            <p className="text-xs text-warm-gray">{s.label}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Chart */}
        <div className="bg-white rounded-2xl border border-beige p-5">
          <h2 className="font-semibold text-charcoal mb-4">Monthly Disbursement</h2>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={WAGE_DATA}>
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#8B7355" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: "#8B7355" }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${(v/1000).toFixed(0)}k`} />
              <Tooltip contentStyle={{ background: "#FFF8F0", border: "1px solid #F5F0E8", borderRadius: "10px", fontSize: "11px" }}
                formatter={(v: number) => [`₹${(v/1000).toFixed(1)}k`]} />
              <Bar dataKey="disbursed" fill="#C17A5B" radius={[4, 4, 0, 0]} name="Disbursed" />
              <Bar dataKey="pending" fill="#D4A853" radius={[4, 4, 0, 0]} name="Pending" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Pending payments */}
        <div className="bg-white rounded-2xl border border-beige p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-charcoal">Pending Payments</h2>
            {totalPending > 0 && (
              <span className="text-xs bg-gold/15 text-gold-dark px-2 py-0.5 rounded-full">₹{totalPending.toLocaleString("en-IN")} to release</span>
            )}
          </div>
          <div className="space-y-3">
            {PENDING_PAYMENTS.map((p) => {
              const released = releasedIds.includes(p.id);
              return (
                <div key={p.id} className={`flex items-center justify-between p-3 rounded-xl transition-all ${released ? "bg-leaf-green/10 opacity-60" : "bg-gold/5 border border-gold/15"}`}>
                  <div>
                    <p className="text-sm font-medium text-charcoal">{p.artisan}</p>
                    <p className="text-xs text-warm-gray">{p.cluster} · {p.order} · {p.craft}</p>
                    {p.days > 0 && <p className="text-xs text-gold-dark mt-0.5">{p.days}d pending</p>}
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-maroon text-sm">₹{p.amount.toLocaleString("en-IN")}</p>
                    {released
                      ? <p className="text-xs text-leaf-green mt-1 font-medium">Released ✓</p>
                      : <button onClick={() => handleRelease(p.id)} className="mt-1 text-xs bg-maroon text-cream px-3 py-1 rounded-lg hover:bg-maroon-light transition-colors block">Release</button>}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Recent payments */}
      <div className="bg-white rounded-2xl border border-beige p-5">
        <h2 className="font-semibold text-charcoal mb-4">Recently Paid</h2>
        <div className="space-y-3">
          {RECENT_PAID.map((p) => (
            <div key={p.artisan} className="flex items-center justify-between py-2 border-b border-beige last:border-0">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-leaf-green/15 flex items-center justify-center">
                  <CheckCircle className="w-4 h-4 text-leaf-green" />
                </div>
                <div>
                  <p className="text-sm font-medium text-charcoal">{p.artisan}</p>
                  <p className="text-xs text-warm-gray">Order {p.order} · {p.method}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-bold text-leaf-green">₹{p.amount.toLocaleString("en-IN")}</p>
                <p className="text-xs text-warm-gray">{p.date}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
