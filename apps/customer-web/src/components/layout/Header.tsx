"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShoppingCart, Search, Menu, X, Heart, User } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useCartStore } from "@/store/cartStore";
import { useAuthStore } from "@/store/authStore";
import { cn } from "@sakhilink/ui";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/marketplace", label: "Shop" },
  { href: "/clusters", label: "Artisan Villages" },
  { href: "/about", label: "Our Mission" },
  { href: "/track", label: "Track Order" },
];

export function Header() {
  const pathname = usePathname();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const cartCount = useCartStore((s) => s.itemCount());
  const { isAuthenticated, user } = useAuthStore();

  useEffect(() => {
    const handler = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handler, { passive: true });
    return () => window.removeEventListener("scroll", handler);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 w-full transition-all duration-300",
        isScrolled
          ? "bg-cream/95 backdrop-blur-sm border-b border-beige shadow-warm"
          : "bg-cream border-b border-beige/50"
      )}
    >
      {/* Trust strip */}
      <div className="bg-maroon text-cream/90 py-1.5 text-center text-xs hidden sm:block">
        🤲 Every purchase directly supports rural women artisans — fair wages, full transparency
      </div>

      <div className="container-wide">
        <div className="flex h-16 items-center justify-between gap-4">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 flex-shrink-0">
            <div className="w-8 h-8 rounded-full bg-maroon flex items-center justify-center">
              <span className="text-cream font-bold text-sm font-serif">S</span>
            </div>
            <div>
              <span className="text-lg font-bold font-serif text-maroon tracking-tight">
                SakhiLink
              </span>
              <span className="block text-[9px] text-warm-gray leading-none -mt-0.5">
                by PANS Foundation
              </span>
            </div>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-6" aria-label="Main navigation">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "text-sm font-medium transition-colors hover:text-terracotta",
                  pathname === link.href ? "text-maroon" : "text-warm-gray"
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <Link
              href="/search"
              className="p-2 rounded-xl text-warm-gray hover:text-terracotta hover:bg-terracotta/10 transition-colors"
              aria-label="Search products"
            >
              <Search className="w-5 h-5" />
            </Link>
            <Link
              href="/wishlist"
              className="p-2 rounded-xl text-warm-gray hover:text-terracotta hover:bg-terracotta/10 transition-colors"
              aria-label="Wishlist"
            >
              <Heart className="w-5 h-5" />
            </Link>
            <Link
              href="/cart"
              className="relative p-2 rounded-xl text-warm-gray hover:text-terracotta hover:bg-terracotta/10 transition-colors"
              aria-label={`Shopping cart (${cartCount} items)`}
            >
              <ShoppingCart className="w-5 h-5" />
              {cartCount > 0 && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-terracotta text-white text-[10px] font-bold flex items-center justify-center"
                >
                  {cartCount > 9 ? "9+" : cartCount}
                </motion.span>
              )}
            </Link>
            <Link
              href="/account"
              className="hidden sm:flex items-center gap-1.5 p-2 rounded-xl text-warm-gray hover:text-terracotta hover:bg-terracotta/10 transition-colors"
              aria-label="Account"
            >
              {isAuthenticated && user ? (
                <span className="w-6 h-6 rounded-full bg-maroon text-cream text-[10px] font-bold flex items-center justify-center">
                  {user.name.charAt(0)}
                </span>
              ) : (
                <User className="w-5 h-5" />
              )}
            </Link>

            {/* Mobile menu toggle */}
            <button
              className="md:hidden p-2 rounded-xl text-warm-gray hover:bg-beige transition-colors"
              onClick={() => setIsMobileOpen(!isMobileOpen)}
              aria-label="Toggle menu"
              aria-expanded={isMobileOpen}
            >
              {isMobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile nav */}
      <AnimatePresence>
        {isMobileOpen && (
          <motion.nav
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="md:hidden border-t border-beige bg-cream overflow-hidden"
            aria-label="Mobile navigation"
          >
            <div className="container-wide py-4 flex flex-col gap-1">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "px-4 py-3 rounded-xl text-sm font-medium transition-colors",
                    pathname === link.href
                      ? "bg-maroon/10 text-maroon"
                      : "text-charcoal hover:bg-beige"
                  )}
                  onClick={() => setIsMobileOpen(false)}
                >
                  {link.label}
                </Link>
              ))}
              <Link
                href="/account"
                className="px-4 py-3 rounded-xl text-sm font-medium text-charcoal hover:bg-beige transition-colors"
                onClick={() => setIsMobileOpen(false)}
              >
                My Account
              </Link>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
