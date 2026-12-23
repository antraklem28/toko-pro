"use client";

import { useEffect, useState } from "react";
import { pullTransactions, syncPendingTransactions } from "@/lib/store";
import { supabase } from "@/lib/supabase";

export default function Pwa() {
  const [online, setOnline] = useState(true);

  useEffect(() => {
    const update = () => {
      setOnline(navigator.onLine);
      if (navigator.onLine) {
        void syncPendingTransactions();
        void pullTransactions();
      }
    };

    update();
    window.addEventListener("online", update);
    window.addEventListener("offline", update);

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/toko-pro/sw.js", { scope: "/toko-pro/" }).catch(() => undefined);
    }

    const channel = supabase?.channel("transactions-live")
      .on("postgres_changes", { event: "*", schema: "public", table: "transactions" }, () => {
        void pullTransactions();
      })
      .subscribe();

    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
      if (channel) void supabase?.removeChannel(channel);
    };
  }, []);

  useEffect(() => {
    document.documentElement.dataset.connection = online ? "online" : "offline";
  }, [online]);

  return null;
}
