"use client";

import React from "react";
import { motion } from "framer-motion";

const STATS = [
  { value: "1,247", label: "Women Artisans", desc: "actively earning fair wages", icon: "👩‍🎨" },
  { value: "₹48L", label: "Distributed", desc: "directly to artisans this year", icon: "💰" },
  { value: "5", label: "Village Clusters", desc: "across 5 Indian states", icon: "🏘" },
  { value: "3,841", label: "Orders Fulfilled", desc: "with full production tracking", icon: "📦" },
  { value: "94%", label: "On-Time Delivery", desc: "from village to your door", icon: "🚚" },
  { value: "4.8★", label: "Trust Score", desc: "average across all clusters", icon: "⭐" },
];

export function ImpactStats() {
  return (
    <section className="section bg-maroon" aria-labelledby="impact-heading">
      <div className="container-wide">
        <div className="text-center mb-12">
          <motion.h2
            id="impact-heading"
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-3xl md:text-4xl font-bold font-serif text-cream"
          >
            Real Impact, Real Numbers
          </motion.h2>
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="mt-3 text-cream/70 max-w-xl mx-auto"
          >
            Every rupee on SakhiLink creates transparent, measurable change in rural communities.
          </motion.p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
          {STATS.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.08 }}
              className="text-center"
            >
              <div className="text-3xl mb-2" aria-hidden="true">
                {stat.icon}
              </div>
              <p className="text-2xl font-bold font-serif text-gold">{stat.value}</p>
              <p className="text-sm font-medium text-cream mt-0.5">{stat.label}</p>
              <p className="text-xs text-cream/50 mt-0.5">{stat.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
