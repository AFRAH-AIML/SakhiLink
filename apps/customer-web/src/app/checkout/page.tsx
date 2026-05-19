"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { CheckCircle, Loader2, ArrowLeft, ShieldCheck } from "lucide-react";
import { useCartStore } from "@/store/cartStore";
import { useAuthStore } from "@/store/authStore";
import { ordersApi } from "@/lib/api";
import toast from "react-hot-toast";

interface ShippingForm {
  name: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  notes: string;
}

const INITIAL_FORM: ShippingForm = {
  name: "", phone: "", address: "", city: "", state: "", pincode: "", notes: ""
};

const INDIAN_STATES = ["Andhra Pradesh","Arunachal Pradesh","Assam","Bihar","Chhattisgarh","Goa","Gujarat","Haryana","Himachal Pradesh","Jharkhand","Karnataka","Kerala","Madhya Pradesh","Maharashtra","Manipur","Meghalaya","Mizoram","Nagaland","Odisha","Punjab","Rajasthan","Sikkim","Tamil Nadu","Telangana","Tripura","Uttar Pradesh","Uttarakhand","West Bengal","Delhi","Jammu & Kashmir","Ladakh","Puducherry"];

export default function CheckoutPage() {
  const router = useRouter();
  const { items, totalAmount, clearCart } = useCartStore();
  const { isAuthenticated, user } = useAuthStore();

  const [step, setStep] = useState<"shipping" | "review" | "done">("shipping");
  const [form, setForm] = useState<ShippingForm>(INITIAL_FORM);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [placedOrder, setPlacedOrder] = useState<{ id: string; orderNumber: string } | null>(null);

  const total = totalAmount();
  const artisanTotal = Math.round(total * 0.60);

  const handleShippingNext = (e: React.FormEvent) => {
    e.preventDefault();
    const missing = ["name", "phone", "address", "city", "state", "pincode"].find((f) => !form[f as keyof ShippingForm]);
    if (missing) { setError(`Please fill in your ${missing}`); return; }
    if (!/^\d{10}$/.test(form.phone)) { setError("Enter a valid 10-digit phone number"); return; }
    if (!/^\d{6}$/.test(form.pincode)) { setError("Enter a valid 6-digit pincode"); return; }
    setError(null);
    setStep("review");
  };

  const handlePlaceOrder = async () => {
    if (!isAuthenticated) {
      toast.error("Please sign in to place an order");
      router.push("/account");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await ordersApi.create({
        items: items.map((i) => ({ productId: i.id, quantity: i.quantity })),
        shippingName: form.name,
        shippingPhone: form.phone,
        shippingAddress: form.address,
        shippingCity: form.city,
        shippingState: form.state,
        shippingPincode: form.pincode,
        notes: form.notes || undefined,
      });

      setPlacedOrder({ id: res.data.id, orderNumber: res.data.orderNumber });
      clearCart();
      setStep("done");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to place order. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0 && step !== "done") {
    return (
      <div className="bg-cream min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-warm-gray mb-4">Your cart is empty.</p>
          <Link href="/marketplace" className="bg-maroon text-cream px-5 py-2.5 rounded-xl text-sm font-medium">Shop Now</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-cream min-h-screen py-10">
      <div className="container-wide max-w-3xl">
        {/* Steps indicator */}
        {step !== "done" && (
          <div className="flex items-center gap-3 mb-8">
            {(["shipping", "review"] as const).map((s, i) => (
              <React.Fragment key={s}>
                <div className={`flex items-center gap-2 text-sm font-medium ${step === s || (s === "shipping" && step === "review") ? "text-maroon" : "text-warm-gray"}`}>
                  <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${step === s ? "bg-maroon text-cream" : (i === 0 && step === "review") ? "bg-leaf-green text-white" : "bg-beige text-warm-gray"}`}>
                    {i === 0 && step === "review" ? "✓" : i + 1}
                  </span>
                  {s === "shipping" ? "Shipping" : "Review & Pay"}
                </div>
                {i === 0 && <div className="flex-1 h-px bg-beige" />}
              </React.Fragment>
            ))}
          </div>
        )}

        {/* ── STEP 1: Shipping ── */}
        {step === "shipping" && (
          <form onSubmit={handleShippingNext} className="space-y-5">
            <h1 className="text-xl font-bold font-serif text-maroon">Shipping Details</h1>

            {!isAuthenticated && (
              <div className="bg-gold/10 border border-gold/20 rounded-xl p-3 text-sm">
                <Link href="/account" className="text-maroon font-medium hover:underline">Sign in</Link>
                {" "}to save your address and track orders. Or continue as guest.
              </div>
            )}

            {error && <div className="bg-red-50 border border-red-100 rounded-xl p-3 text-sm text-red-600">{error}</div>}

            <div className="grid sm:grid-cols-2 gap-4">
              {[
                { label: "Full Name", key: "name", type: "text", placeholder: "Priya Sharma", full: false },
                { label: "Phone", key: "phone", type: "tel", placeholder: "9876543210", full: false },
                { label: "Full Address", key: "address", type: "text", placeholder: "Flat 4B, Green Heights, MG Road", full: true },
                { label: "City", key: "city", type: "text", placeholder: "Hyderabad", full: false },
                { label: "Pincode", key: "pincode", type: "text", placeholder: "500034", full: false },
              ].map((f) => (
                <div key={f.key} className={f.full ? "sm:col-span-2" : ""}>
                  <label className="text-xs font-medium text-warm-gray block mb-1.5">{f.label}</label>
                  <input type={f.type} required value={form[f.key as keyof ShippingForm]} placeholder={f.placeholder}
                    onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-beige bg-white text-sm text-charcoal focus:outline-none focus:ring-2 focus:ring-terracotta/30" />
                </div>
              ))}
              <div>
                <label className="text-xs font-medium text-warm-gray block mb-1.5">State</label>
                <select required value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-beige bg-white text-sm text-charcoal focus:outline-none">
                  <option value="">Select state</option>
                  {INDIAN_STATES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs font-medium text-warm-gray block mb-1.5">Order Notes (optional)</label>
                <textarea rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Gift message, specific requirements…"
                  className="w-full px-4 py-2.5 rounded-xl border border-beige bg-white text-sm text-charcoal focus:outline-none resize-none" />
              </div>
            </div>

            <button type="submit" className="w-full bg-maroon text-cream py-3 rounded-xl font-medium hover:bg-maroon-light transition-colors">
              Review Order →
            </button>
          </form>
        )}

        {/* ── STEP 2: Review ── */}
        {step === "review" && (
          <div className="space-y-5">
            <div className="flex items-center gap-3">
              <button onClick={() => setStep("shipping")} className="text-warm-gray hover:text-charcoal transition-colors">
                <ArrowLeft className="w-4 h-4" />
              </button>
              <h1 className="text-xl font-bold font-serif text-maroon">Review Your Order</h1>
            </div>

            {error && <div className="bg-red-50 border border-red-100 rounded-xl p-3 text-sm text-red-600">{error}</div>}

            {/* Items */}
            <div className="bg-white rounded-2xl border border-beige p-5 space-y-3">
              <h2 className="font-semibold text-charcoal text-sm">Items ({items.length})</h2>
              {items.map((item) => (
                <div key={item.id} className="flex justify-between text-sm py-2 border-b border-beige last:border-0">
                  <div>
                    <p className="font-medium text-charcoal">{item.name}</p>
                    <p className="text-xs text-warm-gray">Qty {item.quantity}{item.artisanName ? ` · by ${item.artisanName}` : ""}</p>
                  </div>
                  <p className="font-bold text-maroon">₹{(item.price * item.quantity).toLocaleString("en-IN")}</p>
                </div>
              ))}
              <div className="flex justify-between font-bold text-charcoal pt-1">
                <span>Total</span>
                <span className="text-maroon text-lg">₹{total.toLocaleString("en-IN")}</span>
              </div>
            </div>

            {/* Shipping */}
            <div className="bg-white rounded-2xl border border-beige p-5">
              <h2 className="font-semibold text-charcoal text-sm mb-3">Shipping To</h2>
              <p className="text-sm font-medium text-charcoal">{form.name} · {form.phone}</p>
              <p className="text-sm text-warm-gray">{form.address}, {form.city}, {form.state} — {form.pincode}</p>
            </div>

            {/* Wage impact */}
            <div className="bg-leaf-green/10 border border-leaf-green/20 rounded-2xl p-4">
              <p className="font-medium text-leaf-green text-sm">Your purchase sends ₹{artisanTotal.toLocaleString("en-IN")} directly to artisans</p>
              <p className="text-xs text-warm-gray mt-1">Wages are released within 3 days of delivery. Zero payment delays.</p>
            </div>

            <button onClick={handlePlaceOrder} disabled={loading}
              className="w-full flex items-center justify-center gap-2 bg-maroon text-cream py-3.5 rounded-xl font-medium hover:bg-maroon-light transition-colors disabled:opacity-70 text-base">
              {loading ? <><Loader2 className="w-5 h-5 animate-spin" /> Placing Order…</> : <><ShieldCheck className="w-5 h-5" /> Place Order</>}
            </button>
            <p className="text-xs text-center text-warm-gray">Payment collected securely at delivery (COD) or via UPI</p>
          </div>
        )}

        {/* ── STEP 3: Confirmation ── */}
        {step === "done" && placedOrder && (
          <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-10">
            <div className="w-16 h-16 rounded-full bg-leaf-green/15 flex items-center justify-center mx-auto mb-5">
              <CheckCircle className="w-8 h-8 text-leaf-green" />
            </div>
            <h1 className="text-2xl font-bold font-serif text-maroon mb-2">Order Placed! 🙏</h1>
            <p className="text-warm-gray mb-1">Your order has been sent to the artisan cluster.</p>
            <p className="font-mono text-lg font-bold text-maroon my-3">{placedOrder.orderNumber}</p>
            <p className="text-sm text-warm-gray mb-6">The village leader will assign your order to an artisan within a few hours.</p>
            <div className="flex gap-3 justify-center">
              <Link href={`/orders/${placedOrder.id}`}
                className="bg-maroon text-cream px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-maroon-light transition-colors">
                Track My Order
              </Link>
              <Link href="/marketplace" className="border border-beige text-warm-gray px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-beige transition-colors">
                Continue Shopping
              </Link>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
