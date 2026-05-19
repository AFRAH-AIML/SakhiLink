"use client";

import React, { useEffect, useState, useCallback } from "react";
import { motion } from "framer-motion";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell,
} from "recharts";
import {
  ShoppingBag, Users, DollarSign, MapPin, TrendingUp,
  AlertCircle, CheckCircle, Clock, RefreshCw, Loader2,
} from "lucide-react";
import { adminApi, adminAuthApi, saveTokens, hasToken, clearTokens } from "@/lib/api";
import toast, { Toaster } from "react-hot-toast";

const CLUSTER_COLORS = ["#C17A5B", "#6B2D2D", "#D4A853", "#4A6741", "#5B7FA6"];

const STATUS_CONFIG: Record<string, { label: string; icon: typeof CheckCircle; color: string }> = {
  IN_PRODUCTION: { label: "In Production", icon: Clock,       color: "text-terracotta" },
  QUALITY_CHECK: { label: "Quality Check", icon: CheckCircle, color: "text-leaf-green"  },
  SHIPPED:       { label: "Shipped",        icon: TrendingUp,  color: "text-sky"         },
  ALLOCATED:     { label: "Allocated",      icon: AlertCircle, color: "text-gold-dark"   },
  DELIVERED:     { label: "Delivered",      icon: CheckCircle, color: "text-leaf-green"  },
  PENDING:       { label: "Pending",        icon: Clock,       color: "text-warm-gray"   },
};

