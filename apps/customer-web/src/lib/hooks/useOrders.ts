"use client";

import { useState, useEffect, useCallback } from "react";
import { ordersApi, type Order } from "@/lib/api";
import { useAuthStore } from "@/store/authStore";

export function useMyOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  useEffect(() => {
    if (!isAuthenticated) { setLoading(false); return; }
    ordersApi
      .myOrders()
      .then((res) => setOrders(res.data))
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load orders"))
      .finally(() => setLoading(false));
  }, [isAuthenticated]);

  return { orders, loading, error };
}

export function useOrder(id: string) {
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  useEffect(() => {
    if (!id || !isAuthenticated) { setLoading(false); return; }
    ordersApi
      .get(id)
      .then((res) => setOrder(res.data))
      .catch((err) => setError(err instanceof Error ? err.message : "Order not found"))
      .finally(() => setLoading(false));
  }, [id, isAuthenticated]);

  return { order, loading, error };
}

export function useTrackOrder() {
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const track = useCallback(async (orderNumber: string) => {
    setLoading(true);
    setError(null);
    setOrder(null);
    try {
      const res = await ordersApi.getByNumber(orderNumber);
      setOrder(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Order not found. Check your order number.");
    } finally {
      setLoading(false);
    }
  }, []);

  return { order, loading, error, track };
}
