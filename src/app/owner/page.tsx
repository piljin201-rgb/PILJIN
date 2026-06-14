"use client";

import Link from "next/link";
import { useState } from "react";
import GenderRatioBar from "@/components/GenderRatioBar";
import CongestionBadge from "@/components/CongestionBadge";
import { mockBars } from "@/lib/mockData";
import { useBars, useBarStats } from "@/lib/hooks";
import { isSupabaseConfigured } from "@/lib/supabase";

export default function OwnerDashboard() {
  const { bars: dbBars } = useBars();
  const bars = isSupabaseConfigured ? dbBars : mockBars;
  const [selectedBarId, setSelectedBarId] = useState<string>("");
  const selectedBar = bars.find((b) => b.id === (selectedBarId || bars[0]?.id)) ?? null;
  const stats = useBarStats(selectedBar);
  const total = stats ? stats.maleCount + stats.femaleCount : 0;

  if (!selectedBar) {
    return (
      <div className="flex min-h-[100dvh] items-center justify-center text-sm text-neutral-400">
        불러오는 중...
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] bg-neutral-950 pb-20 text-white">
      <header className="border-b border-neutral-800 px-4 py-3">
        <h1 className="text-lg font-bold">사장님 대시보드</h1>
        <p className="text-xs text-neutral-400">실시간 체크인과 남녀 비율을 확인하세요</p>
      </header>

      <main className="mx-auto max-w-md space-y-4 p-4">
        <section>
          <p className="mb-2 text-xs text-neutral-400">관리 중인 바</p>
          <select
            value={selectedBar.id}
            onChange={(e) => setSelectedBarId(e.target.value)}
            className="w-full rounded-lg border border-neutral-700 bg-neutral-900 px-3 py-2 text-sm focus:border-amber-400 focus:outline-none"
          >
            {bars.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name} ({b.area})
              </option>
            ))}
          </select>
        </section>

        <section className="grid grid-cols-2 gap-3">
          <Metric label="오늘 체크인" value={`${total}명`} />
          <Metric
            label="혼잡도"
            value={stats ? <CongestionBadge level={stats.congestion} /> : "—"}
          />
        </section>

        <section className="rounded-2xl border border-neutral-800 bg-neutral-900 p-4">
          <h2 className="text-sm font-semibold">남녀 비율</h2>
          <div className="mt-3">
            <GenderRatioBar
              maleCount={stats?.maleCount ?? selectedBar.baseMaleCount}
              femaleCount={stats?.femaleCount ?? selectedBar.baseFemaleCount}
            />
          </div>
        </section>

        <section className="rounded-2xl border border-neutral-800 bg-neutral-900 p-4">
          <h2 className="text-sm font-semibold">피크타임 (예시)</h2>
          <PeakTimeChart />
        </section>

        <Link
          href="/owner/register"
          className="block rounded-2xl border border-amber-400/40 bg-amber-500/10 p-4 hover:bg-amber-500/20"
        >
          <p className="text-sm font-semibold text-amber-300">+ 새 가게 등록</p>
          <p className="mt-1 text-xs text-neutral-300">내 가게를 혼술바에 등록하기</p>
        </Link>

        <Link
          href="/owner/coupons"
          className="block rounded-2xl border border-neutral-800 bg-neutral-900 p-4 hover:bg-neutral-800/60"
        >
          <p className="text-sm font-semibold">쿠폰 발행</p>
          <p className="mt-1 text-xs text-neutral-400">포인트로 사용 가능한 쿠폰 발행 · 관리</p>
        </Link>

        <ActionCard
          title="이벤트 푸시 발송"
          description="근처 유저에게 오늘의 이벤트 알림"
        />
      </main>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-neutral-800 bg-neutral-900 p-4">
      <p className="text-xs text-neutral-400">{label}</p>
      <div className="mt-1 text-xl font-bold">{value}</div>
    </div>
  );
}

function ActionCard({ title, description }: { title: string; description: string }) {
  return (
    <button
      type="button"
      onClick={() => alert("이 기능은 추후 활성화됩니다.")}
      className="w-full rounded-2xl border border-neutral-800 bg-neutral-900 p-4 text-left hover:bg-neutral-800/60"
    >
      <p className="text-sm font-semibold">{title}</p>
      <p className="mt-1 text-xs text-neutral-400">{description}</p>
    </button>
  );
}

const PEAK_HOURS = [18, 19, 20, 21, 22, 23, 0, 1];
const PEAK_VALUES = [10, 25, 55, 80, 95, 70, 40, 15];

function PeakTimeChart() {
  const max = Math.max(...PEAK_VALUES);
  return (
    <div className="mt-3 flex gap-1">
      {PEAK_HOURS.map((hour, i) => (
        <div key={hour} className="flex flex-1 flex-col items-center gap-1">
          <div className="flex h-32 w-full items-end">
            <div
              className="w-full rounded-t bg-amber-400/80"
              style={{ height: `${(PEAK_VALUES[i] / max) * 100}%` }}
            />
          </div>
          <span className="text-[10px] text-neutral-500">{hour}시</span>
        </div>
      ))}
    </div>
  );
}
