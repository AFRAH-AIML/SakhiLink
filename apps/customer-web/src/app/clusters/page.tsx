"use client";

import React from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { MapPin, Users, Star, ShoppingBag, ArrowRight, Loader2 } from "lucide-react";
import { useClusters } from "@/lib/hooks/useClusters";

const CRAFT_EMOJI: Record<string, string> = {
  "Embroidery": "🪡", "Mirror Work": "🪞", "Tussar Silk": "🧵", "Weaving": "🧵",
  "Pottery": "🏺", "Blue Pottery": "🏺", "Block Printing": "🖨️", "Metalwork": "🔔", "Dhokra": "🔔",
};

const CLUSTER_COLORS = [
  "from-terracotta/20 to-gold/10", "from-maroon/10 to-terracotta/10",
  "from-sky/15 to-leaf-green/10", "from-gold/15 to-terracotta/10", "from-charcoal/10 to-maroon/10",
];

export default function ClustersPage() {
  const { clusters, loading, error } = useClusters();

  return (
    <div className="bg-cream min-h-screen">
      <section className="bg-maroon text-cream py-16 px-4">
        <div className="container-wide text-center">
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-gold text-sm font-medium tracking-widest uppercase mb-3">
            Where Every Thread Has a Home
          </motion.p>
          <motion.h1 initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            className="text-3xl md:text-5xl font-bold font-serif mb-4">Artisan Villages
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            className="text-cream/70 max-w-xl mx-auto text-base">
            Every product is made in one of these village collectives. Meet the communities behind your purchase.
          </motion.p>
          {!loading && clusters.length > 0 && (
            <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-2xl mx-auto">
              {[
                { label: "Village Clusters", value: clusters.length },
                { label: "Active Artisans", value: clusters.reduce((s, c) => s + (c._count?.artisans ?? 0), 0) + "+" },
                { label: "Monthly Orders", value: clusters.reduce((s, c) => s + (c._count?.orders ?? 0), 0) + "+" },
                { label: "Products Listed", value: clusters.reduce((s, c) => s + (c._count?.products ?? 0), 0) + "+" },
              ].map((s) => (
                <div key={s.label} className="text-center">
                  <p className="text-2xl font-bold font-serif text-gold">{s.value}</p>
                  <p className="text-xs text-cream/50 mt-0.5">{s.label}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="container-wide py-14 space-y-10">
        {loading && (
          <div className="flex justify-center py-20">
            <Loader2 className="w-8 h-8 text-terracotta animate-spin" />
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-100 rounded-2xl p-5 text-center">
            <p className="text-red-600 text-sm">{error}</p>
            <p className="text-xs text-warm-gray mt-1">Make sure the API server is running.</p>
          </div>
        )}

        {!loading && clusters.map((cluster, i) => {
          const emoji = CRAFT_EMOJI[cluster.craftType] ?? "🎨";
          const color = CLUSTER_COLORS[i % CLUSTER_COLORS.length];
          const leader = cluster.leaders?.[0]?.user.name;

          return (
            <motion.div key={cluster.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
              className={`rounded-3xl bg-gradient-to-br ${color} border border-beige overflow-hidden`}>
              <div className="p-6 md:p-8 grid md:grid-cols-2 gap-8 items-start">
                {/* Left */}
                <div>
                  <div className="flex items-center gap-3 mb-4">
                    <span className="text-3xl">{emoji}</span>
                    <div>
                      <span className="text-xs bg-maroon/10 text-maroon px-2.5 py-0.5 rounded-full font-medium">{cluster.craftType}</span>
                      <p className="text-xs text-warm-gray mt-0.5 flex items-center gap-1">
                        <MapPin className="w-3 h-3" />{cluster.district}, {cluster.state}
                      </p>
                    </div>
                  </div>
                  <h2 className="text-xl md:text-2xl font-bold font-serif text-maroon mb-3">{cluster.name}</h2>
                  {cluster.description && <p className="text-warm-gray text-sm leading-relaxed mb-5">{cluster.description}</p>}
                  <Link href={`/marketplace?clusterId=${cluster.id}`}
                    className="inline-flex items-center gap-2 bg-maroon text-cream px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-maroon-light transition-colors">
                    <ShoppingBag className="w-4 h-4" />
                    Shop from this village
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                {/* Right */}
                <div className="space-y-4">
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { label: "Artisans", value: cluster._count?.artisans ?? "—" },
                      { label: "Orders", value: cluster._count?.orders ?? "—" },
                      { label: "Products", value: cluster._count?.products ?? "—" },
                    ].map((s) => (
                      <div key={s.label} className="bg-white/60 rounded-2xl p-3 text-center">
                        <p className="text-lg font-bold font-serif text-maroon">{s.value}</p>
                        <p className="text-[10px] text-warm-gray">{s.label}</p>
                      </div>
                    ))}
                  </div>

                  {leader && (
                    <div className="bg-white/70 rounded-2xl p-4 flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-maroon/20 flex items-center justify-center font-bold text-maroon">
                        {leader.charAt(0)}
                      </div>
                      <div>
                        <p className="font-semibold text-charcoal text-sm">{leader}</p>
                        <p className="text-xs text-warm-gray">Village Leader · Verified by PANS Foundation</p>
                      </div>
                      {cluster.trustScore && (
                        <div className="ml-auto flex items-center gap-1">
                          <Star className="w-3.5 h-3.5 fill-gold text-gold" />
                          <span className="text-sm font-bold text-charcoal">{cluster.trustScore}</span>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="bg-leaf-green/10 border border-leaf-green/20 rounded-2xl p-3 text-xs text-leaf-green">
                    ✓ All artisan wages from this cluster are publicly audited. 60–65% of every sale goes directly to the artisans.
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })}

        {!loading && !error && clusters.length === 0 && (
          <div className="text-center py-20 text-warm-gray">
            <p>No clusters found. Seed the database to see village data here.</p>
          </div>
        )}
      </section>
    </div>
  );
}
