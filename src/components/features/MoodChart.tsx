"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { prepareChartData, type MoodEntryInput } from "@/lib/helpers/mood";
import type { ChartDataPoint } from "@/types";

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: ChartDataPoint }>;
}

function CustomMoodTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const point = payload[0].payload;

  return (
    <div className="rounded-xl bg-white dark:bg-slate-900 px-3 py-2 text-xs shadow-lg border border-slate-100 dark:border-slate-800">
      <p className="font-semibold text-slate-700 dark:text-slate-200">{point.fullDate}</p>
      {point.score !== null ? (
        <p className="text-indigo-600 dark:text-indigo-400 font-bold mt-0.5">
          Skor Mood: {point.score}/10{" "}
          <span className="font-normal text-slate-400">({point.entryCount} jurnal)</span>
        </p>
      ) : (
        <p className="text-slate-400 mt-0.5">Belum ada jurnal</p>
      )}
    </div>
  );
}

interface MoodChartProps {
  data?: ChartDataPoint[];
  entries?: MoodEntryInput[];
  days?: number;
}

export function MoodChart({ data, entries, days = 7 }: MoodChartProps) {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    requestAnimationFrame(() => {
      setIsMounted(true);
    });
  }, []);

  const chartData = useMemo(() => {
    if (!isMounted) return [];
    if (entries) return prepareChartData(entries, days);
    return data ?? [];
  }, [isMounted, entries, days, data]);

  if (!isMounted) {
    return (
      <div className="h-52 w-full flex items-center justify-center bg-slate-50/50 dark:bg-slate-800/30 rounded-xl animate-pulse">
        <span className="text-xs text-slate-300 dark:text-slate-600">Memuat grafik...</span>
      </div>
    );
  }

  const hasAnyScore = chartData.some((d) => d.score !== null);

  if (chartData.length === 0 || !hasAnyScore) {
    return (
      <div className="flex h-52 items-center justify-center text-sm text-slate-400">
        Belum ada data mood yang dianalisis
      </div>
    );
  }

  return (
    <div className="h-52 w-full" style={{ width: "100%", height: 208 }}>
      <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={undefined} aspect={undefined}>
        <AreaChart
          data={chartData}
          margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
        >
          <defs>
            <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
            </linearGradient>
          </defs>

          <CartesianGrid
            strokeDasharray="3 3"
            vertical={false}
            className="stroke-slate-100 dark:stroke-slate-800"
          />

          <XAxis
            dataKey="date"
            tick={{ fontSize: 10, fill: "#94a3b8" }}
            axisLine={false}
            tickLine={false}
            dy={10}
            interval={days > 10 ? 4 : 0}
          />
          <YAxis
            domain={[1, 10]}
            hide={false}
            tick={{ fontSize: 10, fill: "#94a3b8" }}
            axisLine={false}
            tickLine={false}
            tickCount={6}
          />

          <Tooltip
            content={<CustomMoodTooltip />}
            cursor={{
              stroke: "#6366f1",
              strokeWidth: 1,
              strokeDasharray: "4 4",
            }}
          />

          <Area
            type="monotone"
            dataKey="score"
            stroke="#6366f1"
            strokeWidth={3}
            fillOpacity={1}
            fill="url(#colorScore)"
            connectNulls
            dot={{ r: 3.5, fill: "#6366f1", strokeWidth: 2, stroke: "#ffffff" }}
            activeDot={{ r: 5.5, fill: "#4f46e5", strokeWidth: 2, stroke: "#ffffff" }}
            animationDuration={1000}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
