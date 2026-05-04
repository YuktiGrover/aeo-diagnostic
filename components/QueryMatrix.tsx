"use client";

import { Fragment, useState } from "react";
import { Check, X, ChevronDown } from "lucide-react";
import {
  MODEL_BRAND_COLORS,
  MODEL_LABELS,
  type ModelId,
  type QueryRun,
} from "@/lib/types";

const MODELS: ModelId[] = ["openai", "anthropic", "google"];

interface Props {
  runs: QueryRun[];
  queries: string[];
  brand: string;
}

function highlight(
  text: string,
  brand: string,
  competitors: string[],
): React.ReactNode {
  if (!text) return null;
  const tokens: { text: string; isBrand?: boolean; isCompetitor?: boolean }[] = [];
  const all: { name: string; isBrand?: boolean; isCompetitor?: boolean }[] = [
    { name: brand, isBrand: true },
    ...competitors.map((c) => ({ name: c, isCompetitor: true })),
  ].filter((x) => x.name && x.name.length > 0);

  let remaining = text;
  while (remaining.length > 0) {
    let earliest: { idx: number; len: number; hit: (typeof all)[number] } | null = null;
    for (const a of all) {
      const idx = remaining.toLowerCase().indexOf(a.name.toLowerCase());
      if (idx >= 0 && (earliest == null || idx < earliest.idx)) {
        earliest = { idx, len: a.name.length, hit: a };
      }
    }
    if (!earliest) {
      tokens.push({ text: remaining });
      break;
    }
    if (earliest.idx > 0) tokens.push({ text: remaining.slice(0, earliest.idx) });
    tokens.push({
      text: remaining.slice(earliest.idx, earliest.idx + earliest.len),
      isBrand: earliest.hit.isBrand,
      isCompetitor: earliest.hit.isCompetitor,
    });
    remaining = remaining.slice(earliest.idx + earliest.len);
  }

  return tokens.map((t, i) =>
    t.isBrand ? (
      <mark
        key={i}
        className="bg-emerald-400/20 text-emerald-200 px-1 rounded"
      >
        {t.text}
      </mark>
    ) : t.isCompetitor ? (
      <mark
        key={i}
        className="bg-rose-400/15 text-rose-200 px-1 rounded"
      >
        {t.text}
      </mark>
    ) : (
      <span key={i}>{t.text}</span>
    ),
  );
}

export default function QueryMatrix({ runs, queries, brand }: Props) {
  const [openKey, setOpenKey] = useState<string | null>(null);

  const findRun = (q: string, m: ModelId) =>
    runs.find((r) => r.query === q && r.model === m);

  const competitorList = Array.from(
    new Set(
      runs.flatMap((r) => r.analysis.competitorsMentioned.map((c) => c.name)),
    ),
  );

  return (
    <div className="glass-strong rounded-2xl overflow-hidden">
      <div className="px-6 py-4 border-b border-white/5 flex items-center justify-between flex-wrap gap-3">
        <div>
          <div className="text-sm font-medium text-ink-100">
            Query × Model matrix
          </div>
          <div className="text-xs text-ink-500">
            Click any cell to read the model's full answer
          </div>
        </div>
        <div className="flex gap-3 text-[10px] uppercase tracking-wider">
          <span className="inline-flex items-center gap-1.5 text-emerald-300">
            <span className="w-2 h-2 rounded-sm bg-emerald-400" /> mentioned
          </span>
          <span className="inline-flex items-center gap-1.5 text-ink-500">
            <span className="w-2 h-2 rounded-sm bg-ink-600" /> not mentioned
          </span>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-xs uppercase tracking-wider text-ink-500">
              <th className="text-left font-medium px-6 py-3">Query</th>
              {MODELS.map((m) => (
                <th
                  key={m}
                  className="text-center font-medium px-3 py-3 whitespace-nowrap"
                  style={{ color: MODEL_BRAND_COLORS[m] }}
                >
                  {MODEL_LABELS[m]}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {queries.map((q) => {
              const expandedModel: ModelId | null =
                openKey && openKey.startsWith(q + "__")
                  ? (openKey.split("__")[1] as ModelId)
                  : null;
              const expandedRun = expandedModel ? findRun(q, expandedModel) : null;

              return (
                <Fragment key={q}>
                  <tr className="border-t border-white/5 hover:bg-white/[0.02]">
                    <td className="px-6 py-3 text-ink-200 max-w-[460px]">
                      <div className="flex items-center gap-2 min-w-0">
                        <ChevronDown
                          className={
                            "w-4 h-4 text-ink-500 transition flex-shrink-0 " +
                            (expandedModel ? "rotate-180" : "")
                          }
                        />
                        <span className="truncate" title={q}>{q}</span>
                      </div>
                    </td>
                    {MODELS.map((m) => {
                      const r = findRun(q, m);
                      const cellKey = `${q}__${m}`;
                      if (!r) {
                        return (
                          <td key={m} className="px-3 py-3 text-center">
                            <div className="inline-block w-9 h-9 rounded-md bg-white/5 animate-pulse-slow" />
                          </td>
                        );
                      }
                      return (
                        <td key={m} className="px-3 py-3 text-center">
                          <button
                            onClick={() =>
                              setOpenKey(openKey === cellKey ? null : cellKey)
                            }
                            className={
                              "inline-flex items-center justify-center w-9 h-9 rounded-md border transition " +
                              (r.analysis.brandMentioned
                                ? "border-emerald-400/40 bg-emerald-400/15 text-emerald-300 hover:bg-emerald-400/25"
                                : "border-white/10 bg-white/[0.02] text-ink-500 hover:bg-white/5")
                            }
                            aria-label={`${m} response for ${q}`}
                          >
                            {r.analysis.brandMentioned ? (
                              r.analysis.brandRank ? (
                                <span className="text-[11px] font-semibold">
                                  #{r.analysis.brandRank}
                                </span>
                              ) : (
                                <Check className="w-4 h-4" />
                              )
                            ) : (
                              <X className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                  {expandedRun && (
                    <tr className="bg-black/20 border-t border-white/5">
                      <td
                        colSpan={MODELS.length + 1}
                        className="px-6 py-4"
                      >
                        <div className="text-[10px] uppercase tracking-wider text-ink-500 mb-2">
                          {MODEL_LABELS[expandedModel!]} answered (
                          {expandedRun.latencyMs}ms)
                        </div>
                        <div className="text-sm text-ink-200 leading-relaxed whitespace-pre-wrap">
                          {highlight(
                            expandedRun.rawResponse,
                            brand,
                            competitorList,
                          )}
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
