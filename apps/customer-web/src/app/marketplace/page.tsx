"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useSearchParams, useRouter } from "next/navigation";
import { Search, SlidersHorizontal, X, ChevronLeft, ChevronRight, ShoppingCart, Heart } from "lucide-react";
import { useProducts } from "@/lib/hooks/useProducts";
import { useCartStore } from "@/store/cartStore";
import { useWishlistStore } from "@/store/wishlistStore";
import type { ProductQuery } from "@/lib/api";
import Link from "next/link";
import toast from "react-hot-toast";

const CATEGORIES = ["All", "Clothing & Sarees", "Bags & Accessories", "Home & Living", "Art & Sculpture", "Jewellery"];
const CRAFTS = ["All", "Embroidery", "Weaving", "Pottery", "Block Printing", "Metalwork", "Mirror Work"];
const SORT_OPTIONS = [
  { label: "Newest", value: "createdAt:desc" },
  { label: "Price: Low to High", value: "price:asc" },
  { label: "Price: High to Low", value: "price:desc" },
  { label: "Most Popular", value: "stockQuantity:asc" },
];

function ProductSkeleton() {
  return (
    <div className="bg-white rounded-2xl border border-beige overflow-hidden animate-pulse">
      <div className="aspect-square bg-beige" />
      <div className="p-4 space-y-2">
        <div className="h-4 bg-beige rounded w-3/4" />
        <div className="h-3 bg-beige rounded w-1/2" />
        <div className="h-5 bg-beige rounded w-1/3 mt-3" />
      </div>
    </div>
  );
}

