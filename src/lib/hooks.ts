"use client";

import { useCallback, useEffect, useState } from "react";
import * as db from "./db";
import { isSupabaseConfigured, supabase } from "./supabase";
import { Bar, BarStats, Coupon, Message, MyCoupon, PointEntry, Review } from "./types";

/* ---------- Internal: cross-component refresh signal ---------- */

const listeners = new Set<() => void>();
function bumpAll() {
  listeners.forEach((l) => l());
}

function useBumpVersion() {
  const [v, setV] = useState(0);
  useEffect(() => {
    const fn = () => setV((x) => x + 1);
    listeners.add(fn);
    return () => {
      listeners.delete(fn);
    };
  }, []);
  return v;
}

/* ---------- Bars ---------- */

export function useBars() {
  const [bars, setBars] = useState<Bar[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }
    db.fetchBars()
      .then(setBars)
      .finally(() => setLoading(false));
  }, []);
  return { bars, loading };
}

/* ---------- Bar stats (live ratio + congestion) ---------- */

export function useBarStats(bar: Bar | null) {
  const v = useBumpVersion();
  const [stats, setStats] = useState<BarStats | null>(null);
  useEffect(() => {
    if (!bar || !isSupabaseConfigured) {
      setStats(null);
      return;
    }
    db.fetchBarStats(bar).then(setStats);
  }, [bar, v]);
  return stats;
}

export function useBarStatsMap(bars: Bar[]) {
  const v = useBumpVersion();
  const [statsMap, setStatsMap] = useState<Record<string, BarStats>>({});
  useEffect(() => {
    if (!isSupabaseConfigured || bars.length === 0) return;
    Promise.all(bars.map((b) => db.fetchBarStats(b).then((s) => [b.id, s] as const))).then(
      (pairs) => {
        const next: Record<string, BarStats> = {};
        for (const [id, s] of pairs) next[id] = s;
        setStatsMap(next);
      },
    );
  }, [bars, v]);
  return statsMap;
}

export function useCheckIn() {
  return useCallback(async (barId: string, gender: "male" | "female" | "other") => {
    await db.addCheckIn(barId, gender);
    bumpAll();
  }, []);
}

/* ---------- Messages (with realtime) ---------- */

export function useMessages(barId: string | null) {
  const [messages, setMessages] = useState<Message[]>([]);
  useEffect(() => {
    if (!barId || !isSupabaseConfigured) return;
    let cancelled = false;
    db.fetchMessages(barId).then((list) => {
      if (!cancelled) setMessages(list);
    });
    const unsub = db.subscribeToBarMessages(barId, (m) => {
      setMessages((prev) => (prev.some((p) => p.id === m.id) ? prev : [...prev, m]));
    });
    return () => {
      cancelled = true;
      unsub();
    };
  }, [barId]);
  return messages;
}

export function useSendMessage() {
  return useCallback(async (barId: string, nickname: string, content: string) => {
    await db.sendMessage(barId, nickname, content);
  }, []);
}

/* ---------- Points ---------- */

export function usePointBalance() {
  const v = useBumpVersion();
  const [balance, setBalance] = useState(0);
  useEffect(() => {
    if (!isSupabaseConfigured) return;
    db.fetchPointBalance().then(setBalance);
  }, [v]);
  return balance;
}

export function usePointEntries() {
  const v = useBumpVersion();
  const [entries, setEntries] = useState<PointEntry[]>([]);
  useEffect(() => {
    if (!isSupabaseConfigured) return;
    db.fetchPointEntries().then(setEntries);
  }, [v]);
  return entries;
}

export function useAddPoints() {
  return useCallback(
    async (amount: number, type: PointEntry["type"], barId?: string) => {
      await db.addPoints(amount, type, barId);
      bumpAll();
    },
    [],
  );
}

/* ---------- Reviews ---------- */

export function useReviews(barId: string | null) {
  const v = useBumpVersion();
  const [reviews, setReviews] = useState<Review[]>([]);
  useEffect(() => {
    if (!barId || !isSupabaseConfigured) return;
    db.fetchReviews(barId).then(setReviews);
  }, [barId, v]);
  return reviews;
}

export function useAddReview() {
  return useCallback(
    async (
      barId: string,
      nickname: string,
      rating: number,
      soloFriendly: boolean,
      content: string,
    ) => {
      await db.addReview(barId, nickname, rating, soloFriendly, content);
      bumpAll();
    },
    [],
  );
}

/* ---------- Coupons ---------- */

export function useCoupons(barId?: string) {
  const v = useBumpVersion();
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  useEffect(() => {
    if (!isSupabaseConfigured) return;
    db.fetchCoupons(barId).then(setCoupons);
  }, [barId, v]);
  return coupons;
}

export function useMyCoupons() {
  const v = useBumpVersion();
  const [myCoupons, setMyCoupons] = useState<MyCoupon[]>([]);
  useEffect(() => {
    if (!isSupabaseConfigured) return;
    db.fetchMyCoupons().then(setMyCoupons);
  }, [v]);
  return myCoupons;
}

export function useIssueCoupon() {
  return useCallback(
    async (barId: string, title: string, description: string, pointCost: number) => {
      await db.issueCoupon(barId, title, description, pointCost);
      bumpAll();
    },
    [],
  );
}

export function useDeleteCoupon() {
  return useCallback(async (couponId: string) => {
    await db.deleteCoupon(couponId);
    bumpAll();
  }, []);
}

export function useRedeemCoupon() {
  return useCallback(async (couponId: string) => {
    const result = await db.redeemCoupon(couponId);
    bumpAll();
    return result;
  }, []);
}

export function useMarkCouponUsed() {
  return useCallback(async (myCouponId: string) => {
    await db.markCouponUsed(myCouponId);
    bumpAll();
  }, []);
}

/** Suppress unused import warning for supabase (kept for future use). */
export { supabase };
