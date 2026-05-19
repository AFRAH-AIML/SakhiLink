"use client";

import { useState, useEffect } from "react";
import { clustersApi, type VillageCluster } from "@/lib/api";

export function useClusters() {
  const [clusters, setClusters] = useState<VillageCluster[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    clustersApi
      .list()
      .then((res) => setClusters(res.data))
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load clusters"))
      .finally(() => setLoading(false));
  }, []);

  return { clusters, loading, error };
}

export function useCluster(id: string) {
  const [cluster, setCluster] = useState<VillageCluster | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    clustersApi
      .get(id)
      .then((res) => setCluster(res.data))
      .catch((err) => setError(err instanceof Error ? err.message : "Cluster not found"))
      .finally(() => setLoading(false));
  }, [id]);

  return { cluster, loading, error };
}
