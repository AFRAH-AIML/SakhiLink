"use client";

import React from "react";
import { motion } from "framer-motion";
import { MapPin, Users, Star, TrendingUp } from "lucide-react";

const CLUSTERS = [
  { id: "c1", name: "Nandgaon Embroidery Collective", district: "Wardha", state: "Maharashtra", craft: "Embroidery", artisans: 140, active: 112, orders: 45, earnings: 1820000, trustScore: 4.8, leader: "Savitri Devi" },
  { id: "c2", name: "Karigari Weaving Circle", district: "Bhagalpur", state: "Bihar", craft: "Tussar Silk Weaving", artisans: 200, active: 165, orders: 62, earnings: 2640000, trustScore: 4.9, leader: "Kamla Singh" },
  { id: "c3", name: "Mitti Kala Pottery Guild", district: "Khurja", state: "Uttar Pradesh", craft: "Blue Pottery", artisans: 85, active: 70, orders: 30, earnings: 980000, trustScore: 4.7, leader: "Radha Bai" },
  { id: "c4", name: "Rangoli Block Print Village", district: "Bagru", state: "Rajasthan", craft: "Block Printing", artisans: 120, active: 95, orders: 55, earnings: 1540000, trustScore: 4.6, leader: "Meena Devi" },
  { id: "c5", name: "Dhokra Metal Art Circle", district: "Bastar", state: "Chhattisgarh", craft: "Dhokra Metalwork", artisans: 60, active: 48, orders: 20, earnings: 720000, trustScore: 4.9, leader: "Geeta Bai" },
];

export default function ClustersPage() {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold font-serif text-maroon">Village Clusters</h1>
        <p className="text-warm-gray text-sm mt-1">{CLUSTERS.length} active clusters across India</p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Artisans", value: CLUSTERS.reduce((s, c) => s + c.artisans, 0), icon: Users, color: "text-terracotta", bg: "bg-terracotta/10" },
          { label: "Active Artisans", value: CLUSTERS.reduce((s, c) => s + c.active, 0), icon: TrendingUp, color: "text-leaf-green", bg: "bg-leaf-green/10" },
          { label: "Monthly Orders", value: CLUSTERS.reduce((s, c) => s + c.orders, 0), icon: Star, color: "text-gold-dark", bg: "bg-gold/10" },
          { label: "Total Clusters", value: CLUSTERS.length, icon: MapPin, color: "text-maroon", bg: "bg-maroon/10" },
        ].map((stat, i) => (
          <motion.div key={stat.label} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
            className="bg-white rounded-2xl border border-beige p-4">
            <div className={`w-9 h-9 ${stat.bg} rounded-xl flex items-center justify-center mb-3`}>
              <stat.icon className={`w-4 h-4 ${stat.color}`} />
            </div>
            <p className="text-xl font-bold font-serif text-charcoal">{stat.value}</p>
            <p className="text-xs text-warm-gray mt-0.5">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Clusters grid */}
      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
        {CLUSTERS.map((cluster, i) => (
          <motion.div key={cluster.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
            className="bg-white rounded-2xl border border-beige p-5 hover:shadow-md transition-shadow">
            {/* Header */}
            <div className="flex items-start justify-between mb-3">
              <div>
                <h3 className="font-semibold text-charcoal">{cluster.name}</h3>
                <p className="text-xs text-warm-gray flex items-center gap-1 mt-0.5">
                  <MapPin className="w-3 h-3" />{cluster.district}, {cluster.state}
                </p>
              </div>
              <span className="text-xs bg-terracotta/10 text-terracotta px-2 py-0.5 rounded-full font-medium">{cluster.craft}</span>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-2 mb-4">
              {[
                { label: "Artisans", value: cluster.artisans },
                { label: "Active", value: cluster.active },
                { label: "Avg Orders/mo", value: cluster.orders },
              ].map((s) => (
                <div key={s.label} className="text-center py-2 bg-beige-light rounded-xl">
                  <p className="font-bold text-charcoal text-sm">{s.value}</p>
                  <p className="text-[10px] text-warm-gray">{s.label}</p>
                </div>
              ))}
            </div>

            {/* Trust score */}
            <div className="flex items-center justify-between text-sm border-t border-beige pt-3">
              <div className="flex items-center gap-1">
                <Star className="w-3.5 h-3.5 fill-gold text-gold" />
                <span className="font-semibold text-charcoal">{cluster.trustScore}</span>
                <span className="text-warm-gray text-xs">trust score</span>
              </div>
              <div className="text-right">
                <p className="text-xs text-warm-gray">Total earnings</p>
                <p className="font-bold text-maroon text-sm">₹{(cluster.earnings / 100000).toFixed(1)}L</p>
              </div>
            </div>

            {/* Leader */}
            <div className="mt-3 flex items-center gap-2 bg-beige-light rounded-xl px-3 py-2">
              <div className="w-6 h-6 rounded-full bg-maroon/20 flex items-center justify-center">
                <span className="text-[10px] font-bold text-maroon">{cluster.leader.charAt(0)}</span>
              </div>
              <div>
                <p className="text-xs font-medium text-charcoal">{cluster.leader}</p>
                <p className="text-[10px] text-warm-gray">Village Leader</p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
