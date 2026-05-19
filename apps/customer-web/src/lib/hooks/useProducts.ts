"use client";

import { useState, useEffect, useCallback } from "react";
import { productsApi, type Product, type ProductQuery, type ApiResponse } from "@/lib/api";

interface UseProductsResult {
  products: Product[];
  meta: ApiResponse<Product[]>["meta"] | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useProducts(query: ProductQuery = {}): UseProductsResult {
  const [products, setProducts] = useState<Product[]>([]);
  const [meta, setMeta] = useState<ApiResponse<Product[]>["meta"] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const queryKey = JSON.stringify(query);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await productsApi.list(query);
      setProducts(res.data);
      setMeta(res.meta ?? null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load products");
      setProducts([]);
    } finally {
      setLoading(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queryKey]);

  useEffect(() => { fetch(); }, [fetch]);

  return { products, meta, loading, error, refetch: fetch };
}

interface UseProductResult {
  product: Product | null;
  loading: boolean;
  error: string | null;
}

export function useProduct(slug: string): UseProductResult {
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    productsApi
      .get(slug)
      .then((res) => setProduct(res.data))
      .catch((err) => setError(err instanceof Error ? err.message : "Product not found"))
      .finally(() => setLoading(false));
  }, [slug]);

  return { product, loading, error };
}
