"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { mockBars } from "@/lib/mockData";
import { fetchBars } from "@/lib/db";
import {
  useCoupons,
  useMarkCouponUsed,
  useMyCoupons,
  usePointBalance,
  useRedeemCoupon,
} from "@/lib/hooks";
import { isSupabaseConfigured } from "@/lib/supabase";
import { Bar } from "@/lib/types";

export default function MyCouponsPage() {
  const balance = usePointBalance();
  const allCoupons = useCoupons();
  const myCoupons = useMyCoupons();
  const redeemCoupon = useRedeemCoupon();
  const markCouponUsed = useMarkCouponUsed();
  const [flash, setFlash] = useState<string | null>(null);

  const [bars, setBars] = useState<Bar[]>(mockBars);
  useEffect(() => {
    if (isSupabaseConfigured) fetchBars().then(setBars);
  }, []);

  const onRedeem = async (couponId: string) => {
    const result = await redeemCoupon(couponId);
    if (result.ok) {
      setFlash(`교환 완료! 사용 코드: ${result.code}`);
    } else if (result.reason === "insufficient_points") {
      setFlash("포인트가 부족합니다.");
    } else {
      setFlash("쿠폰을 찾을 수 없습니다.");
    }
    setTimeout(() => setFlash(null), 3000);
  };

  return (
    <div className="min-h-[100dvh] bg-neutral-950 pb-20 text-white">
      <header className="flex items-center gap-3 border-b border-neutral-800 px-4 py-3">
        <Link href="/profile" className="text-neutral-400">←</Link>
        <h1 className="text-lg font-bold">내 쿠폰</h1>
      </header>

      <main className="mx-auto max-w-md space-y-4 p-4">
        <section className="rounded-2xl border border-amber-400/40 bg-gradient-to-br from-amber-500/20 to-neutral-900 p-4">
          <p className="text-xs text-amber-300">보유 포인트</p>
          <p className="mt-1 text-2xl font-bold">{balance.toLocaleString()} P</p>
        </section>

        {flash && (
          <div className="rounded-lg border border-amber-400/40 bg-amber-500/10 p-3 text-center text-sm text-amber-200">
            {flash}
          </div>
        )}

        <section>
          <h2 className="mb-2 text-sm font-semibold">내가 받은 쿠폰</h2>
          {myCoupons.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-neutral-800 p-6 text-center text-xs text-neutral-500">
              교환한 쿠폰이 없습니다.
            </p>
          ) : (
            <ul className="space-y-2">
              {myCoupons.map((mc) => {
                const coupon = allCoupons.find((c) => c.id === mc.couponId);
                const bar = bars.find((b) => b.id === mc.barId);
                return (
                  <li
                    key={mc.id}
                    className={`rounded-2xl border p-3 ${
                      mc.usedAt
                        ? "border-neutral-800 bg-neutral-900/50 opacity-60"
                        : "border-amber-400/40 bg-neutral-900"
                    }`}
                  >
                    <p className="text-xs text-neutral-400">{bar?.name}</p>
                    <p className="mt-0.5 font-medium">{coupon?.title ?? "(삭제된 쿠폰)"}</p>
                    <div className="mt-2 flex items-center justify-between">
                      <code className="rounded bg-neutral-800 px-2 py-1 text-sm tracking-widest text-amber-400">
                        {mc.redeemCode}
                      </code>
                      {mc.usedAt ? (
                        <span className="text-xs text-neutral-500">사용 완료</span>
                      ) : (
                        <button
                          onClick={() => markCouponUsed(mc.id)}
                          className="text-xs text-red-400"
                        >
                          사용 처리
                        </button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section>
          <h2 className="mb-2 text-sm font-semibold">교환 가능한 쿠폰</h2>
          {allCoupons.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-neutral-800 p-6 text-center text-xs text-neutral-500">
              발행된 쿠폰이 없습니다. 사장님 대시보드에서 쿠폰을 발행해보세요.
            </p>
          ) : (
            <ul className="space-y-2">
              {allCoupons.map((c) => {
                const bar = bars.find((b) => b.id === c.barId);
                const canAfford = balance >= c.pointCost;
                return (
                  <li
                    key={c.id}
                    className="rounded-2xl border border-neutral-800 bg-neutral-900 p-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-xs text-neutral-400">{bar?.name}</p>
                        <p className="mt-0.5 font-medium">{c.title}</p>
                        <p className="mt-1 text-xs text-neutral-400">{c.description}</p>
                      </div>
                      <button
                        onClick={() => onRedeem(c.id)}
                        disabled={!canAfford}
                        className="shrink-0 rounded-lg bg-amber-400 px-3 py-2 text-xs font-semibold text-neutral-900 disabled:cursor-not-allowed disabled:bg-neutral-700 disabled:text-neutral-400"
                      >
                        {c.pointCost.toLocaleString()}P
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
}
