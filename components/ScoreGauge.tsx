"use client";

interface Props {
  score: number;
  grade: string;
  label?: string;
}

export default function ScoreGauge({ score, grade, label }: Props) {
  const radius = 78;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - score / 100);

  const color =
    score >= 80
      ? "#34d399"
      : score >= 60
        ? "#a5b4fc"
        : score >= 40
          ? "#fbbf24"
          : "#f87171";

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-[200px] h-[200px]">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 200 200">
          <circle
            cx="100"
            cy="100"
            r={radius}
            stroke="rgba(255,255,255,0.06)"
            strokeWidth="14"
            fill="none"
          />
          <circle
            cx="100"
            cy="100"
            r={radius}
            stroke={color}
            strokeWidth="14"
            fill="none"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            style={{
              transition: "stroke-dashoffset 1.2s cubic-bezier(0.16,1,0.3,1)",
              filter: `drop-shadow(0 0 12px ${color}55)`,
            }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <div className="text-5xl font-semibold tabular-nums" style={{ color }}>
            {Math.round(score)}
          </div>
          <div className="text-xs text-ink-400 mt-1 uppercase tracking-wider">/ 100</div>
        </div>
      </div>
      <div className="mt-3 inline-flex items-baseline gap-2">
        <div className="text-xs text-ink-400 uppercase tracking-wider">grade</div>
        <div className="text-2xl font-bold" style={{ color }}>{grade}</div>
      </div>
      {label && <div className="text-sm text-ink-300 mt-1">{label}</div>}
    </div>
  );
}
