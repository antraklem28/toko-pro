"use client";

import { supabase } from "./supabase";

export type Transaction = {
  id: string;
  customer: string;
  product: string;
  total: number;
  status: "Selesai" | "Diproses";
  created_at: string;
  synced: boolean;
};

const TRANSACTIONS_KEY = "tokopro.transactions";

export function getLocalTransactions(): Transaction[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(TRANSACTIONS_KEY) || "[]");
  } catch {
    return [];
  }
}

function saveLocalTransactions(items: Transaction[]) {
  localStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(items));
}

export function saveTransaction(item: Omit<Transaction, "id" | "created_at" | "synced">) {
  const transaction: Transaction = {
    ...item,
    id: `TRX-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
    created_at: new Date().toISOString(),
    synced: false,
  };
  const items = [transaction, ...getLocalTransactions()];
  saveLocalTransactions(items);
  window.dispatchEvent(new CustomEvent("tokopro:transactions"));
  void syncPendingTransactions();
  return transaction;
}

export async function syncPendingTransactions() {
  if (!supabase || !navigator.onLine) return;

  const local = getLocalTransactions();
  const pending = local.filter((item) => !item.synced);
  if (!pending.length) return;

  const { error } = await supabase.from("transactions").upsert(
    pending.map((item) => ({
      id: item.id,
      customer: item.customer,
      product: item.product,
      total: item.total,
      status: item.status,
      created_at: item.created_at,
    })),
    { onConflict: "id" }
  );

  if (!error) {
    const ids = new Set(pending.map((item) => item.id));
    saveLocalTransactions(
      local.map((item) => (ids.has(item.id) ? { ...item, synced: true } : item))
    );
    window.dispatchEvent(new CustomEvent("tokopro:transactions"));
  }
}

export async function pullTransactions() {
  if (!supabase || !navigator.onLine) return;

  const { data, error } = await supabase
    .from("transactions")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(100);

  if (error || !data) return;

  const local = getLocalTransactions();
  const merged = new Map(local.map((item) => [item.id, item]));
  for (const remote of data) {
    merged.set(remote.id, { ...remote, synced: true });
  }
  saveLocalTransactions(Array.from(merged.values()));
  window.dispatchEvent(new CustomEvent("tokopro:transactions"));
}
