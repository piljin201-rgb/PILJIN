"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useMyCoupons, usePointBalance } from "@/lib/hooks";
import { useNickname } from "@/lib/store";
import { signOut, useUser } from "@/lib/auth";
import {
  getNotifPermission,
  NotifPermission,
  requestNotifPermission,
  sendLocalNotification,
} from "@/lib/notifications";

export default function ProfilePage() {
  const { user } = useUser();
  const [nickname, setNickname] = useNickname();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(nickname);
  const balance = usePointBalance();
  const myCoupons = useMyCoupons();
  const activeCoupons = myCoupons.filter((c) => !c.usedAt).length;

  const [perm, setPerm] = useState<NotifPermission>("unsupported");
  useEffect(() => {
    setPerm(getNotifPermission());
  }, []);

  const onEnableNotif = async () => {
    const result = await requestNotifPermission();
    setPerm(result);
    if (result === "granted") {
      sendLocalNotification("혼술바 알림 켜짐", "이벤트와 채팅 알림을 받아볼 수 있어요.");
    }
  };

  const onSave = () => {
    if (draft.trim()) setNickname(draft.trim());
    setEditing(false);
  };

  return (
    <div className="min-h-[100dvh] bg-neutral-950 pb-20 text-white">
      <header className="border-b border-neutral-800 px-4 py-3">
        <h1 className="text-lg font-bold">내 정보</h1>
      </header>

      <main className="mx-auto max-w-md space-y-4 p-4">
        {user ? (
          <section className="rounded-2xl border border-emerald-400/40 bg-emerald-500/10 p-4">
            <p className="text-xs text-emerald-300">로그인됨</p>
            <p className="mt-1 text-base font-semibold">{user.displayName ?? user.email}</p>
            <button
              onClick={signOut}
              className="mt-2 text-xs text-red-400"
            >
              로그아웃
            </button>
          </section>
        ) : (
          <Link
            href="/auth/login"
            className="block rounded-2xl border border-amber-400/40 bg-amber-500/10 p-4 hover:bg-amber-500/20"
          >
            <p className="text-sm font-semibold text-amber-300">로그인 / 회원가입</p>
            <p className="mt-1 text-xs text-neutral-300">계정에 데이터를 안전하게 저장하세요</p>
          </Link>
        )}

        <section className="rounded-2xl border border-neutral-800 bg-neutral-900 p-4">
          <p className="text-xs text-neutral-400">닉네임</p>
          {editing ? (
            <div className="mt-2 flex gap-2">
              <input
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                className="flex-1 rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm focus:border-amber-400 focus:outline-none"
                autoFocus
              />
              <button
                onClick={onSave}
                className="rounded-lg bg-amber-400 px-3 text-sm font-semibold text-neutral-900"
              >
                저장
              </button>
            </div>
          ) : (
            <div className="mt-1 flex items-center justify-between">
              <p className="text-base font-semibold">{nickname || "..."}</p>
              <button
                onClick={() => {
                  setDraft(nickname);
                  setEditing(true);
                }}
                className="text-xs text-amber-400"
              >
                변경
              </button>
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-neutral-800 bg-neutral-900 p-4">
          <p className="text-xs text-neutral-400">보유 포인트</p>
          <p className="mt-1 text-2xl font-bold">{balance.toLocaleString()} P</p>
          <Link href="/mission" className="mt-3 inline-block text-xs text-amber-400">
            미션 탭에서 포인트 더 모으기 →
          </Link>
        </section>

        <Link
          href="/profile/coupons"
          className="block rounded-2xl border border-neutral-800 bg-neutral-900 p-4 hover:bg-neutral-800/60"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold">내 쿠폰</p>
              <p className="mt-1 text-xs text-neutral-400">
                포인트로 혼술바 할인 쿠폰 받기
              </p>
            </div>
            {activeCoupons > 0 && (
              <span className="rounded-full bg-amber-400 px-2 py-0.5 text-xs font-bold text-neutral-900">
                {activeCoupons}
              </span>
            )}
          </div>
        </Link>

        <section className="rounded-2xl border border-neutral-800 bg-neutral-900 p-4">
          <p className="text-sm font-semibold">푸시 알림</p>
          <p className="mt-1 text-xs text-neutral-400">
            동행 메시지·근처 바 이벤트 알림을 받아보세요.
          </p>
          <div className="mt-3 flex items-center justify-between">
            <span className="text-xs text-neutral-500">
              상태: <PermissionLabel value={perm} />
            </span>
            {perm === "default" && (
              <button
                onClick={onEnableNotif}
                className="rounded-lg bg-amber-400 px-3 py-1 text-xs font-semibold text-neutral-900"
              >
                알림 켜기
              </button>
            )}
          </div>
        </section>

        <Link
          href="/owner"
          className="block rounded-2xl border border-neutral-800 bg-neutral-900 p-4 hover:bg-neutral-800/60"
        >
          <p className="text-sm font-semibold">사장님이신가요?</p>
          <p className="mt-1 text-xs text-neutral-400">
            바 등록 · 통계 대시보드 · 쿠폰 발행
          </p>
        </Link>
      </main>
    </div>
  );
}

function PermissionLabel({ value }: { value: NotifPermission }) {
  switch (value) {
    case "granted":
      return <span className="text-emerald-400">허용됨</span>;
    case "denied":
      return <span className="text-red-400">거부됨 (브라우저 설정에서 변경)</span>;
    case "unsupported":
      return <span className="text-neutral-500">미지원 브라우저</span>;
    default:
      return <span className="text-neutral-400">미설정</span>;
  }
}
