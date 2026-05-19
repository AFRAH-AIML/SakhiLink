import React from "react";
import Link from "next/link";
import { Heart } from "lucide-react";

const FOOTER_LINKS = {
  shop: [
    { href: "/marketplace", label: "All Products" },
    { href: "/marketplace?category=Clothing", label: "Clothing & Sarees" },
    { href: "/marketplace?category=Home", label: "Home & Living" },
    { href: "/marketplace?category=Bags", label: "Bags & Accessories" },
    { href: "/marketplace?category=Art", label: "Art & Sculpture" },
  ],
  artisans: [
    { href: "/clusters", label: "Village Clusters" },
    { href: "/artisans", label: "Meet the Artisans" },
    { href: "/crafts", label: "Craft Heritage" },
    { href: "/authenticity", label: "How We Verify" },
  ],
  trust: [
    { href: "/wage-transparency", label: "Wage Transparency" },
    { href: "/fair-trade", label: "Fair Trade Policy" },
    { href: "/about", label: "PANS Foundation" },
    { href: "/impact", label: "Our Impact" },
  ],
  help: [
    { href: "/track", label: "Track Order" },
    { href: "/faq", label: "FAQ" },
    { href: "/returns", label: "Returns & Exchanges" },
    { href: "/contact", label: "Contact Us" },
  ],
};

export function Footer() {
  return (
    <footer className="bg-maroon text-cream/80 mt-20">
      {/* Main footer */}
      <div className="container-wide py-12">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-full bg-gold/20 flex items-center justify-center">
                <span className="text-gold font-bold text-sm font-serif">S</span>
              </div>
              <span className="text-cream font-bold font-serif text-lg">SakhiLink</span>
            </div>
            <p className="text-sm text-cream/60 leading-relaxed mb-4">
              An ethical commerce platform connecting customers to rural women artisans across
              India. Every purchase matters.
            </p>
            <p className="text-xs text-cream/40">
              A PANS Foundation Initiative
              <br />
              People's Awareness Network Society
            </p>
          </div>

          {/* Links */}
          <div>
            <h3 className="text-cream font-semibold text-sm mb-3">Shop</h3>
            <ul className="space-y-2">
              {FOOTER_LINKS.shop.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="text-xs text-cream/60 hover:text-gold transition-colors"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="text-cream font-semibold text-sm mb-3">Artisans</h3>
            <ul className="space-y-2">
              {FOOTER_LINKS.artisans.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="text-xs text-cream/60 hover:text-gold transition-colors"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="text-cream font-semibold text-sm mb-3">Trust</h3>
            <ul className="space-y-2">
              {FOOTER_LINKS.trust.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="text-xs text-cream/60 hover:text-gold transition-colors"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="text-cream font-semibold text-sm mb-3">Help</h3>
            <ul className="space-y-2">
              {FOOTER_LINKS.help.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="text-xs text-cream/60 hover:text-gold transition-colors"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-cream/10">
        <div className="container-wide py-5 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-cream/40">
            © 2024 SakhiLink by PANS Foundation. All rights reserved.
          </p>
          <p className="text-xs text-cream/40 flex items-center gap-1">
            Made with <Heart className="w-3 h-3 text-gold" /> for rural artisans across India
          </p>
          <div className="flex gap-4">
            <Link href="/privacy" className="text-xs text-cream/40 hover:text-gold transition-colors">
              Privacy
            </Link>
            <Link href="/terms" className="text-xs text-cream/40 hover:text-gold transition-colors">
              Terms
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
