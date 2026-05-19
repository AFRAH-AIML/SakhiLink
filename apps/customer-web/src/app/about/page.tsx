"use client";

import React from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { Heart, Shield, Eye, Users, ArrowRight } from "lucide-react";

const VALUES = [
  {
    icon: Heart,
    title: "Artisan First",
    description:
      "Every decision we make starts with one question: does this help the artisan? Wages, timelines, quality standards — all designed around the women who create.",
  },
  {
    icon: Eye,
    title: "Radical Transparency",
    description:
      "Every rupee is tracked. Customers see exactly what their artisan earns. There are no hidden fees, no middlemen skimming unseen. Wage breakdowns are public.",
  },
  {
    icon: Shield,
    title: "Digital Dignity",
    description:
      "Many of our artisans don't own smartphones. Our platform is voice-first, SMS-compatible, and fully offline-capable. Technology must serve people, not exclude them.",
  },
  {
    icon: Users,
    title: "Community Ownership",
    description:
      "Village leaders aren't just coordinators — they're co-owners of the process. Every cluster elects its own leader, who receives a fair fee and full platform access.",
  },
];

const TEAM = [
  { name: "Meena Kumari", role: "Co-Founder & CEO", note: "Former NRLM programme officer. 18 years in rural livelihoods." },
  { name: "Suresh Patil", role: "Co-Founder & CTO", note: "Built offline-first apps for rural health workers across 6 states." },
  { name: "Nandita Roy", role: "Head of Artisan Relations", note: "Spent 10 years documenting endangered crafts of Eastern India." },
  { name: "Ravi Shankar", role: "Head of Impact & Audit", note: "Chartered Accountant. Ensures every wage disbursement is clean." },
];

const MILESTONES = [
  { year: "2019", event: "PANS Foundation registers under the Societies Registration Act." },
  { year: "2021", event: "First pilot with 40 artisans in Wardha, Maharashtra." },
  { year: "2022", event: "₹28L disbursed to artisans in first full year. Zero payment delays." },
  { year: "2023", event: "Expanded to 5 states. 600+ artisans onboarded. UNESCO craft documentation project begins." },
  { year: "2024", event: "SakhiLink marketplace launches — connecting customers directly to artisan clusters." },
];

export default function AboutPage() {
  return (
    <div className="bg-cream min-h-screen">
      {/* Hero */}
      <section className="bg-maroon text-cream py-20 px-4">
        <div className="container-wide max-w-3xl">
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-gold text-sm font-medium tracking-widest uppercase mb-3">
            PANS Foundation
          </motion.p>
          <motion.h1 initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            className="text-3xl md:text-5xl font-bold font-serif mb-6">
            Our Mission
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            className="text-cream/80 text-lg leading-relaxed">
            SakhiLink is a fair-trade commerce platform built by PANS Foundation — People's Awareness Network Society — to ensure that India's rural women artisans receive fair wages, digital dignity, and recognition for their craft.
          </motion.p>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="text-cream/60 text-base leading-relaxed mt-4">
            We are not a marketplace first. We are an advocacy organisation first, that built a marketplace as a tool of empowerment.
          </motion.p>
        </div>
      </section>

      {/* The problem */}
      <section className="container-wide py-14 max-w-3xl">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <h2 className="text-2xl font-bold font-serif text-maroon mb-4">The Problem We Solve</h2>
          <div className="prose prose-warm max-w-none space-y-4 text-warm-gray leading-relaxed">
            <p>
              India has over 7 million women artisans. Most earn less than ₹200 per day — not because their work isn't valuable, but because they are separated from the customer by 4–6 middlemen, each taking a cut they never agreed to.
            </p>
            <p>
              A tote bag that sells for ₹1,500 in a city store? The artisan who spent 8 hours making it receives ₹80–120. The rest flows to wholesalers, exporters, and retailers.
            </p>
            <p>
              SakhiLink eliminates that chain. We connect the customer directly to the artisan's village cluster, publish every wage breakdown publicly, and ensure 60–65% of every sale reaches the artisan who made it.
            </p>
          </div>
        </motion.div>
      </section>

      {/* Values */}
      <section className="bg-beige-light py-14">
        <div className="container-wide">
          <h2 className="text-2xl font-bold font-serif text-maroon mb-8 text-center">What We Stand For</h2>
          <div className="grid md:grid-cols-2 gap-6 max-w-3xl mx-auto">
            {VALUES.map((v, i) => (
              <motion.div key={v.title} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
                className="bg-white rounded-2xl border border-beige p-6">
                <div className="w-10 h-10 bg-terracotta/10 rounded-xl flex items-center justify-center mb-4">
                  <v.icon className="w-5 h-5 text-terracotta" />
                </div>
                <h3 className="font-bold text-charcoal mb-2">{v.title}</h3>
                <p className="text-warm-gray text-sm leading-relaxed">{v.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Timeline */}
      <section className="container-wide py-14 max-w-2xl">
        <h2 className="text-2xl font-bold font-serif text-maroon mb-8">Our Journey</h2>
        <div className="relative space-y-6 before:absolute before:left-[3.25rem] before:top-0 before:h-full before:w-px before:bg-beige">
          {MILESTONES.map((m, i) => (
            <motion.div key={m.year} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.08 }}
              className="flex gap-5 items-start">
              <div className="w-16 h-8 rounded-xl bg-maroon flex items-center justify-center flex-shrink-0 z-10">
                <span className="text-cream text-xs font-bold">{m.year}</span>
              </div>
              <p className="text-warm-gray text-sm leading-relaxed pt-1">{m.event}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Team */}
      <section className="bg-beige-light py-14">
        <div className="container-wide">
          <h2 className="text-2xl font-bold font-serif text-maroon mb-8 text-center">The Team</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 max-w-4xl mx-auto">
            {TEAM.map((member, i) => (
              <motion.div key={member.name} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
                className="bg-white rounded-2xl border border-beige p-5 text-center">
                <div className="w-12 h-12 rounded-full bg-terracotta/15 flex items-center justify-center font-bold text-terracotta text-lg mx-auto mb-3">
                  {member.name.charAt(0)}
                </div>
                <p className="font-semibold text-charcoal text-sm">{member.name}</p>
                <p className="text-xs text-terracotta mt-0.5">{member.role}</p>
                <p className="text-xs text-warm-gray mt-2 leading-relaxed">{member.note}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="container-wide py-14 text-center">
        <h2 className="text-2xl font-bold font-serif text-maroon mb-3">Ready to make a difference?</h2>
        <p className="text-warm-gray mb-6 max-w-md mx-auto text-sm">Every purchase you make directly funds a rural artisan's livelihood. No middlemen. Full transparency.</p>
        <Link href="/marketplace" className="inline-flex items-center gap-2 bg-maroon text-cream px-6 py-3 rounded-2xl font-medium hover:bg-maroon-light transition-colors">
          Shop with Purpose <ArrowRight className="w-4 h-4" />
        </Link>
      </section>
    </div>
  );
}
