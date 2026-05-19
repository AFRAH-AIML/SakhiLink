import React from "react";

export default function TermsPage() {
  return (
    <div className="bg-cream min-h-screen">
      <section className="bg-maroon text-cream py-14 px-4 text-center">
        <h1 className="text-3xl font-bold font-serif mb-2">Terms of Service</h1>
        <p className="text-cream/60 text-xs">Last updated: May 2024</p>
      </section>
      <section className="container-wide max-w-2xl py-12 space-y-6 text-sm text-warm-gray leading-relaxed">
        {[
          { title: "Acceptance", body: "By placing an order on SakhiLink, you agree to these terms. SakhiLink is operated by PANS Foundation, a registered society under the Societies Registration Act, 1860." },
          { title: "Products & Listings", body: "All products are handmade. Slight variations in colour, pattern, and dimensions are inherent to handcraft and are not defects. Product images are representative; exact appearance may vary." },
          { title: "Pricing & GST", body: "All prices are inclusive of applicable GST. We reserve the right to update prices without notice. The price at time of order confirmation is binding." },
          { title: "Order Acceptance", body: "Your order is confirmed when you receive an email confirmation. SakhiLink reserves the right to cancel orders due to stock unavailability or payment failure, with a full refund." },
          { title: "Delivery", body: "Estimated delivery timelines are provided in good faith but are not guaranteed. We are not liable for delays caused by courier partners, natural events, or circumstances beyond our control." },
          { title: "Intellectual Property", body: "All artisan craft designs, photographs, and brand materials on SakhiLink belong to PANS Foundation or the respective artisans. You may not reproduce or commercialise them without written permission." },
          { title: "Governing Law", body: "These terms are governed by the laws of India. Disputes shall be subject to the jurisdiction of courts in Wardha, Maharashtra." },
          { title: "Contact", body: "For legal queries: legal@sakhilink.in — PANS Foundation, Wardha, Maharashtra — 442001." },
        ].map((s) => (
          <div key={s.title}>
            <h3 className="font-bold text-charcoal mb-1">{s.title}</h3>
            <p>{s.body}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
