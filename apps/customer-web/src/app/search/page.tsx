"use client";

import React, { useState, useCallback } from "react";
import { motion } from "framer-motion";
import { Search, Loader2, ShoppingCart, Heart } from "lucide-react";
import Link from "next/link";
import { useProducts } from "@/lib/hooks/useProducts";
import { useCartStore } from "@/store/cartStore";
import { useWishlistStore } from "@/store/wishlistStore";
import toast from "react-hot-toast";

export default function SearchPage() {
  const [input, setInput] = useState("");
  const [query, setQuery] = useState("");

  const { products, loading, meta } = useProducts(query ? { search: query, pageSize: 20 } : { pageSize: 0 });
  const { addItem } = useCartStore();
  const { toggleWishlist, isWishlisted } = useWishlistStore();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setQuery(input.trim());
  };

  return (
    <div className="bg-cream min-h-screen py-10">
      <div className="container-wide max-w-2xl">
        <h1 className="text-2xl font-bold font-serif text-maroon mb-6">Search Products</h1>

        <form onSubmit={handleSearch} className="relative mb-8 flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-warm-gray" />
            <input autoFocus type="search" value={input} onChange={(e) => setInput(e.target.value)}
              placeholder="Search embroidery, silk, pottery, tote bags…"
              className="w-full pl-12 pr-4 py-3.5 rounded-2xl border border-beige bg-white text-charcoal focus:outline-none focus:ring-2 focus:ring-terracotta/30 text-base" />
          </div>
          <button type="submit" className="bg-maroon text-cream px-5 rounded-xl font-medium hover:bg-maroon-light transition-colors">
            Search
          </button>
        </form>

        {!query && (
          <div>
            <p className="text-warm-gray text-sm mb-4">Popular searches:</p>
            <div className="flex flex-wrap gap-2">
              {["embroidery", "tussar saree", "blue pottery", "block print", "dhokra", "tote bag", "mirror work", "handmade"].map((s) => (
                <button key={s} onClick={() => { setInput(s); setQuery(s); }}
                  className="text-sm bg-white border border-beige px-3 py-1.5 rounded-xl text-warm-gray hover:border-terracotta hover:text-terracotta transition-colors">
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {loading && query && (
          <div className="flex items-center gap-2 text-warm-gray py-8">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span className="text-sm">Searching…</span>
          </div>
        )}

        {!loading && query && products.length === 0 && (
          <div className="text-center py-12">
            <p className="text-warm-gray">No products found for <strong>"{query}"</strong></p>
            <Link href="/marketplace" className="mt-4 inline-block text-terracotta text-sm hover:underline">Browse all products →</Link>
          </div>
        )}

        {!loading && query && products.length > 0 && (
          <div>
            <p className="text-xs text-warm-gray mb-3">{meta?.total ?? products.length} results for "{query}"</p>
            <div className="space-y-3">
              {products.map((p, i) => (
                <motion.div key={p.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
                  className="flex items-center gap-3 bg-white border border-beige rounded-2xl p-4 hover:border-terracotta/40 transition-colors group">
                  <Link href={`/product/${p.slug}`} className="flex-1 flex gap-3 min-w-0">
                    <div className="w-12 h-12 bg-beige-light rounded-xl flex items-center justify-center text-xl flex-shrink-0">
                      {p.craftType === "Embroidery" ? "🪡" : p.craftType === "Weaving" ? "🧵" : p.craftType === "Pottery" ? "🏺" : "🎨"}
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-charcoal group-hover:text-maroon transition-colors text-sm truncate">{p.name}</p>
                      <p className="text-xs text-warm-gray">{p.craftType} · {p.cluster?.district}, {p.cluster?.state}</p>
                      <p className="font-bold text-maroon text-sm mt-0.5">₹{p.price.toLocaleString("en-IN")}</p>
                    </div>
                  </Link>
                  <div className="flex gap-1.5 flex-shrink-0">
                    <button onClick={() => { toggleWishlist(p.id); }}
                      className={`w-8 h-8 rounded-lg border flex items-center justify-center transition-colors ${isWishlisted(p.id) ? "bg-terracotta text-white border-terracotta" : "border-beige text-warm-gray hover:text-terracotta"}`}>
                      <Heart className={`w-3.5 h-3.5 ${isWishlisted(p.id) ? "fill-current" : ""}`} />
                    </button>
                    <button onClick={() => {
                      addItem({ id: p.id, name: p.name, price: p.price, artisanName: p.artisanName, clusterName: p.cluster?.name });
                      toast.success("Added to cart!");
                    }} className="w-8 h-8 rounded-lg bg-terracotta/10 text-terracotta flex items-center justify-center hover:bg-terracotta/20 transition-colors">
                      <ShoppingCart className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
