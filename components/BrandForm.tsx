"use client";

import { useState } from "react";
import { Sparkles, Plus, X } from "lucide-react";

export interface BrandFormValues {
  brand: string;
  category: string;
  competitors: string[];
}

interface Props {
  onSubmit: (v: BrandFormValues) => void;
  loading: boolean;
  defaultValues?: Partial<BrandFormValues>;
}

const PRESETS: BrandFormValues[] = [
  {
    brand: "BiOptimizers",
    category: "magnesium supplement for sleep",
    competitors: ["Natural Vitality Calm", "Nature Made", "Thorne"],
  },
  {
    brand: "Liquid Death",
    category: "premium canned water for events",
    competitors: ["Voss", "Fiji", "LaCroix"],
  },
  {
    brand: "AG1",
    category: "daily greens powder",
    competitors: ["Bloom", "Huel Daily Greens", "Athletic Greens"],
  },
];

export default function BrandForm({ onSubmit, loading, defaultValues }: Props) {
  const [brand, setBrand] = useState(defaultValues?.brand ?? "");
  const [category, setCategory] = useState(defaultValues?.category ?? "");
  const [competitors, setCompetitors] = useState<string[]>(
    defaultValues?.competitors ?? ["", "", ""],
  );

  const fillPreset = (p: BrandFormValues) => {
    setBrand(p.brand);
    setCategory(p.category);
    setCompetitors([...p.competitors]);
  };

  const addCompetitor = () => {
    if (competitors.length >= 5) return;
    setCompetitors([...competitors, ""]);
  };

  const removeCompetitor = (i: number) => {
    setCompetitors(competitors.filter((_, idx) => idx !== i));
  };

  const setCompetitor = (i: number, v: string) => {
    const next = [...competitors];
    next[i] = v;
    setCompetitors(next);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      brand: brand.trim(),
      category: category.trim(),
      competitors: competitors.map((c) => c.trim()).filter(Boolean),
    });
  };

  const valid = brand.trim().length > 0 && category.trim().length > 1;

  return (
    <form onSubmit={handleSubmit} className="glass-strong rounded-2xl p-6 md:p-8 animate-slide-up">
      <div className="grid gap-5">
        <div>
          <label className="text-sm text-ink-300">Your brand</label>
          <input
            value={brand}
            onChange={(e) => setBrand(e.target.value)}
            placeholder="e.g. BiOptimizers"
            disabled={loading}
            className="mt-1.5 w-full rounded-lg bg-ink-900/60 border border-white/10 px-4 py-3 text-ink-50 placeholder:text-ink-500 focus:outline-none focus:border-brand-400/60 focus:ring-2 focus:ring-brand-400/20 transition"
          />
        </div>

        <div>
          <label className="text-sm text-ink-300">Product category / what you sell</label>
          <input
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="e.g. magnesium supplement for sleep"
            disabled={loading}
            className="mt-1.5 w-full rounded-lg bg-ink-900/60 border border-white/10 px-4 py-3 text-ink-50 placeholder:text-ink-500 focus:outline-none focus:border-brand-400/60 focus:ring-2 focus:ring-brand-400/20 transition"
          />
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label className="text-sm text-ink-300">Competitor brands (optional, up to 5)</label>
            <button
              type="button"
              onClick={addCompetitor}
              disabled={loading || competitors.length >= 5}
              className="text-xs text-brand-300 hover:text-brand-200 disabled:opacity-30 inline-flex items-center gap-1"
            >
              <Plus className="w-3 h-3" /> add
            </button>
          </div>
          <div className="mt-1.5 grid gap-2">
            {competitors.map((c, i) => (
              <div key={i} className="flex gap-2">
                <input
                  value={c}
                  onChange={(e) => setCompetitor(i, e.target.value)}
                  placeholder={`Competitor ${i + 1}`}
                  disabled={loading}
                  className="flex-1 rounded-lg bg-ink-900/60 border border-white/10 px-4 py-2.5 text-ink-50 placeholder:text-ink-500 focus:outline-none focus:border-brand-400/60 focus:ring-2 focus:ring-brand-400/20 transition"
                />
                {competitors.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeCompetitor(i)}
                    disabled={loading}
                    className="px-3 rounded-lg border border-white/10 text-ink-400 hover:text-ink-100 hover:bg-white/5 transition"
                    aria-label="remove competitor"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        <button
          type="submit"
          disabled={!valid || loading}
          className="mt-2 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-br from-brand-500 to-fuchsia-500 hover:from-brand-400 hover:to-fuchsia-400 disabled:from-ink-700 disabled:to-ink-700 disabled:text-ink-400 px-6 py-3.5 font-medium text-white shadow-lg shadow-brand-500/30 transition disabled:shadow-none"
        >
          <Sparkles className="w-4 h-4" />
          {loading ? "Running diagnostic…" : "Run AEO diagnostic"}
        </button>

        <div className="pt-2">
          <div className="text-xs text-ink-500 mb-2">Or try a preset:</div>
          <div className="flex flex-wrap gap-2">
            {PRESETS.map((p) => (
              <button
                key={p.brand}
                type="button"
                onClick={() => fillPreset(p)}
                disabled={loading}
                className="text-xs px-3 py-1.5 rounded-full border border-white/10 hover:border-brand-400/50 hover:bg-brand-500/10 text-ink-300 transition disabled:opacity-40"
              >
                {p.brand}
              </button>
            ))}
          </div>
        </div>
      </div>
    </form>
  );
}
