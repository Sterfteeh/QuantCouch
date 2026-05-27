import { Activity, ArrowUpDown, BadgeCheck, Layers3 } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { Badge } from "@/components/ui/Badge";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import type { BacktestLabResponse } from "@/lib/types";

function formatMetric(value: number | null): string {
  return value === null ? "N/A" : value.toFixed(4);
}

function MetricTile({
  label,
  value,
  helper,
  icon: Icon,
  accent = "violet"
}: {
  label: string;
  value: string | number;
  helper: string;
  icon: LucideIcon;
  accent?: "violet" | "emerald" | "amber" | "blue";
}) {
  const accentClass = {
    violet: "bg-violet-50 text-violet-600",
    emerald: "bg-emerald-50 text-emerald-600",
    amber: "bg-amber-50 text-amber-600",
    blue: "bg-blue-50 text-blue-600"
  }[accent];

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">{label}</p>
          <p className="mt-2 text-2xl font-black text-slate-950">{value}</p>
        </div>
        <span className={`flex h-10 w-10 items-center justify-center rounded-lg ${accentClass}`}>
          <Icon size={18} aria-hidden="true" />
        </span>
      </div>
      <p className="mt-3 text-sm leading-5 text-slate-500">{helper}</p>
    </div>
  );
}

export function BacktestLabMetricsCards({ result }: { result: BacktestLabResponse }) {
  return (
    <Card>
      <CardHeader
        eyebrow="Metrics"
        title="Quantile backtest snapshot"
        action={<Badge tone={result.spread_metrics.is_monotonic ? "green" : "orange"}>{result.spread_metrics.is_monotonic ? "Monotonic" : "Not monotonic"}</Badge>}
      />
      <CardBody>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <MetricTile label="Top-Bottom Spread" value={formatMetric(result.spread_metrics.top_bottom_spread)} helper="High factor group minus low factor group" icon={ArrowUpDown} />
          <MetricTile label="Cost Adjusted Spread" value={formatMetric(result.spread_metrics.cost_adjusted_spread)} helper="Spread minus simplified double-sided cost" icon={BadgeCheck} accent="emerald" />
          <MetricTile label="Is Monotonic" value={result.spread_metrics.is_monotonic ? "Yes" : "No"} helper="Whether group returns rise from low to high" icon={Layers3} accent="amber" />
          <MetricTile label="Valid Dates" value={result.daily_group_returns.length} helper="Dates with enough assets for grouping" icon={Activity} accent="blue" />
        </div>
      </CardBody>
    </Card>
  );
}
