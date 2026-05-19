"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { Star, MapPin, ShoppingBag, Loader2, Users } from "lucide-react";
import { artisansApi, type PublicArtisan } from "@/lib/api";
import { useEffect } from "react";

const CRAFT_EMOJI: Record<string, string> = {
  "Embroidery": "🪡", "Mirror Work": "🪞", "Weaving": "🧵", "Pottery": "🏺",
  "Blue Pottery": "🏺", "Block Printing": "🖨️", "Metalwork": "🔔",
};

export default function ArtisansPage() {
  const [artisans, setArtisans] = useState<PublicArtisan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [filter, setFilter] = useState("All");

  useEffect(() => {
    artisansApi.listPublic()
      .then((res) => setArtisans(res.data))
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load artisans"))
      .finally(() => setLoading(false));
  }, []);

  const crafts = ["All", ...Array.from(new Set(artisans.map((a) => a.primaryCraft)))];
  const displayed = filter === "All" ? artisans : artisans.filter((a) => a.primaryCraft === filter);

  return (
    <div className="bg-cream min-h-screen">
      <section className="bg-maroon text-cream py-14 px-4 text-center">
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-gold text-xs tracking-widest uppercase mb-2">The Makers</motion.p>
        <motion.h1 initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="text-3xl md:text-4xl font-bold font-serif mb-3">
          Meet the Artisans
        </motion.h1>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="text-cream/70 max-w-xl mx-auto text-sm">
          Every product you buy has a name and a story behind it.
        </motion.p>
        {!loading && artisans.length > 0 && (
          <div className="mt-6 flex items-center justify-center gap-6">
            <div><p className="text-2xl font-bold font-serif text-gold">{artisans.length}</p><p className="text-xs text-cream/50">Artisans</p></div>
            <div><p className="text-2xl font-bold font-serif text-gold">{artisans.filter(a => a.isAvailable).length}</p><p className="text-xs text-cream/50">Available Now</p></div>
            <div><p className="text-2xl font-bold font-serif text-gold">{artisans.reduce((s, a) => s + a.completedOrders, 0)}</p><p className="text-xs text-cream/50">Orders Completed</p></div>
          </div>
        )}
      </section>

      <section className="container-wide py-10">
        {/* Craft filter */}
        {crafts.length > 1 && (
          <div className="flex gap-2 flex-wrap mb-6">
            {crafts.map((c) => (
              <button key={c} onClick={() => setFilter(c)}
                className={`px-4 py-2 rounded-xl text-xs font-medium transition-colors ${filter === c ? "bg-maroon text-cream" : "bg-white border border-beige text-warm-gray hover:border-terracotta"}`}>
                {c}
              </button>
            ))}
          </div>
        )}

        {loading && <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 text-terracotta animate-spin" /></div>}

        {error && (
          <div className="bg-red-50 border border-red-100 rounded-2xl p-5 text-center">
            <p className="text-red-600 text-sm">{error}</p>
          </div>
        )}

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayed.map((artisan, i) => {
            const emoji = CRAFT_EMOJI[artisan.primaryCraft] ?? "🎨";
            const isSelected = selected === artisan.id;

            return (
              <motion.div key={artisan.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
                className="bg-white rounded-2xl border border-beige overflow-hidden hover:shadow-md transition-shadow cursor-pointer"
                onClick={() => setSelected(isSelected ? null : artisan.id)}>
                {/* Header */}
                <div className="bg-gradient-to-br from-terracotta/15 to-gold/10 p-6 text-center">
                  <div className="text-5xl mb-3">{emoji}</div>
                  <h3 className="font-bold font-serif text-maroon text-lg">{artisan.user.name}</h3>
                  <p className="text-sm text-terracotta">{artisan.primaryCraft}</p>
                  {artisan.cluster && (
                    <p className="text-xs text-warm-gray flex items-center justify-center gap-1 mt-1">
                      <MapPin className="w-3 h-3" />{artisan.cluster.name} · {artisan.cluster.district}
                    </p>
                  )}
                </div>

                <div className="p-4">
                  {/* Stats */}
                  <div className="grid grid-cols-3 gap-2 mb-3">
                    {[
                      { label: "Orders", value: artisan.completedOrders },
                      { label: "Years", value: artisan.yearsExperience },
                      { label: "Skill", value: `${artisan.skillLevel}/5` },
                    ].map((s) => (
                      <div key={s.label} className="text-center bg-beige-light rounded-xl py-2">
                        <p className="font-bold text-charcoal text-sm">{s.value}</p>
                        <p className="text-[10px] text-warm-gray">{s.label}</p>
                      </div>
                    ))}
                  </div>

                  {/* Availability */}
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-1">
                      <Star className="w-3 h-3 fill-gold text-gold" />
                      <span className="text-xs font-medium text-charcoal">{artisan.qualityScore}</span>
                      <span className="text-xs text-warm-gray">quality</span>
                    </div>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${artisan.isAvailable ? "bg-leaf-green/10 text-leaf-green" : "bg-terracotta/10 text-terracotta"}`}>
                      {artisan.isAvailable ? "Available" : "Busy"}
                    </span>
                  </div>

                  {/* Expanded bio */}
                  {isSelected && artisan.bio && (
                    <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-xs text-warm-gray leading-relaxed mb-3 border-t border-beige pt-3">
                      {artisan.bio}
                    </motion.p>
                  )}

                  <Link href="/marketplace" onClick={(e) => e.stopPropagation()}
                    className="w-full flex items-center justify-center gap-1.5 bg-maroon/10 text-maroon text-xs py-2 rounded-xl font-medium hover:bg-maroon/20 transition-colors">
                    <ShoppingBag className="w-3.5 h-3.5" />
                    Shop her work
                  </Link>
                </div>
              </motion.div>
            );
          })}
        </div>

        {!loading && !error && displayed.length === 0 && (
          <div className="text-center py-20">
            <Users className="w-12 h-12 text-beige mx-auto mb-3" />
            <p className="text-warm-gray">No artisans found. Make sure the database is seeded.</p>
          </div>
        )}
      </section>
    </div>
  );
}
