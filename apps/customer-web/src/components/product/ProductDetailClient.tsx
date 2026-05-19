"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { ShoppingCart, Heart, Share2, Clock, Star, MapPin, ChevronDown } from "lucide-react";
import { TrustBadge, WageBreakdown, ProductionTimeline } from "@sakhilink/ui";
import { useCartStore } from "@/store/cartStore";
import { useWishlistStore } from "@/store/wishlistStore";
import toast from "react-hot-toast";
import { cn } from "@sakhilink/ui";

interface ProductDetailProps {
  product: {
    id: string;
    name: string;
    price: number;
    comparePrice?: number;
    description: string;
    story: string;
    craftType: string;
    category: string;
    clusterName: string;
    clusterDistrict: string;
    clusterState: string;
    artisanName: string;
    artisanBio: string;
    artisanSkill: number;
    artisanYears: number;
    artisanOrdersCompleted: number;
    estimatedHours: number;
    materials: string[];
    isHandmade: boolean;
    isWomenLed: boolean;
    isFairTrade: boolean;
    stockQuantity: number;
    wageBreakdown: {
      totalAmount: number;
      materials: number;
      transport: number;
      leaderFee: number;
      platformFee: number;
      artisanEarnings: number;
      artisanSplits: Array<{ name: string; craft: string; amount: number }>;
    };
    productionTimeline: Array<{
      stage: string;
      label: string;
      completed: boolean;
      current?: boolean;
      timestamp?: string;
      notes?: string;
    }>;
  };
}

type Tab = "story" | "wage" | "journey" | "details";

