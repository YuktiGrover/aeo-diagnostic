"use client";

import { Lightbulb } from "lucide-react";

interface Props {
  recommendations: string[];
}

export default function Recommendations({ recommendations }: Props) {
  if (!recommendations || recommendations.length === 0) return null;
  return (
    <div className="glass-strong rounded-2xl p-6 relative overflow-hidden">
      <div className="absolute -top-20 -right-20 w-60 h-60 rounded-full blur-3xl bg-fuchsia-500/15" />
      <div className="flex items-center gap-2 mb-4 relative">
        <Lightbulb className="w-4 h-4 text-fuchsia-300" />
        <div className="text-sm font-medium text-ink-100">
          Action items — written by an AEO consultant (GPT-4o-mini)
        </div>
      </div>
      <ol className="space-y-3 relative">
        {recommendations.map((r, i) => (
          <li key={i} className="flex gap-3 text-sm text-ink-200 leading-relaxed">
            <span className="flex-shrink-0 w-6 h-6 rounded-full bg-gradient-to-br from-brand-500 to-fuchsia-500 text-white text-xs font-semibold flex items-center justify-center">
              {i + 1}
            </span>
            <span>{r}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
