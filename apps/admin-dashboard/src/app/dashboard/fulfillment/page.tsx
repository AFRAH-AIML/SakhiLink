"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Package, Truck, CheckCircle, AlertTriangle, RefreshCw } from "lucide-react";

const FULFILLMENT_ITEMS = [
  { id: "SL-M89XK", product: "Warli Forest Tote Bag", artisan: "Sunita Waghmare", stage: "IN_PRODUCTION", progress: 55, eta: "May 21", priority: "normal", issue: null },
  { id: "SL-T72AB", product: "Tussar Silk Saree", artisan: "Lalita Devi", stage: "QUALITY_CHECK", progress: 80, eta: "May 20", priority: "high", issue: null },
  { id: "SL-B44EF", product: "Indigo Block Print Dupatta", artisan: "Champa Devi", stage: "ALLOCATED", progress: 15, eta: "May 26", priority: "normal", issue: null },
  { id: "SL-R55MN", product: "Mirror Work Cushion Set", artisan: "Pramila Khatun", stage: "PACKED", progress: 95, eta: "May 19", priority: "high", issue: null },
  { id: "SL-X91CD", product: "Blue Pottery Chai Set", artisan: "Meera Prajapati", stage: "SHIPPED", progress: 100, eta: "Delivered", priority: "normal", issue: null },
  { id: "SL-Z33IJ", product: "Mirror Work Cushion Set", artisan: "Pramila Khatun", stage: "IN_PRODUCTION", progress: 30, eta: "May 24", priority: "urgent", issue: "Materials delayed by 2 days" },
  { id: "SL-Q77KL", product: "Tussar Silk Saree", artisan: "Gayatri Mandal", stage: "CONFIRMED", progress: 5, eta: "May 28", priority: "normal", issue: null },
];

const STAGE_CONFIG: Record<string, { color: string; bg: string; icon: React.ElementType }> = {
  CONFIRMED: { color: "text-sky", bg: "bg-sky/10", icon: CheckCircle },
  ALLOCATED: { color: "text-gold-dark", bg: "bg-gold/10", icon: RefreshCw },
  IN_PRODUCTION: { color: "text-terracotta", bg: "bg-terracotta/10", icon: RefreshCw },
  QUALITY_CHECK: { color: "text-leaf-green", bg: "bg-leaf-green/10", icon: CheckCircle },
  PACKED: { color: "text-maroon", bg: "bg-maroon/10", icon: Package },
  SHIPPED: { color: "text-maroon", bg: "bg-maroon/15", icon: Truck },
  DELIVERED: { color: "text-leaf-green", bg: "bg-leaf-green/15", icon: CheckCircle },
};

const PRIORITY_STYLES: Record<string, string> = {
  urgent: "bg-red-100 text-red-600",
  high: "bg-terracotta/10 text-terracotta",
  normal: "bg-beige text-warm-gray",
};

const PIPELINE_STAGES = ["CONFIRMED", "ALLOCATED", "IN_PRODUCTION", "QUALITY_CHECK", "PACKED", "SHIPPED", "DELIVERED"];

export default function FulfillmentPage() {
  const [selected, setSelected] = useState<string | null>(null);

  const byStage = PIPELINE_STAGES.reduce<Record<string, typeof FULFILLMENT_ITEMS>>((acc, s) => {
    acc[s] = FULFILLMENT_ITEMS.filter((item) => item.stage === s);
    return acc;
  }, {});

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold font-serif text-maroon">Fulfillment Pipeline</h1>
        <p className="text-warm-gray text-sm mt-1">Real-time order progression across all clusters</p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: "Active Orders", value: FULFILLMENT_ITEMS.filter(i => !["DELIVERED"].includes(i.stage)).length, color: "text-terracotta" },
          { label: "Quality Check", value: FULFILLMENT_ITEMS.filter(i => i.stage === "QUALITY_CHECK").length, color: "text-leaf-green" },
          { label: "Shipping Soon", value: FULFILLMENT_ITEMS.filter(i => ["PACKED"].includes(i.stage)).length, color: "text-maroon" },
          { label: "Issues", value: FULFILLMENT_ITEMS.filter(i => i.issue).length, color: "text-red-500" },
        ].map((s) => (
          <motion.div key={s.label} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-white rounded-2xl border border-beige p-4">
            <p className={`text-2xl font-bold font-serif ${s.color}`}>{s.value}</p>
            <p className="text-xs text-warm-gray mt-0.5">{s.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Issues alert */}
      {FULFILLMENT_ITEMS.filter(i => i.issue).length > 0 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-red-50 border border-red-100 rounded-2xl p-4 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-red-700 text-sm">Production Alerts</p>
            {FULFILLMENT_ITEMS.filter(i => i.issue).map(i => (
              <p key={i.id} className="text-xs text-red-600 mt-1">{i.id} — {i.issue}</p>
            ))}
          </div>
        </motion.div>
      )}

      {/* Pipeline grid */}
      <div className="grid gap-4">
        {FULFILLMENT_ITEMS.map((item, idx) => {
          const cfg = STAGE_CONFIG[item.stage] ?? STAGE_CONFIG.CONFIRMED;
          const Icon = cfg.icon;
          const progress = item.progress;

          return (
            <motion.div key={item.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.05 }}
              className={`bg-white rounded-2xl border transition-all cursor-pointer ${selected === item.id ? "border-terracotta shadow-sm" : "border-beige hover:border-terracotta/40"}`}
              onClick={() => setSelected(selected === item.id ? null : item.id)}>
              <div className="p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-start gap-3">
                    <div className={`w-8 h-8 ${cfg.bg} rounded-xl flex items-center justify-center flex-shrink-0`}>
                      <Icon className={`w-4 h-4 ${cfg.color}`} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-maroon">{item.id}</span>
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${PRIORITY_STYLES[item.priority]}`}>
                          {item.priority}
                        </span>
                        {item.issue && <AlertTriangle className="w-3.5 h-3.5 text-red-500" />}
                      </div>
                      <p className="font-medium text-charcoal text-sm mt-0.5">{item.product}</p>
                      <p className="text-xs text-warm-gray">by {item.artisan}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${cfg.bg} ${cfg.color}`}>{item.stage.replace("_", " ")}</span>
                    <p className="text-xs text-warm-gray mt-1.5">ETA: {item.eta}</p>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[10px] text-warm-gray">
                    <span>Progress</span>
                    <span>{progress}%</span>
                  </div>
                  <div className="h-1.5 bg-beige rounded-full overflow-hidden">
                    <motion.div initial={{ width: 0 }} animate={{ width: `${progress}%` }} transition={{ delay: 0.2 + idx * 0.05, duration: 0.6 }}
                      className={`h-full rounded-full ${progress === 100 ? "bg-leaf-green" : progress > 60 ? "bg-terracotta" : "bg-gold"}`} />
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
