"use client";

import Link from "next/link";
import { Bar } from "@/lib/types";
import { getBarStats } from "@/lib/store";
import GenderRatioBar from "./GenderRatioBar";
import CongestionBadge from "./CongestionBadge";

interface Props {
  bar: Bar;
  onClose: () => void;
}

export default function BarCard({ bar, onClose }: Props) {
  const stats = getBarStats(bar.id);

  return (
    <div className="fixed inset-x-0 bottom-16 z-40 mx-auto max-w-md px-3">
      <div className="rounded-2xl border border-neutral-800 bg-neutral-900 p-4 shadow-xl">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-semibold text-white">{bar.name}</h3>
              {bar.is_solo_friendly && (
                <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-xs font-medium text-amber-400">
                  혼술 친화
                </span>
              )}
            </div>
            <p className="mt-0.5 text-xs text-neutral-400">{bar.area} · {bar.address}</p>
          </div>
          <button
            onClick={onClose}
            aria-label="닫기"
            className="text-neutral-500 hover:text-neutral-300"
          >
            ✕
          </button>
        </div>

        <p className="mt-2 text-sm text-neutral-300">{bar.description}</p>

        <div className="mt-3 flex items-center justify-between">
          <span className={`text-xs ${bar.isOpenNow ? "text-emerald-400" : "text-neutral-500"}`}>
            {bar.isOpenNow ? "영업중" : "영업종료"} · {bar.hours}
          </span>
          <CongestionBadge level={stats.congestion} />
        </div>

        <div className="mt-3">
          <GenderRatioBar maleCount={stats.maleCount} femaleCount={stats.femaleCount} />
        </div>

        <Link
          href={`/bar/${bar.id}`}
          className="mt-4 block w-full rounded-lg bg-amber-400 py-2 text-center text-sm font-semibold text-neutral-900"
        >
          상세 보기 · 체크인 · 채팅
        </Link>
      </div>
    </div>
  );
}
