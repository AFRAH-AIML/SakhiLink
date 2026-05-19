"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { ShoppingCart, Trash2, Plus, Minus, ArrowRight, ShoppingBag } from "lucide-react";
import { useCartStore } from "@/store/cartStore";

export default function CartPage() {
  const { items, removeItem, updateQuantity, totalAmount, clearCart } = useCartStore();

  const total = totalAmount();
  const platformFee = Math.round(total * 0.0667);
  const artisanEarnings = Math.round(total * 0.60);
  const grandTotal = total; // fees already included in price

  if (items.length === 0) {
    return (
      <div className="bg-cream min-h-screen flex items-center justify-center">
        <div className="text-center">
          <ShoppingBag className="w-16 h-16 text-beige mx-auto mb-4" />
          <h1 className="text-xl font-bold font-serif text-maroon mb-2">Your cart is empty</h1>
          <p className="text-warm-gray text-sm mb-6">Discover handmade products from village artisans.</p>
          <Link href="/marketplace" className="bg-maroon text-cream px-6 py-3 rounded-xl font-medium hover:bg-maroon-light transition-colors">
            Browse Products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-cream min-h-screen py-10">
      <div className="container-wide max-w-4xl">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold font-serif text-maroon">Shopping Cart</h1>
            <p className="text-warm-gray text-sm mt-0.5">{items.length} item{items.length !== 1 ? "s" : ""}</p>
          </div>
          <button onClick={clearCart} className="text-xs text-warm-gray hover:text-red-500 transition-colors">Clear all</button>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Items */}
          <div className="lg:col-span-2 space-y-4">
            <AnimatePresence>
              {items.map((item) => (
                <motion.div key={item.id} layout initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -20 }}
                  className="bg-white rounded-2xl border border-beige p-4 flex gap-4">
                  {/* Image placeholder */}
                  <div className="w-20 h-20 bg-beige-light rounded-xl flex items-center justify-center text-3xl flex-shrink-0">
                    🎨
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-charcoal text-sm leading-snug">{item.name}</p>
                    {item.artisanName && <p className="text-xs text-warm-gray mt-0.5">by {item.artisanName}</p>}
                    {item.clusterName && <p className="text-xs text-warm-gray">{item.clusterName}</p>}
                    <p className="text-xs text-leaf-green mt-1">
                      ✓ ₹{Math.round(item.price * 0.60).toLocaleString("en-IN")} goes to artisan
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-2 flex-shrink-0">
                    <p className="font-bold text-maroon">₹{(item.price * item.quantity).toLocaleString("en-IN")}</p>
                    <div className="flex items-center gap-1 border border-beige rounded-lg overflow-hidden">
                      <button onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="w-7 h-7 flex items-center justify-center text-warm-gray hover:text-maroon hover:bg-beige transition-colors">
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-7 text-center text-xs font-medium text-charcoal">{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="w-7 h-7 flex items-center justify-center text-warm-gray hover:text-maroon hover:bg-beige transition-colors">
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <button onClick={() => removeItem(item.id)} className="text-warm-gray/50 hover:text-red-500 transition-colors">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {/* Summary */}
          <div className="space-y-4">
            <div className="bg-white rounded-2xl border border-beige p-5 space-y-3">
              <h2 className="font-semibold text-charcoal">Order Summary</h2>

              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-warm-gray">
                  <span>Subtotal ({items.length} items)</span>
                  <span>₹{total.toLocaleString("en-IN")}</span>
                </div>
                <div className="flex justify-between text-warm-gray">
                  <span>Delivery</span>
                  <span className="text-leaf-green font-medium">Free</span>
                </div>
                <div className="border-t border-beige pt-2 flex justify-between font-bold text-charcoal">
                  <span>Total</span>
                  <span className="text-maroon">₹{grandTotal.toLocaleString("en-IN")}</span>
                </div>
              </div>

              <Link href="/checkout"
                className="w-full flex items-center justify-center gap-2 bg-maroon text-cream py-3 rounded-xl font-medium hover:bg-maroon-light transition-colors">
                Proceed to Checkout <ArrowRight className="w-4 h-4" />
              </Link>

              <Link href="/marketplace" className="block text-center text-xs text-warm-gray hover:text-terracotta transition-colors">
                ← Continue Shopping
              </Link>
            </div>

            {/* Transparency card */}
            <div className="bg-leaf-green/10 border border-leaf-green/20 rounded-2xl p-4">
              <p className="font-medium text-leaf-green text-sm mb-1">₹{artisanEarnings.toLocaleString("en-IN")} goes to artisans</p>
              <p className="text-xs text-warm-gray">That's 60% of your cart total — direct to the women who made your products.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
