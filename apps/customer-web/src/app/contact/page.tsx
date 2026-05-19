"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Mail, Phone, MapPin, Send } from "lucide-react";

export default function ContactPage() {
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true);
  };

  return (
    <div className="bg-cream min-h-screen">
      <section className="bg-maroon text-cream py-14 px-4 text-center">
        <h1 className="text-3xl md:text-4xl font-bold font-serif mb-3">Contact Us</h1>
        <p className="text-cream/70 text-sm">We respond to every message within 24 hours.</p>
      </section>

      <section className="container-wide max-w-3xl py-12 grid md:grid-cols-2 gap-10">
        {/* Contact info */}
        <div className="space-y-5">
          <h2 className="font-bold font-serif text-maroon text-xl">Get in Touch</h2>
          {[
            { icon: Mail, label: "Email", value: "hello@sakhilink.in", sub: "General enquiries" },
            { icon: Mail, label: "Returns", value: "returns@sakhilink.in", sub: "Returns & exchanges" },
            { icon: Phone, label: "Phone", value: "+91 98765 43210", sub: "Mon–Sat, 9am–6pm IST" },
            { icon: MapPin, label: "Registered Office", value: "PANS Foundation, Wardha, Maharashtra", sub: "India — 442001" },
          ].map((c) => (
            <div key={c.label} className="flex items-start gap-3">
              <div className="w-9 h-9 bg-terracotta/10 rounded-xl flex items-center justify-center flex-shrink-0">
                <c.icon className="w-4 h-4 text-terracotta" />
              </div>
              <div>
                <p className="text-xs text-warm-gray">{c.label}</p>
                <p className="font-medium text-charcoal text-sm">{c.value}</p>
                <p className="text-xs text-warm-gray/70">{c.sub}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Form */}
        {sent ? (
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
            className="bg-leaf-green/10 border border-leaf-green/20 rounded-2xl p-8 text-center flex flex-col items-center justify-center">
            <div className="text-4xl mb-3">🙏</div>
            <p className="font-bold text-leaf-green text-lg">Message sent!</p>
            <p className="text-warm-gray text-sm mt-1">We'll get back to you within 24 hours.</p>
          </motion.div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {[
              { label: "Your Name", key: "name", type: "text", placeholder: "Priya Sharma" },
              { label: "Email", key: "email", type: "email", placeholder: "you@example.com" },
              { label: "Subject", key: "subject", type: "text", placeholder: "Order issue, product question…" },
            ].map((f) => (
              <div key={f.key}>
                <label className="text-xs text-warm-gray font-medium block mb-1.5">{f.label}</label>
                <input type={f.type} required value={(form as Record<string,string>)[f.key]}
                  onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                  placeholder={f.placeholder}
                  className="w-full px-4 py-2.5 rounded-xl border border-beige bg-white text-sm text-charcoal focus:outline-none focus:ring-2 focus:ring-terracotta/30" />
              </div>
            ))}
            <div>
              <label className="text-xs text-warm-gray font-medium block mb-1.5">Message</label>
              <textarea required rows={4} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder="Tell us how we can help…"
                className="w-full px-4 py-2.5 rounded-xl border border-beige bg-white text-sm text-charcoal focus:outline-none focus:ring-2 focus:ring-terracotta/30 resize-none" />
            </div>
            <button type="submit" className="w-full flex items-center justify-center gap-2 bg-maroon text-cream py-3 rounded-xl font-medium hover:bg-maroon-light transition-colors">
              <Send className="w-4 h-4" /> Send Message
            </button>
          </form>
        )}
      </section>
    </div>
  );
}
