"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, ResponsiveContainer, Legend, CartesianGrid,
} from "recharts";

const REVENUE_DATA = [
  { month: "Nov", revenue: 820000, orders: 38 },
  { month: "Dec", revenue: 1140000, orders: 54 },
  { month: "Jan", revenue: 980000, orders: 47 },
  { month: "Feb", revenue: 1260000, orders: 62 },
  { month: "Mar", revenue: 1580000, orders: 78 },
  { month: "Apr", revenue: 1420000, orders: 69 },
  { month: "May", revenue: 1050000, orders: 51 },
];

const CRAFT_PIE = [
  { name: "Embroidery", value: 32, fill: "#C17A5B" },
  { name: "Weaving", value: 28, fill: "#8B2252" },
  { name: "Block Print", value: 18, fill: "#D4A853" },
  { name: "Pottery", value: 12, fill: "#5B7C6B" },
  { name: "Metalwork", value: 10, fill: "#7A9CC2" },
];

const CLUSTER_PERF = [
  { cluster: "Nandgaon", orders: 45, earnings: 182000 },
  { cluster: "Karigari", orders: 62, earnings: 264000 },
  { cluster: "Mitti Kala", orders: 30, earnings: 98000 },
  { cluster: "Rangoli", orders: 55, earnings: 154000 },
  { cluster: "Dhokra", orders: 20, earnings: 72000 },
];

const STATS = [
  { label: "Total Revenue (2024)", value: "₹82.5L", delta: "+23%", positive: true },
  { label: "Avg Order Value", value: "₹3,240", delta: "+12%", positive: true },
  { label: "Return Rate", value: "1.8%", delta: "-0.5%", positive: true },
  { label: "Artisan Utilisation", value: "78%", delta: "+4%", positive: true },
];

export default function AnalyticsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-serif text-maroon">Analytics</h1>
        <p className="text-warm-gray text-sm mt-1">Platform-wide insights and impact metrics</p>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {STATS.map((s, i) => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
            className="bg-white rounded-2xl border border-beige p-4">
            <p className="text-2xl font-bold font-serif text-charcoal">{s.value}</p>
            <p className="text-xs text-warm-gray mt-0.5">{s.label}</p>
            <span className={`text-xs font-medium mt-1 inline-block ${s.positive ? "text-leaf-green" : "text-red-500"}`}>{s.delta} vs last period</span>
          </motion.div>
        ))}
      </div>

      {/* Revenue chart */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="bg-white rounded-2xl border border-beige p-5">
        <h2 className="font-semibold text-charcoal mb-4">Revenue & Orders — Last 7 Months</h2>
        <ResponsiveContainer width="100%" height={240}>
          <LineChart data={REVENUE_DATA}>
            <CartesianGrid strokeDasharray="3 3" stroke="#F5F0E8" />
            <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#8B7355" }} axisLine={false} tickLine={false} />
            <YAxis yAxisId="rev" orientation="left" tick={{ fontSize: 10, fill: "#8B7355" }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${(v/100000).toFixed(0)}L`} />
            <YAxis yAxisId="ord" orientation="right" tick={{ fontSize: 10, fill: "#8B7355" }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ background: "#FFF8F0", border: "1px solid #F5F0E8", borderRadius: "10px", fontSize: "11px" }}
              formatter={(v: number, name: string) => [name === "revenue" ? `₹${(v/100000).toFixed(1)}L` : v, name]} />
            <Line yAxisId="rev" type="monotone" dataKey="revenue" stroke="#C17A5B" strokeWidth={2.5} dot={{ r: 3, fill: "#C17A5B" }} name="revenue" />
            <Line yAxisId="ord" type="monotone" dataKey="orders" stroke="#8B2252" strokeWidth={2} dot={{ r: 2.5, fill: "#8B2252" }} name="orders" />
          </LineChart>
        </ResponsiveContainer>
      </motion.div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Craft breakdown */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="bg-white rounded-2xl border border-beige p-5">
          <h2 className="font-semibold text-charcoal mb-4">Orders by Craft</h2>
          <div className="flex items-center gap-6">
            <PieChart width={160} height={160}>
              <Pie data={CRAFT_PIE} cx={75} cy={75} innerRadius={45} outerRadius={72} paddingAngle={3} dataKey="value">
                {CRAFT_PIE.map((entry) => <Cell key={entry.name} fill={entry.fill} />)}
              </Pie>
            </PieChart>
            <div className="space-y-2 flex-1">
              {CRAFT_PIE.map((c) => (
                <div key={c.name} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full" style={{ background: c.fill }} />
                    <span className="text-charcoal">{c.name}</span>
                  </div>
                  <span className="font-semibold text-charcoal">{c.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Cluster performance */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.35 }} className="bg-white rounded-2xl border border-beige p-5">
          <h2 className="font-semibold text-charcoal mb-4">Cluster Performance</h2>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={CLUSTER_PERF} layout="vertical">
              <XAxis type="number" tick={{ fontSize: 10, fill: "#8B7355" }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v}`} />
              <YAxis dataKey="cluster" type="category" tick={{ fontSize: 11, fill: "#8B7355" }} axisLine={false} tickLine={false} width={62} />
              <Tooltip contentStyle={{ background: "#FFF8F0", border: "1px solid #F5F0E8", borderRadius: "10px", fontSize: "11px" }} />
              <Bar dataKey="orders" fill="#C17A5B" radius={[0, 4, 4, 0]} name="Orders" barSize={14} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      </div>
    </div>
  );
}
