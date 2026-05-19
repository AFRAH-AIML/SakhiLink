"use client";

import React from "react";
import { motion } from "framer-motion";

const STATS = [
  { value: "605+", label: "Artisans Supported", sub: "Across 5 states" },
  { value: "₹82.5L", label: "Wages Disbursed", sub: "Since 2021" },
  { value: "4,700+", label: "Orders Fulfilled", sub: "With 0 payment delays" },
  { value: "8", label: "Crafts Documented", sub: "For cultural preservation" },
  { value: "98%", label: "On-Time Delivery", sub: "Past 12 months" },
  { value: "1.8%", label: "Return Rate", sub: "vs 8% industry avg" },
];

const STORIES = [
  { name: "Sunita Waghmare", location: "Wardha, Maharashtra", quote: "Before SakhiLink, I sold tote bags for ₹80 to a middleman. Now I earn ₹899 per bag. My daughter started school this year.", craft: "Embroidery" },
  { name: "Gayatri Mandal", location: "Bhagalpur, Bihar", quote: "I used to worry my daughter would abandon weaving. Now she sees me earn a living wage and wants to learn. That's the real impact.", craft: "Weaving" },
  { name: "Sukhi Bai", location: "Bastar, Chhattisgarh", quote: "For the first time, a customer wrote to say they love my elephant figurine and asked my name. That meant everything.", craft: "Dhokra" },
];

export default function ImpactPage() {
  return (
    <div className="bg-cream min-h-screen">
      <section className="bg-maroon text-cream py-14 px-4 text-center">
        <motion.h1 initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="text-3xl md:text-4xl font-bold font-serif mb-3">Our Impact</motion.h1>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }} className="text-cream/70 max-w-xl mx-auto text-sm">
          Numbers that represent real livelihoods, real families, and real cultural preservation.
        </motion.p>
      </section>

      <section className="container-wide py-12">
        <div className="grid grid-cols-2 md:grid-cols-3 gap-5 max-w-3xl mx-auto mb-14">
          {STATS.map((s, i) => (
            <motion.div key={s.label} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
              className="bg-white rounded-2xl border border-beige p-5 text-center">
              <p className="text-2xl font-bold font-serif text-maroon">{s.value}</p>
              <p className="font-medium text-charcoal text-sm mt-1">{s.label}</p>
              <p className="text-xs text-warm-gray">{s.sub}</p>
            </motion.div>
          ))}
        </div>

        <h2 className="text-2xl font-bold font-serif text-maroon text-center mb-8">In Their Own Words</h2>
        <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
          {STORIES.map((s, i) => (
            <motion.div key={s.name} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
              className="bg-beige-light rounded-2xl p-6 border border-beige">
              <p className="text-warm-gray text-sm leading-relaxed italic mb-4">"{s.quote}"</p>
              <div>
                <p className="font-semibold text-charcoal text-sm">{s.name}</p>
                <p className="text-xs text-warm-gray">{s.craft} · {s.location}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
}
