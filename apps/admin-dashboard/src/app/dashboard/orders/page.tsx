"use client";

import React, { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { Search, Eye, RefreshCw, Loader2, CheckCircle, X } from "lucide-react";
import { adminApi, adminAuthApi, saveTokens, hasToken } from "@/lib/api";
import toast, { Toaster } from "react-hot-toast";

const STATUS_STYLES: Record<string, string> = {
  PENDING:       "bg-beige text-warm-gray",
  CONFIRMED:     "bg-sky-50 text-sky-600",
  ALLOCATED:     "bg-gold/15 text-gold-dark",
  IN_PRODUCTION: "bg-terracotta/10 text-terracotta",
  QUALITY_CHECK: "bg-leaf-green/10 text-leaf-green",
  PACKED:        "bg-maroon/10 text-maroon",
  SHIPPED:       "bg-maroon/10 text-maroon",
  DELIVERED:     "bg-leaf-green/15 text-leaf-green font-semibold",
};

const ALL_STATUSES = ["All", "PENDING", "CONFIRMED", "ALLOCATED", "IN_PRODUCTION", "QUALITY_CHECK", "PACKED", "SHIPPED", "DELIVERED"];
const NEXT_STATUS: Record<string, string> = {
  PENDING: "CONFIRMED", CONFIRMED: "ALLOCATED", ALLOCATED: "IN_PRODUCTION",
  IN_PRODUCTION: "QUALITY_CHECK", QUALITY_CHECK: "PACKED", PACKED: "SHIPPED", SHIPPED: "DELIVERED",
};

export default function OrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, totalPages: 1 });
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<Record<string, boolean>>({});
  const [selectedOrder, setSelectedOrder] = useState<any>(null);

  const ensureAuth = useCallback(async () => {
    if (!hasToken()) {
      const res = await adminAuthApi.devLogin();
      if (res.success) saveTokens(res.data.tokens.accessToken, res.data.tokens.refreshToken);
    }
  }, []);

  const fetchOrders = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      await ensureAuth();
      const res = await adminApi.orders({ page, status: statusFilter, search, limit: 15 });
      if (res.success) {
        setOrders(res.data || []);
        setMeta(res.meta || { total: 0, page: 1, totalPages: 1 });
      }
    } catch (e: any) {
      toast.error(e.message || "Failed to load orders");
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search, ensureAuth]);

  useEffect(() => {
    const t = setTimeout(() => fetchOrders(1), 300);
    return () => clearTimeout(t);
  }, [fetchOrders]);

  const handleAdvanceStatus = async (order: any) => {
    const next = NEXT_STATUS[order.status];
    if (!next) return;
    if (!confirm(`Move order ${order.orderNumber} to ${next.replace(/_/g, " ")}?`)) return;
    setActionLoading((p) => ({ ...p, [order.id]: true }));
    try {
      await adminApi.updateOrderStatus(order.id, next);
      toast.success(`Order moved to ${next.replace(/_/g, " ")}`);
      fetchOrders(meta.page);
    } catch (e: any) {
      toast.error(e.message || "Failed to update status");
    } finally {
      setActionLoading((p) => ({ ...p, [order.id]: false }));
    }
  };

  return (
    <div className="space-y-5">
      <Toaster position="top-right" />
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold font-serif text-maroon">Orders</h1>
          <p className="text-warm-gray text-sm mt-1">{meta.total} total orders</p>
        </div>
        <button onClick={() => fetchOrders(meta.page)} className="flex items-center gap-2 px-3 py-2 rounded-xl border border-beige text-sm text-warm-gray hover:bg-beige transition-colors">
          <RefreshCw className="w-4 h-4" /> Refresh
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-warm-gray" />
          <input type="search" placeholder="Search by order ID, customer…" value={search} onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-beige bg-white text-sm focus:outline-none focus:ring-2 focus:ring-terracotta/30" />
        </div>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-beige bg-white text-sm text-charcoal focus:outline-none">
          {ALL_STATUSES.map((s) => <option key={s} value={s}>{s === "All" ? "All Statuses" : s.replace(/_/g, " ")}</option>)}
        </select>
      </div>

      {/* Table */}
      {loading ? (
        <div className="flex justify-center py-16"><Loader2 className="w-6 h-6 animate-spin text-maroon" /></div>
      ) : (
        <>
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-2xl border border-beige overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-beige bg-beige-light">
                    {["Order ID", "Customer", "Product", "Cluster", "Amount", "Status", "Date", "Actions"].map((h) => (
                      <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-warm-gray uppercase tracking-wide">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-beige">
                  {orders.length === 0 ? (
                    <tr><td colSpan={8} className="py-12 text-center text-warm-gray text-sm">No orders found.</td></tr>
                  ) : orders.map((order, i) => (
                    <motion.tr key={order.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}
                      className="hover:bg-beige-light transition-colors">
                      <td className="px-4 py-3 font-mono font-medium text-maroon text-xs">{order.orderNumber}</td>
                      <td className="px-4 py-3 font-medium text-charcoal text-xs">{order.customer?.name || "—"}</td>
                      <td className="px-4 py-3 text-warm-gray max-w-[140px] truncate text-xs">{order.items?.[0]?.product?.name || "Multiple"}</td>
                      <td className="px-4 py-3 text-xs text-warm-gray">{order.cluster?.name || "Unassigned"}</td>
                      <td className="px-4 py-3 font-semibold text-charcoal text-xs">₹{(order.totalAmount || 0).toLocaleString("en-IN")}</td>
                      <td className="px-4 py-3">
                        <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${STATUS_STYLES[order.status] ?? "bg-beige text-warm-gray"}`}>
                          {order.status?.replace(/_/g, " ")}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-warm-gray text-xs">{new Date(order.createdAt).toLocaleDateString("en-IN")}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <button onClick={() => setSelectedOrder(order)}
                            className="p-1.5 rounded-lg text-warm-gray hover:text-terracotta hover:bg-terracotta/10 transition-colors" title="View details">
                            <Eye className="w-4 h-4" />
                          </button>
                          {NEXT_STATUS[order.status] && (
                            <button onClick={() => handleAdvanceStatus(order)} disabled={actionLoading[order.id]}
                              className="p-1.5 rounded-lg text-warm-gray hover:text-leaf-green hover:bg-leaf-green/10 transition-colors disabled:opacity-50" title={`Advance to ${NEXT_STATUS[order.status]}`}>
                              {actionLoading[order.id] ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
                            </button>
                          )}
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>

          {/* Pagination */}
          {meta.totalPages > 1 && (
            <div className="flex justify-center gap-2">
              {Array.from({ length: meta.totalPages }, (_, i) => i + 1).map((p) => (
                <button key={p} onClick={() => fetchOrders(p)}
                  className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${p === meta.page ? "bg-maroon text-cream" : "border border-beige text-warm-gray hover:bg-beige"}`}>
                  {p}
                </button>
              ))}
            </div>
          )}
        </>
      )}

      {/* Order detail modal */}
      {selectedOrder && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={() => setSelectedOrder(null)}>
          <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl p-6 max-w-lg w-full max-h-[80vh] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold font-serif text-maroon">{selectedOrder.orderNumber}</h2>
              <button onClick={() => setSelectedOrder(null)} className="p-1 rounded-lg hover:bg-beige transition-colors">
                <X className="w-5 h-5 text-warm-gray" />
              </button>
            </div>
            <dl className="space-y-3 text-sm">
              {[
                ["Customer", selectedOrder.customer?.name],
                ["Status", <span key="s" className={`text-xs px-2 py-0.5 rounded-full ${STATUS_STYLES[selectedOrder.status]}`}>{selectedOrder.status?.replace(/_/g, " ")}</span>],
                ["Total", `₹${(selectedOrder.totalAmount || 0).toLocaleString("en-IN")}`],
                ["Cluster", selectedOrder.cluster?.name || "Not yet assigned"],
                ["Shipping to", `${selectedOrder.shippingName}, ${selectedOrder.shippingCity}, ${selectedOrder.shippingState}`],
                ["Created", new Date(selectedOrder.createdAt).toLocaleString("en-IN")],
              ].map(([label, val]) => (
                <div key={String(label)} className="flex justify-between gap-4 py-2 border-b border-beige last:border-0">
                  <dt className="text-warm-gray font-medium">{label}</dt>
                  <dd className="text-charcoal text-right">{val}</dd>
                </div>
              ))}
            </dl>
            {selectedOrder.items?.length > 0 && (
              <div className="mt-4">
                <p className="font-semibold text-charcoal text-sm mb-2">Items</p>
                {selectedOrder.items.map((item: any) => (
                  <div key={item.id} className="flex justify-between text-xs py-1.5 border-b border-beige last:border-0">
                    <span className="text-warm-gray">{item.product?.name} × {item.quantity}</span>
                    <span className="font-medium text-charcoal">₹{(item.totalPrice || 0).toLocaleString("en-IN")}</span>
                  </div>
                ))}
              </div>
            )}
            {NEXT_STATUS[selectedOrder.status] && (
              <button onClick={() => { handleAdvanceStatus(selectedOrder); setSelectedOrder(null); }}
                className="mt-5 w-full bg-maroon text-cream py-2.5 rounded-xl text-sm font-medium hover:bg-maroon-light transition-colors">
                Advance to {NEXT_STATUS[selectedOrder.status]?.replace(/_/g, " ")}
              </button>
            )}
          </motion.div>
        </div>
      )}
    </div>
  );
}