export function ProductDetailClient({ product }: ProductDetailProps) {
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<Tab>("story");
  const addToCart = useCartStore((s) => s.addItem);
  const { toggleWishlist, isWishlisted } = useWishlistStore();
  const wishlisted = isWishlisted(product.id);

  const discount = product.comparePrice
    ? Math.round(((product.comparePrice - product.price) / product.comparePrice) * 100)
    : null;

  const handleAddToCart = () => {
    addToCart({
      productId: product.id,
      name: product.name,
      price: product.price,
      quantity,
    });
    toast.success(`${product.name} added to cart 🛍`);
  };

  const TABS: { id: Tab; label: string }[] = [
    { id: "story", label: "Artisan Story" },
    { id: "wage", label: "Wage Breakdown" },
    { id: "journey", label: "Production Journey" },
    { id: "details", label: "Product Details" },
  ];

  return (
    <div className="bg-cream min-h-screen">
      <div className="container-wide py-8 md:py-12">
        {/* Breadcrumb */}
        <nav className="text-xs text-warm-gray mb-6 flex items-center gap-1.5">
          <a href="/" className="hover:text-terracotta transition-colors">Home</a>
          <span>/</span>
          <a href="/marketplace" className="hover:text-terracotta transition-colors">Shop</a>
          <span>/</span>
          <span className="text-charcoal">{product.category}</span>
          <span>/</span>
          <span className="text-charcoal font-medium truncate">{product.name}</span>
        </nav>

        <div className="grid md:grid-cols-2 gap-10 lg:gap-16">
          {/* Left — Product image */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="rounded-3xl overflow-hidden bg-gradient-to-br from-beige to-beige-dark h-80 md:h-[520px] flex items-center justify-center relative shadow-warm">
              <span className="text-9xl opacity-30" aria-hidden="true">
                🧵
              </span>
              <div className="absolute top-4 left-4 flex flex-col gap-2">
                {product.isHandmade && <TrustBadge type="handmade" />}
                {product.isWomenLed && <TrustBadge type="women-led" />}
                {product.isFairTrade && <TrustBadge type="fair-wage" />}
              </div>
            </div>
          </motion.div>

          {/* Right — Product info */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="flex flex-col"
          >
            {/* Craft tag */}
            <span className="text-sm font-medium text-terracotta uppercase tracking-wide">
              {product.craftType} · {product.clusterName}
            </span>

            {/* Title */}
            <h1 className="mt-2 text-2xl md:text-3xl font-bold font-serif text-maroon">
              {product.name}
            </h1>

            {/* Location */}
            <p className="mt-1.5 text-sm text-warm-gray flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5" />
              {product.clusterDistrict}, {product.clusterState}
            </p>

            {/* Artisan */}
            <div className="mt-3 flex items-center gap-3 py-3 border-y border-beige">
              <div className="w-10 h-10 rounded-full bg-terracotta/20 flex items-center justify-center text-sm font-bold text-terracotta">
                {product.artisanName.charAt(0)}
              </div>
              <div>
                <p className="text-sm font-medium text-charcoal">
                  Made by {product.artisanName}
                </p>
                <p className="text-xs text-warm-gray">
                  {product.artisanYears} years · {product.artisanOrdersCompleted} orders completed
                </p>
              </div>
              <div className="ml-auto flex gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={cn(
                      "w-3.5 h-3.5",
                      i < product.artisanSkill
                        ? "fill-gold text-gold"
                        : "text-beige fill-beige"
                    )}
                  />
                ))}
              </div>
            </div>

            {/* Handcrafted time */}
            <div className="mt-3 flex items-center gap-2 text-sm text-warm-gray">
              <Clock className="w-4 h-4 text-terracotta" />
              <span>~{product.estimatedHours} hours to handcraft this piece</span>
            </div>

            {/* Price */}
            <div className="mt-4 flex items-baseline gap-3">
              <span className="text-3xl font-bold text-maroon">
                ₹{product.price.toLocaleString("en-IN")}
              </span>
              {product.comparePrice && (
                <span className="text-lg text-warm-gray line-through">
                  ₹{product.comparePrice.toLocaleString("en-IN")}
                </span>
              )}
              {discount && (
                <span className="text-sm font-medium text-terracotta bg-terracotta/10 px-2 py-0.5 rounded-full">
                  {discount}% off
                </span>
              )}
            </div>

            {/* Wage micro-preview */}
            <div className="mt-3 bg-gold/10 border border-gold/20 rounded-xl px-4 py-3 text-sm">
              <span className="text-gold-dark font-medium">
                ₹{product.wageBreakdown.artisanEarnings.toLocaleString("en-IN")} goes directly to the artisan
              </span>
              <span className="text-warm-gray ml-1">
                ({Math.round((product.wageBreakdown.artisanEarnings / product.price) * 100)}% of your payment)
              </span>
            </div>

            {/* Stock */}
            {product.stockQuantity <= 5 && (
              <p className="mt-2 text-xs text-red-600 font-medium">
                Only {product.stockQuantity} left in stock
              </p>
            )}

            {/* Quantity */}
            <div className="mt-5 flex items-center gap-4">
              <span className="text-sm font-medium text-charcoal">Quantity</span>
              <div className="flex items-center border border-beige rounded-xl overflow-hidden">
                <button
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="px-4 py-2 hover:bg-beige transition-colors text-charcoal font-medium"
                  aria-label="Decrease quantity"
                >
                  −
                </button>
                <span className="px-4 py-2 text-sm font-medium text-charcoal border-x border-beige min-w-[3rem] text-center">
                  {quantity}
                </span>
                <button
                  onClick={() => setQuantity((q) => Math.min(product.stockQuantity, q + 1))}
                  className="px-4 py-2 hover:bg-beige transition-colors text-charcoal font-medium"
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>
            </div>

            {/* Actions */}
            <div className="mt-5 flex gap-3">
              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={handleAddToCart}
                className="flex-1 flex items-center justify-center gap-2 bg-maroon text-cream py-3.5 rounded-xl font-medium hover:bg-maroon-light transition-colors shadow-sm hover:shadow-md"
              >
                <ShoppingCart className="w-4 h-4" />
                Add to Cart
              </motion.button>
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={() => {
                  toggleWishlist(product.id);
                  toast(wishlisted ? "Removed from wishlist" : "Saved to wishlist", {
                    icon: wishlisted ? "💔" : "❤️",
                  });
                }}
                className={cn(
                  "w-12 h-12 rounded-xl border-2 flex items-center justify-center transition-all",
                  wishlisted
                    ? "border-terracotta bg-terracotta/10 text-terracotta"
                    : "border-beige text-warm-gray hover:border-terracotta hover:text-terracotta"
                )}
                aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
              >
                <Heart className={cn("w-5 h-5", wishlisted && "fill-terracotta")} />
              </motion.button>
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={() => {
                  navigator.share?.({
                    title: product.name,
                    text: `Check out this handmade ${product.craftType} by ${product.artisanName} on SakhiLink`,
                  });
                }}
                className="w-12 h-12 rounded-xl border-2 border-beige text-warm-gray hover:border-terracotta hover:text-terracotta flex items-center justify-center transition-all"
                aria-label="Share product"
              >
                <Share2 className="w-5 h-5" />
              </motion.button>
            </div>

            {/* Trust badges row */}
            <div className="mt-5 flex flex-wrap gap-2">
              <TrustBadge type="handmade" size="sm" />
              <TrustBadge type="women-led" size="sm" />
              <TrustBadge type="fair-wage" size="sm" />
              <TrustBadge type="verified" size="sm" />
            </div>
          </motion.div>
        </div>

        {/* Detail tabs */}
        <div className="mt-12">
          {/* Tab buttons */}
          <div className="flex gap-1 bg-beige rounded-2xl p-1 w-full overflow-x-auto">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "flex-1 py-2.5 px-4 rounded-xl text-sm font-medium transition-all whitespace-nowrap",
                  activeTab === tab.id
                    ? "bg-white text-maroon shadow-sm"
                    : "text-warm-gray hover:text-charcoal"
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab content */}
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="mt-6"
          >
            {activeTab === "story" && (
              <div className="grid md:grid-cols-2 gap-8">
                <div>
                  <h3 className="font-semibold text-charcoal text-lg mb-3">Product Story</h3>
                  <p className="text-warm-gray leading-relaxed">{product.story}</p>
                  <div className="mt-4 p-4 bg-beige-light rounded-xl">
                    <p className="text-xs text-warm-gray italic">
                      "Slight variations in thread placement, color shade, and sizing are natural 
                      marks of authentic handmade craft — not defects. Each piece is uniquely yours."
                    </p>
                  </div>
                </div>
                <div>
                  <h3 className="font-semibold text-charcoal text-lg mb-3">
                    About {product.artisanName}
                  </h3>
                  <p className="text-warm-gray leading-relaxed">{product.artisanBio}</p>
                  <div className="mt-4 grid grid-cols-3 gap-3">
                    {[
                      { value: `${product.artisanYears}yrs`, label: "Experience" },
                      { value: `${product.artisanOrdersCompleted}`, label: "Orders Done" },
                      { value: product.clusterDistrict, label: "Village" },
                    ].map((stat) => (
                      <div key={stat.label} className="text-center p-3 bg-white rounded-xl border border-beige">
                        <p className="font-bold text-maroon text-sm">{stat.value}</p>
                        <p className="text-xs text-warm-gray">{stat.label}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === "wage" && (
              <div className="max-w-xl">
                <WageBreakdown
                  totalAmount={product.wageBreakdown.totalAmount}
                  materials={product.wageBreakdown.materials}
                  transport={product.wageBreakdown.transport}
                  leaderFee={product.wageBreakdown.leaderFee}
                  platformFee={product.wageBreakdown.platformFee}
                  artisanEarnings={product.wageBreakdown.artisanEarnings}
                  artisanSplits={product.wageBreakdown.artisanSplits}
                />
              </div>
            )}

            {activeTab === "journey" && (
              <div className="max-w-md">
                <p className="text-sm text-warm-gray mb-6">
                  This is the complete production journey for this product type — tracked from
                  assignment to your doorstep.
                </p>
                <ProductionTimeline steps={product.productionTimeline} />
              </div>
            )}

            {activeTab === "details" && (
              <div className="grid md:grid-cols-2 gap-8">
                <div>
                  <h3 className="font-semibold text-charcoal text-lg mb-4">Product Details</h3>
                  <table className="w-full text-sm">
                    <tbody className="divide-y divide-beige">
                      {[
                        { label: "Craft Type", value: product.craftType },
                        { label: "Materials", value: product.materials.join(", ") },
                        { label: "Cluster", value: product.clusterName },
                        { label: "Origin", value: `${product.clusterDistrict}, ${product.clusterState}` },
                        { label: "Production Time", value: `~${product.estimatedHours} hours` },
                        { label: "In Stock", value: `${product.stockQuantity} units` },
                      ].map((row) => (
                        <tr key={row.label}>
                          <td className="py-2.5 text-warm-gray w-40">{row.label}</td>
                          <td className="py-2.5 text-charcoal font-medium">{row.value}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div>
                  <h3 className="font-semibold text-charcoal text-lg mb-4">About This Craft</h3>
                  <p className="text-warm-gray text-sm leading-relaxed">
                    {product.craftType} is a traditional craft that has been practiced for generations 
                    in {product.clusterDistrict}. The {product.clusterName} is certified by PANS 
                    Foundation for authentic handmade production and fair trade practices.
                  </p>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
