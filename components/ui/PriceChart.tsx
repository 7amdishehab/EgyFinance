"use client";
import { useChartReady } from "@/hooks/useChartReady";
import {
  AreaChart,
  Area,
  XAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

interface DataPoint {
  time: string;
  price: number;
}

interface Props {
  data: DataPoint[];
  color: string;
  height?: number;
  showAxis?: boolean;
  gradientId?: string;
}

export default function PriceChart({
  data,
  color,
  height = 220,
  showAxis = true,
  gradientId,
}: Props) {
  const ready = useChartReady(150);
  const gid = gradientId ?? `grad-${color.replace(/[^a-z0-9]/gi, "")}`;

  return (
    <div style={{ width: "100%", minWidth: 0, height }}>
      {ready && data.length > 0 ? (
        <ResponsiveContainer
          width="100%"
          height="100%"
          minWidth={0}
          minHeight={1}
        >
          <AreaChart
            data={data}
            margin={{ top: 8, right: 4, bottom: 0, left: 4 }}
          >
            <defs>
              <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={color} stopOpacity={0.3} />
                <stop offset="100%" stopColor={color} stopOpacity={0} />
              </linearGradient>
            </defs>
            {showAxis && (
              <XAxis
                dataKey="time"
                tick={{ fill: "var(--text-3)", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                interval="preserveStartEnd"
              />
            )}
            <CartesianGrid vertical={false} stroke="rgba(255,255,255,0.04)" />
            <Tooltip
              contentStyle={{
                background: "var(--bg-card-2)",
                border: "1px solid var(--border-2)",
                borderRadius: "var(--r-sm)",
                fontSize: 12,
                color: "var(--text-1)",
              }}
              formatter={(v) => [
                typeof v === "number"
                  ? v.toLocaleString("en-US", { minimumFractionDigits: 2 })
                  : String(v ?? ""),
                "",
              ]}
              labelStyle={{ color: "var(--text-3)" }}
            />
            <Area
              type="monotone"
              dataKey="price"
              stroke={color}
              strokeWidth={2}
              fill={`url(#${gid})`}
              dot={false}
              activeDot={{ r: 4, fill: color, strokeWidth: 0 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      ) : (
        <div
          className="skeleton"
          style={{ width: "100%", height: "100%", borderRadius: "var(--r-sm)" }}
        />
      )}
    </div>
  );
}
