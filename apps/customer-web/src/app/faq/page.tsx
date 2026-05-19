"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown } from "lucide-react";

const FAQS = [
  { q: "Are all products genuinely handmade?", a: "Yes. Every product on SakhiLink is made entirely by hand — no power looms, no machine embroidery. Slight variations in colour or pattern are evidence of authentic handcraft, not defects." },
  { q: "How long does delivery take?", a: "Made-to-order products typically take 7–14 days. Ready stock ships within 2–3 days. Your order tracking page shows the real-time production status." },
  { q: "How much of my purchase reaches the artisan?", a: "A minimum of 60% of every sale goes directly to the artisan. You can see the exact wage breakdown on every product page and order confirmation." },
  { q: "Can I return a product?", a: "Yes — returns are accepted within 15 days of delivery for unused, undamaged products. Handmade variations in colour, thread, or pattern are not grounds for return. Visit the Returns page for full policy." },
  { q: "What payment methods are accepted?", a: "We accept UPI, debit/credit cards, net banking, and cash on delivery for orders up to ₹5,000." },
  { q: "Do artisans get notified about my order?", a: "Yes. Village leaders receive order assignments within minutes via the SakhiLink Leader App. Artisans without smartphones receive voice call notifications in their local language." },
  { q: "What is the PANS Foundation?", a: "PANS Foundation — People's Awareness Network Society — is the NGO that built and operates SakhiLink. It is a registered society focused on rural women's livelihoods and craft preservation." },
  { q: "Can I gift a product?", a: "Yes — you can add a personalised gift note at checkout. Products are gift-wrapped with kraft paper and a SakhiLink artisan story card at no extra charge." },
];

export default function FAQPage() {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <div className="bg-cream min-h-screen">
      <section className="bg-maroon text-cream py-14 px-4 text-center">
        <h1 className="text-3xl md:text-4xl font-bold font-serif mb-3">Frequently Asked Questions</h1>
        <p className="text-cream/70 text-sm">Everything you need to know about shopping on SakhiLink.</p>
      </section>
      <section className="container-wide max-w-2xl py-12 space-y-3">
        {FAQS.map((faq, i) => (
          <div key={i} className="bg-white rounded-2xl border border-beige overflow-hidden">
            <button onClick={() => setOpen(open === i ? null : i)}
              className="w-full flex items-center justify-between p-5 text-left">
              <span className="font-medium text-charcoal text-sm pr-4">{faq.q}</span>
              <ChevronDown className={`w-4 h-4 text-warm-gray flex-shrink-0 transition-transform ${open === i ? "rotate-180" : ""}`} />
            </button>
            <AnimatePresence>
              {open === i && (
                <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} className="overflow-hidden">
                  <p className="px-5 pb-5 text-sm text-warm-gray leading-relaxed">{faq.a}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </section>
    </div>
  );
}
