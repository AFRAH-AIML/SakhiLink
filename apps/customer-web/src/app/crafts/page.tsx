"use client";

import React from "react";
import { motion } from "framer-motion";
import Link from "next/link";

const CRAFTS = [
  { name: "Warli Embroidery", region: "Wardha, Maharashtra", age: "60+ years", giTag: false, description: "Tribal art motifs — dancing figures, trees, animals — hand-stitched on cotton using silk thread.", emoji: "🪡" },
  { name: "Tussar Silk Weaving", region: "Bhagalpur, Bihar", age: "200+ years", giTag: true, description: "Natural silk from forest cocoons, woven on pit looms into sarees with subtle texture and natural lustre.", emoji: "🧵" },
  { name: "Khurja Blue Pottery", region: "Khurja, Uttar Pradesh", age: "400+ years", giTag: true, description: "Persian-origin pottery using quartz, feldspar, and cobalt. Fired at low temperature, glazed, and hand-painted.", emoji: "🏺" },
  { name: "Bagru Block Printing", region: "Bagru, Rajasthan", age: "150+ years", giTag: false, description: "Hand-carved teak wood blocks stamped on cotton with natural dyes: indigo, pomegranate, turmeric, iron.", emoji: "🖨️" },
  { name: "Dhokra Metalwork", region: "Bastar, Chhattisgarh", age: "4000+ years", giTag: false, description: "Lost-wax casting technique. Beeswax figures are cast in brass or bronze — one of the world's oldest metal crafts.", emoji: "🔔" },
  { name: "Mirror Work (Shisha)", region: "Wardha, Maharashtra", age: "200+ years", giTag: false, description: "Tiny mirrors stitched into fabric using chain stitch, creating light-catching geometric patterns.", emoji: "🪞" },
];

export default function CraftsPage() {
  return (
    <div className="bg-cream min-h-screen">
      <section className="bg-maroon text-cream py-14 px-4 text-center">
        <motion.h1 initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="text-3xl md:text-4xl font-bold font-serif mb-3">Craft Heritage</motion.h1>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }} className="text-cream/70 max-w-xl mx-auto text-sm">
          The crafts behind our products carry centuries of knowledge, technique, and cultural memory.
        </motion.p>
      </section>

      <section className="container-wide py-12 grid md:grid-cols-2 lg:grid-cols-3 gap-5">
        {CRAFTS.map((craft, i) => (
          <motion.div key={craft.name} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
            className="bg-white rounded-2xl border border-beige p-5">
            <div className="text-4xl mb-3">{craft.emoji}</div>
            <div className="flex items-start justify-between mb-2">
              <h3 className="font-bold font-serif text-maroon">{craft.name}</h3>
              {craft.giTag && <span className="text-[10px] bg-gold/15 text-gold-dark px-2 py-0.5 rounded-full font-medium">GI Tag</span>}
            </div>
            <p className="text-xs text-warm-gray mb-1">{craft.region} · {craft.age}</p>
            <p className="text-sm text-warm-gray leading-relaxed">{craft.description}</p>
            <Link href="/marketplace" className="mt-4 inline-block text-terracotta text-xs hover:underline">Shop this craft →</Link>
          </motion.div>
        ))}
      </section>
    </div>
  );
}
