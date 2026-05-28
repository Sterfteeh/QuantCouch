import { AlertTriangle, GitBranch, ShieldCheck, TrendingDown, TrendingUp } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { Badge } from "@/components/ui/Badge";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import type { OosLabResponse } from "@/lib/types";

function formatNumber(value: number | null): string {
  return value === null ? "N/A" : value.toFixed(6);
}

function riskTone(risk: "low" | "medium" | "high"): "green" | "orange" | "red" {
  if (risk === "low") {
    return "green";
  }
  if (risk === "medium") {
    return "orange";
  }
  return "red";
}

function MetricTile({
  label,
  value,
  helper,
  icon: Icon,
  accent = "blue"
}: {
  label: string;
  value: string | number;
  helper: string;
  icon: LucideIcon;
  accent?: "blue" | "emerald" | "amber" | "red";
}) {
  const accentClass = {
    blue: "bg-blue-50 text-blue-600",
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

export function OosLabMetricsCards({ result }: { result: OosLabResponse }) {
  const risk = result.generalization.overfitting_risk;
  const passed = result.generalization.passed_oos;

  return (
    <Card>
      <CardHeader
        eyebrow="Train vs Test"
        title="Out-of-sample validation snapshot"
        action={<Badge tone={passed ? "green" : "orange"}>{passed ? "Passed OOS" : "Needs review"}</Badge>}
      />
      <CardBody>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
          <MetricTile
            label="Train Cost Adjusted"
            value={formatNumber(result.generalization.train_cost_adjusted_spread)}
            helper="Selected window performance on train"
            icon={TrendingUp}
            accent="emerald"
          />
          <MetricTile
            label="Test Cost Adjusted"
            value={formatNumber(result.generalization.test_cost_adjusted_spread)}
            helper="Same window evaluated on test"
            icon={GitBranch}
            accent={passed ? "emerald" : "amber"}
          />
          <MetricTile
            label="Degradation"
            value={formatNumber(result.generalization.degradation)}
            helper="Train minus test cost-adjusted spread"
            icon={TrendingDown}
            accent={result.generalization.degradation && result.generalization.degradation > 0 ? "amber" : "blue"}
          />
          <MetricTile label="Passed OOS" value={passed ? "Yes" : "No"} helper="Test spread > 0 and monotonic" icon={ShieldCheck} accent={passed ? "emerald" : "red"} />
          <MetricTile label="Overfitting Risk" value={risk} helper="Heuristic train/test degradation bucket" icon={AlertTriangle} accent={risk === "low" ? "emerald" : risk === "medium" ? "amber" : "red"} />
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <Badge tone={riskTone(risk)}>risk: {risk}</Badge>
          <Badge tone="slate">selected window: {result.selected_parameter.momentum_window}</Badge>
          <Badge tone="slate">train ratio: {result.experiment.train_ratio}</Badge>
        </div>
      </CardBody>
    </Card>
  );
}
