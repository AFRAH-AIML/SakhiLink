import React from "react";

const PRINCIPLES = [
  { title: "Minimum 60% to Artisans", body: "No product is listed unless the artisan earns at least 60% of the sale price. This is a non-negotiable floor, not an aspiration." },
  { title: "No Delayed Payments", body: "Artisan wages are released within 3 working days of order delivery. There is no payment cycle, no monthly batch — each order triggers a payment." },
  { title: "Transparent Pricing", body: "Every product's price breakdown is public. Customers can see exactly where their money goes before and after purchase." },
  { title: "No Exclusivity Clauses", body: "We do not ask artisans to sell only through us. They may continue selling at local haats, festivals, or other platforms." },
  { title: "Village Leader Compensation", body: "Village leaders — who coordinate quality and logistics — receive a formal fee of 5–7% per order. They are co-workers, not volunteers." },
  { title: "Right to Refuse", body: "Any artisan can withdraw from an order with 24 hours' notice, for any reason, without penalty. Their labour is not owed to us." },
];

export default function FairTradePage() {
  return (
    <div className="bg-cream min-h-screen">
      <section className="bg-maroon text-cream py-14 px-4 text-center">
        <h1 className="text-3xl md:text-4xl font-bold font-serif mb-3">Fair Trade Policy</h1>
        <p className="text-cream/70 max-w-xl mx-auto text-sm">Our commitment to fair trade is legally binding in our artisan agreements — not just a marketing claim.</p>
      </section>
      <section className="container-wide max-w-2xl py-12 space-y-5">
        {PRINCIPLES.map((p) => (
          <div key={p.title} className="bg-white rounded-2xl border border-beige p-5">
            <h3 className="font-bold text-charcoal mb-1 flex items-center gap-2">
              <span className="text-leaf-green">✓</span> {p.title}
            </h3>
            <p className="text-sm text-warm-gray leading-relaxed">{p.body}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