export default function AdminDashboard() {
  const [authenticated, setAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [data, setData] = useState<any>(null);
  const [releasingId, setReleasingId] = useState<string | null>(null);

  const autoLogin = useCallback(async () => {
    try {
      const res = await adminAuthApi.devLogin();
      if (res.success) {
        saveTokens(res.data.tokens.accessToken, res.data.tokens.refreshToken);
        setAuthenticated(true);
        return true;
      }
    } catch (e) {}
    return false;
  }, []);

  const fetchDashboard = useCallback(async () => {
    try {
      const res = await adminApi.overview();
      if (res.success) setData(res.data);
    } catch (e: any) {
      if (e.message?.includes("401") || e.message?.includes("token")) {
        clearTokens();
        await autoLogin();
        const res = await adminApi.overview();
        if (res.success) setData(res.data);
      }
    }
  }, [autoLogin]);

  useEffect(() => {
    const init = async () => {
      setLoading(true);
      if (!hasToken()) await autoLogin();
      else setAuthenticated(true);
      await fetchDashboard();
      setLoading(false);
    };
    init();
  }, [autoLogin, fetchDashboard]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchDashboard();
    setRefreshing(false);
  };

  const handleRelease = async (wageSplitId: string, artisanName: string, amount: number) => {
    if (!confirm(`Release ₹${amount.toLocaleString("en-IN")} to ${artisanName}?`)) return;
    setReleasingId(wageSplitId);
    try {
      await adminApi.wages.release(wageSplitId);
      toast.success(`₹${amount.toLocaleString("en-IN")} released to ${artisanName}`);
      await fetchDashboard();
    } catch (e: any) {
      toast.error(e.message || "Failed to release payment");
    } finally {
      setReleasingId(null);
    }
  };

  // Build stats from API data
  const stats = data ? [
    { label: "Total Orders",    value: (data.stats?.totalOrders ?? 0).toLocaleString(),      change: "+12%",    icon: ShoppingBag, color: "text-terracotta", bg: "bg-terracotta/10" },
    { label: "Active Artisans", value: (data.stats?.activeArtisans ?? 0).toLocaleString(),  change: "+8%",     icon: Users,       color: "text-maroon",     bg: "bg-maroon/10"     },
    { label: "Total Disbursed", value: `₹${((data.stats?.totalArtisanEarnings ?? 0) / 100000).toFixed(1)}L`, change: "+15%", icon: DollarSign, color: "text-gold-dark", bg: "bg-gold/10" },
    { label: "Village Clusters",value: (data.stats?.totalClusters ?? 0).toString(),          change: "Stable",  icon: MapPin,      color: "text-leaf-green", bg: "bg-leaf-green/10" },
  ] : [];

  const recentOrders = data?.recentOrders ?? [];
  const pendingPayments = data?.pendingPayments ?? [];

  // Build pie chart from ordersByStatus
  const clusterPie = data?.ordersByStatus
    ? data.ordersByStatus.map((s: any, i: number) => ({
        name: s.status.replace(/_/g, " "),
        value: s._count?.status ?? 0,
        color: CLUSTER_COLORS[i % CLUSTER_COLORS.length],
      }))
    : [];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-maroon mx-auto mb-3" />
          <p className="text-warm-gray text-sm">Loading dashboard…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Toaster position="top-right" />

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold font-serif text-maroon">Operations Overview</h1>
          <p className="text-warm-gray text-sm mt-1">Real-time view of SakhiLink platform</p>
        </div>
        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="flex items-center gap-2 px-4 py-2 rounded-xl border border-beige text-sm text-warm-gray hover:bg-beige hover:text-charcoal transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <motion.div key={stat.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
            className="bg-white rounded-2xl border border-beige p-5">
            <div className={`w-10 h-10 ${stat.bg} rounded-xl flex items-center justify-center mb-3`}>
              <stat.icon className={`w-5 h-5 ${stat.color}`} />
            </div>
            <p className="text-2xl font-bold font-serif text-charcoal">{stat.value}</p>
            <p className="text-sm text-warm-gray mt-0.5">{stat.label}</p>
            <p className={`text-xs mt-1 font-medium ${stat.change.startsWith("+") ? "text-leaf-green" : "text-warm-gray"}`}>
              {stat.change} from last month
            </p>
          </motion.div>
        ))}
      </div>

      {/* Charts row */}
      <div className="grid lg:grid-cols-3 gap-6">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="lg:col-span-2 bg-white rounded-2xl border border-beige p-5">
          <h2 className="font-semibold text-charcoal mb-1">Orders by Status</h2>
          <p className="text-xs text-warm-gray mb-4">Current distribution across all orders</p>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={clusterPie}>
              <XAxis dataKey="name" tick={{ fontSize: 10, fill: "#8B7355" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "#8B7355" }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: "#FFF8F0", border: "1px solid #F5F0E8", borderRadius: "12px", fontSize: "12px" }} />
              <Bar dataKey="value" radius={[6, 6, 0, 0]} fill="#C17A5B" name="Orders" />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
          className="bg-white rounded-2xl border border-beige p-5">
          <h2 className="font-semibold text-charcoal mb-1">Status Breakdown</h2>
          <p className="text-xs text-warm-gray mb-4">Percentage share</p>
          {clusterPie.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={140}>
                <PieChart>
                  <Pie data={clusterPie} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={35} outerRadius={60}>
                    {clusterPie.map((entry: any) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ background: "#FFF8F0", borderRadius: "10px", fontSize: "11px" }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-1 mt-2">
                {clusterPie.slice(0, 5).map((c: any) => (
                  <div key={c.name} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1.5">
                      <div className="w-2 h-2 rounded-full" style={{ background: c.color }} />
                      <span className="text-warm-gray">{c.name}</span>
                    </div>
                    <span className="font-medium text-charcoal">{c.value}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <p className="text-xs text-warm-gray text-center py-8">No order data yet</p>
          )}
        </motion.div>
      </div>

      {/* Bottom row */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent orders */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
          className="bg-white rounded-2xl border border-beige p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-charcoal">Recent Orders</h2>
            <a href="/dashboard/orders" className="text-xs text-terracotta hover:underline">View all →</a>
          </div>
          {recentOrders.length === 0 ? (
            <p className="text-xs text-warm-gray text-center py-6">No orders yet</p>
          ) : (
            <div className="space-y-3">
              {recentOrders.map((order: any) => {
                const statusConf = STATUS_CONFIG[order.status];
                return (
                  <div key={order.id} className="flex items-center justify-between py-2 border-b border-beige last:border-0">
                    <div>
                      <p className="text-sm font-mono font-medium text-charcoal">{order.orderNumber}</p>
                      <p className="text-xs text-warm-gray">{order.customer?.name || "Customer"} · {order.cluster?.name || "Cluster"}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-maroon">₹{(order.totalAmount || 0).toLocaleString("en-IN")}</p>
                      {statusConf && <p className={`text-xs ${statusConf.color} font-medium`}>{statusConf.label}</p>}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </motion.div>

        {/* Pending payments */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}
          className="bg-white rounded-2xl border border-beige p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-charcoal">Pending Artisan Payments</h2>
            <span className="text-xs bg-gold/15 text-gold-dark px-2 py-0.5 rounded-full font-medium">
              {pendingPayments.length > 0 ? "Action Required" : "All Clear"}
            </span>
          </div>
          {pendingPayments.length === 0 ? (
            <div className="text-center py-6">
              <CheckCircle className="w-8 h-8 text-leaf-green mx-auto mb-2" />
              <p className="text-xs text-warm-gray">All artisan payments are up to date</p>
            </div>
          ) : (
            <>
              <div className="space-y-3">
                {pendingPayments.map((payment: any) => (
                  <div key={payment.id} className="flex items-center justify-between p-3 bg-gold/5 border border-gold/15 rounded-xl">
                    <div>
                      <p className="text-sm font-medium text-charcoal">{payment.artisan?.user?.name || "Artisan"}</p>
                      <p className="text-xs text-warm-gray">{payment.artisan?.cluster?.name} · Order {payment.order?.orderNumber}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-maroon">₹{(payment.finalAmount || 0).toLocaleString("en-IN")}</p>
                      <button
                        onClick={() => handleRelease(payment.id, payment.artisan?.user?.name, payment.finalAmount)}
                        disabled={releasingId === payment.id}
                        className="mt-1 text-xs bg-maroon text-cream px-3 py-1 rounded-lg hover:bg-maroon-light transition-colors disabled:opacity-50 flex items-center gap-1"
                      >
                        {releasingId === payment.id ? <Loader2 className="w-3 h-3 animate-spin" /> : null}
                        Release
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <p className="mt-4 text-xs text-warm-gray">
                Total pending: <strong className="text-maroon">
                  ₹{pendingPayments.reduce((s: number, p: any) => s + (p.finalAmount || 0), 0).toLocaleString("en-IN")}
                </strong>
              </p>
            </>
          )}
        </motion.div>
      </div>
    </div>
  );
}
