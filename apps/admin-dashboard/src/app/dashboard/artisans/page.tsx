"use client";

import React, { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { Search, Star, Smartphone, MessageSquare, Loader2, RefreshCw } from "lucide-react";
import { adminApi, adminAuthApi, saveTokens, hasToken } from "@/lib/api";
import toast, { Toaster } from "react-hot-toast";

export default function ArtisansPage() {
  const [artisans, setArtisans] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const fetchArtisans = useCallback(async () => {
    setLoading(true);
    try {
      if (!hasToken()) {
        const res = await adminAuthApi.devLogin();
        if (res.success) saveTokens(res.data.tokens.accessToken, res.data.tokens.refreshToken);
      }
      const res = await adminApi.artisans();
      if (res.success) setArtisans(res.data || []);
    } catch (e: any) {
      toast.error(e.message || "Failed to load artisans");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchArtisans(); }, [fetchArtisans]);

  const filtered = artisans.filter((a) => {
    const name = a.user?.name || "";
    const cluster = a.cluster?.name || "";
    const craft = a.primaryCraft || "";
    const matchSearch = !search ||
      name.toLowerCase().includes(search.toLowerCase()) ||
      cluster.toLowerCase().includes(search.toLowerCase()) ||
      craft.toLowerCase().includes(search.toLowerCase());
    if (filter === "available") return matchSearch && a.isAvailable;
    if (filter === "busy")      return matchSearch && !a.isAvailable;
    if (filter === "no-phone")  return matchSearch && !a.user?.phone;
    return matchSearch;
  });

  return (
    <div className="space-y-5">
      <Toaster position="top-right" />
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold font-serif text-maroon">Artisans</h1>
          <p className="text-warm-gray text-sm mt-1">{artisans.length} artisans across all village clusters</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="bg-leaf-green/10 text-leaf-green px-3 py-1.5 rounded-full text-xs font-medium">
            {artisans.filter((a) => a.isAvailable).length} available
          </span>
          <span className="bg-terracotta/10 text-terracotta px-3 py-1.5 rounded-full text-xs font-medium">
            {artisans.filter((a) => !a.isAvailable).length} busy
          </span>
          <button onClick={fetchArtisans} className="p-2 rounded-xl border border-beige text-warm-gray hover:bg-beige transition-colors">
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-warm-gray" />
          <input type="search" placeholder="Search artisan, cluster, craft…" value={search} onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-beige bg-white text-sm focus:outline-none focus:ring-2 focus:ring-terracotta/30" />
        </div>
        {["all", "available", "busy", "no-phone"].map((f) => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-xl text-xs font-medium transition-colors border ${filter === f ? "bg-maroon text-cream border-maroon" : "border-beige text-warm-gray hover:border-terracotta"}`}>
            {f === "all" ? "All" : f === "no-phone" ? "No Smartphone" : f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><Loader2 className="w-6 h-6 animate-spin text-maroon" /></div>
      ) : (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.length === 0 ? (
            <div className="col-span-3 py-12 text-center text-warm-gray text-sm">No artisans match your search.</div>
          ) : filtered.map((artisan, i) => {
            const name = artisan.user?.name || "Artisan";
            const craft = artisan.primaryCraft?.replace(/_/g, " ") || "Craft";
            const cluster = artisan.cluster?.name || "Unknown cluster";
            const district = artisan.cluster?.district || "";
            const quality = artisan.qualityRating ?? 4.5;
            const orders = artisan.totalOrdersCompleted ?? 0;
            const earnings = artisan.totalEarnings ?? 0;
            const hasPhone = !!artisan.user?.phone;
            return (
              <motion.div key={artisan.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                className="bg-white rounded-2xl border border-beige p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-terracotta/15 flex items-center justify-center font-bold text-terracotta">
                      {name.charAt(0)}
                    </div>
                    <div>
                      <p className="font-semibold text-charcoal text-sm">{name}</p>
                      <p className="text-xs text-terracotta">{craft}</p>
                      <p className="text-xs text-warm-gray">{cluster}{district ? ` · ${district}` : ""}</p>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${artisan.isAvailable ? "bg-leaf-green/10 text-leaf-green" : "bg-terracotta/10 text-terracotta"}`}>
                      {artisan.isAvailable ? "Available" : `${artisan.currentWorkload ?? 1} task${(artisan.currentWorkload ?? 1) !== 1 ? "s" : ""}`}
                    </span>
                    <div title={hasPhone ? "Has smartphone" : "Uses voice/SMS"}>
                      {hasPhone ? <Smartphone className="w-3.5 h-3.5 text-leaf-green/70" /> : <MessageSquare className="w-3.5 h-3.5 text-warm-gray/60" />}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 mb-3">
                  {[
                    { label: "Orders", value: orders },
                    { label: "Skill",  value: `${artisan.skillLevel ?? 3}/5` },
                    { label: "Rating", value: quality.toFixed(1) },
                  ].map((s) => (
                    <div key={s.label} className="text-center py-1.5 bg-beige-light rounded-lg">
                      <p className="font-bold text-charcoal text-sm">{s.value}</p>
                      <p className="text-[10px] text-warm-gray">{s.label}</p>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between text-xs border-t border-beige pt-3">
                  <div className="flex items-center gap-1">
                    <Star className="w-3 h-3 fill-gold text-gold" />
                    <span className="font-medium text-charcoal">{quality.toFixed(1)}</span>
                    <span className="text-warm-gray">quality score</span>
                  </div>
                  <div className="font-bold text-maroon">
                    {earnings > 0 ? `₹${(earnings / 1000).toFixed(1)}k earned` : "New artisan"}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
