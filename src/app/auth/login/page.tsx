"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { signInWithEmail, signInWithProvider, useUser } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/supabase";

export default function LoginPage() {
  const { user } = useUser();
  const [email, setEmail] = useState("");
  const [flash, setFlash] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [redirectTo, setRedirectTo] = useState("");

  useEffect(() => {
    setRedirectTo(`${window.location.origin}/auth/callback`);
  }, []);

  const onEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setFlash(null);
    setError(null);
    if (!email.trim()) return;
    setSubmitting(true);
    try {
      await signInWithEmail(email.trim(), redirectTo);
      setFlash("로그인 링크를 이메일로 보냈습니다. 메일함을 확인하세요.");
    } catch (err) {
      setError((err as Error).message ?? "로그인 실패");
    } finally {
      setSubmitting(false);
    }
  };

  const onOAuth = async (provider: "google" | "kakao") => {
    setError(null);
    try {
      await signInWithProvider(provider, redirectTo);
    } catch (err) {
      setError((err as Error).message ?? `${provider} 로그인 실패`);
    }
  };

  return (
    <div className="min-h-[100dvh] bg-neutral-950 pb-20 text-white">
      <header className="border-b border-neutral-800 px-4 py-3">
        <h1 className="text-lg font-bold">로그인 / 회원가입</h1>
      </header>

      <main className="mx-auto max-w-md space-y-4 p-4">
        {!isSupabaseConfigured && (
          <p className="rounded-lg border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-300">
            Supabase가 연결되지 않아 로그인할 수 없습니다.
          </p>
        )}

        {user && (
          <section className="rounded-2xl border border-emerald-400/40 bg-emerald-500/10 p-4">
            <p className="text-sm text-emerald-300">이미 로그인된 상태입니다</p>
            <p className="mt-1 text-base font-semibold">{user.displayName ?? user.email}</p>
            <Link href="/profile" className="mt-3 inline-block text-xs text-amber-400">
              내 정보로 →
            </Link>
          </section>
        )}

        <section className="space-y-3 rounded-2xl border border-neutral-800 bg-neutral-900 p-4">
          <h2 className="text-sm font-semibold">소셜 로그인</h2>
          <button
            onClick={() => onOAuth("kakao")}
            className="w-full rounded-lg bg-yellow-400 py-2.5 text-sm font-semibold text-neutral-900"
          >
            카카오로 계속하기
          </button>
          <button
            onClick={() => onOAuth("google")}
            className="w-full rounded-lg border border-neutral-700 bg-white py-2.5 text-sm font-semibold text-neutral-900"
          >
            Google로 계속하기
          </button>
          <p className="text-[10px] text-neutral-500">
            ※ 사용 전 Supabase Dashboard에서 OAuth 공급자를 활성화해야 합니다.
          </p>
        </section>

        <section className="space-y-3 rounded-2xl border border-neutral-800 bg-neutral-900 p-4">
          <h2 className="text-sm font-semibold">이메일로 로그인 (Magic Link)</h2>
          <form onSubmit={onEmailLogin} className="space-y-3">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm focus:border-amber-400 focus:outline-none"
              required
            />
            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-lg bg-amber-400 py-2.5 text-sm font-semibold text-neutral-900 disabled:cursor-not-allowed disabled:bg-neutral-700 disabled:text-neutral-400"
            >
              {submitting ? "전송 중..." : "로그인 링크 받기"}
            </button>
          </form>
          <p className="text-[10px] text-neutral-500">
            이메일로 도착하는 링크를 클릭하면 자동 로그인됩니다.
          </p>
        </section>

        {flash && (
          <p className="rounded-lg border border-amber-400/40 bg-amber-500/10 p-3 text-center text-sm text-amber-200">
            {flash}
          </p>
        )}
        {error && (
          <p className="rounded-lg border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-300">
            {error}
          </p>
        )}
      </main>
    </div>
  );
}
