"use client";

import React from "react";
import { motion } from "framer-motion";
import { IndianRupee, Eye, CheckCircle } from "lucide-react";

const BREAKDOWN_EXAMPLE = [
  { label: "Artisan Earnings", amount: 899, percent: 60, color: "bg-leaf-green", description: "Goes directly to Sunita Waghmare within 3 days of delivery." },
  { label: "Raw Materials", amount: 300, percent: 20, color: "bg-sky/70", description: "Cotton, silk thread, natural dye. Sourced locally from village cooperatives." },
  { label: "Platform Fee", amount: 100, percent: 6.7, color: "bg-gold", description: "Funds platform development, hosting, and artisan support services." },
  { label: "Village Leader Fee", amount: 100, percent: 6.7, color: "bg-terracotta", description: "Savitri Devi (village leader) — quality check, coordination, and mentoring." },
  { label: "Transport & Packaging", amount: 100, percent: 6.7, color: "bg-maroon/60", description: "Responsible packaging and last-mile delivery to the customer." },
];

export default function WageTransparencyPage() {
  return (
    <div className="bg-cream min-h-screen">
      <section className="bg-maroon text-cream py-14 px-4">
        <div className="container-wide max-w-2xl">
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-gold text-xs tracking-widest uppercase mb-2">Full Transparency</motion.p>
          <motion.h1 initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="text-3xl md:text-4xl font-bold font-serif mb-3">Wage Transparency</motion.h1>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 }} className="text-cream/70">
            Every rupee you spend is accounted for. We publish the exact wage breakdown for every product — no hidden fees, no guessing.
          </motion.p>
        </div>
      </section>

      <section className="container-wide max-w-2xl py-12 space-y-6">
        <div className="bg-white rounded-2xl border border-beige p-6">
          <div className="flex items-center gap-2 mb-2">
            <Eye className="w-5 h-5 text-terracotta" />
            <h2 className="font-bold text-charcoal">Example: Warli Forest Tote Bag — ₹1,499</h2>
          </div>
          <p className="text-xs text-warm-gray mb-5">Handmade by Sunita Waghmare, Nandgaon Embroidery Collective</p>

          {/* Visual bar */}
          <div className="flex h-4 rounded-full overflow-hidden mb-6 gap-0.5">
            {BREAKDOWN_EXAMPLE.map((item) => (
              <div key={item.label} className={`${item.color} h-full`} style={{ width: `${item.percent}%` }} title={`${item.label}: ₹${item.amount}`} />
            ))}
          </div>

          <div className="space-y-4">
            {BREAKDOWN_EXAMPLE.map((item, i) => (
              <motion.div key={item.label} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.08 }}
                className="flex items-start gap-3">
                <div className={`w-3 h-3 rounded-full ${item.color} mt-1 flex-shrink-0`} />
                <div className="flex-1">
                  <div className="flex justify-between">
                    <p className="font-medium text-charcoal text-sm">{item.label}</p>
                    <p className="font-bold text-maroon text-sm">₹{item.amount} <span className="text-warm-gray font-normal text-xs">({item.percent.toFixed(0)}%)</span></p>
                  </div>
                  <p className="text-xs text-warm-gray mt-0.5">{item.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        <div className="bg-leaf-green/10 border border-leaf-green/20 rounded-2xl p-5 space-y-3">
          <h3 className="font-bold text-leaf-green flex items-center gap-2"><CheckCircle className="w-4 h-4" />Our Commitments</h3>
          {["Artisans receive a minimum of 60% of every product's sale price.", "All wage disbursements happen within 3 days of order delivery.", "Payments are made via UPI, bank transfer, or cash (for non-smartphone artisans).", "Every payment is logged in our public audit trail.", "Village leaders are paid fairly — not squeezed to reduce costs."].map((c) => (
            <p key={c} className="text-sm text-charcoal flex items-start gap-2">
              <span className="text-leaf-green mt-0.5">✓</span> {c}
            </p>
          ))}
        </div>
      </section>
    </div>
  );
}