export default function MarketplacePage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [search, setSearch] = useState(searchParams.get("search") ?? "");
  const [searchInput, setSearchInput] = useState(searchParams.get("search") ?? "");
  const [category, setCategory] = useState(searchParams.get("category") ?? "All");
  const [craft, setCraft] = useState(searchParams.get("craft") ?? "All");
  const [sort, setSort] = useState("createdAt:desc");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [page, setPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);

  const [sortBy, sortOrder] = sort.split(":") as [string, "asc" | "desc"];

  const query: ProductQuery = {
    page,
    pageSize: 12,
    ...(search && { search }),
    ...(category !== "All" && { category }),
    ...(craft !== "All" && { craftType: craft }),
    ...(minPrice && { minPrice: Number(minPrice) }),
    ...(maxPrice && { maxPrice: Number(maxPrice) }),
    sortBy,
    sortOrder,
  };

  const { products, meta, loading, error } = useProducts(query);
  const { addItem, items: cartItems } = useCartStore();
  const { toggleWishlist, isWishlisted } = useWishlistStore();

  // Sync URL params
  useEffect(() => {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (category !== "All") params.set("category", category);
    if (craft !== "All") params.set("craft", craft);
    if (page > 1) params.set("page", String(page));
    router.replace(`/marketplace?${params.toString()}`, { scroll: false });
  }, [search, category, craft, page, router]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearch(searchInput);
    setPage(1);
  };

  const handleAddToCart = (product: { id: string; name: string; price: number; artisanName?: string; cluster?: { name: string } }) => {
    addItem({
      id: product.id,
      name: product.name,
      price: product.price,
      artisanName: product.artisanName ?? "Artisan",
      clusterName: product.cluster?.name ?? "",
    });
    toast.success(`${product.name} added to cart!`);
  };

  const clearFilters = () => {
    setSearch(""); setSearchInput(""); setCraft("All"); setCategory("All");
    setMinPrice(""); setMaxPrice(""); setPage(1);
  };

  const hasActiveFilters = search || category !== "All" || craft !== "All" || minPrice || maxPrice;

  return (
    <div className="bg-cream min-h-screen">
      {/* Header */}
      <div className="bg-maroon text-cream py-10 px-4">
        <div className="container-wide">
          <h1 className="text-2xl md:text-3xl font-bold font-serif mb-1">Artisan Marketplace</h1>
          <p className="text-cream/60 text-sm">
            {meta ? `${meta.total} handmade products from ${meta.total > 0 ? "village artisans" : "—"}` : "Loading…"}
          </p>

          {/* Search bar */}
          <form onSubmit={handleSearch} className="mt-5 flex gap-2 max-w-xl">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-cream/50" />
              <input
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search products, crafts, villages…"
                className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-white/10 border border-cream/20 text-cream placeholder:text-cream/40 focus:outline-none focus:bg-white/20 text-sm"
              />
            </div>
            <button type="submit" className="bg-gold text-charcoal px-4 py-2.5 rounded-xl font-medium text-sm hover:bg-gold-light transition-colors">
              Search
            </button>
          </form>
        </div>
      </div>

      <div className="container-wide py-6">
        {/* Category pills */}
        <div className="flex gap-2 overflow-x-auto pb-2 mb-4 scrollbar-hide">
          {CATEGORIES.map((c) => (
            <button key={c} onClick={() => { setCategory(c); setPage(1); }}
              className={`flex-shrink-0 px-4 py-2 rounded-xl text-xs font-medium transition-colors ${category === c ? "bg-maroon text-cream" : "bg-white border border-beige text-warm-gray hover:border-terracotta"}`}>
              {c}
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between mb-4 gap-3 flex-wrap">
          <div className="flex gap-2">
            <button onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-beige bg-white text-sm text-warm-gray hover:border-terracotta transition-colors">
              <SlidersHorizontal className="w-4 h-4" />
              Filters
              {hasActiveFilters && <span className="w-2 h-2 rounded-full bg-terracotta" />}
            </button>
            {hasActiveFilters && (
              <button onClick={clearFilters} className="flex items-center gap-1 px-3 py-2 rounded-xl text-xs text-terracotta border border-terracotta/30 hover:bg-terracotta/10 transition-colors">
                <X className="w-3 h-3" /> Clear all
              </button>
            )}
          </div>
          <select value={sort} onChange={(e) => setSort(e.target.value)}
            className="px-3 py-2 rounded-xl border border-beige bg-white text-sm text-charcoal focus:outline-none">
            {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </div>

        {/* Filter panel */}
        <AnimatePresence>
          {showFilters && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}
              className="bg-white border border-beige rounded-2xl p-5 mb-5 overflow-hidden">
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <label className="text-xs font-medium text-warm-gray block mb-1.5">Craft Type</label>
                  <select value={craft} onChange={(e) => { setCraft(e.target.value); setPage(1); }}
                    className="w-full px-3 py-2 rounded-xl border border-beige text-sm text-charcoal focus:outline-none">
                    {CRAFTS.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-warm-gray block mb-1.5">Min Price (₹)</label>
                  <input type="number" value={minPrice} onChange={(e) => setMinPrice(e.target.value)} placeholder="0"
                    className="w-full px-3 py-2 rounded-xl border border-beige text-sm text-charcoal focus:outline-none" />
                </div>
                <div>
                  <label className="text-xs font-medium text-warm-gray block mb-1.5">Max Price (₹)</label>
                  <input type="number" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} placeholder="50000"
                    className="w-full px-3 py-2 rounded-xl border border-beige text-sm text-charcoal focus:outline-none" />
                </div>
                <div className="flex items-end">
                  <button onClick={() => setPage(1)}
                    className="w-full bg-maroon text-cream py-2 rounded-xl text-sm font-medium hover:bg-maroon-light transition-colors">
                    Apply Filters
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Error state */}
        {error && (
          <div className="bg-red-50 border border-red-100 rounded-2xl p-4 text-center mb-5">
            <p className="text-red-600 text-sm">{error}</p>
            <p className="text-xs text-warm-gray mt-1">Make sure the API server is running on port 4000.</p>
          </div>
        )}

        {/* Products grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {loading
            ? Array.from({ length: 8 }).map((_, i) => <ProductSkeleton key={i} />)
            : products.map((product, i) => {
                const wishlisted = isWishlisted(product.id);
                const inCart = cartItems.some((c) => c.id === product.id);
                const primaryImage = product.images?.find((img) => img.isPrimary)?.url;

                return (
                  <motion.div key={product.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
                    className="bg-white rounded-2xl border border-beige overflow-hidden hover:shadow-md transition-shadow group">
                    {/* Image */}
                    <Link href={`/product/${product.slug}`} className="block aspect-square bg-beige-light relative overflow-hidden">
                      {primaryImage ? (
                        <img src={primaryImage} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-5xl">
                          {product.craftType === "Embroidery" ? "🪡" : product.craftType === "Weaving" ? "🧵" : product.craftType === "Pottery" ? "🏺" : product.craftType === "Block Printing" ? "🖨️" : "🎨"}
                        </div>
                      )}
                      {product.isFeatured && (
                        <span className="absolute top-2 left-2 text-[10px] bg-gold text-charcoal px-2 py-0.5 rounded-full font-bold">Featured</span>
                      )}
                      <button onClick={(e) => { e.preventDefault(); toggleWishlist(product.id); }}
                        className={`absolute top-2 right-2 w-7 h-7 rounded-full flex items-center justify-center transition-colors ${wishlisted ? "bg-terracotta text-white" : "bg-white/80 text-warm-gray hover:text-terracotta"}`}>
                        <Heart className={`w-3.5 h-3.5 ${wishlisted ? "fill-current" : ""}`} />
                      </button>
                    </Link>

                    <div className="p-3">
                      <Link href={`/product/${product.slug}`}>
                        <p className="font-medium text-charcoal text-sm leading-snug line-clamp-2 hover:text-maroon transition-colors">{product.name}</p>
                      </Link>
                      <p className="text-xs text-warm-gray mt-0.5">{product.craftType} · {product.cluster?.district}</p>
                      <div className="flex items-center justify-between mt-2">
                        <div>
                          <span className="font-bold text-maroon text-sm">₹{product.price.toLocaleString("en-IN")}</span>
                          {product.comparePrice && product.comparePrice > product.price && (
                            <span className="text-warm-gray/60 text-xs line-through ml-1">₹{product.comparePrice.toLocaleString("en-IN")}</span>
                          )}
                        </div>
                        <button
                          onClick={() => handleAddToCart(product)}
                          className={`flex items-center gap-1 text-[10px] font-medium px-2.5 py-1.5 rounded-lg transition-colors ${inCart ? "bg-leaf-green/10 text-leaf-green" : "bg-terracotta/10 text-terracotta hover:bg-terracotta/20"}`}>
                          <ShoppingCart className="w-3 h-3" />
                          {inCart ? "Added" : "Add"}
                        </button>
                      </div>
                      <p className="text-[10px] text-leaf-green mt-1">
                        ✓ {Math.round((product.price * 0.6)).toLocaleString("en-IN")} goes to artisan
                      </p>
                    </div>
                  </motion.div>
                );
              })}
        </div>

        {/* Empty state */}
        {!loading && !error && products.length === 0 && (
          <div className="text-center py-20">
            <p className="text-4xl mb-4">🔍</p>
            <p className="text-warm-gray font-medium">No products found</p>
            <p className="text-sm text-warm-gray/70 mt-1">Try adjusting your filters or search terms.</p>
            <button onClick={clearFilters} className="mt-4 bg-maroon text-cream px-5 py-2 rounded-xl text-sm font-medium">Clear Filters</button>
          </div>
        )}

        {/* Pagination */}
        {meta && meta.totalPages > 1 && (
          <div className="flex items-center justify-center gap-3 mt-10">
            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
              className="p-2 rounded-xl border border-beige bg-white text-warm-gray hover:border-terracotta disabled:opacity-40 transition-colors">
              <ChevronLeft className="w-4 h-4" />
            </button>
            {Array.from({ length: meta.totalPages }, (_, i) => i + 1).map((p) => (
              <button key={p} onClick={() => setPage(p)}
                className={`w-9 h-9 rounded-xl text-sm font-medium transition-colors ${page === p ? "bg-maroon text-cream" : "border border-beige bg-white text-warm-gray hover:border-terracotta"}`}>
                {p}
              </button>
            ))}
            <button onClick={() => setPage(p => Math.min(meta.totalPages, p + 1))} disabled={page === meta.totalPages}
              className="p-2 rounded-xl border border-beige bg-white text-warm-gray hover:border-terracotta disabled:opacity-40 transition-colors">
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
