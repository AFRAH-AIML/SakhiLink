import React from "react";
import Link from "next/link";

export default function ReturnsPage() {
  return (
    <div className="bg-cream min-h-screen">
      <section className="bg-maroon text-cream py-14 px-4 text-center">
        <h1 className="text-3xl md:text-4xl font-bold font-serif mb-3">Returns & Exchanges</h1>
        <p className="text-cream/70 text-sm max-w-lg mx-auto">We want you to love every purchase. If something isn't right, here's how to make it right.</p>
      </section>
      <section className="container-wide max-w-2xl py-12 space-y-6 text-sm text-warm-gray leading-relaxed">
        {[
          { title: "Return Window", body: "Returns are accepted within 15 days of delivery. Items must be unused, unwashed, and in original packaging." },
          { title: "What Can Be Returned", body: "Damaged or defective items, incorrect items, or products significantly different from the listing description." },
          { title: "What Cannot Be Returned", body: "Handmade variation in colour, pattern, or texture is not a defect — this is the nature of authentic handcraft. Customised or made-to-order products cannot be returned unless defective. Perishable or food-grade items cannot be returned." },
          { title: "How to Initiate a Return", body: "Email returns@sakhilink.in with your order number and a photo of the issue. Our team responds within 24 hours. For delivery damages, please photograph within 24 hours of receipt." },
          { title: "Refund Timeline", body: "Approved refunds are processed within 5–7 working days to the original payment method. Cash on delivery refunds are issued as store credit or bank transfer." },
          { title: "Exchange Policy", body: "Exchanges are available for size or colour variants of the same product, subject to availability. Contact us at returns@sakhilink.in." },
        ].map((s) => (
          <div key={s.title} className="bg-white rounded-2xl border border-beige p-5">
            <h3 className="font-bold text-charcoal mb-1">{s.title}</h3>
            <p>{s.body}</p>
          </div>
        ))}
        <p className="text-center text-xs">Questions? <Link href="/contact" className="text-terracotta hover:underline">Contact us</Link> or visit our <Link href="/faq" className="text-terracotta hover:underline">FAQ</Link>.</p>
      </section>
    </div>
  );
}
