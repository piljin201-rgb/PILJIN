"use client";

import { supabase } from "./supabase";
import { getClientId } from "./clientId";
import {
  Bar,
  BarStats,
  Congestion,
  Coupon,
  Gender,
  Message,
  MyCoupon,
  PointEntry,
  Review,
} from "./types";

/** Throws if Supabase isn't configured. Use isSupabaseConfigured from ./supabase to check. */
function db() {
  if (!supabase) throw new Error("Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL/ANON_KEY.");
  return supabase;
}

const CHECKIN_TTL_MS = 3 * 60 * 60 * 1000;

function congestionFor(total: number): Congestion {
  if (total < 10) return "여유";
  if (total < 20) return "보통";
  return "혼잡";
}

/* ---------- Bars ---------- */

export async function fetchBars(): Promise<Bar[]> {
  const { data, error } = await db()
    .from("bars")
    .select("*")
    .order("name");
  if (error) throw error;
  return (data ?? []).map(rowToBar);
}

function rowToBar(row: Record<string, unknown>): Bar {
  return {
    id: row.id as string,
    name: row.name as string,
    address: row.address as string,
    lat: row.lat as number,
    lng: row.lng as number,
    phone: (row.phone as string) ?? "",
    hours: (row.hours as string) ?? "",
    description: (row.description as string) ?? "",
    is_solo_friendly: Boolean(row.is_solo_friendly),
    area: (row.area as string) ?? "",
    baseMaleCount: (row.base_male_count as number) ?? 0,
    baseFemaleCount: (row.base_female_count as number) ?? 0,
    isOpenNow: Boolean(row.is_open_now),
  };
}

export interface NewBarInput {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  phone: string;
  hours: string;
  description: string;
  area: string;
  is_solo_friendly: boolean;
}

export async function registerBar(input: NewBarInput): Promise<void> {
  const { error } = await db()
    .from("bars")
    .insert({
      id: input.id,
      name: input.name,
      address: input.address,
      lat: input.lat,
      lng: input.lng,
      phone: input.phone,
      hours: input.hours,
      description: input.description,
      area: input.area,
      is_solo_friendly: input.is_solo_friendly,
      base_male_count: 0,
      base_female_count: 0,
      is_open_now: true,
    });
  if (error) throw error;
}

/* ---------- Bar stats ---------- */

export async function fetchBarStats(bar: Bar): Promise<BarStats> {
  const cutoff = new Date(Date.now() - CHECKIN_TTL_MS).toISOString();
  const { data, error } = await db()
    .from("checkins")
    .select("gender")
    .eq("bar_id", bar.id)
    .gte("created_at", cutoff);
  if (error) throw error;
  const male = bar.baseMaleCount + (data ?? []).filter((c) => c.gender === "male").length;
  const female = bar.baseFemaleCount + (data ?? []).filter((c) => c.gender === "female").length;
  return { maleCount: male, femaleCount: female, congestion: congestionFor(male + female) };
}

/* ---------- Check-ins ---------- */

export async function addCheckIn(barId: string, gender: Gender): Promise<void> {
  const { error } = await db()
    .from("checkins")
    .insert({ bar_id: barId, client_id: getClientId(), gender });
  if (error) throw error;
}

/* ---------- Messages ---------- */

export async function fetchMessages(barId: string): Promise<Message[]> {
  const { data, error } = await db()
    .from("messages")
    .select("*")
    .eq("bar_id", barId)
    .order("created_at", { ascending: true })
    .limit(200);
  if (error) throw error;
  return (data ?? []).map((row) => ({
    id: row.id,
    barId: row.bar_id,
    nickname: row.nickname,
    content: row.content,
    createdAt: new Date(row.created_at).getTime(),
  }));
}

export async function sendMessage(barId: string, nickname: string, content: string): Promise<void> {
  const { error } = await db()
    .from("messages")
    .insert({ bar_id: barId, client_id: getClientId(), nickname, content });
  if (error) throw error;
}

export function subscribeToBarMessages(barId: string, onInsert: (m: Message) => void) {
  const channel = db()
    .channel(`bar:${barId}:messages`)
    .on(
      "postgres_changes",
      { event: "INSERT", schema: "public", table: "messages", filter: `bar_id=eq.${barId}` },
      (payload) => {
        const row = payload.new as Record<string, unknown>;
        onInsert({
          id: row.id as string,
          barId: row.bar_id as string,
          nickname: row.nickname as string,
          content: row.content as string,
          createdAt: new Date(row.created_at as string).getTime(),
        });
      },
    )
    .subscribe();
  return () => {
    db().removeChannel(channel);
  };
}

/* ---------- Points ---------- */

