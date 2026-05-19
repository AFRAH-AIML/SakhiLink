"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Heart } from "lucide-react";

export function CTASection() {
  return (
    <section className="section bg-artisan">
      <div className="container-narrow text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="bg-white rounded-3xl border border-beige p-12 shadow-warm"
        >
          <div className="w-16 h-16 rounded-2xl bg-gold/20 flex items-center justify-center mx-auto mb-6">
            <Heart className="w-8 h-8 text-gold-dark" />
          </div>
          <h2 className="text-3xl md:text-4xl font-bold font-serif text-maroon mb-4">
            Every purchase is an act of care
          </h2>
          <p className="text-warm-gray text-lg max-w-xl mx-auto mb-8 leading-relaxed">
            When you buy from SakhiLink, you are not just getting a beautiful handmade product.
            You are directly investing in a woman's livelihood, her dignity, and her community.
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link
              href="/marketplace"
              className="inline-flex items-center gap-2 bg-maroon text-cream px-8 py-4 rounded-xl font-medium hover:bg-maroon-light transition-all hover:shadow-lg group text-base"
            >
              Start Shopping
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link
              href="/about"
              className="inline-flex items-center gap-2 border-2 border-maroon text-maroon px-8 py-4 rounded-xl font-medium hover:bg-maroon/10 transition-all text-base"
            >
              Learn About PANS Foundation
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
