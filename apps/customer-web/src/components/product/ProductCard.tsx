"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Heart, Clock, Star } from "lucide-react";
import { motion } from "framer-motion";
import { useCartStore } from "@/store/cartStore";
import { useWishlistStore } from "@/store/wishlistStore";
import { cn } from "@sakhilink/ui";
import toast from "react-hot-toast";

interface ProductCardProps {
  product: {
    id: string;
    name: string;
    slug: string;
    price: number;
    comparePrice?: number | null;
    craftType: string;
    clusterName: string;
    village: string;
    artisanName: string;
    estimatedHours: number;
    isHandmade: boolean;
    isWomenLed: boolean;
    isFairTrade: boolean;
    imageUrl?: string | null;
    imageEmoji?: string;
  };
}

export function ProductCard({ product }: ProductCardProps) {
  const [imgLoaded, setImgLoaded] = useState(false);
  const addToCart = useCartStore((s) => s.addItem);
  const { toggleWishlist, isWishlisted } = useWishlistStore();
  const wishlisted = isWishlisted(product.id);

  const discount = product.comparePrice
    ? Math.round(((product.comparePrice - product.price) / product.comparePrice) * 100)
    : null;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    addToCart({ productId: product.id, name: product.name, price: product.price, quantity: 1 });
    toast.success(`${product.name} added to cart`);
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    toggleWishlist(product.id);
    toast(wishlisted ? "Removed from wishlist" : "Added to wishlist", {
      icon: wishlisted ? "💔" : "❤️",
    });
  };

  return (
    <Link href={`/product/${product.slug}`} className="block group">
      <article className="product-card h-full flex flex-col">
        {/* Image */}
        <div className="relative h-56 bg-gradient-to-br from-beige to-beige-dark overflow-hidden">
          {product.imageUrl ? (
            <img
              src={product.imageUrl}
              alt={product.name}
              onLoad={() => setImgLoaded(true)}
              className={cn(
                "w-full h-full object-cover transition-transform duration-500 group-hover:scale-105",
                !imgLoaded && "opacity-0"
              )}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <span
                className="text-6xl opacity-50 group-hover:scale-110 transition-transform duration-300"
                aria-hidden="true"
              >
                {product.imageEmoji || "🎨"}
              </span>
            </div>
          )}

          {/* Badges overlay */}
          <div className="absolute top-3 left-3 flex flex-col gap-1.5">
            {discount && (
              <span className="bg-terracotta text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                {discount}% off
              </span>
            )}
            {product.isHandmade && (
              <span className="bg-maroon/80 text-cream text-[10px] font-medium px-2 py-0.5 rounded-full backdrop-blur-sm">
                🤲 Handmade
              </span>
            )}
          </div>

          {/* Wishlist button */}
          <motion.button
            whileTap={{ scale: 0.85 }}
            onClick={handleWishlist}
            className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/80 backdrop-blur-sm flex items-center justify-center hover:bg-white transition-colors shadow-sm"
            aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
          >
            <Heart
              className={cn(
                "w-4 h-4 transition-colors",
                wishlisted ? "fill-terracotta text-terracotta" : "text-warm-gray"
              )}
            />
          </motion.button>
        </div>

        {/* Content */}
        <div className="flex flex-col flex-1 p-4">
          {/* Craft + cluster */}
          <div className="flex items-center gap-1.5 mb-1">
            <span className="text-[10px] font-medium text-terracotta uppercase tracking-wide">
              {product.craftType}
            </span>
            <span className="text-warm-gray/40">·</span>
            <span className="text-[10px] text-warm-gray truncate">{product.clusterName}</span>
          </div>

          {/* Product name */}
          <h3 className="font-semibold text-charcoal text-sm leading-snug group-hover:text-maroon transition-colors line-clamp-2">
            {product.name}
          </h3>

          {/* Artisan + village */}
          <p className="mt-1 text-xs text-warm-gray">
            By <span className="text-charcoal font-medium">{product.artisanName}</span>
          </p>
          <p className="text-[10px] text-warm-gray/70">📍 {product.village}</p>

          {/* Hours indicator */}
          <div className="mt-2 flex items-center gap-1 text-[10px] text-warm-gray">
            <Clock className="w-3 h-3" />
            <span>~{product.estimatedHours}h to handcraft</span>
          </div>

          {/* Fair wage badge */}
          {product.isFairTrade && (
            <div className="mt-2 flex items-center gap-1 text-[10px] text-leaf-green font-medium">
              <Star className="w-3 h-3 fill-leaf-green" />
              Fair Wage Verified
            </div>
          )}

          {/* Price + CTA */}
          <div className="mt-auto pt-4 flex items-center justify-between gap-2">
            <div>
              <span className="text-lg font-bold text-maroon">
                ₹{product.price.toLocaleString("en-IN")}
              </span>
              {product.comparePrice && (
                <span className="ml-2 text-xs text-warm-gray line-through">
                  ₹{product.comparePrice.toLocaleString("en-IN")}
                </span>
              )}
            </div>
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={handleAddToCart}
              className="bg-maroon text-cream text-xs font-medium px-4 py-2 rounded-xl hover:bg-maroon-light transition-colors"
            >
              Add to Cart
            </motion.button>
          </div>
        </div>
      </article>
    </Link>
  );
}
