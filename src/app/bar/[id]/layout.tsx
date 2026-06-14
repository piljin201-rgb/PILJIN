import type { Metadata } from "next";
import { mockBars } from "@/lib/mockData";

interface Props {
  params: { id: string };
  children: React.ReactNode;
}

export function generateMetadata({ params }: { params: { id: string } }): Metadata {
  const bar = mockBars.find((b) => b.id === params.id);
  if (!bar) return { title: "바를 찾을 수 없음" };
  return {
    title: bar.name,
    description: `${bar.area} ${bar.name} — ${bar.description}`,
    openGraph: {
      title: `${bar.name} | 혼술바`,
      description: bar.description,
    },
  };
}

export default function BarLayout({ children }: Props) {
  return children;
}
