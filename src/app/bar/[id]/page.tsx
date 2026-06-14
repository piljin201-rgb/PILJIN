"use client";

import Link from "next/link";
import { notFound, useParams } from "next/navigation";
import { useEffect, useState } from "react";
import GenderRatioBar from "@/components/GenderRatioBar";
import CongestionBadge from "@/components/CongestionBadge";
import { mockBars } from "@/lib/mockData";
import { fetchBars } from "@/lib/db";
import {
  useAddReview,
  useBarStats,
  useCheckIn,
  useReviews,
} from "@/lib/hooks";
import { useNickname } from "@/lib/store";
import { isSupabaseConfigured } from "@/lib/supabase";
import { Bar, Gender } from "@/lib/types";

export default function BarDetailPage() {
  const params = useParams<{ id: string }>();

  const [bar, setBar] = useState<Bar | null>(null);
  useEffect(() => {
    if (!isSupabaseConfigured) {
      setBar(mockBars.find((b) => b.id === params.id) ?? null);
      return;
    }
    fetchBars().then((bars) => setBar(bars.find((b) => b.id === params.id) ?? null));
  }, [params.id]);

  const stats = useBarStats(bar);
  const reviews = useReviews(bar?.id ?? null);
  const checkIn = useCheckIn();
  const addReview = useAddReview();
  const [nickname] = useNickname();

  const [checkInDone, setCheckInDone] = useState(false);
  const onCheckIn = async (gender: Gender) => {
    if (!bar) return;
    await checkIn(bar.id, gender);
    setCheckInDone(true);
    setTimeout(() => setCheckInDone(false), 2500);
  };

  const [rating, setRating] = useState(5);
  const [soloFriendly, setSoloFriendly] = useState(true);
  const [reviewText, setReviewText] = useState("");
  const onSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bar || !reviewText.trim()) return;
    await addReview(bar.id, nickname, rating, soloFriendly, reviewText.trim());
    setReviewText("");
  };

  if (bar === null) {
    return (
      <div className="flex min-h-[100dvh] items-center justify-center text-sm text-neutral-400">
        불러오는 중...
      </div>
    );
  }
  if (!bar) notFound();

  const maleCount = stats?.maleCount ?? bar.baseMaleCount;
  const femaleCount = stats?.femaleCount ?? bar.baseFemaleCount;

  return (
    <div className="min-h-[100dvh] bg-neutral-950 pb-20 text-white">
      <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-neutral-800 bg-neutral-950/95 px-4 py-3 backdrop-blur">
        <Link href="/" className="text-neutral-400">←</Link>
        <div>
          <h1 className="text-base font-semibold">{bar.name}</h1>
          <p className="text-xs text-neutral-400">{bar.area} · {bar.address}</p>
        </div>
      </header>

      <main className="mx-auto max-w-md space-y-4 px-4 py-4">
        <section className="rounded-2xl border border-neutral-800 bg-neutral-900 p-4">
          <p className="text-sm text-neutral-300">{bar.description}</p>
          <div className="mt-3 flex items-center justify-between">
            <span className={`text-xs ${bar.isOpenNow ? "text-emerald-400" : "text-neutral-500"}`}>
              {bar.isOpenNow ? "영업중" : "영업종료"} · {bar.hours}
            </span>
            {stats && <CongestionBadge level={stats.congestion} />}
          </div>
          <div className="mt-3">
            <GenderRatioBar maleCount={maleCount} femaleCount={femaleCount} />
          </div>
          <div className="mt-3 text-xs text-neutral-500">전화 {bar.phone}</div>
        </section>

        <section className="rounded-2xl border border-neutral-800 bg-neutral-900 p-4">
          <h2 className="text-sm font-semibold">체크인</h2>
          <p className="mt-1 text-xs text-neutral-400">
            성별을 선택해 체크인하면 실시간 남녀 비율과 혼잡도가 업데이트됩니다.
          </p>
          <div className="mt-3 grid grid-cols-3 gap-2">
            <CheckInButton color="blue" label="남성" onClick={() => onCheckIn("male")} />
            <CheckInButton color="pink" label="여성" onClick={() => onCheckIn("female")} />
            <CheckInButton color="neutral" label="기타" onClick={() => onCheckIn("other")} />
          </div>
          {checkInDone && (
            <p className="mt-2 text-center text-xs text-amber-400">체크인 완료!</p>
          )}
        </section>

        <Link
          href={`/chat/${bar.id}`}
          className="block rounded-2xl border border-neutral-800 bg-neutral-900 p-4 text-center text-sm font-medium hover:bg-neutral-800"
        >
          💬 이 바 채팅방 입장
        </Link>

        <section className="rounded-2xl border border-neutral-800 bg-neutral-900 p-4">
          <h2 className="text-sm font-semibold">리뷰 작성</h2>
          <form className="mt-3 space-y-3" onSubmit={onSubmitReview}>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setRating(n)}
                  className={`text-xl ${n <= rating ? "text-amber-400" : "text-neutral-600"}`}
                  aria-label={`${n}점`}
                >
                  ★
                </button>
              ))}
            </div>
            <label className="flex items-center gap-2 text-xs text-neutral-300">
              <input
                type="checkbox"
                checked={soloFriendly}
                onChange={(e) => setSoloFriendly(e.target.checked)}
                className="accent-amber-400"
              />
              혼자 가기 편함
            </label>
            <textarea
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
              placeholder="한 줄 리뷰를 남겨주세요"
              className="w-full rounded-lg border border-neutral-700 bg-neutral-950 p-2 text-sm focus:border-amber-400 focus:outline-none"
              rows={2}
            />
            <button
              type="submit"
              className="w-full rounded-lg bg-amber-400 py-2 text-sm font-semibold text-neutral-900"
            >
              리뷰 등록 (+50P)
            </button>
          </form>
        </section>

        <section>
          <h2 className="mb-2 text-sm font-semibold">리뷰 ({reviews.length})</h2>
          {reviews.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-neutral-800 p-6 text-center text-xs text-neutral-500">
              아직 리뷰가 없습니다. 첫 리뷰를 남겨보세요.
            </p>
          ) : (
            <ul className="space-y-2">
              {reviews.map((r) => (
                <li key={r.id} className="rounded-2xl border border-neutral-800 bg-neutral-900 p-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-neutral-400">{r.nickname}</span>
                    <span className="text-amber-400 text-xs">{"★".repeat(r.rating)}</span>
                  </div>
                  <p className="mt-1 text-sm text-neutral-200">{r.content}</p>
                  {r.soloFriendly && (
                    <span className="mt-2 inline-block rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] text-amber-400">
                      혼자 가기 편함
                    </span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
}

function CheckInButton({
  color,
  label,
  onClick,
}: {
  color: "blue" | "pink" | "neutral";
  label: string;
  onClick: () => void;
}) {
  const cls = {
    blue: "border-blue-500 text-blue-400 hover:bg-blue-500/10",
    pink: "border-pink-500 text-pink-400 hover:bg-pink-500/10",
    neutral: "border-neutral-600 text-neutral-300 hover:bg-neutral-700/40",
  }[color];
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-lg border py-2 text-sm font-medium transition-colors ${cls}`}
    >
      {label}
    </button>
  );
}
