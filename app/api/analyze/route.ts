import { NextRequest } from "next/server";
import { z } from "zod";
import { generateBuyerIntentQueries } from "@/lib/queries";
import { ALL_MODELS, callModel } from "@/lib/models";
import { analyzeResponse } from "@/lib/analyze";
import { buildReport } from "@/lib/score";
import { generateRecommendations } from "@/lib/recommendations";
import type { QueryRun, StreamEvent } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 60;

const Body = z.object({
  brand: z.string().min(1).max(80),
  category: z.string().min(2).max(120),
  competitors: z.array(z.string().min(1).max(80)).max(10),
  website: z.string().optional(),
});

export async function POST(req: NextRequest) {
  let payload: z.infer<typeof Body>;
  try {
    payload = Body.parse(await req.json());
  } catch (err) {
    return new Response(
      JSON.stringify({ error: "Invalid request body" }),
      { status: 400, headers: { "Content-Type": "application/json" } },
    );
  }

  const cleaned = {
    brand: payload.brand.trim(),
    category: payload.category.trim(),
    competitors: payload.competitors
      .map((c) => c.trim())
      .filter((c) => c.length > 0)
      .slice(0, 5),
    website: payload.website?.trim() || undefined,
  };

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const send = (ev: StreamEvent) => {
        controller.enqueue(encoder.encode(JSON.stringify(ev) + "\n"));
      };

      try {
        const queries = await generateBuyerIntentQueries(cleaned);
        send({ type: "queries", queries });

        const tasks: Promise<QueryRun>[] = [];
        for (const query of queries) {
          for (const model of ALL_MODELS) {
            send({ type: "run-start", query, model });
            tasks.push(
              (async (): Promise<QueryRun> => {
                try {
                  const { text, latencyMs } = await callModel(model, query);
                  const analysis = await analyzeResponse(
                    cleaned,
                    query,
                    text,
                  );
                  const run: QueryRun = {
                    query,
                    model,
                    rawResponse: text,
                    latencyMs,
                    analysis,
                  };
                  send({ type: "run-done", run });
                  return run;
                } catch (e: any) {
                  const errMsg = e?.message ?? String(e);
                  send({
                    type: "run-error",
                    query,
                    model,
                    error: errMsg,
                  });
                  return {
                    query,
                    model,
                    rawResponse: "",
                    latencyMs: 0,
                    analysis: {
                      brandMentioned: false,
                      brandRank: null,
                      brandSentiment: "absent" as const,
                      competitorsMentioned: [],
                      keyAttributesMentioned: [],
                      bestQuoteAboutBrand: null,
                      bestQuoteAboutCompetitor: null,
                    },
                    error: errMsg,
                  };
                }
              })(),
            );
          }
        }

        const runs = await Promise.all(tasks);
        const validRuns = runs.filter((r) => !r.error);
        const recommendations = await generateRecommendations(
          cleaned,
          validRuns,
        );
        const report = buildReport(cleaned, queries, runs, recommendations);
        send({ type: "report", report });
      } catch (e: any) {
        send({ type: "fatal", error: e?.message ?? String(e) });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      "X-Accel-Buffering": "no",
    },
  });
}
