"use client";

import { useEffect, useRef, useState } from "react";
import AdBanner from "@/components/AdBanner";
import {
  addPoints,
  getPointBalance,
  getPointEntries,
  useStoreVersion,
} from "@/lib/store";

const AD_DURATION = 10;

const POINT_TYPE_LABEL: Record<string, string> = {
  ad_watch: "광고 시청",
  mission: "미션 보상",
  used: "쿠폰 사용",
  review: "리뷰 작성",
};

export default function MissionPage() {
  useStoreVersion();
  const balance = getPointBalance();
  const entries = getPointEntries();

  const [watching, setWatching] = useState(false);
  const [remaining, setRemaining] = useState(AD_DURATION);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  const startAd = () => {
    if (watching) return;
    setWatching(true);
    setRemaining(AD_DURATION);
    intervalRef.current = setInterval(() => {
      setRemaining((r) => {
        if (r <= 1) {
          if (intervalRef.current) clearInterval(intervalRef.current);
          addPoints(100, "ad_watch");
          setWatching(false);
          return 0;
        }
        return r - 1;
      });
    }, 1000);
  };

  return (
    <div className="min-h-[100dvh] bg-neutral-950 pb-20 text-white">
      <header className="border-b border-neutral-800 px-4 py-3">
        <h1 className="text-lg font-bold">미션</h1>
        <p className="text-xs text-neutral-400">광고를 보고 포인트를 모아 혼술바에서 사용하세요</p>
      </header>

      <main className="mx-auto max-w-md space-y-4 p-4">
        <section className="rounded-2xl border border-amber-400/40 bg-gradient-to-br from-amber-500/20 to-neutral-900 p-5">
          <p className="text-xs text-amber-300">보유 포인트</p>
          <p className="mt-1 text-3xl font-bold">{balance.toLocaleString()} P</p>
        </section>

        <section className="rounded-2xl border border-neutral-800 bg-neutral-900 p-4">
          <h2 className="text-sm font-semibold">오늘의 미션</h2>
          <p className="mt-1 text-xs text-neutral-400">
            10초 광고를 시청하면 100포인트가 적립됩니다.
          </p>

          {watching ? (
            <div className="mt-4 space-y-3">
              <div className="flex h-32 items-center justify-center rounded-lg bg-neutral-800 text-sm text-neutral-300">
                광고 시청 중... ({remaining}초)
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-neutral-800">
                <div
                  className="h-full bg-amber-400 transition-all"
                  style={{ width: `${((AD_DURATION - remaining) / AD_DURATION) * 100}%` }}
                />
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={startAd}
              className="mt-4 w-full rounded-lg bg-amber-400 py-3 text-sm font-semibold text-neutral-900"
            >
              광고 보고 100P 받기
            </button>
          )}
        </section>

        <AdBanner slot="mission-banner" />

        <section>
          <h2 className="mb-2 text-sm font-semibold">포인트 내역</h2>
          {entries.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-neutral-800 p-6 text-center text-xs text-neutral-500">
              아직 포인트 내역이 없습니다.
            </p>
          ) : (
            <ul className="space-y-1">
              {entries.slice(0, 20).map((entry) => (
                <li
                  key={entry.id}
                  className="flex items-center justify-between rounded-lg border border-neutral-800 bg-neutral-900 px-3 py-2 text-sm"
                >
                  <div>
                    <p>{POINT_TYPE_LABEL[entry.type] ?? entry.type}</p>
                    <p className="text-[10px] text-neutral-500">
                      {new Date(entry.createdAt).toLocaleString("ko-KR")}
                    </p>
                  </div>
                  <span
                    className={entry.amount >= 0 ? "text-amber-400" : "text-red-400"}
                  >
                    {entry.amount > 0 ? "+" : ""}
                    {entry.amount} P
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
}
