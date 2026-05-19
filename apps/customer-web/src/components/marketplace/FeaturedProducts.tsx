"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, ShoppingCart, Heart, Loader2 } from "lucide-react";
import { useProducts } from "@/lib/hooks/useProducts";
import { useCartStore } from "@/store/cartStore";
import { useWishlistStore } from "@/store/wishlistStore";
import toast from "react-hot-toast";

const CRAFT_EMOJI: Record<string, string> = {
  "Embroidery": "🪡", "Mirror Work": "🪞", "Weaving": "🧵",
  "Pottery": "🏺", "Block Printing": "🖨️", "Metalwork": "🔔",
};

export function FeaturedProducts() {
  const { products, loading } = useProducts({ isFeatured: true, pageSize: 6 });
  const { addItem } = useCartStore();
  const { toggleWishlist, isWishlisted } = useWishlistStore();

  return (
    <section className="py-16 bg-cream">
      <div className="container-wide">
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="text-terracotta text-xs font-medium tracking-widest uppercase mb-1">Handpicked for You</p>
            <h2 className="text-2xl md:text-3xl font-bold font-serif text-maroon">Featured Products</h2>
          </div>
          <Link href="/marketplace" className="hidden sm:flex items-center gap-1.5 text-sm text-warm-gray hover:text-terracotta transition-colors">
            View all <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading && (
          <div className="flex justify-center py-12">
            <Loader2 className="w-8 h-8 text-terracotta animate-spin" />
          </div>
        )}

        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
          {products.map((product, i) => {
            const primaryImage = product.images?.find((img) => img.isPrimary)?.url;
            const wishlisted = isWishlisted(product.id);

            return (
              <motion.div key={product.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
                className="bg-white rounded-2xl border border-beige overflow-hidden group hover:shadow-md transition-shadow">
                <Link href={`/product/${product.slug}`} className="block aspect-square bg-beige-light relative overflow-hidden">
                  {primaryImage ? (
                    <img src={primaryImage} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-6xl">
                      {CRAFT_EMOJI[product.craftType] ?? "🎨"}
                    </div>
                  )}
                  <button
                    onClick={(e) => { e.preventDefault(); toggleWishlist(product.id); }}
                    className={`absolute top-2 right-2 w-7 h-7 rounded-full flex items-center justify-center transition-colors ${wishlisted ? "bg-terracotta text-white" : "bg-white/80 text-warm-gray hover:text-terracotta"}`}>
                    <Heart className={`w-3.5 h-3.5 ${wishlisted ? "fill-current" : ""}`} />
                  </button>
                </Link>
                <div className="p-3">
                  <Link href={`/product/${product.slug}`}>
                    <p className="font-medium text-charcoal text-sm line-clamp-2 hover:text-maroon transition-colors">{product.name}</p>
                  </Link>
                  <p className="text-xs text-warm-gray mt-0.5">{product.craftType} · {product.cluster?.district}</p>
                  <div className="flex items-center justify-between mt-2">
                    <div>
                      <span className="font-bold text-maroon text-sm">₹{product.price.toLocaleString("en-IN")}</span>
                      {product.comparePrice && product.comparePrice > product.price && (
                        <span className="text-warm-gray/60 text-xs line-through ml-1">₹{product.comparePrice.toLocaleString("en-IN")}</span>
                      )}
                    </div>
                    <button onClick={() => {
                      addItem({ id: product.id, name: product.name, price: product.price, artisanName: product.artisanName, clusterName: product.cluster?.name });
                      toast.success("Added to cart!");
                    }} className="flex items-center gap-1 bg-terracotta/10 text-terracotta text-[10px] px-2.5 py-1.5 rounded-lg hover:bg-terracotta/20 transition-colors font-medium">
                      <ShoppingCart className="w-3 h-3" /> Add
                    </button>
                  </div>
                  <p className="text-[10px] text-leaf-green mt-1">
                    ✓ ₹{Math.round(product.price * 0.6).toLocaleString("en-IN")} to artisan
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>

        <div className="sm:hidden mt-6 text-center">
          <Link href="/marketplace" className="inline-flex items-center gap-1.5 text-sm text-terracotta font-medium hover:underline">
            View all products <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
