"use client";

import { RotateCcw } from "lucide-react";
import type { AggregateReport } from "@/lib/types";
import ScoreGauge from "./ScoreGauge";
import PerModelGrid from "./PerModelGrid";
import QueryMatrix from "./QueryMatrix";
import ShareOfVoice from "./ShareOfVoice";
import Quotes from "./Quotes";
import Recommendations from "./Recommendations";

interface Props {
  report: AggregateReport;
  onReset: () => void;
}

function StatCard({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <div className="glass rounded-xl p-4">
      <div className="text-[10px] uppercase tracking-wider text-ink-500">{label}</div>
      <div className="text-2xl font-semibold text-ink-50 tabular-nums mt-1">
        {value}
      </div>
      {hint && <div className="text-[11px] text-ink-500 mt-0.5">{hint}</div>}
    </div>
  );
}

export default function ReportCard({ report, onReset }: Props) {
  return (
    <div className="space-y-6 animate-slide-up">
      <div className="glass-strong rounded-2xl p-6 md:p-8 relative overflow-hidden">
        <div className="absolute -top-32 -left-32 w-80 h-80 rounded-full blur-3xl bg-brand-500/20" />
        <div className="absolute -bottom-32 -right-32 w-80 h-80 rounded-full blur-3xl bg-fuchsia-500/15" />
        <div className="grid grid-cols-1 md:grid-cols-[auto_1fr] gap-8 items-center relative">
          <ScoreGauge
            score={report.overall.score}
            grade={report.overall.grade}
          />
          <div>
            <div className="text-xs uppercase tracking-wider text-ink-400">
              AEO report card
            </div>
            <h2 className="text-3xl md:text-4xl font-semibold text-ink-50 mt-1">
              {report.brand}
            </h2>
            <div className="text-ink-400 text-sm">
              category: <span className="text-ink-200">{report.category}</span>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-5">
              <StatCard
                label="Visibility"
                value={`${report.overall.visibility}%`}
                hint="of all queries × models"
              />
              <StatCard
                label="Avg rank"
                value={
                  report.overall.avgRank == null
                    ? "—"
                    : `#${report.overall.avgRank}`
                }
                hint="when mentioned"
              />
              <StatCard
                label="Sentiment"
                value={`${report.overall.sentimentScore}%`}
                hint="positive · neutral · negative"
              />
              <StatCard
                label="Share of voice"
                value={`${report.overall.shareOfVoice}%`}
                hint="vs competitors"
              />
            </div>
            <button
              onClick={onReset}
              className="mt-5 inline-flex items-center gap-1.5 text-xs text-ink-400 hover:text-ink-100 transition"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Run another diagnostic
            </button>
          </div>
        </div>
      </div>

      <PerModelGrid perModel={report.perModel} />

      <Recommendations recommendations={report.recommendations} />

      <ShareOfVoice data={report.shareOfVoiceByEntity} />

      <Quotes runs={report.runs} brand={report.brand} />

      <QueryMatrix
        runs={report.runs}
        queries={report.queries}
        brand={report.brand}
      />
    </div>
  );
}
