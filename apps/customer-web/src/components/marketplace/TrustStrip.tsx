"use client";

import React from "react";
import { motion } from "framer-motion";

const TRUST_ITEMS = [
  { icon: "🤲", label: "100% Handmade", desc: "No machines, no shortcuts" },
  { icon: "👩", label: "Women-Led Production", desc: "Every artisan is a woman" },
  { icon: "💰", label: "Fair Wage Guaranteed", desc: "60%+ goes to artisans" },
  { icon: "🔍", label: "Full Transparency", desc: "See every rupee's journey" },
  { icon: "🏘", label: "Cluster Certified", desc: "Verified village origins" },
  { icon: "🌿", label: "Ethically Sourced", desc: "Natural materials first" },
];

export function TrustStrip() {
  return (
    <section className="py-8 bg-white border-y border-beige" aria-label="Trust indicators">
      <div className="container-wide">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {TRUST_ITEMS.map((item, i) => (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.05 }}
              className="flex flex-col items-center text-center gap-1 py-2"
            >
              <span className="text-2xl" aria-hidden="true">
                {item.icon}
              </span>
              <p className="text-xs font-semibold text-charcoal">{item.label}</p>
              <p className="text-[10px] text-warm-gray">{item.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