export async function fetchPointEntries(): Promise<PointEntry[]> {
  const { data, error } = await db()
    .from("points")
    .select("*")
    .eq("client_id", getClientId())
    .order("created_at", { ascending: false })
    .limit(200);
  if (error) throw error;
  return (data ?? []).map((row) => ({
    id: row.id,
    amount: row.amount,
    type: row.type,
    barId: row.bar_id ?? undefined,
    createdAt: new Date(row.created_at).getTime(),
  }));
}

export async function fetchPointBalance(): Promise<number> {
  const entries = await fetchPointEntries();
  return entries.reduce((sum, e) => sum + e.amount, 0);
}

export async function addPoints(
  amount: number,
  type: PointEntry["type"],
  barId?: string,
): Promise<void> {
  const { error } = await db()
    .from("points")
    .insert({ client_id: getClientId(), amount, type, bar_id: barId ?? null });
  if (error) throw error;
}

/* ---------- Reviews ---------- */

export async function fetchReviews(barId: string): Promise<Review[]> {
  const { data, error } = await db()
    .from("reviews")
    .select("*")
    .eq("bar_id", barId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []).map((row) => ({
    id: row.id,
    barId: row.bar_id,
    nickname: row.nickname,
    rating: row.rating,
    soloFriendly: row.solo_friendly,
    content: row.content ?? "",
    createdAt: new Date(row.created_at).getTime(),
  }));
}

export async function addReview(
  barId: string,
  nickname: string,
  rating: number,
  soloFriendly: boolean,
  content: string,
): Promise<void> {
  const { error } = await db()
    .from("reviews")
    .insert({
      bar_id: barId,
      client_id: getClientId(),
      nickname,
      rating,
      solo_friendly: soloFriendly,
      content,
    });
  if (error) throw error;
  await addPoints(50, "review", barId);
}

/* ---------- Coupons ---------- */

export async function fetchCoupons(barId?: string): Promise<Coupon[]> {
  let query = db().from("coupons").select("*").order("created_at", { ascending: false });
  if (barId) query = query.eq("bar_id", barId);
  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []).map((row) => ({
    id: row.id,
    barId: row.bar_id,
    title: row.title,
    description: row.description ?? "",
    pointCost: row.point_cost,
    createdAt: new Date(row.created_at).getTime(),
  }));
}

export async function issueCoupon(
  barId: string,
  title: string,
  description: string,
  pointCost: number,
): Promise<void> {
  const { error } = await db()
    .from("coupons")
    .insert({ bar_id: barId, title, description, point_cost: pointCost });
  if (error) throw error;
}

export async function deleteCoupon(couponId: string): Promise<void> {
  const { error } = await db().from("coupons").delete().eq("id", couponId);
  if (error) throw error;
}

export async function fetchMyCoupons(): Promise<MyCoupon[]> {
  const { data, error } = await db()
    .from("my_coupons")
    .select("*")
    .eq("client_id", getClientId())
    .order("acquired_at", { ascending: false });
  if (error) throw error;
  return (data ?? []).map((row) => ({
    id: row.id,
    couponId: row.coupon_id,
    barId: row.bar_id,
    redeemCode: row.redeem_code,
    acquiredAt: new Date(row.acquired_at).getTime(),
    usedAt: row.used_at ? new Date(row.used_at).getTime() : null,
  }));
}

function randomCode() {
  return Array.from({ length: 6 }, () =>
    "ABCDEFGHJKMNPQRSTUVWXYZ23456789".charAt(Math.floor(Math.random() * 31)),
  ).join("");
}

export type RedeemResult =
  | { ok: true; code: string }
  | { ok: false; reason: "insufficient_points" | "not_found" };

export async function redeemCoupon(couponId: string): Promise<RedeemResult> {
  const { data: coupon, error: cErr } = await db()
    .from("coupons")
    .select("*")
    .eq("id", couponId)
    .single();
  if (cErr || !coupon) return { ok: false, reason: "not_found" };

  const balance = await fetchPointBalance();
  if (balance < coupon.point_cost) return { ok: false, reason: "insufficient_points" };

  const code = randomCode();
  const { error: insErr } = await db().from("my_coupons").insert({
    coupon_id: coupon.id,
    client_id: getClientId(),
    bar_id: coupon.bar_id,
    redeem_code: code,
  });
  if (insErr) return { ok: false, reason: "not_found" };

  await addPoints(-coupon.point_cost, "used", coupon.bar_id);
  return { ok: true, code };
}

export async function markCouponUsed(myCouponId: string): Promise<void> {
  const { error } = await db()
    .from("my_coupons")
    .update({ used_at: new Date().toISOString() })
    .eq("id", myCouponId);
  if (error) throw error;
}
