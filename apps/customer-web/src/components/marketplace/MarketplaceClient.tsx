"use client";

import React, { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { ProductCard } from "@/components/product/ProductCard";

const ALL_PRODUCTS = [
  {
    id: "prod-001", name: "Warli Forest Tote Bag", slug: "warli-forest-tote-bag",
    price: 1499, comparePrice: 1899, craftType: "Embroidery", category: "Bags",
    clusterName: "Nandgaon Embroidery Collective", village: "Wardha, Maharashtra",
    artisanName: "Sunita Waghmare", estimatedHours: 8,
    isHandmade: true, isWomenLed: true, isFairTrade: true, imageEmoji: "👜",
  },
  {
    id: "prod-002", name: "Mirror Work Cushion Cover Set", slug: "mirror-work-cushion-cover-set",
    price: 2200, comparePrice: null, craftType: "Embroidery", category: "Home",
    clusterName: "Nandgaon Embroidery Collective", village: "Wardha, Maharashtra",
    artisanName: "Pramila Khatun", estimatedHours: 12,
    isHandmade: true, isWomenLed: true, isFairTrade: true, imageEmoji: "🛋",
  },
  {
    id: "prod-003", name: "Tussar Silk Saree — Peacock Motif", slug: "tussar-silk-saree-peacock",
    price: 8500, comparePrice: 11000, craftType: "Weaving", category: "Clothing",
    clusterName: "Karigari Weaving Circle", village: "Bhagalpur, Bihar",
    artisanName: "Lalita Devi", estimatedHours: 36,
    isHandmade: true, isWomenLed: true, isFairTrade: true, imageEmoji: "🥻",
  },
  {
    id: "prod-004", name: "Blue Pottery Chai Set (6 Cups)", slug: "blue-pottery-chai-set",
    price: 1800, comparePrice: null, craftType: "Pottery", category: "Kitchen",
    clusterName: "Mitti Kala Pottery Guild", village: "Khurja, Uttar Pradesh",
    artisanName: "Meera Prajapati", estimatedHours: 18,
    isHandmade: true, isWomenLed: true, isFairTrade: true, imageEmoji: "🍵",
  },
  {
    id: "prod-005", name: "Indigo Block Print Dupatta", slug: "indigo-block-print-dupatta",
    price: 1200, comparePrice: null, craftType: "Block Printing", category: "Clothing",
    clusterName: "Rangoli Block Print Village", village: "Bagru, Rajasthan",
    artisanName: "Champa Devi", estimatedHours: 6,
    isHandmade: true, isWomenLed: true, isFairTrade: true, imageEmoji: "🧣",
  },
  {
    id: "prod-006", name: "Dhokra Forest Elephant Figurine", slug: "dhokra-forest-elephant-figurine",
    price: 3500, comparePrice: null, craftType: "Metalwork", category: "Art",
    clusterName: "Dhokra Metal Art Circle", village: "Bastar, Chhattisgarh",
    artisanName: "Sukhi Bai", estimatedHours: 24,
    isHandmade: true, isWomenLed: true, isFairTrade: true, imageEmoji: "🐘",
  },
];

const CATEGORIES = ["All", "Clothing", "Bags", "Home", "Kitchen", "Art"];
const CRAFTS = ["All Crafts", "Embroidery", "Weaving", "Pottery", "Block Printing", "Metalwork"];
const SORT_OPTIONS = [
  { value: "featured", label: "Featured" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "hours_desc", label: "Most Labour-Intensive" },
];

export function MarketplaceClient() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [craft, setCraft] = useState("All Crafts");
  const [sort, setSort] = useState("featured");
  const [showFilters, setShowFilters] = useState(false);

  const filtered = useMemo(() => {
    let items = [...ALL_PRODUCTS];

    if (search) {
      const q = search.toLowerCase();
      items = items.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.craftType.toLowerCase().includes(q) ||
          p.artisanName.toLowerCase().includes(q) ||
          p.village.toLowerCase().includes(q)
      );
    }

    if (category !== "All") {
      items = items.filter((p) => p.category === category);
    }

    if (craft !== "All Crafts") {
      items = items.filter((p) => p.craftType === craft);
    }

    switch (sort) {
      case "price_asc":
        items.sort((a, b) => a.price - b.price);
        break;
      case "price_desc":
        items.sort((a, b) => b.price - a.price);
        break;
      case "hours_desc":
        items.sort((a, b) => b.estimatedHours - a.estimatedHours);
        break;
    }

    return items;
  }, [search, category, craft, sort]);

  return (
    <div className="bg-cream min-h-screen">
      {/* Page header */}
      <div className="bg-white border-b border-beige py-8">
        <div className="container-wide">
          <h1 className="text-3xl font-bold font-serif text-maroon">Handcrafted Products</h1>
          <p className="mt-1 text-warm-gray">
            {ALL_PRODUCTS.length} products from {5} village clusters — each made by a named artisan
          </p>
        </div>
      </div>

      <div className="container-wide py-8">
        {/* Search + filter bar */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-warm-gray" />
            <input
              type="search"
              placeholder="Search by product, craft, artisan, or village..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-beige bg-white text-sm focus:outline-none focus:ring-2 focus:ring-terracotta/30 focus:border-terracotta"
            />
          </div>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="px-4 py-2.5 rounded-xl border border-beige bg-white text-sm text-charcoal focus:outline-none focus:ring-2 focus:ring-terracotta/30"
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-beige bg-white text-sm text-charcoal hover:bg-beige transition-colors"
          >
            <SlidersHorizontal className="w-4 h-4" />
            Filters
          </button>
        </div>

        {/* Filter pills */}
        {showFilters && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white border border-beige rounded-2xl p-4 mb-6 grid grid-cols-2 gap-4"
          >
            <div>
              <p className="text-xs font-semibold text-warm-gray uppercase tracking-wide mb-2">Category</p>
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map((c) => (
                  <button
                    key={c}
                    onClick={() => setCategory(c)}
                    className={`text-xs px-3 py-1.5 rounded-full border transition-all ${
                      category === c
                        ? "bg-maroon text-cream border-maroon"
                        : "border-beige text-warm-gray hover:border-terracotta"
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="text-xs font-semibold text-warm-gray uppercase tracking-wide mb-2">Craft Type</p>
              <div className="flex flex-wrap gap-2">
                {CRAFTS.map((c) => (
                  <button
                    key={c}
                    onClick={() => setCraft(c)}
                    className={`text-xs px-3 py-1.5 rounded-full border transition-all ${
                      craft === c
                        ? "bg-terracotta text-white border-terracotta"
                        : "border-beige text-warm-gray hover:border-terracotta"
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* Results count */}
        <p className="text-sm text-warm-gray mb-5">
          Showing {filtered.length} product{filtered.length !== 1 ? "s" : ""}
          {search && ` for "${search}"`}
        </p>

        {/* Grid */}
        {filtered.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filtered.map((product, i) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: i * 0.05 }}
              >
                <ProductCard product={product} />
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <span className="text-5xl mb-4 block">🔍</span>
            <p className="text-charcoal font-semibold">No products found</p>
            <p className="text-warm-gray mt-1 text-sm">Try adjusting your search or filters</p>
            <button
              onClick={() => { setSearch(""); setCategory("All"); setCraft("All Crafts"); }}
              className="mt-4 text-terracotta text-sm underline"
            >
              Clear all filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
