"use client";

import { useCallback, useEffect, useState } from "react";
import {
  BarStats,
  CheckIn,
  Congestion,
  Coupon,
  Gender,
  Message,
  MyCoupon,
  PointEntry,
  Review,
} from "./types";
import { mockBars } from "./mockData";

const KEYS = {
  checkins: "honssulbar:checkins",
  messages: "honssulbar:messages",
  points: "honssulbar:points",
  reviews: "honssulbar:reviews",
  nickname: "honssulbar:nickname",
  coupons: "honssulbar:coupons",
  myCoupons: "honssulbar:myCoupons",
} as const;

type Listener = () => void;
const listeners = new Set<Listener>();

function emit() {
  listeners.forEach((l) => l());
}

function read<T>(key: string): T[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T[]) : [];
  } catch {
    return [];
  }
}

function write<T>(key: string, value: T[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(key, JSON.stringify(value));
  emit();
}

function uid() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

/** Check-ins expire after 3 hours for live ratio calc. */
const CHECKIN_TTL_MS = 3 * 60 * 60 * 1000;

function activeCheckins(barId: string): CheckIn[] {
  const all = read<CheckIn>(KEYS.checkins);
  const cutoff = Date.now() - CHECKIN_TTL_MS;
  return all.filter((c) => c.barId === barId && c.createdAt >= cutoff);
}

function congestionFor(total: number): Congestion {
  if (total < 10) return "여유";
  if (total < 20) return "보통";
  return "혼잡";
}

export function getBarStats(barId: string): BarStats {
  const bar = mockBars.find((b) => b.id === barId);
  const base = bar ? { male: bar.baseMaleCount, female: bar.baseFemaleCount } : { male: 0, female: 0 };
  const checkins = activeCheckins(barId);
  const male = base.male + checkins.filter((c) => c.gender === "male").length;
  const female = base.female + checkins.filter((c) => c.gender === "female").length;
  return { maleCount: male, femaleCount: female, congestion: congestionFor(male + female) };
}

/** Subscribe React component to store updates. Returns true once mounted (use to avoid SSR hydration mismatch from localStorage reads). */
export function useStoreVersion(): boolean {
  const [mounted, setMounted] = useState(false);
  const [, setVersion] = useState(0);
  useEffect(() => {
    setMounted(true);
    const listener = () => setVersion((v) => v + 1);
    listeners.add(listener);
    const onStorage = (e: StorageEvent) => {
      if (e.key && Object.values(KEYS).includes(e.key as (typeof KEYS)[keyof typeof KEYS])) {
        listener();
      }
    };
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(listener);
      window.removeEventListener("storage", onStorage);
    };
  }, []);
  return mounted;
}

/* ---------- Check-ins ---------- */

export function addCheckIn(barId: string, gender: Gender) {
  const all = read<CheckIn>(KEYS.checkins);
  all.push({ id: uid(), barId, gender, createdAt: Date.now() });
  write(KEYS.checkins, all);
}

/* ---------- Messages ---------- */

export function getMessages(barId: string): Message[] {
  return read<Message>(KEYS.messages)
    .filter((m) => m.barId === barId)
    .sort((a, b) => a.createdAt - b.createdAt);
}

export function sendMessage(barId: string, nickname: string, content: string) {
  const all = read<Message>(KEYS.messages);
  all.push({ id: uid(), barId, nickname, content, createdAt: Date.now() });
  write(KEYS.messages, all);
}

/* ---------- Points ---------- */

export function getPointEntries(): PointEntry[] {
  return read<PointEntry>(KEYS.points).sort((a, b) => b.createdAt - a.createdAt);
}

export function getPointBalance(): number {
  return read<PointEntry>(KEYS.points).reduce((sum, p) => sum + p.amount, 0);
}

export function addPoints(amount: number, type: PointEntry["type"], barId?: string) {
  const all = read<PointEntry>(KEYS.points);
  all.push({ id: uid(), amount, type, barId, createdAt: Date.now() });
  write(KEYS.points, all);
}

/* ---------- Reviews ---------- */

export function getReviews(barId: string): Review[] {
  return read<Review>(KEYS.reviews)
    .filter((r) => r.barId === barId)
    .sort((a, b) => b.createdAt - a.createdAt);
}

export function addReview(
  barId: string,
  nickname: string,
  rating: number,
  soloFriendly: boolean,
  content: string,
) {
  const all = read<Review>(KEYS.reviews);
  all.push({
    id: uid(),
    barId,
    nickname,
    rating,
    soloFriendly,
    content,
    createdAt: Date.now(),
  });
  write(KEYS.reviews, all);
  addPoints(50, "review", barId);
}

/* ---------- Coupons ---------- */

export function getCoupons(barId?: string): Coupon[] {
  const all = read<Coupon>(KEYS.coupons);
  return (barId ? all.filter((c) => c.barId === barId) : all).sort(
    (a, b) => b.createdAt - a.createdAt,
  );
}

export function issueCoupon(
  barId: string,
  title: string,
  description: string,
  pointCost: number,
) {
  const all = read<Coupon>(KEYS.coupons);
  all.push({
    id: uid(),
    barId,
    title,
    description,
    pointCost,
    createdAt: Date.now(),
  });
  write(KEYS.coupons, all);
}

export function deleteCoupon(couponId: string) {
  const all = read<Coupon>(KEYS.coupons).filter((c) => c.id !== couponId);
  write(KEYS.coupons, all);
}

export function getMyCoupons(): MyCoupon[] {
  return read<MyCoupon>(KEYS.myCoupons).sort((a, b) => b.acquiredAt - a.acquiredAt);
}

function randomCode() {
  return Array.from({ length: 6 }, () =>
    "ABCDEFGHJKMNPQRSTUVWXYZ23456789".charAt(Math.floor(Math.random() * 31)),
  ).join("");
}

export type RedeemResult =
  | { ok: true; code: string }
  | { ok: false; reason: "insufficient_points" | "not_found" };

export function redeemCoupon(couponId: string): RedeemResult {
  const coupon = read<Coupon>(KEYS.coupons).find((c) => c.id === couponId);
  if (!coupon) return { ok: false, reason: "not_found" };
  const balance = getPointBalance();
  if (balance < coupon.pointCost) return { ok: false, reason: "insufficient_points" };

  const code = randomCode();
  const mine = read<MyCoupon>(KEYS.myCoupons);
  mine.push({
    id: uid(),
    couponId: coupon.id,
    barId: coupon.barId,
    redeemCode: code,
    acquiredAt: Date.now(),
    usedAt: null,
  });
  write(KEYS.myCoupons, mine);
  addPoints(-coupon.pointCost, "used", coupon.barId);
  return { ok: true, code };
}

export function markCouponUsed(myCouponId: string) {
  const all = read<MyCoupon>(KEYS.myCoupons).map((c) =>
    c.id === myCouponId ? { ...c, usedAt: Date.now() } : c,
  );
  write(KEYS.myCoupons, all);
}

/* ---------- Nickname (lightweight identity) ---------- */

export function useNickname(): [string, (value: string) => void] {
  const [nickname, setNickname] = useState("");
  useEffect(() => {
    const stored = window.localStorage.getItem(KEYS.nickname);
    if (stored) {
      setNickname(stored);
    } else {
      const generated = `혼술러${Math.floor(Math.random() * 9000 + 1000)}`;
      window.localStorage.setItem(KEYS.nickname, generated);
      setNickname(generated);
    }
  }, []);
  const update = useCallback((value: string) => {
    window.localStorage.setItem(KEYS.nickname, value);
    setNickname(value);
  }, []);
  return [nickname, update];
}
