import { Activity, BarChart3, Rows3, Sigma } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import type { FactorLabResponse } from "@/lib/types";

function formatMetric(value: number | null): string {
  return value === null ? "N/A" : value.toFixed(4);
}

function MetricTile({
  label,
  value,
  helper,
  icon: Icon
}: {
  label: string;
  value: string | number;
  helper: string;
  icon: LucideIcon;
}) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">{label}</p>
          <p className="mt-2 text-2xl font-black text-slate-950">{value}</p>
        </div>
        <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
          <Icon size={18} aria-hidden="true" />
        </span>
      </div>
      <p className="mt-3 text-sm leading-5 text-slate-500">{helper}</p>
    </div>
  );
}

export function FactorLabMetricsCards({ result }: { result: FactorLabResponse }) {
  return (
    <Card>
      <CardHeader eyebrow="Metrics" title="Factor IC snapshot" />
      <CardBody>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <MetricTile label="IC Mean" value={formatMetric(result.metrics.ic_mean)} helper="Average cross-sectional IC" icon={Sigma} />
          <MetricTile label="Rank IC Mean" value={formatMetric(result.metrics.rank_ic_mean)} helper="Average ranked correlation" icon={BarChart3} />
          <MetricTile label="Valid IC Dates" value={result.metrics.ic_valid_dates} helper="Dates with enough assets" icon={Activity} />
          <MetricTile label="Sample Rows" value={result.metrics.sample_rows_after_calculation} helper="Rows with factor and future return" icon={Rows3} />
        </div>
      </CardBody>
    </Card>
  );
}
