"use client";

import { CheckCircle2, Loader2, AlertTriangle } from "lucide-react";
import { MODEL_LABELS, type ModelId, type QueryRun } from "@/lib/types";

interface Props {
  queries: string[];
  runs: QueryRun[];
  errors: { query: string; model: ModelId; error: string }[];
}

const MODELS: ModelId[] = ["openai", "anthropic", "google"];

export default function Progress({ queries, runs, errors }: Props) {
  const status = (q: string, m: ModelId): "done" | "error" | "pending" => {
    if (runs.find((r) => r.query === q && r.model === m)) return "done";
    if (errors.find((e) => e.query === q && e.model === m)) return "error";
    return "pending";
  };

  const total = queries.length * MODELS.length;
  const completed = runs.length + errors.length;
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0;

  return (
    <div className="glass-strong rounded-2xl p-6 animate-slide-up">
      <div className="flex items-center justify-between mb-5">
        <div>
          <div className="text-sm text-ink-300">Asking 3 AI models the questions your customers actually type</div>
          <div className="text-xs text-ink-500 mt-1">{completed} of {total} responses</div>
        </div>
        <div className="text-2xl font-semibold gradient-text tabular-nums">{pct}%</div>
      </div>

      <div className="h-1.5 w-full rounded-full bg-white/5 overflow-hidden mb-6">
        <div
          className="h-full bg-gradient-to-r from-brand-400 via-fuchsia-400 to-brand-400 bg-[length:200%_100%] animate-shimmer transition-[width] duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>

      <div className="space-y-3">
        {queries.map((q) => (
          <div key={q} className="grid grid-cols-1 md:grid-cols-[1fr_auto] gap-3 items-center">
            <div className="text-sm text-ink-200 truncate" title={q}>
              <span className="text-ink-500 mr-2">›</span>{q}
            </div>
            <div className="flex gap-1.5">
              {MODELS.map((m) => {
                const s = status(q, m);
                return (
                  <div
                    key={m}
                    className={
                      "flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] border " +
                      (s === "done"
                        ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-300"
                        : s === "error"
                          ? "border-amber-400/30 bg-amber-400/10 text-amber-300"
                          : "border-white/10 bg-white/[0.03] text-ink-400")
                    }
                  >
                    {s === "done" ? (
                      <CheckCircle2 className="w-3 h-3" />
                    ) : s === "error" ? (
                      <AlertTriangle className="w-3 h-3" />
                    ) : (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    )}
                    {MODEL_LABELS[m]}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
        {queries.length === 0 && (
          <div className="text-sm text-ink-400 flex items-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin" />
            Generating buyer-intent queries…
          </div>
        )}
      </div>
    </div>
  );
}
