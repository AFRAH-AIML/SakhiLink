"use client";

import React from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { Heart, ShoppingCart } from "lucide-react";
import { useWishlistStore } from "@/store/wishlistStore";
import { useCartStore } from "@/store/cartStore";

const PRODUCT_LOOKUP: Record<string, { name: string; price: number; craft: string; cluster: string; artisan: string }> = {
  "prod-001": { name: "Warli Forest Tote Bag", price: 1499, craft: "Embroidery", cluster: "Nandgaon Embroidery", artisan: "Sunita Waghmare" },
  "prod-002": { name: "Tussar Silk Saree", price: 8500, craft: "Weaving", cluster: "Karigari Weaving", artisan: "Gayatri Mandal" },
  "prod-003": { name: "Blue Pottery Chai Set", price: 1800, craft: "Pottery", cluster: "Mitti Kala", artisan: "Meera Prajapati" },
  "prod-004": { name: "Indigo Block Print Dupatta", price: 2400, craft: "Block Printing", cluster: "Rangoli Block Print", artisan: "Champa Devi" },
  "prod-005": { name: "Dhokra Elephant Figurine", price: 3500, craft: "Metalwork", cluster: "Dhokra Metal Art", artisan: "Sukhi Bai" },
};

export default function WishlistPage() {
  const { items, toggleWishlist } = useWishlistStore();
  const addToCart = useCartStore((s) => s.addItem);

  const handleMoveToCart = (id: string) => {
    const product = PRODUCT_LOOKUP[id];
    if (product) {
      addToCart({ id, name: product.name, price: product.price, artisanName: product.artisan, clusterName: product.cluster });
      toggleWishlist(id);
    }
  };

  return (
    <div className="bg-cream min-h-screen py-10">
      <div className="container-wide max-w-2xl">
        <div className="flex items-center gap-3 mb-8">
          <Heart className="w-6 h-6 text-terracotta fill-terracotta" />
          <h1 className="text-2xl font-bold font-serif text-maroon">My Wishlist</h1>
          {items.length > 0 && <span className="text-sm text-warm-gray">({items.length} saved)</span>}
        </div>

        {items.length === 0 ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-20">
            <Heart className="w-12 h-12 text-beige mx-auto mb-4" />
            <p className="text-warm-gray mb-2">Your wishlist is empty</p>
            <p className="text-sm text-warm-gray/70 mb-6">Tap the ♡ on any product to save it here.</p>
            <Link href="/marketplace" className="bg-maroon text-cream px-6 py-2.5 rounded-xl text-sm font-medium hover:bg-maroon-light transition-colors">
              Explore Products
            </Link>
          </motion.div>
        ) : (
          <div className="space-y-4">
            {items.map((id, i) => {
              const product = PRODUCT_LOOKUP[id];
              return (
                <motion.div key={id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
                  className="bg-white rounded-2xl border border-beige p-4 flex items-center justify-between gap-4">
                  <div className="flex-1">
                    {product ? (
                      <>
                        <Link href={`/product/${id}`} className="font-semibold text-charcoal hover:text-maroon transition-colors text-sm">
                          {product.name}
                        </Link>
                        <p className="text-xs text-warm-gray mt-0.5">{product.craft} · {product.artisan}</p>
                        <p className="font-bold text-maroon mt-1 text-sm">₹{product.price.toLocaleString("en-IN")}</p>
                      </>
                    ) : (
                      <p className="text-sm text-warm-gray">Product ID: {id}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {product && (
                      <button onClick={() => handleMoveToCart(id)}
                        className="flex items-center gap-1.5 bg-terracotta/10 text-terracotta px-3 py-2 rounded-xl text-xs font-medium hover:bg-terracotta/20 transition-colors">
                        <ShoppingCart className="w-3.5 h-3.5" />
                        Add to Cart
                      </button>
                    )}
                    <button onClick={() => toggleWishlist(id)}
                      className="p-2 rounded-xl text-warm-gray hover:text-red-500 hover:bg-red-50 transition-colors" title="Remove">
                      <Heart className="w-4 h-4 fill-current" />
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
