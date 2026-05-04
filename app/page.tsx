"use client";

import { useState } from "react";
import BrandForm, { type BrandFormValues } from "@/components/BrandForm";
import Progress from "@/components/Progress";
import ReportCard from "@/components/ReportCard";
import { Bot, Github, Sparkles } from "lucide-react";
import type {
  AggregateReport,
  ModelId,
  QueryRun,
  StreamEvent,
} from "@/lib/types";

type Phase = "idle" | "running" | "done";

export default function Page() {
  const [phase, setPhase] = useState<Phase>("idle");
  const [queries, setQueries] = useState<string[]>([]);
  const [runs, setRuns] = useState<QueryRun[]>([]);
  const [errors, setErrors] = useState<
    { query: string; model: ModelId; error: string }[]
  >([]);
  const [report, setReport] = useState<AggregateReport | null>(null);
  const [fatal, setFatal] = useState<string | null>(null);

  const reset = () => {
    setPhase("idle");
    setQueries([]);
    setRuns([]);
    setErrors([]);
    setReport(null);
    setFatal(null);
  };

  const onSubmit = async (values: BrandFormValues) => {
    setPhase("running");
    setQueries([]);
    setRuns([]);
    setErrors([]);
    setReport(null);
    setFatal(null);

    try {
      const resp = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      if (!resp.ok || !resp.body) {
        const txt = await resp.text();
        setFatal(txt || `HTTP ${resp.status}`);
        setPhase("idle");
        return;
      }
      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        for (const line of lines) {
          if (!line.trim()) continue;
          try {
            const ev = JSON.parse(line) as StreamEvent;
            handleEvent(ev);
          } catch {
            // ignore malformed lines
          }
        }
      }
    } catch (e: any) {
      setFatal(e?.message ?? "Unexpected error");
      setPhase("idle");
    }
  };

  const handleEvent = (ev: StreamEvent) => {
    switch (ev.type) {
      case "queries":
        setQueries(ev.queries);
        break;
      case "run-done":
        setRuns((prev) => [...prev, ev.run]);
        break;
      case "run-error":
        setErrors((prev) => [
          ...prev,
          { query: ev.query, model: ev.model, error: ev.error },
        ]);
        break;
      case "report":
        setReport(ev.report);
        setPhase("done");
        break;
      case "fatal":
        setFatal(ev.error);
        setPhase("idle");
        break;
    }
  };

  return (
    <main className="min-h-screen">
      <div className="max-w-6xl mx-auto px-4 md:px-8 py-8 md:py-12">
        <header className="flex items-center justify-between mb-10">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-500 to-fuchsia-500 grid place-items-center shadow-lg shadow-brand-500/30">
              <Bot className="w-4 h-4 text-white" />
            </div>
            <span className="font-semibold text-ink-100">AEO Diagnostic</span>
            <span className="text-[10px] uppercase tracking-wider text-ink-500 ml-1">
              v0.1
            </span>
          </div>
          <a
            href="https://github.com"
            target="_blank"
            rel="noreferrer"
            className="text-ink-400 hover:text-ink-100 transition"
          >
            <Github className="w-5 h-5" />
          </a>
        </header>

        {phase === "idle" && (
          <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_1fr] gap-10 items-center">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-white/10 bg-white/[0.03] text-xs text-ink-300 mb-5">
                <Sparkles className="w-3 h-3 text-brand-300" />
                Answer Engine Optimization · for the AI-search era
              </div>
              <h1 className="text-4xl md:text-6xl font-semibold leading-tight tracking-tight">
                <span className="text-ink-50">How does your brand </span>
                <span className="gradient-text">rank inside AI?</span>
              </h1>
              <p className="text-ink-300 text-lg mt-5 max-w-xl leading-relaxed">
                Your customers are asking ChatGPT, Claude, and Gemini for product
                recommendations <em>right now</em>. We ask the same questions
                they do — and grade you against your competitors.
              </p>
              <div className="grid grid-cols-3 gap-3 mt-8 max-w-md">
                {[
                  { v: "3", l: "AI models" },
                  { v: "5", l: "buyer queries" },
                  { v: "<60s", l: "to your report" },
                ].map((s) => (
                  <div key={s.l} className="glass rounded-xl p-3">
                    <div className="text-2xl font-semibold gradient-text">
                      {s.v}
                    </div>
                    <div className="text-[11px] text-ink-400 uppercase tracking-wider mt-0.5">
                      {s.l}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <BrandForm onSubmit={onSubmit} loading={false} />
          </div>
        )}

        {phase === "running" && (
          <div className="max-w-3xl mx-auto">
            <Progress queries={queries} runs={runs} errors={errors} />
            {fatal && (
              <div className="mt-4 rounded-xl border border-rose-400/30 bg-rose-500/10 text-rose-200 p-4 text-sm">
                {fatal}
              </div>
            )}
          </div>
        )}

        {phase === "done" && report && (
          <ReportCard report={report} onReset={reset} />
        )}

        {fatal && phase === "idle" && (
          <div className="max-w-3xl mx-auto mt-6 rounded-xl border border-rose-400/30 bg-rose-500/10 text-rose-200 p-4 text-sm">
            {fatal}
          </div>
        )}

        <footer className="mt-16 text-center text-[11px] text-ink-500">
          Built with Next.js · Powered by OpenAI, Anthropic, and Google.
        </footer>
      </div>
    </main>
  );
}
