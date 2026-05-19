"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Download, FileText, TrendingUp, Users, IndianRupee, Package } from "lucide-react";

const REPORT_TEMPLATES = [
  { id: "r1", title: "Monthly Impact Report", description: "Artisan earnings, orders fulfilled, and cluster performance summary", icon: TrendingUp, color: "text-terracotta", bg: "bg-terracotta/10", tags: ["Impact", "Monthly"] },
  { id: "r2", title: "Wage Disbursement Summary", description: "Full breakdown of payments released to artisans by cluster and craft", icon: IndianRupee, color: "text-leaf-green", bg: "bg-leaf-green/10", tags: ["Wages", "Finance"] },
  { id: "r3", title: "Artisan Trust Scorecard", description: "Quality, delivery, and workmanship ratings for every enrolled artisan", icon: Users, color: "text-maroon", bg: "bg-maroon/10", tags: ["Artisans", "Trust"] },
  { id: "r4", title: "Order Fulfillment Report", description: "End-to-end order lifecycle data — allocation, production, shipping", icon: Package, color: "text-gold-dark", bg: "bg-gold/10", tags: ["Orders", "Logistics"] },
  { id: "r5", title: "Product Authenticity Audit", description: "GI certification, blockchain hash verification for all certified products", icon: FileText, color: "text-sky", bg: "bg-sky/10", tags: ["Authenticity", "Compliance"] },
  { id: "r6", title: "Annual NGO Financial Report", description: "PANS NGO platform financials, fee allocation, and social impact metrics", icon: TrendingUp, color: "text-maroon", bg: "bg-maroon/10", tags: ["Finance", "Annual"] },
];

const GENERATED = [
  { title: "Monthly Impact Report", period: "April 2024", generated: "May 2, 2024", size: "348 KB", format: "PDF" },
  { title: "Wage Disbursement Summary", period: "Q1 2024", generated: "Apr 3, 2024", size: "192 KB", format: "XLSX" },
  { title: "Artisan Trust Scorecard", period: "March 2024", generated: "Apr 1, 2024", size: "512 KB", format: "PDF" },
];

export default function ReportsPage() {
  const [generating, setGenerating] = useState<string | null>(null);
  const [done, setDone] = useState<string[]>([]);

  const handleGenerate = (id: string) => {
    setGenerating(id);
    setTimeout(() => {
      setGenerating(null);
      setDone(p => [...p, id]);
    }, 1800);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-serif text-maroon">Reports</h1>
        <p className="text-warm-gray text-sm mt-1">Generate and download platform reports for governance and impact</p>
      </div>

      {/* Templates */}
      <div>
        <h2 className="font-semibold text-charcoal mb-3">Report Templates</h2>
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
          {REPORT_TEMPLATES.map((r, i) => {
            const isGenerating = generating === r.id;
            const isDone = done.includes(r.id);

            return (
              <motion.div key={r.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
                className="bg-white rounded-2xl border border-beige p-4 hover:shadow-sm transition-shadow">
                <div className={`w-9 h-9 ${r.bg} rounded-xl flex items-center justify-center mb-3`}>
                  <r.icon className={`w-4 h-4 ${r.color}`} />
                </div>
                <h3 className="font-semibold text-charcoal text-sm mb-1">{r.title}</h3>
                <p className="text-xs text-warm-gray mb-3">{r.description}</p>
                <div className="flex flex-wrap gap-1 mb-3">
                  {r.tags.map(t => (
                    <span key={t} className="text-[10px] bg-beige text-warm-gray px-2 py-0.5 rounded-full">{t}</span>
                  ))}
                </div>
                <button
                  onClick={() => !isDone && handleGenerate(r.id)}
                  disabled={isGenerating}
                  className={`w-full flex items-center justify-center gap-2 py-2 rounded-xl text-xs font-medium transition-all ${
                    isDone ? "bg-leaf-green/10 text-leaf-green cursor-default" :
                    isGenerating ? "bg-beige text-warm-gray cursor-wait" :
                    "bg-maroon text-cream hover:bg-maroon-light"
                  }`}
                >
                  {isGenerating ? (
                    <><span className="animate-spin">⟳</span> Generating…</>
                  ) : isDone ? (
                    <><Download className="w-3.5 h-3.5" /> Download PDF</>
                  ) : (
                    <><FileText className="w-3.5 h-3.5" /> Generate Report</>
                  )}
                </button>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Previously generated */}
      <div>
        <h2 className="font-semibold text-charcoal mb-3">Previously Generated</h2>
        <div className="bg-white rounded-2xl border border-beige divide-y divide-beige">
          {GENERATED.map((r) => (
            <div key={r.title + r.period} className="flex items-center justify-between p-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-maroon/10 rounded-xl flex items-center justify-center">
                  <FileText className="w-4 h-4 text-maroon" />
                </div>
                <div>
                  <p className="text-sm font-medium text-charcoal">{r.title}</p>
                  <p className="text-xs text-warm-gray">{r.period} · Generated {r.generated}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs text-warm-gray">{r.size}</span>
                <span className="text-[10px] bg-beige text-warm-gray px-2 py-0.5 rounded-full">{r.format}</span>
                <button className="p-1.5 rounded-lg text-warm-gray hover:text-maroon hover:bg-maroon/10 transition-colors">
                  <Download className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
