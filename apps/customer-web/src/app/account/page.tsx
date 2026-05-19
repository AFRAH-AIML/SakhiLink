"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { User, Package, Heart, LogIn, UserPlus, LogOut, Loader2 } from "lucide-react";
import { useAuthStore } from "@/store/authStore";
import { authApi } from "@/lib/api";
import toast from "react-hot-toast";
import { useMyOrders } from "@/lib/hooks/useOrders";

function OrdersPreview() {
  const { orders, loading } = useMyOrders();
  if (loading) return <div className="animate-pulse h-20 bg-beige rounded-xl" />;
  if (!orders.length) return <p className="text-sm text-warm-gray">No orders yet.</p>;

  return (
    <div className="space-y-2">
      {orders.slice(0, 3).map((order) => (
        <Link key={order.id} href={`/orders/${order.id}`}
          className="flex items-center justify-between bg-beige-light hover:bg-beige rounded-xl px-4 py-3 transition-colors">
          <div>
            <p className="font-mono text-xs font-bold text-maroon">{order.orderNumber}</p>
            <p className="text-xs text-warm-gray">{new Date(order.createdAt).toLocaleDateString("en-IN")}</p>
          </div>
          <div className="text-right">
            <p className="font-bold text-sm text-charcoal">₹{order.totalAmount.toLocaleString("en-IN")}</p>
            <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
              order.status === "DELIVERED" ? "bg-leaf-green/10 text-leaf-green" : "bg-gold/10 text-gold-dark"}`}>
              {order.status.replace("_", " ")}
            </span>
          </div>
        </Link>
      ))}
      {orders.length > 3 && (
        <Link href="/orders" className="block text-center text-xs text-terracotta hover:underline pt-1">View all {orders.length} orders →</Link>
      )}
    </div>
  );
}

export default function AccountPage() {
  const { user, isAuthenticated, setAuth, clearAuth, refreshToken } = useAuthStore();
  const router = useRouter();
  const [tab, setTab] = useState<"login" | "register">("login");
  const [form, setForm] = useState({ email: "", password: "", name: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      if (tab === "login") {
        const res = await authApi.login(form.email, form.password);
        setAuth(res.data.user as Parameters<typeof setAuth>[0], res.data.tokens.accessToken, res.data.tokens.refreshToken);
        toast.success(`Welcome back, ${res.data.user.name}!`);
        router.push("/");
      } else {
        if (!form.name.trim()) { setError("Name is required"); setLoading(false); return; }
        const res = await authApi.register(form.name, form.email, form.password);
        setAuth(res.data.user as Parameters<typeof setAuth>[0], res.data.tokens.accessToken, res.data.tokens.refreshToken);
        toast.success(`Welcome to SakhiLink, ${res.data.user.name}!`);
        router.push("/");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      if (refreshToken) await authApi.logout(refreshToken);
    } catch {}
    clearAuth();
    toast("Logged out successfully");
    router.push("/");
  };

  if (isAuthenticated && user) {
    return (
      <div className="bg-cream min-h-screen py-10">
        <div className="container-wide max-w-lg">
          {/* Profile header */}
          <div className="bg-white rounded-2xl border border-beige p-6 mb-5 flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-maroon/15 flex items-center justify-center font-bold text-maroon text-xl">
              {user.name.charAt(0)}
            </div>
            <div className="flex-1">
              <p className="font-bold text-charcoal">{user.name}</p>
              <p className="text-sm text-warm-gray">{user.email ?? user.phone}</p>
              <span className="text-[10px] bg-terracotta/10 text-terracotta px-2 py-0.5 rounded-full font-medium">{user.role}</span>
            </div>
            <button onClick={handleLogout} className="flex items-center gap-1.5 text-sm text-warm-gray hover:text-red-500 transition-colors">
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>

          {/* Quick links */}
          <div className="grid grid-cols-2 gap-3 mb-6">
            {[
              { href: "/wishlist", label: "Wishlist", icon: Heart, desc: "Saved products" },
              { href: "/track", label: "Track Order", icon: Package, desc: "Check order status" },
            ].map((item) => (
              <Link key={item.href} href={item.href}
                className="bg-white border border-beige rounded-2xl p-4 hover:border-terracotta/40 transition-colors">
                <item.icon className="w-5 h-5 text-terracotta mb-2" />
                <p className="font-medium text-charcoal text-sm">{item.label}</p>
                <p className="text-xs text-warm-gray">{item.desc}</p>
              </Link>
            ))}
          </div>

          {/* Orders */}
          <div className="bg-white rounded-2xl border border-beige p-5">
            <p className="font-semibold text-charcoal mb-4 flex items-center gap-2"><Package className="w-4 h-4 text-terracotta" />My Orders</p>
            <OrdersPreview />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-cream min-h-screen py-10">
      <div className="container-wide max-w-md">
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-full bg-maroon/10 flex items-center justify-center mx-auto mb-4">
            <User className="w-7 h-7 text-maroon" />
          </div>
          <h1 className="text-2xl font-bold font-serif text-maroon">My Account</h1>
          <p className="text-warm-gray text-sm mt-1">Sign in to track orders and manage your wishlist</p>
        </div>

        <div className="flex bg-beige-light rounded-2xl p-1 mb-6">
          {(["login", "register"] as const).map((t) => (
            <button key={t} onClick={() => { setTab(t); setError(null); }}
              className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-all ${tab === t ? "bg-white text-maroon shadow-sm" : "text-warm-gray"}`}>
              {t === "login" ? "Sign In" : "Create Account"}
            </button>
          ))}
        </div>

        <motion.form key={tab} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
          onSubmit={handleSubmit} className="bg-white rounded-2xl border border-beige p-6 space-y-4">
          {error && <div className="bg-red-50 border border-red-100 rounded-xl p-3 text-sm text-red-600">{error}</div>}

          {tab === "register" && (
            <div>
              <label className="text-xs text-warm-gray font-medium block mb-1.5">Full Name</label>
              <input type="text" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Priya Sharma"
                className="w-full px-4 py-2.5 rounded-xl border border-beige focus:outline-none focus:ring-2 focus:ring-terracotta/30 text-sm text-charcoal" />
            </div>
          )}
          <div>
            <label className="text-xs text-warm-gray font-medium block mb-1.5">Email</label>
            <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="you@example.com"
              className="w-full px-4 py-2.5 rounded-xl border border-beige focus:outline-none focus:ring-2 focus:ring-terracotta/30 text-sm text-charcoal" />
          </div>
          <div>
            <label className="text-xs text-warm-gray font-medium block mb-1.5">Password {tab === "register" && <span className="text-warm-gray/60">(min 8 chars)</span>}</label>
            <input type="password" required minLength={tab === "register" ? 8 : 1} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="••••••••"
              className="w-full px-4 py-2.5 rounded-xl border border-beige focus:outline-none focus:ring-2 focus:ring-terracotta/30 text-sm text-charcoal" />
          </div>
          <button type="submit" disabled={loading}
            className="w-full flex items-center justify-center gap-2 bg-maroon text-cream py-3 rounded-xl font-medium hover:bg-maroon-light transition-colors disabled:opacity-70">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : tab === "login" ? <LogIn className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />}
            {loading ? "Please wait…" : tab === "login" ? "Sign In" : "Create Account"}
          </button>
        </motion.form>
      </div>
    </div>
  );
}
