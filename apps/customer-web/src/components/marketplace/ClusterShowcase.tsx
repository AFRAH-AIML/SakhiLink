"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { ClusterCard } from "@sakhilink/ui";

const CLUSTERS = [
  {
    id: "cluster-001",
    name: "Nandgaon Embroidery Collective",
    district: "Wardha",
    state: "Maharashtra",
    primaryCraft: "Embroidery",
    totalArtisans: 140,
    trustScore: 4.8,
    description:
      "A 60-year-old embroidery tradition practiced by 140 women artisans. Known for intricate Warli-inspired thread work.",
  },
  {
    id: "cluster-002",
    name: "Karigari Weaving Circle",
    district: "Bhagalpur",
    state: "Bihar",
    primaryCraft: "Tussar Silk Weaving",
    totalArtisans: 200,
    trustScore: 4.9,
    description:
      "Tussar silk weavers of Bhagalpur — the Silk City of India. 200+ women carry forward 400 years of weaving heritage.",
  },
  {
    id: "cluster-003",
    name: "Mitti Kala Pottery Guild",
    district: "Khurja",
    state: "Uttar Pradesh",
    primaryCraft: "Blue Pottery",
    totalArtisans: 85,
    trustScore: 4.7,
    description:
      "Blue pottery artisans from Khurja — distinctive azure glazes and geometric patterns passed down through generations.",
  },
  {
    id: "cluster-004",
    name: "Rangoli Block Print Village",
    district: "Bagru",
    state: "Rajasthan",
    primaryCraft: "Block Printing",
    totalArtisans: 120,
    trustScore: 4.6,
    description:
      "Traditional Bagru block printing — natural dyes, carved teakwood blocks, 300-year-old craft passed mother to daughter.",
  },
];

export function ClusterShowcase() {
  return (
    <section className="section bg-artisan" aria-labelledby="clusters-heading">
      <div className="container-wide">
        <div className="flex items-end justify-between mb-10">
          <div>
            <motion.p
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              className="text-terracotta text-sm font-medium mb-2"
            >
              Where It All Begins
            </motion.p>
            <motion.h2
              id="clusters-heading"
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-3xl md:text-4xl font-bold font-serif text-maroon"
            >
              Village Craft Clusters
            </motion.h2>
            <motion.p
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="mt-2 text-warm-gray"
            >
              Each cluster is a living community of artisans carrying forward generations of craft knowledge.
            </motion.p>
          </div>
          <Link
            href="/clusters"
            className="hidden md:inline-flex items-center gap-2 text-terracotta font-medium hover:gap-3 transition-all text-sm"
          >
            Explore all clusters <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {CLUSTERS.map((cluster, i) => (
            <motion.div
              key={cluster.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.1 }}
            >
              <ClusterCard
                {...cluster}
                onClick={() => {
                  window.location.href = `/clusters/${cluster.id}`;
                }}
              />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
