"use client";

import React from "react";
import { motion } from "framer-motion";
import { Shield, Camera, CheckCircle, Link2 } from "lucide-react";

const STEPS = [
  { icon: CheckCircle, title: "Artisan Onboarding Verification", description: "Every artisan is physically verified by the village leader and PANS Foundation field officers before being enrolled on the platform. Identity is cross-checked with Aadhaar (no digital copies stored)." },
  { icon: Camera, title: "Production Photo Uploads", description: "Village leaders photograph each stage of production — raw materials, in-progress work, and the finished piece. These photos are attached to your order and visible on the tracking page." },
  { icon: Shield, title: "GI Tag Certification", description: "Products from crafts with Geographical Indication (GI) tags — like Bhagalpur Tussar Silk and Khurja Blue Pottery — include a digitally verifiable certificate in the product listing." },
  { icon: Link2, title: "Blockchain Audit Trail", description: "Each certified product is assigned a blockchain hash at the time of quality verification. This hash is immutable and can be independently verified to confirm authenticity." },
];

export default function AuthenticityPage() {
  return (
    <div className="bg-cream min-h-screen">
      <section className="bg-maroon text-cream py-14 px-4 text-center">
        <motion.h1 initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="text-3xl md:text-4xl font-bold font-serif mb-3">How We Verify Authenticity</motion.h1>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }} className="text-cream/70 max-w-xl mx-auto text-sm">
          Every product on SakhiLink is genuinely handmade. Here's how we prove it.
        </motion.p>
      </section>

      <section className="container-wide max-w-2xl py-12 space-y-5">
        {STEPS.map((step, i) => (
          <motion.div key={step.title} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
            className="bg-white rounded-2xl border border-beige p-6 flex gap-4">
            <div className="w-10 h-10 bg-terracotta/10 rounded-xl flex items-center justify-center flex-shrink-0">
              <step.icon className="w-5 h-5 text-terracotta" />
            </div>
            <div>
              <h3 className="font-bold text-charcoal mb-1">{step.title}</h3>
              <p className="text-sm text-warm-gray leading-relaxed">{step.description}</p>
            </div>
          </motion.div>
        ))}

        <div className="bg-gold/10 border border-gold/20 rounded-2xl p-5 text-sm text-charcoal">
          <p className="font-semibold text-gold-dark mb-1">What "Handmade" means at SakhiLink</p>
          <p className="text-warm-gray leading-relaxed">A product is listed as handmade only when it is made entirely by hand — no power looms, no machine embroidery, no factory-dyed thread. Slight imperfections and variations in colour or pattern are not defects; they are evidence that a human being made your product.</p>
        </div>
      </section>
    </div>
  );
}
