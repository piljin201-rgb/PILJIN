"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { registerBar } from "@/lib/db";
import { isSupabaseConfigured } from "@/lib/supabase";

const AREA_OPTIONS = ["홍대", "강남", "이태원", "종로", "성수", "기타"];

export default function OwnerRegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    area: "홍대",
    address: "",
    lat: "37.5526",
    lng: "126.9226",
    phone: "",
    hours: "매일 18:00 - 02:00",
    description: "",
    soloFriendly: true,
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const setField = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSupabaseConfigured) {
      setError("Supabase가 연결되지 않아 등록할 수 없습니다.");
      return;
    }
    const lat = parseFloat(form.lat);
    const lng = parseFloat(form.lng);
    if (Number.isNaN(lat) || Number.isNaN(lng)) {
      setError("위도/경도를 숫자로 입력하세요.");
      return;
    }
    if (!form.name.trim() || !form.address.trim()) {
      setError("바 이름과 주소는 필수입니다.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const id = `bar_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
      await registerBar({
        id,
        name: form.name.trim(),
        address: form.address.trim(),
        lat,
        lng,
        phone: form.phone.trim(),
        hours: form.hours.trim(),
        description: form.description.trim(),
        area: form.area,
        is_solo_friendly: form.soloFriendly,
      });
      router.push(`/bar/${id}`);
    } catch (err) {
      setError((err as Error).message ?? "등록 실패");
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[100dvh] bg-neutral-950 pb-20 text-white">
      <header className="flex items-center gap-3 border-b border-neutral-800 px-4 py-3">
        <Link href="/owner" className="text-neutral-400">←</Link>
        <h1 className="text-lg font-bold">가게 등록</h1>
      </header>

      <form onSubmit={onSubmit} className="mx-auto max-w-md space-y-3 p-4">
        <Field label="바 이름" required>
          <input
            value={form.name}
            onChange={(e) => setField("name", e.target.value)}
            placeholder="예: 혼술바 홍대점"
            className="w-full rounded-lg border border-neutral-700 bg-neutral-900 px-3 py-2 text-sm focus:border-amber-400 focus:outline-none"
            required
          />
        </Field>

        <Field label="지역">
          <select
            value={form.area}
            onChange={(e) => setField("area", e.target.value)}
            className="w-full rounded-lg border border-neutral-700 bg-neutral-900 px-3 py-2 text-sm focus:border-amber-400 focus:outline-none"
          >
            {AREA_OPTIONS.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        </Field>

        <Field label="주소" required>
          <input
            value={form.address}
            onChange={(e) => setField("address", e.target.value)}
            placeholder="예: 서울 마포구 양화로 19길 7"
            className="w-full rounded-lg border border-neutral-700 bg-neutral-900 px-3 py-2 text-sm focus:border-amber-400 focus:outline-none"
            required
          />
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field label="위도">
            <input
              value={form.lat}
              onChange={(e) => setField("lat", e.target.value)}
              inputMode="decimal"
              className="w-full rounded-lg border border-neutral-700 bg-neutral-900 px-3 py-2 text-sm focus:border-amber-400 focus:outline-none"
            />
          </Field>
          <Field label="경도">
            <input
              value={form.lng}
              onChange={(e) => setField("lng", e.target.value)}
              inputMode="decimal"
              className="w-full rounded-lg border border-neutral-700 bg-neutral-900 px-3 py-2 text-sm focus:border-amber-400 focus:outline-none"
            />
          </Field>
        </div>
        <p className="text-[10px] text-neutral-500">
          위도/경도는 구글 지도에서 가게 위치를 우클릭 → 좌표 복사로 얻을 수 있습니다.
        </p>

        <Field label="전화번호">
          <input
            value={form.phone}
            onChange={(e) => setField("phone", e.target.value)}
            placeholder="02-1234-5678"
            className="w-full rounded-lg border border-neutral-700 bg-neutral-900 px-3 py-2 text-sm focus:border-amber-400 focus:outline-none"
          />
        </Field>

        <Field label="영업시간">
          <input
            value={form.hours}
            onChange={(e) => setField("hours", e.target.value)}
            className="w-full rounded-lg border border-neutral-700 bg-neutral-900 px-3 py-2 text-sm focus:border-amber-400 focus:outline-none"
          />
        </Field>

        <Field label="한 줄 소개">
          <textarea
            value={form.description}
            onChange={(e) => setField("description", e.target.value)}
            placeholder="예: 1인 다찌석 위주, 위스키 100여 종"
            rows={2}
            className="w-full rounded-lg border border-neutral-700 bg-neutral-900 px-3 py-2 text-sm focus:border-amber-400 focus:outline-none"
          />
        </Field>

        <label className="flex items-center gap-2 rounded-lg border border-neutral-800 bg-neutral-900 p-3 text-sm">
          <input
            type="checkbox"
            checked={form.soloFriendly}
            onChange={(e) => setField("soloFriendly", e.target.checked)}
            className="accent-amber-400"
          />
          혼자 가기 편한 바입니다
        </label>

        {error && (
          <p className="rounded-lg border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-300">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-lg bg-amber-400 py-3 text-sm font-semibold text-neutral-900 disabled:cursor-not-allowed disabled:bg-neutral-700 disabled:text-neutral-400"
        >
          {submitting ? "등록 중..." : "등록하기"}
        </button>
      </form>
    </div>
  );
}

function Field({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs text-neutral-400">
        {label}
        {required && <span className="ml-1 text-red-400">*</span>}
      </span>
      {children}
    </label>
  );
}
