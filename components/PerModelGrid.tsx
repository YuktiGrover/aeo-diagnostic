"use client";

import {
  MODEL_BRAND_COLORS,
  MODEL_LABELS,
  type PerModelScore,
} from "@/lib/types";

interface Props {
  perModel: PerModelScore[];
}

function StatBlock({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <div>
      <div className="text-[10px] uppercase tracking-wider text-ink-500">
        {label}
      </div>
      <div className="text-lg font-semibold text-ink-100 tabular-nums">{value}</div>
      {hint && <div className="text-[10px] text-ink-500">{hint}</div>}
    </div>
  );
}

export default function PerModelGrid({ perModel }: Props) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {perModel.map((m) => {
        const color = MODEL_BRAND_COLORS[m.model];
        return (
          <div
            key={m.model}
            className="glass rounded-xl p-5 relative overflow-hidden"
          >
            <div
              className="absolute -top-12 -right-12 w-32 h-32 rounded-full blur-3xl opacity-30"
              style={{ background: color }}
            />
            <div className="flex items-center justify-between relative">
              <div>
                <div className="text-xs uppercase tracking-wider text-ink-400">model</div>
                <div className="text-lg font-semibold" style={{ color }}>
                  {MODEL_LABELS[m.model]}
                </div>
              </div>
              <div className="text-3xl font-semibold tabular-nums" style={{ color }}>
                {m.overall}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 mt-5 relative">
              <StatBlock label="Visibility" value={`${m.visibility}%`} />
              <StatBlock
                label="Avg rank"
                value={m.avgRank == null ? "—" : `#${m.avgRank}`}
                hint="when mentioned"
              />
              <StatBlock label="Sentiment" value={`${m.sentimentScore}%`} />
              <StatBlock label="Share of voice" value={`${m.shareOfVoice}%`} />
            </div>
          </div>
        );
      })}
    </div>
  );
}
