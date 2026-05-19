"use client";

import React from "react";
import { motion } from "framer-motion";
import { WageBreakdown } from "@sakhilink/ui";

export function WageTransparencySection() {
  return (
    <section className="section bg-white" aria-labelledby="wage-heading">
      <div className="container-narrow">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          {/* Left — copy */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <p className="text-terracotta text-sm font-medium mb-2">Radical Transparency</p>
            <h2
              id="wage-heading"
              className="text-3xl md:text-4xl font-bold font-serif text-maroon mb-4"
            >
              You see every rupee.
              <br />
              <span className="text-terracotta italic">So do the artisans.</span>
            </h2>
            <p className="text-warm-gray leading-relaxed mb-6">
              SakhiLink is built on trust — not marketing. Every order has a transparent wage
              breakdown visible to customers, artisans, and the PANS Foundation. No hidden cuts.
              No middlemen taking advantage.
            </p>
            <ul className="space-y-3">
              {[
                "Artisans can verify their payment at any time",
                "Leaders confirm earnings before release",
                "All logs are permanently auditable",
                "Printable payout summaries for artisans without smartphones",
              ].map((point) => (
                <li key={point} className="flex items-start gap-2 text-sm text-charcoal">
                  <span className="text-gold mt-0.5">✓</span>
                  {point}
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Right — live wage breakdown widget */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            <WageBreakdown
              totalAmount={1500}
              materials={300}
              transport={100}
              leaderFee={100}
              platformFee={100}
              artisanEarnings={900}
              artisanSplits={[
                { name: "Sunita Waghmare", craft: "Embroidery", amount: 400 },
                { name: "Pramila Khatun", craft: "Stitching", amount: 300 },
                { name: "Kamla Bai", craft: "Finishing", amount: 200 },
              ]}
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
