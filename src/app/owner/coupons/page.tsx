"use client";

import Link from "next/link";
import { useState } from "react";
import { mockBars } from "@/lib/mockData";
import { useBars, useCoupons, useDeleteCoupon, useIssueCoupon } from "@/lib/hooks";
import { isSupabaseConfigured } from "@/lib/supabase";

export default function OwnerCouponsPage() {
  const { bars: dbBars } = useBars();
  const bars = isSupabaseConfigured ? dbBars : mockBars;

  const [barId, setBarId] = useState<string>("");
  const effectiveBarId = barId || bars[0]?.id || "";
  const coupons = useCoupons(effectiveBarId || undefined);
  const issueCoupon = useIssueCoupon();
  const deleteCoupon = useDeleteCoupon();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [pointCost, setPointCost] = useState(500);

  const onIssue = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !effectiveBarId) return;
    await issueCoupon(effectiveBarId, title.trim(), description.trim(), Math.max(0, pointCost));
    setTitle("");
    setDescription("");
    setPointCost(500);
  };

  return (
    <div className="min-h-[100dvh] bg-neutral-950 pb-20 text-white">
      <header className="flex items-center gap-3 border-b border-neutral-800 px-4 py-3">
        <Link href="/owner" className="text-neutral-400">←</Link>
        <h1 className="text-lg font-bold">쿠폰 발행</h1>
      </header>

      <main className="mx-auto max-w-md space-y-4 p-4">
        <section className="rounded-2xl border border-neutral-800 bg-neutral-900 p-4">
          <p className="mb-2 text-xs text-neutral-400">대상 바</p>
          <select
            value={effectiveBarId}
            onChange={(e) => setBarId(e.target.value)}
            className="w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm focus:border-amber-400 focus:outline-none"
          >
            {bars.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        </section>

        <form
          onSubmit={onIssue}
          className="space-y-3 rounded-2xl border border-neutral-800 bg-neutral-900 p-4"
        >
          <h2 className="text-sm font-semibold">새 쿠폰 발행</h2>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="쿠폰 제목 (예: 하이볼 1잔 무료)"
            className="w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm focus:border-amber-400 focus:outline-none"
          />
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="상세 설명"
            rows={2}
            className="w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm focus:border-amber-400 focus:outline-none"
          />
          <label className="block">
            <span className="text-xs text-neutral-400">필요 포인트</span>
            <input
              type="number"
              min={0}
              step={100}
              value={pointCost}
              onChange={(e) => setPointCost(parseInt(e.target.value) || 0)}
              className="mt-1 w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm focus:border-amber-400 focus:outline-none"
            />
          </label>
          <button
            type="submit"
            className="w-full rounded-lg bg-amber-400 py-2 text-sm font-semibold text-neutral-900"
          >
            발행
          </button>
        </form>

        <section>
          <h2 className="mb-2 text-sm font-semibold">발행한 쿠폰 ({coupons.length})</h2>
          {coupons.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-neutral-800 p-6 text-center text-xs text-neutral-500">
              아직 발행한 쿠폰이 없습니다.
            </p>
          ) : (
            <ul className="space-y-2">
              {coupons.map((c) => (
                <li
                  key={c.id}
                  className="rounded-2xl border border-neutral-800 bg-neutral-900 p-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-medium">{c.title}</p>
                      <p className="mt-0.5 text-xs text-neutral-400">{c.description}</p>
                      <p className="mt-1 text-xs text-amber-400">{c.pointCost.toLocaleString()} P</p>
                    </div>
                    <button
                      onClick={() => deleteCoupon(c.id)}
                      className="text-xs text-red-400"
                    >
                      삭제
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
}
