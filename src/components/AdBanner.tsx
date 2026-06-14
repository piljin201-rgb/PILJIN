"use client";

import { useEffect, useRef } from "react";

interface Props {
  slot: string;
  className?: string;
}

export default function AdBanner({ slot, className = "" }: Props) {
  const ref = useRef<HTMLModElement>(null);
  const client = process.env.NEXT_PUBLIC_ADSENSE_CLIENT;

  useEffect(() => {
    if (!client) return;
    try {
      // @ts-expect-error AdSense pushes onto window.adsbygoogle at runtime.
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // Silently ignore — likely script not yet loaded.
    }
  }, [client]);

  if (!client) {
    return (
      <div
        className={`flex items-center justify-center rounded-lg border border-dashed border-neutral-700 bg-neutral-900/40 p-4 text-[11px] text-neutral-500 ${className}`}
      >
        광고 영역 (AdSense client 설정 시 노출)
      </div>
    );
  }

  return (
    <ins
      ref={ref}
      className={`adsbygoogle block ${className}`}
      style={{ display: "block" }}
      data-ad-client={client}
      data-ad-slot={slot}
      data-ad-format="auto"
      data-full-width-responsive="true"
    />
  );
}
