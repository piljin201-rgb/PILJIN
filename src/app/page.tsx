"use client";

import { useMemo, useState } from "react";
import MapView from "@/components/MapView";
import BarCard from "@/components/BarCard";
import FilterBar, { FilterKey } from "@/components/FilterBar";
import { mockBars } from "@/lib/mockData";
import { useBars, useBarStatsMap } from "@/lib/hooks";
import { isSupabaseConfigured } from "@/lib/supabase";
import { Bar } from "@/lib/types";

const SEOUL_CENTER = { lat: 37.5326, lng: 126.99 };

function distanceFromCenter(bar: Bar) {
  return Math.hypot(bar.lat - SEOUL_CENTER.lat, bar.lng - SEOUL_CENTER.lng);
}

export default function MapPage() {
  const { bars: dbBars, loading } = useBars();
  const bars = isSupabaseConfigured ? dbBars : mockBars;
  const statsMap = useBarStatsMap(bars);

  const [selectedBar, setSelectedBar] = useState<Bar | null>(null);
  const [activeFilters, setActiveFilters] = useState<Set<FilterKey>>(new Set());

  const toggleFilter = (key: FilterKey) => {
    setActiveFilters((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  };

  const visibleBars = useMemo(() => {
    let filtered = [...bars];
    if (activeFilters.has("femaleRatio")) {
      filtered = filtered.filter((b) => {
        const s = statsMap[b.id];
        return s ? s.femaleCount > s.maleCount : b.baseFemaleCount > b.baseMaleCount;
      });
    }
    if (activeFilters.has("lowCongestion")) {
      filtered = filtered.filter((b) => statsMap[b.id]?.congestion !== "혼잡");
    }
    if (activeFilters.has("openNow")) {
      filtered = filtered.filter((b) => b.isOpenNow);
    }
    if (activeFilters.has("distance")) {
      filtered = filtered.sort((a, b) => distanceFromCenter(a) - distanceFromCenter(b));
    }
    return filtered;
  }, [bars, statsMap, activeFilters]);

  return (
    <div className="flex h-[100dvh] flex-col bg-neutral-950">
      <header className="border-b border-neutral-800 px-4 py-3">
        <h1 className="text-lg font-bold text-white">혼술바</h1>
        <p className="text-xs text-neutral-400">혼자 가기 좋은 바를 지도에서 찾아보세요</p>
      </header>

      <FilterBar active={activeFilters} onToggle={toggleFilter} />

      <main className="relative flex-1 overflow-hidden">
        {isSupabaseConfigured && loading ? (
          <div className="flex h-full items-center justify-center text-sm text-neutral-400">
            불러오는 중...
          </div>
        ) : (
          <MapView
            bars={visibleBars}
            selectedBarId={selectedBar?.id ?? null}
            onSelectBar={setSelectedBar}
          />
        )}
      </main>

      {selectedBar && (
        <BarCard
          bar={selectedBar}
          stats={statsMap[selectedBar.id] ?? null}
          onClose={() => setSelectedBar(null)}
        />
      )}
    </div>
  );
}
