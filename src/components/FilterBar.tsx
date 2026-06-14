export type FilterKey = "femaleRatio" | "lowCongestion" | "openNow" | "distance";

const FILTERS: { key: FilterKey; label: string }[] = [
  { key: "femaleRatio", label: "여성비율 높음" },
  { key: "lowCongestion", label: "혼잡 적음" },
  { key: "openNow", label: "영업중" },
  { key: "distance", label: "거리순" },
];

interface Props {
  active: Set<FilterKey>;
  onToggle: (key: FilterKey) => void;
}

export default function FilterBar({ active, onToggle }: Props) {
  return (
    <div className="flex gap-2 overflow-x-auto px-3 py-2">
      {FILTERS.map((filter) => {
        const isActive = active.has(filter.key);
        return (
          <button
            key={filter.key}
            onClick={() => onToggle(filter.key)}
            className={`whitespace-nowrap rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
              isActive
                ? "border-amber-400 bg-amber-400/10 text-amber-400"
                : "border-neutral-700 text-neutral-300"
            }`}
          >
            {filter.label}
          </button>
        );
      })}
    </div>
  );
}
