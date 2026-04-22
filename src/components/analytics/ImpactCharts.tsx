"use client";

import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
  PieChart, Pie, Cell,
  LineChart, Line, Area, AreaChart,
} from "recharts";
import type { CategoryItem, StatusItem, ActivityPoint } from "@/actions/analytics";

// ── Shared chart card wrapper ────────────────────────────────────────────────
function ChartCard({
  title,
  subtitle,
  children,
  className = "",
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`bg-white dark:bg-slate-900 rounded-[2rem] border border-slate-200 dark:border-slate-800 shadow-xl shadow-slate-200/30 dark:shadow-none p-8 overflow-hidden relative ${className}`}
    >
      <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-bl from-pink-500/5 to-transparent rounded-bl-full pointer-events-none" />
      <div className="mb-6 relative z-10">
        <h3 className="text-lg font-black text-slate-900 dark:text-white">{title}</h3>
        {subtitle && (
          <p className="text-xs text-slate-400 font-medium mt-1">{subtitle}</p>
        )}
      </div>
      <div className="relative z-10">{children}</div>
    </div>
  );
}

// ── Custom tooltip ───────────────────────────────────────────────────────────
function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 shadow-xl">
      <p className="text-xs font-bold text-slate-500 mb-1">{label}</p>
      {payload.map((entry: any, i: number) => (
        <p key={i} className="text-sm font-bold" style={{ color: entry.color }}>
          {entry.name}: {entry.value}
        </p>
      ))}
    </div>
  );
}

// ── 1. Bar Chart — Donations by Category ─────────────────────────────────────
export function CategoryBarChart({ data }: { data: CategoryItem[] }) {
  const hasData = data.some((d) => d.value > 0);

  return (
    <ChartCard title="Donations by Category" subtitle="Breakdown of all donations">
      {!hasData ? (
        <div className="h-[280px] flex items-center justify-center text-slate-400 font-medium text-sm">
          No donation data available yet
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={data} barCategoryGap="30%">
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
            <XAxis
              dataKey="name"
              tick={{ fill: "#94a3b8", fontWeight: 700, fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: "#94a3b8", fontWeight: 700, fontSize: 12 }}
              axisLine={false}
              tickLine={false}
              allowDecimals={false}
            />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="value" name="Donations" radius={[12, 12, 0, 0]}>
              {data.map((entry, index) => (
                <Cell key={index} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      )}
    </ChartCard>
  );
}

// ── 2. Pie Chart — Contribution Distribution ─────────────────────────────────
export function ContributionPieChart({ data }: { data: CategoryItem[] }) {
  const hasData = data.some((d) => d.value > 0);
  const total = data.reduce((s, d) => s + d.value, 0);

  const RADIAN = Math.PI / 180;
  const renderCustomizedLabel = ({
    cx, cy, midAngle, innerRadius, outerRadius, percent,
  }: any) => {
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);
    if (percent < 0.05) return null;
    return (
      <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" fontWeight={800} fontSize={13}>
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    );
  };

  return (
    <ChartCard title="Contribution Distribution" subtitle="Percentage split by category">
      {!hasData ? (
        <div className="h-[280px] flex items-center justify-center text-slate-400 font-medium text-sm">
          No donation data available yet
        </div>
      ) : (
        <div className="flex flex-col items-center">
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={renderCustomizedLabel}
                outerRadius={110}
                dataKey="value"
                stroke="none"
                animationBegin={200}
                animationDuration={800}
              >
                {data.map((entry, index) => (
                  <Cell key={index} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex gap-6 mt-2">
            {data.map((item) => (
              <div key={item.name} className="flex items-center gap-2">
                <span
                  className="w-3 h-3 rounded-full inline-block"
                  style={{ backgroundColor: item.color }}
                />
                <span className="text-xs font-bold text-slate-500">
                  {item.name} ({total > 0 ? Math.round((item.value / total) * 100) : 0}%)
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </ChartCard>
  );
}

// ── 3. Area Chart — Activity Over Time ───────────────────────────────────────
export function ActivityAreaChart({ data }: { data: ActivityPoint[] }) {
  const hasData = data.some((d) => d.total > 0);

  return (
    <ChartCard title="Activity Over Time" subtitle="Daily donation trends" className="col-span-full">
      {!hasData ? (
        <div className="h-[280px] flex items-center justify-center text-slate-400 font-medium text-sm">
          No activity data available yet
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={data}>
            <defs>
              <linearGradient id="colorFood" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#E53935" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#E53935" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="colorClothes" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#1DA1D2" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#1DA1D2" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="colorBooks" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#FFC107" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#FFC107" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
            <XAxis
              dataKey="date"
              tick={{ fill: "#94a3b8", fontWeight: 600, fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              interval="preserveStartEnd"
            />
            <YAxis
              tick={{ fill: "#94a3b8", fontWeight: 700, fontSize: 12 }}
              axisLine={false}
              tickLine={false}
              allowDecimals={false}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend
              iconType="circle"
              wrapperStyle={{ fontSize: 12, fontWeight: 700, paddingTop: 12 }}
            />
            <Area
              type="monotone"
              dataKey="food"
              name="Food"
              stroke="#E53935"
              strokeWidth={2.5}
              fillOpacity={1}
              fill="url(#colorFood)"
            />
            <Area
              type="monotone"
              dataKey="clothes"
              name="Clothes"
              stroke="#1DA1D2"
              strokeWidth={2.5}
              fillOpacity={1}
              fill="url(#colorClothes)"
            />
            <Area
              type="monotone"
              dataKey="books"
              name="Books"
              stroke="#FFC107"
              strokeWidth={2.5}
              fillOpacity={1}
              fill="url(#colorBooks)"
            />
          </AreaChart>
        </ResponsiveContainer>
      )}
    </ChartCard>
  );
}

// ── 4. Status Donut Chart ────────────────────────────────────────────────────
export function StatusDonutChart({ data }: { data: StatusItem[] }) {
  const hasData = data.some((d) => d.value > 0);

  return (
    <ChartCard title="Delivery Status" subtitle="Completed vs in-progress">
      {!hasData ? (
        <div className="h-[280px] flex items-center justify-center text-slate-400 font-medium text-sm">
          No status data available yet
        </div>
      ) : (
        <div className="flex flex-col items-center">
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={65}
                outerRadius={105}
                paddingAngle={3}
                dataKey="value"
                stroke="none"
                animationBegin={400}
                animationDuration={800}
              >
                {data.map((entry, index) => (
                  <Cell key={index} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex flex-wrap justify-center gap-4 mt-2">
            {data.map((item) => (
              <div key={item.name} className="flex items-center gap-2">
                <span
                  className="w-3 h-3 rounded-full inline-block"
                  style={{ backgroundColor: item.color }}
                />
                <span className="text-xs font-bold text-slate-500">
                  {item.name} ({item.value})
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </ChartCard>
  );
}
