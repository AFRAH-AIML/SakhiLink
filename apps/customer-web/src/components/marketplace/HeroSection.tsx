"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Star } from "lucide-react";

const CRAFTS_MARQUEE = [
  "Warli Embroidery",
  "Tussar Silk Weaving",
  "Blue Pottery",
  "Bagru Block Print",
  "Dhokra Metalwork",
  "Madhubani Painting",
  "Chikankari",
  "Ikat Weaving",
];

export function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-artisan min-h-[85vh] flex items-center">
      {/* Decorative background circles */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
      >
        <div className="absolute -top-20 -right-20 w-96 h-96 rounded-full bg-terracotta/8 blur-3xl" />
        <div className="absolute -bottom-20 -left-20 w-80 h-80 rounded-full bg-maroon/8 blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-gold/5 blur-3xl" />
      </div>

      <div className="container-wide relative z-10 py-20 md:py-28">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          {/* Left — copy */}
          <div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <span className="inline-flex items-center gap-2 bg-gold/15 text-gold-dark border border-gold/30 rounded-full px-4 py-1.5 text-sm font-medium mb-6">
                <Star className="w-3.5 h-3.5" />
                PANS Foundation Initiative
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="text-4xl md:text-5xl lg:text-6xl font-bold font-serif text-maroon leading-tight text-balance"
            >
              Handcrafted with{" "}
              <span className="text-terracotta italic">dignity</span>
              <br />
              by rural women artisans
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="mt-6 text-lg text-warm-gray leading-relaxed max-w-lg"
            >
              Every product on SakhiLink carries a story — of a woman, her craft, and her village.
              Full wage transparency. Zero exploitation. Real impact.
            </motion.p>

            {/* Wage promise */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="mt-8 inline-flex items-center gap-4 bg-white rounded-2xl border border-beige px-6 py-4 shadow-warm"
            >
              <div className="text-center">
                <p className="text-2xl font-bold font-serif text-gold-dark">60%</p>
                <p className="text-xs text-warm-gray mt-0.5">Goes to artisans</p>
              </div>
              <div className="w-px h-10 bg-beige" />
              <div className="text-center">
                <p className="text-2xl font-bold font-serif text-maroon">1,200+</p>
                <p className="text-xs text-warm-gray mt-0.5">Women empowered</p>
              </div>
              <div className="w-px h-10 bg-beige" />
              <div className="text-center">
                <p className="text-2xl font-bold font-serif text-terracotta">5</p>
                <p className="text-xs text-warm-gray mt-0.5">Village clusters</p>
              </div>
            </motion.div>

            {/* CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="mt-8 flex flex-wrap gap-4"
            >
              <Link
                href="/marketplace"
                className="inline-flex items-center gap-2 bg-maroon text-cream px-8 py-3.5 rounded-xl font-medium hover:bg-maroon-light transition-all hover:shadow-lg hover:shadow-maroon/20 group"
              >
                Shop Handcrafted
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                href="/clusters"
                className="inline-flex items-center gap-2 border-2 border-terracotta text-terracotta px-8 py-3.5 rounded-xl font-medium hover:bg-terracotta/10 transition-all"
              >
                Meet the Artisans
              </Link>
            </motion.div>
          </div>

          {/* Right — visual grid */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="hidden md:grid grid-cols-2 gap-4"
          >
            {/* Artisan story cards */}
            {[
              {
                name: "Sunita Waghmare",
                craft: "Warli Embroidery",
                village: "Nandgaon, Wardha",
                orders: 84,
                emoji: "🧵",
                bg: "bg-terracotta/15",
              },
              {
                name: "Gayatri Mandal",
                craft: "Tussar Silk Weaving",
                village: "Karigari, Bhagalpur",
                orders: 127,
                emoji: "🧶",
                bg: "bg-maroon/10",
              },
              {
                name: "Meera Prajapati",
                craft: "Blue Pottery",
                village: "Mitti Kala, Khurja",
                orders: 56,
                emoji: "🫙",
                bg: "bg-gold/15",
              },
              {
                name: "Champa Devi",
                craft: "Block Printing",
                village: "Rangoli, Bagru",
                orders: 93,
                emoji: "🎨",
                bg: "bg-leaf-green/10",
              },
            ].map((artisan, i) => (
              <motion.div
                key={artisan.name}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.3 + i * 0.1 }}
                className={`${artisan.bg} rounded-2xl p-4 border border-beige`}
              >
                <div className="text-3xl mb-2">{artisan.emoji}</div>
                <h3 className="font-semibold text-charcoal text-sm">{artisan.name}</h3>
                <p className="text-xs text-terracotta">{artisan.craft}</p>
                <p className="text-xs text-warm-gray mt-0.5">📍 {artisan.village}</p>
                <div className="mt-3 flex items-center gap-1.5">
                  <div className="h-1 flex-1 rounded-full bg-white/60">
                    <div
                      className="h-1 rounded-full bg-terracotta"
                      style={{ width: `${(artisan.orders / 130) * 100}%` }}
                    />
                  </div>
                  <span className="text-[10px] text-warm-gray">{artisan.orders} orders</span>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>

        {/* Scrolling craft marquee */}
        <div className="mt-14 overflow-hidden">
          <motion.div
            animate={{ x: [0, -50 * CRAFTS_MARQUEE.length] }}
            transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
            className="flex gap-6 whitespace-nowrap"
          >
            {[...CRAFTS_MARQUEE, ...CRAFTS_MARQUEE].map((craft, i) => (
              <span key={i} className="inline-flex items-center gap-2 text-warm-gray/70 text-sm">
                <span className="w-1 h-1 rounded-full bg-terracotta/40" />
                {craft}
              </span>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
