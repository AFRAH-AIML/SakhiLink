// ============================================================
// Offline Sync Hook — Module 10
// IndexedDB-backed local cache with retry queue
// ============================================================

"use client";

import { useEffect, useCallback } from "react";
import { openDB, type IDBPDatabase } from "idb";

const DB_NAME = "sakhilink-offline";
const DB_VERSION = 1;

interface OfflineAction {
  id: string;
  type: "cart_update" | "wishlist_update" | "order_create";
  payload: unknown;
  timestamp: number;
  retries: number;
}

let db: IDBPDatabase | null = null;

async function getDB() {
  if (db) return db;
  db = await openDB(DB_NAME, DB_VERSION, {
    upgrade(database) {
      // Products cache
      if (!database.objectStoreNames.contains("products")) {
        database.createObjectStore("products", { keyPath: "id" });
      }
      // Orders cache
      if (!database.objectStoreNames.contains("orders")) {
        database.createObjectStore("orders", { keyPath: "id" });
      }
      // Offline action queue
      if (!database.objectStoreNames.contains("action_queue")) {
        database.createObjectStore("action_queue", { keyPath: "id" });
      }
      // Clusters cache
      if (!database.objectStoreNames.contains("clusters")) {
        database.createObjectStore("clusters", { keyPath: "id" });
      }
    },
  });
  return db;
}

export async function cacheProducts(products: unknown[]) {
  const database = await getDB();
  const tx = database.transaction("products", "readwrite");
  await Promise.all([
    ...(products as { id: string }[]).map((p) => tx.store.put(p)),
    tx.done,
  ]);
}

export async function getCachedProducts(): Promise<unknown[]> {
  const database = await getDB();
  return database.getAll("products");
}

export async function cacheOrder(order: { id: string }) {
  const database = await getDB();
  await database.put("orders", order);
}

export async function getCachedOrders(): Promise<unknown[]> {
  const database = await getDB();
  return database.getAll("orders");
}

export async function queueOfflineAction(action: Omit<OfflineAction, "id" | "timestamp" | "retries">) {
  const database = await getDB();
  const id = `action-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
  await database.put("action_queue", {
    ...action,
    id,
    timestamp: Date.now(),
    retries: 0,
  });
  return id;
}

async function processQueue() {
  const database = await getDB();
  const actions = await database.getAll("action_queue");

  for (const action of actions as OfflineAction[]) {
    try {
      const response = await fetch("/api/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: action.type, payload: action.payload }),
      });

      if (response.ok) {
        await database.delete("action_queue", action.id);
      } else {
        await database.put("action_queue", { ...action, retries: action.retries + 1 });
      }
    } catch {
      // Still offline — leave in queue
      if (action.retries >= 5) {
        await database.delete("action_queue", action.id);
      }
    }
  }
}

export function useOfflineSync() {
  useEffect(() => {
    const handleOnline = () => {
      console.log("[SakhiLink] Connection restored — syncing offline queue...");
      processQueue();
    };

    window.addEventListener("online", handleOnline);
    // Process queue on mount if online
    if (navigator.onLine) processQueue();

    return () => window.removeEventListener("online", handleOnline);
  }, []);

  const addToQueue = useCallback(
    (type: OfflineAction["type"], payload: unknown) => {
      return queueOfflineAction({ type, payload });
    },
    []
  );

  return { addToQueue };
}
