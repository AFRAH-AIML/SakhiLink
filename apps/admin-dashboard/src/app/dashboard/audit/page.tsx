"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Shield, CheckCircle, AlertTriangle, Clock, Search, ExternalLink } from "lucide-react";

const AUDIT_LOG = [
  { id: "AL-001", type: "WAGE_RELEASE", actor: "Admin (Afrah)", target: "Sunita Waghmare", detail: "Released ₹899 for order SL-M89XK", ts: "May 18, 2024 11:42 AM", status: "success" },
  { id: "AL-002", type: "PRODUCT_CERTIFIED", actor: "System", target: "Warli Forest Tote Bag (SKU-WB-001)", detail: "GI certification verified via blockchain hash #a3f2...", ts: "May 18, 2024 10:15 AM", status: "success" },
  { id: "AL-003", type: "ORDER_ALLOCATED", actor: "AI Engine", target: "SL-Z33IJ", detail: "Allocated to Pramila Khatun — score 4.2/5.0", ts: "May 17, 2024 03:28 PM", status: "success" },
  { id: "AL-004", type: "WAGE_DELAY_ALERT", actor: "System", target: "Champa Devi", detail: "Payment for SL-B44EF overdue by 1 day — escalated to admin", ts: "May 17, 2024 09:00 AM", status: "warning" },
  { id: "AL-005", type: "LOGIN_FAILED", actor: "Unknown IP 203.x.x.x", target: "admin@sakhilink.in", detail: "3 failed login attempts — IP temporarily blocked", ts: "May 16, 2024 11:58 PM", status: "error" },
  { id: "AL-006", type: "ARTISAN_VERIFIED", actor: "Leader: Savitri Devi", target: "Meera Prajapati", detail: "Aadhaar identity verified, onboarded to Mitti Kala cluster", ts: "May 16, 2024 02:44 PM", status: "success" },
  { id: "AL-007", type: "PRICE_UPDATED", actor: "Admin (Afrah)", target: "Tussar Silk Saree (SKU-SS-003)", detail: "Price updated from ₹7,800 to ₹8,500 (+8.97%)", ts: "May 15, 2024 04:10 PM", status: "success" },
  { id: "AL-008", type: "CLUSTER_CREATED", actor: "Admin (Afrah)", target: "Dhokra Metal Art Circle", detail: "New cluster onboarded with 60 artisans in Bastar, CG", ts: "May 14, 2024 11:20 AM", status: "success" },
];

const TYPE_STYLES: Record<string, string> = {
  WAGE_RELEASE: "bg-leaf-green/10 text-leaf-green",
  PRODUCT_CERTIFIED: "bg-sky/10 text-sky",
  ORDER_ALLOCATED: "bg-gold/10 text-gold-dark",
  WAGE_DELAY_ALERT: "bg-orange-100 text-orange-600",
  LOGIN_FAILED: "bg-red-100 text-red-600",
  ARTISAN_VERIFIED: "bg-terracotta/10 text-terracotta",
  PRICE_UPDATED: "bg-maroon/10 text-maroon",
  CLUSTER_CREATED: "bg-maroon/10 text-maroon",
};

const STATUS_ICONS = {
  success: CheckCircle,
  warning: AlertTriangle,
  error: AlertTriangle,
  pending: Clock,
};

const STATUS_COLORS = {
  success: "text-leaf-green",
  warning: "text-orange-500",
  error: "text-red-500",
  pending: "text-warm-gray",
};

export default function AuditPage() {
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");

  const allTypes = ["All", ...Array.from(new Set(AUDIT_LOG.map(l => l.type)))];

  const filtered = AUDIT_LOG.filter(l => {
    const matchSearch = !search || l.detail.toLowerCase().includes(search.toLowerCase()) || l.actor.toLowerCase().includes(search.toLowerCase()) || l.target.toLowerCase().includes(search.toLowerCase());
    const matchType = typeFilter === "All" || l.type === typeFilter;
    return matchSearch && matchType;
  });

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold font-serif text-maroon">Audit Log</h1>
          <p className="text-warm-gray text-sm mt-1">Immutable record of every platform action</p>
        </div>
        <div className="flex items-center gap-2 bg-leaf-green/10 text-leaf-green px-3 py-2 rounded-xl text-xs font-medium">
          <Shield className="w-4 h-4" />
          Tamper-proof log
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-warm-gray" />
          <input type="search" placeholder="Search actor, target, detail..." value={search} onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-beige bg-white text-sm focus:outline-none focus:ring-2 focus:ring-terracotta/30" />
        </div>
        <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-beige bg-white text-sm text-charcoal focus:outline-none">
          {allTypes.map((t) => <option key={t} value={t}>{t === "All" ? "All Types" : t.replace(/_/g, " ")}</option>)}
        </select>
      </div>

      {/* Log list */}
      <div className="space-y-2">
        {filtered.map((log, i) => {
          const StatusIcon = STATUS_ICONS[log.status as keyof typeof STATUS_ICONS] ?? Clock;
          const statusColor = STATUS_COLORS[log.status as keyof typeof STATUS_COLORS] ?? "text-warm-gray";

          return (
            <motion.div key={log.id} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
              className="bg-white rounded-2xl border border-beige p-4 hover:border-terracotta/30 transition-colors">
              <div className="flex items-start gap-3">
                <StatusIcon className={`w-4 h-4 mt-0.5 flex-shrink-0 ${statusColor}`} />
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${TYPE_STYLES[log.type] ?? "bg-beige text-warm-gray"}`}>
                      {log.type.replace(/_/g, " ")}
                    </span>
                    <span className="font-mono text-[10px] text-warm-gray/60">{log.id}</span>
                  </div>
                  <p className="text-sm text-charcoal">{log.detail}</p>
                  <div className="flex flex-wrap gap-x-4 mt-1.5 text-xs text-warm-gray">
                    <span><span className="text-charcoal/60">Actor:</span> {log.actor}</span>
                    <span><span className="text-charcoal/60">Target:</span> {log.target}</span>
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-xs text-warm-gray whitespace-nowrap">{log.ts}</p>
                  <button className="mt-1 text-warm-gray/50 hover:text-terracotta transition-colors">
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="py-12 text-center text-warm-gray text-sm bg-white rounded-2xl border border-beige">No log entries match your search.</div>
      )}
    </div>
  );
}
