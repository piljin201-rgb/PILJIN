"use client";

import Link from "next/link";
import { mockBars } from "@/lib/mockData";
import { getBarStats, useStoreVersion } from "@/lib/store";

export default function ChatListPage() {
  useStoreVersion();
  return (
    <div className="min-h-[100dvh] bg-neutral-950 pb-20 text-white">
      <header className="border-b border-neutral-800 px-4 py-3">
        <h1 className="text-lg font-bold">채팅</h1>
        <p className="text-xs text-neutral-400">바별 실시간 채팅방에 참여하세요</p>
      </header>
      <ul className="mx-auto max-w-md space-y-2 p-3">
        {mockBars.map((bar) => {
          const stats = getBarStats(bar.id);
          return (
            <li key={bar.id}>
              <Link
                href={`/chat/${bar.id}`}
                className="block rounded-2xl border border-neutral-800 bg-neutral-900 p-4 hover:bg-neutral-800/60"
              >
                <div className="flex items-center justify-between">
                  <span className="font-medium">{bar.name}</span>
                  <span className="text-xs text-neutral-500">{bar.area}</span>
                </div>
                <p className="mt-1 text-xs text-neutral-400">
                  현재 {stats.maleCount + stats.femaleCount}명 체크인 · {stats.congestion}
                </p>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
