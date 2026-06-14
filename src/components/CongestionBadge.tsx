import { Congestion } from "@/lib/types";

const STYLES: Record<Congestion, string> = {
  여유: "bg-emerald-500/20 text-emerald-400",
  보통: "bg-amber-500/20 text-amber-400",
  혼잡: "bg-red-500/20 text-red-400",
};

export default function CongestionBadge({ level }: { level: Congestion }) {
  return (
    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${STYLES[level]}`}>
      {level}
    </span>
  );
}
