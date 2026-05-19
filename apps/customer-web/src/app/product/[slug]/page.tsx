"use client";

import React, { use, useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { ShoppingCart, Heart, Share2, Star, Clock, MapPin, CheckCircle, ChevronLeft } from "lucide-react";
import { useProduct } from "@/lib/hooks/useProducts";
import { useCartStore } from "@/store/cartStore";
import { useWishlistStore } from "@/store/wishlistStore";
import { WageBreakdown, ProductionTimeline } from "@sakhilink/ui";
import toast from "react-hot-toast";

function SkeletonDetail() {
  return (
    <div className="bg-cream min-h-screen py-10 animate-pulse">
      <div className="container-wide grid lg:grid-cols-2 gap-12">
        <div className="aspect-square bg-beige rounded-3xl" />
        <div className="space-y-4">
          <div className="h-8 bg-beige rounded w-2/3" />
          <div className="h-4 bg-beige rounded w-1/3" />
          <div className="h-6 bg-beige rounded w-1/4" />
          <div className="h-20 bg-beige rounded" />
        </div>
      </div>
    </div>
  );
}

export default function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const { product, loading, error } = useProduct(slug);
  const { addItem, items: cartItems } = useCartStore();
  const { toggleWishlist, isWishlisted } = useWishlistStore();
  const [qty, setQty] = useState(1);
  const [activeTab, setActiveTab] = useState<"story" | "craft" | "wage">("story");

  if (loading) return <SkeletonDetail />;

  if (error || !product) {
    return (
      <div className="bg-cream min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-4xl mb-4">🔍</p>
          <p className="font-semibold text-charcoal">{error ?? "Product not found"}</p>
          <Link href="/marketplace" className="mt-4 inline-block text-terracotta hover:underline text-sm">← Back to Marketplace</Link>
        </div>
      </div>
    );
  }

  const inCart = cartItems.some((c) => c.id === product.id);
  const wishlisted = isWishlisted(product.id);
  const primaryImage = product.images?.find((img) => img.isPrimary)?.url;
  const discountPct = product.comparePrice && product.comparePrice > product.price
    ? Math.round(((product.comparePrice - product.price) / product.comparePrice) * 100)
    : null;

  // Build wage breakdown — use API data or compute from price
  const wb = product.wageBreakdown ?? {
    totalAmount: product.price,
    artisanEarnings: Math.round(product.price * 0.60),
    materials: Math.round(product.price * 0.20),
    transport: Math.round(product.price * 0.067),
    leaderFee: Math.round(product.price * 0.067),
    platformFee: Math.round(product.price * 0.067),
    artisanSplits: [{ name: product.artisanName ?? "Artisan", craft: product.craftType, amount: Math.round(product.price * 0.60) }],
  };

  const handleAddToCart = () => {
    addItem({
      id: product.id,
      name: product.name,
      price: product.price,
      quantity: qty,
      artisanName: product.artisanName ?? "Artisan",
      clusterName: product.cluster?.name ?? "",
    });
    toast.success(`${product.name} added to cart!`);
  };

  const handleShare = async () => {
    if (navigator.share) {
      await navigator.share({ title: product.name, url: window.location.href });
    } else {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Link copied!");
    }
  };

  return (
    <div className="bg-cream min-h-screen py-6">
      <div className="container-wide">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-warm-gray mb-6">
          <Link href="/marketplace" className="flex items-center gap-1 hover:text-terracotta transition-colors">
            <ChevronLeft className="w-3 h-3" /> Marketplace
          </Link>
          <span>/</span>
          <span className="text-charcoal">{product.name}</span>
        </div>

        <div className="grid lg:grid-cols-2 gap-10 mb-12">
          {/* Image */}
          <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }}
            className="aspect-square bg-beige-light rounded-3xl overflow-hidden relative">
            {primaryImage ? (
              <img src={primaryImage} alt={product.name} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-9xl">
                {product.craftType === "Embroidery" ? "🪡" : product.craftType === "Weaving" ? "🧵" : product.craftType === "Pottery" ? "🏺" : "🎨"}
              </div>
            )}
            {discountPct && (
              <span className="absolute top-4 left-4 bg-terracotta text-white text-xs px-2.5 py-1 rounded-full font-bold">
                {discountPct}% OFF
              </span>
            )}
            {product.isHandmade && (
              <span className="absolute top-4 right-4 bg-white/90 text-maroon text-[10px] px-2 py-0.5 rounded-full font-medium border border-beige">
                🤲 Handmade
              </span>
            )}
          </motion.div>

          {/* Details */}
          <motion.div initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }} className="space-y-4">
            <div>
              <div className="flex flex-wrap gap-2 mb-2">
                <span className="text-xs bg-terracotta/10 text-terracotta px-2.5 py-0.5 rounded-full font-medium">{product.craftType}</span>
                <span className="text-xs bg-beige text-warm-gray px-2.5 py-0.5 rounded-full">{product.category}</span>
                {product.isFairTrade && <span className="text-xs bg-leaf-green/10 text-leaf-green px-2.5 py-0.5 rounded-full">Fair Trade</span>}
                {product.isWomenLed && <span className="text-xs bg-maroon/10 text-maroon px-2.5 py-0.5 rounded-full">Women-Led</span>}
              </div>
              <h1 className="text-2xl md:text-3xl font-bold font-serif text-maroon">{product.name}</h1>
              {product.cluster && (
                <p className="text-sm text-warm-gray flex items-center gap-1 mt-1">
                  <MapPin className="w-3.5 h-3.5" />
                  {product.cluster.name} · {product.cluster.district}, {product.cluster.state}
                </p>
              )}
            </div>

            {/* Price */}
            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-bold font-serif text-maroon">₹{product.price.toLocaleString("en-IN")}</span>
              {product.comparePrice && product.comparePrice > product.price && (
                <span className="text-warm-gray text-lg line-through">₹{product.comparePrice.toLocaleString("en-IN")}</span>
              )}
            </div>

            {/* Artisan earnings highlight */}
            <div className="bg-leaf-green/10 border border-leaf-green/20 rounded-xl px-4 py-2.5 flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-leaf-green flex-shrink-0" />
              <p className="text-sm text-charcoal">
                <span className="font-semibold text-leaf-green">₹{wb.artisanEarnings.toLocaleString("en-IN")}</span>
                {" "}(60%) goes directly to {product.artisanName ?? "the artisan"}
              </p>
            </div>

            {/* Artisan */}
            {(product.artisanName || product.artisanBio) && (
              <div className="flex items-start gap-3 bg-beige-light rounded-xl p-3">
                <div className="w-10 h-10 rounded-full bg-terracotta/20 flex items-center justify-center font-bold text-terracotta text-sm flex-shrink-0">
                  {(product.artisanName ?? "A").charAt(0)}
                </div>
                <div>
                  <p className="font-medium text-charcoal text-sm">{product.artisanName}</p>
                  <div className="flex gap-2 text-[10px] text-warm-gray mt-0.5">
                    {product.artisanSkill && <span className="flex items-center gap-0.5"><Star className="w-2.5 h-2.5 fill-gold text-gold" /> Skill {product.artisanSkill}/5</span>}
                    {product.artisanYears && <span><Clock className="inline w-2.5 h-2.5 mr-0.5" />{product.artisanYears} years</span>}
                    {product.artisanOrdersCompleted && <span>· {product.artisanOrdersCompleted} orders</span>}
                  </div>
                  {product.artisanBio && <p className="text-xs text-warm-gray mt-1 line-clamp-2">{product.artisanBio}</p>}
                </div>
              </div>
            )}

            {/* Stock */}
            <p className="text-xs text-warm-gray">
              {product.stockQuantity > 0
                ? <span className="text-leaf-green font-medium">✓ In stock ({product.stockQuantity} available)</span>
                : <span className="text-red-500 font-medium">Out of stock — made to order (~14 days)</span>}
            </p>

            {/* Qty + cart */}
            <div className="flex gap-3">
              <div className="flex items-center border border-beige rounded-xl overflow-hidden">
                <button onClick={() => setQty(q => Math.max(1, q - 1))} className="w-9 h-10 text-warm-gray hover:text-maroon hover:bg-beige transition-colors font-bold">−</button>
                <span className="w-10 text-center text-sm font-medium text-charcoal">{qty}</span>
                <button onClick={() => setQty(q => Math.min(product.stockQuantity || 99, q + 1))} className="w-9 h-10 text-warm-gray hover:text-maroon hover:bg-beige transition-colors font-bold">+</button>
              </div>
              <button onClick={handleAddToCart}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl font-medium text-sm transition-colors ${inCart ? "bg-leaf-green text-white" : "bg-maroon text-cream hover:bg-maroon-light"}`}>
                <ShoppingCart className="w-4 h-4" />
                {inCart ? "Added to Cart ✓" : "Add to Cart"}
              </button>
              <button onClick={() => toggleWishlist(product.id)}
                className={`w-11 h-10 rounded-xl border flex items-center justify-center transition-colors ${wishlisted ? "bg-terracotta text-white border-terracotta" : "border-beige text-warm-gray hover:border-terracotta hover:text-terracotta"}`}>
                <Heart className={`w-4 h-4 ${wishlisted ? "fill-current" : ""}`} />
              </button>
              <button onClick={handleShare}
                className="w-11 h-10 rounded-xl border border-beige text-warm-gray flex items-center justify-center hover:border-terracotta hover:text-terracotta transition-colors">
                <Share2 className="w-4 h-4" />
              </button>
            </div>

            {/* Trust pills */}
            <div className="flex flex-wrap gap-2 pt-1">
              {[
                { label: "Blockchain verified", icon: "🔗" },
                { label: `Est. ${product.estimatedHours ?? 8}h handwork`, icon: "⏱️" },
                { label: "Free returns", icon: "↩️" },
              ].map((t) => (
                <span key={t.label} className="text-[10px] bg-beige text-warm-gray px-2.5 py-1 rounded-full">{t.icon} {t.label}</span>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Bottom tabs */}
        <div className="border-b border-beige mb-6">
          <div className="flex gap-0">
            {(["story", "craft", "wage"] as const).map((tab) => (
              <button key={tab} onClick={() => setActiveTab(tab)}
                className={`px-5 py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === tab ? "border-terracotta text-maroon" : "border-transparent text-warm-gray hover:text-charcoal"}`}>
                {tab === "story" ? "Artisan Story" : tab === "craft" ? "Production Journey" : "Wage Breakdown"}
              </button>
            ))}
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2">
            {activeTab === "story" && (
              <div className="prose prose-sm max-w-none text-warm-gray leading-relaxed space-y-4">
                <p>{product.description}</p>
                {product.story && <p className="italic border-l-4 border-terracotta pl-4 text-charcoal/80">{product.story}</p>}
                {product.materials?.length > 0 && (
                  <div>
                    <p className="font-semibold text-charcoal not-italic mb-2">Materials</p>
                    <div className="flex flex-wrap gap-2">
                      {product.materials.map((m) => (
                        <span key={m} className="text-xs bg-beige text-warm-gray px-2.5 py-1 rounded-full">{m}</span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
            {activeTab === "craft" && product.productionTimeline && (
              <ProductionTimeline steps={product.productionTimeline} />
            )}
            {activeTab === "craft" && !product.productionTimeline && (
              <p className="text-warm-gray text-sm">Production timeline is created when your order is placed.</p>
            )}
            {activeTab === "wage" && <WageBreakdown {...wb} />}
          </div>

          <div className="space-y-4">
            <div className="bg-white rounded-2xl border border-beige p-5">
              <p className="font-semibold text-charcoal text-sm mb-3">Why buy from SakhiLink?</p>
              {["100% handmade, no factories", "60%+ goes to the artisan", "Fully transparent wage breakdown", "Photographed at every production stage", "Supports rural women's livelihoods"].map((r) => (
                <p key={r} className="text-xs text-warm-gray flex items-start gap-2 mb-1.5">
                  <span className="text-leaf-green mt-0.5">✓</span> {r}
                </p>
              ))}
            </div>
            {inCart && (
              <Link href="/cart" className="block w-full text-center bg-terracotta/10 text-terracotta py-3 rounded-xl text-sm font-medium hover:bg-terracotta/20 transition-colors">
                View Cart & Checkout →
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
