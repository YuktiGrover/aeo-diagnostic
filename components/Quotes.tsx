"use client";

import { Quote } from "lucide-react";
import {
  MODEL_BRAND_COLORS,
  MODEL_LABELS,
  type QueryRun,
} from "@/lib/types";

interface Props {
  runs: QueryRun[];
  brand: string;
}

export default function Quotes({ runs, brand }: Props) {
  const brandQuotes = runs
    .filter((r) => r.analysis.bestQuoteAboutBrand)
    .map((r) => ({
      model: r.model,
      query: r.query,
      quote: r.analysis.bestQuoteAboutBrand!,
    }));

  const competitorQuotes = runs
    .filter((r) => r.analysis.bestQuoteAboutCompetitor)
    .map((r) => ({
      model: r.model,
      query: r.query,
      ...r.analysis.bestQuoteAboutCompetitor!,
    }));

  if (brandQuotes.length === 0 && competitorQuotes.length === 0) return null;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className="glass-strong rounded-2xl p-6">
        <div className="flex items-center gap-2 mb-1">
          <Quote className="w-4 h-4 text-emerald-300" />
          <div className="text-sm font-medium text-ink-100">
            What AI says about {brand}
          </div>
        </div>
        <div className="text-xs text-ink-500 mb-4">
          {brandQuotes.length} mention{brandQuotes.length === 1 ? "" : "s"}{" "}
          across all queries
        </div>
        <div className="space-y-3">
          {brandQuotes.length === 0 && (
            <div className="text-sm text-ink-500 italic">
              No model mentioned {brand}. This is the #1 thing to fix.
            </div>
          )}
          {brandQuotes.slice(0, 4).map((q, i) => (
            <div
              key={i}
              className="border-l-2 pl-3 py-1"
              style={{ borderColor: MODEL_BRAND_COLORS[q.model] }}
            >
              <div className="text-[10px] uppercase tracking-wider mb-1" style={{ color: MODEL_BRAND_COLORS[q.model] }}>
                {MODEL_LABELS[q.model]}
              </div>
              <div className="text-sm text-ink-200 leading-snug">"{q.quote}"</div>
              <div className="text-[11px] text-ink-500 mt-1 truncate">
                from: {q.query}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="glass-strong rounded-2xl p-6">
        <div className="flex items-center gap-2 mb-1">
          <Quote className="w-4 h-4 text-rose-300" />
          <div className="text-sm font-medium text-ink-100">
            What competitors are winning on
          </div>
        </div>
        <div className="text-xs text-ink-500 mb-4">
          The strongest praise AI gave to your competitors
        </div>
        <div className="space-y-3">
          {competitorQuotes.length === 0 && (
            <div className="text-sm text-ink-500 italic">
              No competitor stood out — opportunity wide open.
            </div>
          )}
          {competitorQuotes.slice(0, 4).map((q, i) => (
            <div
              key={i}
              className="border-l-2 pl-3 py-1"
              style={{ borderColor: MODEL_BRAND_COLORS[q.model] }}
            >
              <div className="text-[10px] uppercase tracking-wider mb-1 flex items-center gap-2">
                <span style={{ color: MODEL_BRAND_COLORS[q.model] }}>
                  {MODEL_LABELS[q.model]}
                </span>
                <span className="text-rose-300">› {q.competitor}</span>
              </div>
              <div className="text-sm text-ink-200 leading-snug">"{q.quote}"</div>
              <div className="text-[11px] text-ink-500 mt-1 truncate">
                from: {q.query}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
