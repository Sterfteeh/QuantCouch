import { Activity, Gauge, ShieldAlert, TrendingUp } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { Badge } from "@/components/ui/Badge";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import type { SensitivityLabResponse } from "@/lib/types";

function formatRatio(value: number): string {
  return `${Math.round(value * 100)}%`;
}

function scoreTone(score: number): "green" | "orange" | "red" {
  if (score >= 75) {
    return "green";
  }
  if (score >= 50) {
    return "orange";
  }
  return "red";
}

function MetricTile({
  label,
  value,
  helper,
  icon: Icon,
  accent = "indigo"
}: {
  label: string;
  value: string | number;
  helper: string;
  icon: LucideIcon;
  accent?: "indigo" | "emerald" | "amber" | "red";
}) {
  const accentClass = {
    indigo: "bg-indigo-50 text-indigo-600",
    emerald: "bg-emerald-50 text-emerald-600",
    amber: "bg-amber-50 text-amber-600",
    red: "bg-red-50 text-red-600"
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

export function SensitivityLabMetricsCards({ result }: { result: SensitivityLabResponse }) {
  const score = result.summary_metrics.stability_score;

  return (
    <Card>
      <CardHeader eyebrow="Summary" title="Sensitivity stability snapshot" action={<Badge tone={scoreTone(score)}>Score {score}/100</Badge>} />
      <CardBody className="space-y-4">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <MetricTile label="Stability Score" value={`${score}/100`} helper="Higher means less parameter fragility" icon={Gauge} accent={score >= 75 ? "emerald" : score >= 50 ? "amber" : "red"} />
          <MetricTile label="Positive Ratio" value={formatRatio(result.summary_metrics.positive_ratio)} helper="Cost-adjusted spread > 0" icon={TrendingUp} accent="emerald" />
          <MetricTile label="Monotonic Ratio" value={formatRatio(result.summary_metrics.monotonic_ratio)} helper="Group returns increase low to high" icon={Activity} accent="indigo" />
          <MetricTile label="Cost Sensitive" value={result.summary_metrics.cost_sensitive ? "Yes" : "No"} helper="Whether costs materially reduce spreads" icon={ShieldAlert} accent={result.summary_metrics.cost_sensitive ? "red" : "emerald"} />
        </div>
        <div className="h-3 overflow-hidden rounded-full bg-slate-100">
          <div
            className={`h-full rounded-full ${score >= 75 ? "bg-emerald-500" : score >= 50 ? "bg-amber-500" : "bg-red-500"}`}
            style={{ width: `${Math.max(0, Math.min(100, score))}%` }}
          />
        </div>
      </CardBody>
    </Card>
  );
}
