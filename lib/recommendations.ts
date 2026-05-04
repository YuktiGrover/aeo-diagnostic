import OpenAI from "openai";
import type { AnalyzeRequest, QueryRun } from "./types";

export async function generateRecommendations(
  req: AnalyzeRequest,
  runs: QueryRun[],
): Promise<string[]> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return [];

  const summary = runs.map((r) => ({
    query: r.query,
    model: r.model,
    brandMentioned: r.analysis.brandMentioned,
    brandRank: r.analysis.brandRank,
    sentiment: r.analysis.brandSentiment,
    competitorsThatBeatYou: r.analysis.competitorsMentioned
      .filter(
        (c) =>
          !r.analysis.brandMentioned ||
          (r.analysis.brandRank != null &&
            c.rank != null &&
            c.rank < r.analysis.brandRank),
      )
      .map((c) => c.name),
    attributesAIsValue: r.analysis.keyAttributesMentioned,
  }));

  const sys = `You are an Answer Engine Optimization (AEO) consultant for DTC brands.
Given a structured audit of how an AI shopping assistant responds to buyer queries, write 3-5 prioritized, SPECIFIC recommendations.
Each recommendation should be 1-2 sentences and directly actionable. No fluff. No "improve SEO". Be concrete: what content to create, which queries to target, which competitor angles to attack.
Return ONLY a JSON object: {"recommendations": ["...", "...", "..."]}.`;

  const user = `Brand: ${req.brand}
Category: ${req.category}
Competitors tracked: ${req.competitors.join(", ") || "(none)"}

Audit data:
${JSON.stringify(summary, null, 2)}`;

  try {
    const client = new OpenAI({ apiKey });
    const completion = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: sys },
        { role: "user", content: user },
      ],
      temperature: 0.3,
      response_format: { type: "json_object" },
    });
    const content = completion.choices[0]?.message?.content ?? "{}";
    const parsed = JSON.parse(content);
    if (Array.isArray(parsed?.recommendations)) {
      return parsed.recommendations.slice(0, 5).map((s: unknown) => String(s));
    }
    return [];
  } catch {
    return [];
  }
}
