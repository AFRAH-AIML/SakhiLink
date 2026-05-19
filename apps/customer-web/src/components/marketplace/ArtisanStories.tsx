"use client";

import React from "react";
import { motion } from "framer-motion";

const STORIES = [
  {
    name: "Sunita Waghmare",
    craft: "Warli Embroidery",
    village: "Nandgaon, Wardha",
    years: 15,
    quote:
      "Before SakhiLink, I sold my embroidery for ₹200 to a middleman who sold it for ₹1,800. Now I earn ₹900 for the same work — and I know exactly why.",
    emoji: "🧵",
    bg: "bg-terracotta/10",
    accent: "text-terracotta",
  },
  {
    name: "Gayatri Mandal",
    craft: "Tussar Silk Weaving",
    village: "Karigari, Bhagalpur",
    years: 20,
    quote:
      "My sarees have always been beautiful. But now they also carry my name, my story, and my fair wage. That dignity means more to me than the money.",
    emoji: "🧶",
    bg: "bg-maroon/8",
    accent: "text-maroon",
  },
  {
    name: "Meera Prajapati",
    craft: "Blue Pottery",
    village: "Mitti Kala, Khurja",
    years: 25,
    quote:
      "Three generations made this pottery. Now the fourth generation — my daughter — can too, because this work finally pays with respect.",
    emoji: "🫙",
    bg: "bg-gold/10",
    accent: "text-gold-dark",
  },
];

export function ArtisanStories() {
  return (
    <section className="section bg-cream" aria-labelledby="stories-heading">
      <div className="container-wide">
        <div className="text-center mb-12">
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-terracotta text-sm font-medium mb-2"
          >
            Real Women. Real Stories.
          </motion.p>
          <motion.h2
            id="stories-heading"
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-3xl md:text-4xl font-bold font-serif text-maroon"
          >
            The Hands Behind Your Purchase
          </motion.h2>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {STORIES.map((story, i) => (
            <motion.div
              key={story.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.15 }}
              className={`${story.bg} rounded-3xl p-8 border border-beige`}
            >
              {/* Avatar */}
              <div className="w-16 h-16 rounded-full bg-white flex items-center justify-center text-3xl mb-6 shadow-warm">
                {story.emoji}
              </div>

              {/* Quote */}
              <blockquote className="font-serif text-charcoal text-base leading-relaxed italic mb-6">
                &ldquo;{story.quote}&rdquo;
              </blockquote>

              {/* Attribution */}
              <div className="border-t border-beige/50 pt-4">
                <p className="font-semibold text-charcoal">{story.name}</p>
                <p className={`text-sm ${story.accent}`}>{story.craft}</p>
                <p className="text-xs text-warm-gray mt-0.5">
                  📍 {story.village} · {story.years} years of craft
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
