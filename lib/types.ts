export type ModelId = "openai" | "anthropic" | "google";

export const MODEL_LABELS: Record<ModelId, string> = {
  openai: "ChatGPT",
  anthropic: "Claude",
  google: "Gemini",
};

export const MODEL_BRAND_COLORS: Record<ModelId, string> = {
  openai: "#10a37f",
  anthropic: "#cc785c",
  google: "#4285f4",
};

export interface AnalyzeRequest {
  brand: string;
  category: string;
  competitors: string[];
  website?: string;
}

export interface CompetitorMention {
  name: string;
  rank: number | null;
}

export interface ResponseAnalysis {
  brandMentioned: boolean;
  brandRank: number | null;
  brandSentiment: "positive" | "neutral" | "negative" | "absent";
  competitorsMentioned: CompetitorMention[];
  keyAttributesMentioned: string[];
  bestQuoteAboutBrand: string | null;
  bestQuoteAboutCompetitor: { competitor: string; quote: string } | null;
}

export interface QueryRun {
  query: string;
  model: ModelId;
  rawResponse: string;
  latencyMs: number;
  analysis: ResponseAnalysis;
  error?: string;
}

export interface PerModelScore {
  model: ModelId;
  visibility: number;
  avgRank: number | null;
  sentimentScore: number;
  shareOfVoice: number;
  overall: number;
}

export interface AggregateReport {
  brand: string;
  category: string;
  competitors: string[];
  queries: string[];
  runs: QueryRun[];
  perModel: PerModelScore[];
  overall: {
    score: number;
    grade: string;
    visibility: number;
    avgRank: number | null;
    sentimentScore: number;
    shareOfVoice: number;
  };
  shareOfVoiceByEntity: { name: string; mentions: number; isYou: boolean }[];
  recommendations: string[];
  generatedAt: string;
}

export type StreamEvent =
  | { type: "queries"; queries: string[] }
  | { type: "run-start"; query: string; model: ModelId }
  | { type: "run-done"; run: QueryRun }
  | { type: "run-error"; query: string; model: ModelId; error: string }
  | { type: "report"; report: AggregateReport }
  | { type: "fatal"; error: string };
