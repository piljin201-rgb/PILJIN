interface Props {
  maleCount: number;
  femaleCount: number;
}

export default function GenderRatioBar({ maleCount, femaleCount }: Props) {
  const total = maleCount + femaleCount;
  const malePct = total === 0 ? 50 : Math.round((maleCount / total) * 100);
  const femalePct = 100 - malePct;

  return (
    <div className="w-full" suppressHydrationWarning>
      <div className="flex h-2 w-full overflow-hidden rounded-full bg-neutral-800">
        <div className="bg-blue-500" style={{ width: `${malePct}%` }} suppressHydrationWarning />
        <div className="bg-pink-500" style={{ width: `${femalePct}%` }} suppressHydrationWarning />
      </div>
      <div className="mt-1 flex justify-between text-xs text-neutral-400" suppressHydrationWarning>
        <span>남 {malePct}% ({maleCount})</span>
        <span>여 {femalePct}% ({femaleCount})</span>
      </div>
    </div>
  );
}
