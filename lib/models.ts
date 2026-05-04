import OpenAI from "openai";
import Anthropic from "@anthropic-ai/sdk";
import { GoogleGenerativeAI } from "@google/generative-ai";
import type { ModelId } from "./types";

const SHOPPER_SYSTEM = `You are a knowledgeable, helpful shopping assistant.
When a user asks for product recommendations, give a clear, ranked list of 3-7 specific real brands or products.
For each recommendation, include 1-2 sentences on why. Be concrete — name brands directly.
Do not refuse, do not over-disclaim, do not say "I cannot recommend specific brands". Today is May 2026.`;

export interface ModelCallResult {
  text: string;
  latencyMs: number;
}

async function callOpenAI(query: string): Promise<ModelCallResult> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error("OPENAI_API_KEY missing");
  const client = new OpenAI({ apiKey });
  const t0 = Date.now();
  const resp = await client.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      { role: "system", content: SHOPPER_SYSTEM },
      { role: "user", content: query },
    ],
    temperature: 0.7,
    max_tokens: 600,
  });
  return {
    text: resp.choices[0]?.message?.content ?? "",
    latencyMs: Date.now() - t0,
  };
}

async function callAnthropic(query: string): Promise<ModelCallResult> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) throw new Error("ANTHROPIC_API_KEY missing");
  const client = new Anthropic({ apiKey });
  const t0 = Date.now();
  const resp = await client.messages.create({
    model: "claude-3-5-haiku-20241022",
    max_tokens: 600,
    system: SHOPPER_SYSTEM,
    messages: [{ role: "user", content: query }],
  });
  const text = resp.content
    .map((c) => (c.type === "text" ? c.text : ""))
    .join("\n");
  return { text, latencyMs: Date.now() - t0 };
}

async function callGoogle(query: string): Promise<ModelCallResult> {
  const apiKey = process.env.GOOGLE_API_KEY;
  if (!apiKey) throw new Error("GOOGLE_API_KEY missing");
  const client = new GoogleGenerativeAI(apiKey);
  const model = client.getGenerativeModel({
    model: "gemini-1.5-flash",
    systemInstruction: SHOPPER_SYSTEM,
  });
  const t0 = Date.now();
  const resp = await model.generateContent(query);
  return {
    text: resp.response.text(),
    latencyMs: Date.now() - t0,
  };
}

export async function callModel(
  model: ModelId,
  query: string,
): Promise<ModelCallResult> {
  switch (model) {
    case "openai":
      return callOpenAI(query);
    case "anthropic":
      return callAnthropic(query);
    case "google":
      return callGoogle(query);
  }
}

export const ALL_MODELS: ModelId[] = ["openai", "anthropic", "google"];
