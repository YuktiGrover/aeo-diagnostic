"use client";

import {
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

interface Props {
  data: { name: string; mentions: number; isYou: boolean }[];
}

export default function ShareOfVoice({ data }: Props) {
  const max = Math.max(1, ...data.map((d) => d.mentions));
  return (
    <div className="glass-strong rounded-2xl p-6">
      <div className="text-sm font-medium text-ink-100 mb-1">
        Share of voice
      </div>
      <div className="text-xs text-ink-500 mb-4">
        How often each brand was mentioned across all 15 AI responses
      </div>
      <div className="h-[260px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            layout="vertical"
            margin={{ top: 8, right: 24, left: 0, bottom: 8 }}
          >
            <XAxis
              type="number"
              domain={[0, max + 1]}
              tick={{ fill: "#64748b", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              type="category"
              dataKey="name"
              tick={{ fill: "#cbd5e1", fontSize: 12 }}
              axisLine={false}
              tickLine={false}
              width={140}
            />
            <Tooltip
              cursor={{ fill: "rgba(255,255,255,0.04)" }}
              contentStyle={{
                background: "#0f172a",
                border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: 8,
                fontSize: 12,
              }}
              labelStyle={{ color: "#e2e8f0" }}
            />
            <Bar dataKey="mentions" radius={[4, 4, 4, 4]} barSize={18}>
              {data.map((d, i) => (
                <Cell
                  key={i}
                  fill={d.isYou ? "#34d399" : "#475569"}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
