import type {
  AggregateReport,
  AnalyzeRequest,
  ModelId,
  PerModelScore,
  QueryRun,
} from "./types";
import { ALL_MODELS } from "./models";

const SENTIMENT_VALUE: Record<string, number> = {
  positive: 1,
  neutral: 0.5,
  negative: 0,
  absent: 0,
};

function gradeFor(score: number): string {
  if (score >= 90) return "A+";
  if (score >= 80) return "A";
  if (score >= 70) return "B";
  if (score >= 60) return "C";
  if (score >= 45) return "D";
  return "F";
}

function clamp(n: number, min = 0, max = 100): number {
  return Math.max(min, Math.min(max, n));
}

function scoreSubset(runs: QueryRun[]): {
  visibility: number;
  avgRank: number | null;
  sentimentScore: number;
  shareOfVoice: number;
  overall: number;
} {
  if (runs.length === 0) {
    return {
      visibility: 0,
      avgRank: null,
      sentimentScore: 0,
      shareOfVoice: 0,
      overall: 0,
    };
  }

  const valid = runs.filter((r) => !r.error);
  const total = valid.length || 1;
  const mentions = valid.filter((r) => r.analysis.brandMentioned);
  const visibility = (mentions.length / total) * 100;

  const ranks = mentions
    .map((r) => r.analysis.brandRank)
    .filter((r): r is number => typeof r === "number" && r > 0);
  const avgRank =
    ranks.length > 0
      ? ranks.reduce((a, b) => a + b, 0) / ranks.length
      : null;

  // Position score: rank 1 = 100, rank 5 = 50, rank >=10 = 10. Null = 0.
  const positionScore =
    avgRank == null ? 0 : clamp(110 - avgRank * 12, 0, 100);

  const sentimentVals = mentions.map(
    (r) => SENTIMENT_VALUE[r.analysis.brandSentiment] ?? 0,
  );
  const sentimentScore =
    sentimentVals.length > 0
      ? (sentimentVals.reduce((a, b) => a + b, 0) / sentimentVals.length) * 100
      : 0;

  // Share of voice: brand mentions / (brand mentions + competitor mentions)
  let brandMentions = 0;
  let competitorMentions = 0;
  for (const r of valid) {
    if (r.analysis.brandMentioned) brandMentions++;
    competitorMentions += r.analysis.competitorsMentioned.length;
  }
  const shareOfVoice =
    brandMentions + competitorMentions > 0
      ? (brandMentions / (brandMentions + competitorMentions)) * 100
      : 0;

  const overall = clamp(
    visibility * 0.5 +
      positionScore * 0.25 +
      sentimentScore * 0.15 +
      shareOfVoice * 0.1,
    0,
    100,
  );

  return {
    visibility: round(visibility),
    avgRank: avgRank == null ? null : round(avgRank, 1),
    sentimentScore: round(sentimentScore),
    shareOfVoice: round(shareOfVoice),
    overall: round(overall),
  };
}

function round(n: number, decimals = 0): number {
  const k = Math.pow(10, decimals);
  return Math.round(n * k) / k;
}

export function buildReport(
  req: AnalyzeRequest,
  queries: string[],
  runs: QueryRun[],
  recommendations: string[],
): AggregateReport {
  const perModel: PerModelScore[] = ALL_MODELS.map((model) => {
    const subset = runs.filter((r) => r.model === model);
    const s = scoreSubset(subset);
    return {
      model,
      visibility: s.visibility,
      avgRank: s.avgRank,
      sentimentScore: s.sentimentScore,
      shareOfVoice: s.shareOfVoice,
      overall: s.overall,
    };
  });

  const overall = scoreSubset(runs);

  // Share of voice across all entities (you + competitors).
  const counts = new Map<string, number>();
  for (const r of runs) {
    if (r.analysis.brandMentioned) {
      counts.set(req.brand, (counts.get(req.brand) ?? 0) + 1);
    }
    for (const c of r.analysis.competitorsMentioned) {
      counts.set(c.name, (counts.get(c.name) ?? 0) + 1);
    }
  }
  // Make sure tracked competitors appear even with 0 mentions.
  for (const c of req.competitors) {
    if (!counts.has(c)) counts.set(c, 0);
  }
  if (!counts.has(req.brand)) counts.set(req.brand, 0);

  const shareOfVoiceByEntity = [...counts.entries()]
    .map(([name, mentions]) => ({
      name,
      mentions,
      isYou: name.toLowerCase() === req.brand.toLowerCase(),
    }))
    .sort((a, b) => b.mentions - a.mentions);

  return {
    brand: req.brand,
    category: req.category,
    competitors: req.competitors,
    queries,
    runs,
    perModel,
    overall: {
      score: overall.overall,
      grade: gradeFor(overall.overall),
      visibility: overall.visibility,
      avgRank: overall.avgRank,
      sentimentScore: overall.sentimentScore,
      shareOfVoice: overall.shareOfVoice,
    },
    shareOfVoiceByEntity,
    recommendations,
    generatedAt: new Date().toISOString(),
  };
}
