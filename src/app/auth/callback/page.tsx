"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@/lib/auth";

export default function AuthCallbackPage() {
  const router = useRouter();
  const { user, loading } = useUser();

  useEffect(() => {
    if (loading) return;
    router.replace(user ? "/profile" : "/auth/login");
  }, [user, loading, router]);

  return (
    <div className="flex min-h-[100dvh] items-center justify-center text-sm text-neutral-400">
      로그인 처리 중...
    </div>
  );
}
