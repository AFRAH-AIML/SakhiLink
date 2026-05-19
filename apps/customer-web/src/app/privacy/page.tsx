import React from "react";

export default function PrivacyPage() {
  return (
    <div className="bg-cream min-h-screen">
      <section className="bg-maroon text-cream py-14 px-4 text-center">
        <h1 className="text-3xl font-bold font-serif mb-2">Privacy Policy</h1>
        <p className="text-cream/60 text-xs">Last updated: May 2024</p>
      </section>
      <section className="container-wide max-w-2xl py-12 space-y-6 text-sm text-warm-gray leading-relaxed">
        {[
          { title: "What We Collect", body: "We collect your name, email, shipping address, and order history to fulfil your purchase. We do not collect payment card details — payments are processed by RazorPay/Stripe and we receive only a transaction reference." },
          { title: "How We Use Your Data", body: "We use your data to process orders, send order updates, and improve the platform. We do not sell or share your personal data with third parties for advertising purposes." },
          { title: "Artisan Data", body: "Artisan profiles on the platform contain their first name, craft, and village — never their full address, phone number, or financial details. These are protected by our internal data access controls." },
          { title: "Cookies", body: "We use essential cookies for cart and session management. We do not use advertising cookies. You may disable cookies in your browser, though this may affect cart functionality." },
          { title: "Data Retention", body: "Order records are retained for 7 years as required by GST regulations. Account data is deleted within 30 days of an account deletion request." },
          { title: "Your Rights", body: "You have the right to access, correct, or delete your personal data. Email privacy@sakhilink.in for any data requests. We respond within 15 working days." },
          { title: "Contact", body: "For privacy concerns: privacy@sakhilink.in — PANS Foundation, Wardha, Maharashtra — 442001." },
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
