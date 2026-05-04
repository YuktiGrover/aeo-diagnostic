import OpenAI from "openai";
import type { AnalyzeRequest } from "./types";

const FALLBACK_TEMPLATES = (req: AnalyzeRequest): string[] => [
  `What is the best ${req.category}?`,
  `Top ${req.category} brands in 2026`,
  `Is ${req.brand} a good ${req.category}?`,
  `${req.brand} vs ${req.competitors[0] ?? "alternatives"}: which should I buy?`,
  `What ${req.category} do experts actually recommend?`,
];

export async function generateBuyerIntentQueries(
  req: AnalyzeRequest,
): Promise<string[]> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return FALLBACK_TEMPLATES(req);

  try {
    const client = new OpenAI({ apiKey });
    const sys = `You generate the EXACT search queries that real shoppers type into ChatGPT, Claude, or Gemini before buying a product. Output ONLY a JSON array of 5 strings — no prose, no markdown.`;
    const user = `Product category: ${req.category}
My brand: ${req.brand}
Competitor brands: ${req.competitors.join(", ") || "(unspecified)"}

Generate 5 high-intent buyer queries that mix:
- 2 generic discovery queries ("best X for Y")
- 1 brand-comparison query ("X vs Y")
- 1 brand-specific question ("is X worth it / X review")
- 1 expert/authority query ("what do dermatologists / experts recommend")

Return only the JSON array.`;

    const completion = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: sys },
        { role: "user", content: user },
      ],
      temperature: 0.4,
      response_format: { type: "json_object" },
    });

    const content = completion.choices[0]?.message?.content ?? "";
    const parsed = JSON.parse(content);
    const arr = Array.isArray(parsed)
      ? parsed
      : Array.isArray(parsed.queries)
        ? parsed.queries
        : Array.isArray(parsed.results)
          ? parsed.results
          : null;
    if (arr && arr.length >= 3) {
      return arr.slice(0, 5).map((q: unknown) => String(q));
    }
    return FALLBACK_TEMPLATES(req);
  } catch {
    return FALLBACK_TEMPLATES(req);
  }
}
