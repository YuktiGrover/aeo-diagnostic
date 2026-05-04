import OpenAI from "openai";
import type { AnalyzeRequest, ResponseAnalysis } from "./types";

const ANALYZER_SYSTEM = `You analyze AI shopping responses to extract structured data.
You must return ONLY a single JSON object that matches this exact shape:
{
  "brandMentioned": boolean,
  "brandRank": number | null,
  "brandSentiment": "positive" | "neutral" | "negative" | "absent",
  "competitorsMentioned": [{"name": string, "rank": number | null}],
  "keyAttributesMentioned": string[],
  "bestQuoteAboutBrand": string | null,
  "bestQuoteAboutCompetitor": {"competitor": string, "quote": string} | null
}

Rules:
- "brandRank" is the position the brand appears in the response's recommendation list (1 = first recommended, 2 = second, etc.). Null if not mentioned or no list.
- "brandSentiment" reflects the tone toward the brand. Use "absent" if the brand is not mentioned.
- "competitorsMentioned" should ONLY list brands from the provided competitor list that appear in the response.
- "keyAttributesMentioned" = up to 5 short phrases (e.g., "third-party tested", "organic", "affordable") that the response uses to justify recommendations.
- "bestQuoteAboutBrand" = a single short sentence (<=200 chars) verbatim from the response that mentions the brand. Null if absent.
- "bestQuoteAboutCompetitor" = the strongest verbatim sentence about ANY competitor (pick the most laudatory). Null if no competitor mentioned.`;

export async function analyzeResponse(
  req: AnalyzeRequest,
  query: string,
  rawResponse: string,
): Promise<ResponseAnalysis> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return heuristicAnalyze(req, rawResponse);

  try {
    const client = new OpenAI({ apiKey });
    const user = `BRAND: ${req.brand}
COMPETITORS: ${req.competitors.join(", ") || "(none specified)"}
QUERY: ${query}

RESPONSE TO ANALYZE:
"""
${rawResponse}
"""

Return the JSON object now.`;

    const completion = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: ANALYZER_SYSTEM },
        { role: "user", content: user },
      ],
      temperature: 0,
      response_format: { type: "json_object" },
    });

    const content = completion.choices[0]?.message?.content ?? "{}";
    const parsed = JSON.parse(content);
    return normalizeAnalysis(parsed, req);
  } catch {
    return heuristicAnalyze(req, rawResponse);
  }
}

function normalizeAnalysis(
  raw: any,
  req: AnalyzeRequest,
): ResponseAnalysis {
  const sentiment = ["positive", "neutral", "negative", "absent"].includes(
    raw?.brandSentiment,
  )
    ? raw.brandSentiment
    : "absent";

  const competitors = Array.isArray(raw?.competitorsMentioned)
    ? raw.competitorsMentioned
        .map((c: any) => ({
          name: String(c?.name ?? "").trim(),
          rank:
            typeof c?.rank === "number" && c.rank > 0
              ? Math.floor(c.rank)
              : null,
        }))
        .filter((c: any) => c.name.length > 0)
    : [];

  const attrs = Array.isArray(raw?.keyAttributesMentioned)
    ? raw.keyAttributesMentioned.slice(0, 5).map((a: any) => String(a))
    : [];

  return {
    brandMentioned: Boolean(raw?.brandMentioned),
    brandRank:
      typeof raw?.brandRank === "number" && raw.brandRank > 0
        ? Math.floor(raw.brandRank)
        : null,
    brandSentiment: sentiment,
    competitorsMentioned: competitors,
    keyAttributesMentioned: attrs,
    bestQuoteAboutBrand:
      typeof raw?.bestQuoteAboutBrand === "string"
        ? raw.bestQuoteAboutBrand.slice(0, 320)
        : null,
    bestQuoteAboutCompetitor:
      raw?.bestQuoteAboutCompetitor &&
      typeof raw.bestQuoteAboutCompetitor.quote === "string"
        ? {
            competitor: String(
              raw.bestQuoteAboutCompetitor.competitor ?? "",
            ),
            quote: raw.bestQuoteAboutCompetitor.quote.slice(0, 320),
          }
        : null,
  };
}

function heuristicAnalyze(
  req: AnalyzeRequest,
  text: string,
): ResponseAnalysis {
  const lower = text.toLowerCase();
  const brandMentioned = lower.includes(req.brand.toLowerCase());
  const competitorsMentioned = req.competitors
    .filter((c) => lower.includes(c.toLowerCase()))
    .map((name) => ({ name, rank: null }));
  return {
    brandMentioned,
    brandRank: null,
    brandSentiment: brandMentioned ? "neutral" : "absent",
    competitorsMentioned,
    keyAttributesMentioned: [],
    bestQuoteAboutBrand: null,
    bestQuoteAboutCompetitor: null,
  };
}
