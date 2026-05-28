import Link from "next/link";
import { AlertTriangle, BookOpenCheck, CalendarRange, Database, ListChecks, MessageSquareText } from "lucide-react";

import { Badge } from "@/components/ui/Badge";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import type { OosLabResponse, RiskLevel } from "@/lib/types";

function riskTone(level: RiskLevel): "blue" | "orange" | "red" {
  if (level === "BLOCKER") {
    return "red";
  }
  if (level === "WARNING") {
    return "orange";
  }
  return "blue";
}

export function OosSplitAndDataPanel({ result }: { result: OosLabResponse }) {
  return (
    <Card>
      <CardHeader eyebrow="Train/Test Split" title="Date split used by OOS Lab" />
      <CardBody className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3">
            <div className="flex items-center gap-2 text-sm font-bold text-emerald-950">
              <CalendarRange size={16} aria-hidden="true" />
              Train Period
            </div>
            <p className="mt-2 text-sm font-semibold text-emerald-900">
              {result.data_profile.train_start} to {result.data_profile.train_end}
            </p>
          </div>
          <div className="rounded-lg border border-blue-200 bg-blue-50 p-3">
            <div className="flex items-center gap-2 text-sm font-bold text-blue-950">
              <CalendarRange size={16} aria-hidden="true" />
              Test Period
            </div>
            <p className="mt-2 text-sm font-semibold text-blue-900">
              {result.data_profile.test_start} to {result.data_profile.test_end}
            </p>
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">Rows</p>
            <p className="mt-2 text-lg font-black text-slate-950">{result.data_profile.rows}</p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">Assets</p>
            <p className="mt-2 text-lg font-black text-slate-950">{result.data_profile.asset_count}</p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">Full Period</p>
            <p className="mt-2 text-sm font-bold text-slate-950">
              {result.data_profile.start_date} to {result.data_profile.end_date}
            </p>
          </div>
        </div>
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm font-bold text-slate-950">
            <Database size={16} aria-hidden="true" />
            Columns
          </div>
          <div className="flex flex-wrap gap-2">
            {result.data_profile.columns.map((column) => (
              <Badge key={column} tone="slate">
                {column}
              </Badge>
            ))}
          </div>
        </div>
      </CardBody>
    </Card>
  );
}

export function OosExplanationCards({ result }: { result: OosLabResponse }) {
  return (
    <Card>
      <CardHeader eyebrow="Explanations" title="How to read OOS validation" />
      <CardBody className="space-y-3">
        {result.explanations.map((item) => (
          <div key={item.title} className="rounded-lg border border-blue-100 bg-blue-50 p-4">
            <div className="flex items-center gap-2 text-sm font-bold text-blue-950">
              <BookOpenCheck size={16} aria-hidden="true" />
              {item.title}
            </div>
            <p className="mt-2 text-sm leading-6 text-blue-900">{item.content}</p>
          </div>
        ))}
      </CardBody>
    </Card>
  );
}

export function OosRiskPanel({ result }: { result: OosLabResponse }) {
  return (
    <Card>
      <CardHeader eyebrow="Risk Panel" title="样本外与过拟合风险提示" />
      <CardBody className="space-y-3">
        {result.risks.map((risk) => (
          <article key={`${risk.level}-${risk.title}`} className="rounded-lg border border-slate-200 bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-950">
                <AlertTriangle size={16} aria-hidden="true" />
                {risk.title}
              </div>
              <Badge tone={riskTone(risk.level)}>{risk.level}</Badge>
            </div>
            <p className="mt-2 text-sm leading-6 text-slate-600">{risk.description}</p>
          </article>
        ))}
      </CardBody>
    </Card>
  );
}

export function OosNextStepsPanel({
  result,
  savedNotice
}: {
  result: OosLabResponse;
  savedNotice: string | null;
}) {
  return (
    <Card>
      <CardHeader eyebrow="Next Steps" title="Recommended next steps" action={savedNotice ? <Badge tone="green">Saved</Badge> : null} />
      <CardBody className="space-y-4">
        {savedNotice ? (
          <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-700">
            {savedNotice}
          </p>
        ) : null}
        <div className="space-y-2">
          {result.next_steps.map((step) => (
            <div key={step} className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700">
              <ListChecks size={15} aria-hidden="true" />
              {step}
            </div>
          ))}
        </div>
        <Link
          href="/interview"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-slate-950/15 transition hover:bg-slate-800"
        >
          <MessageSquareText size={16} aria-hidden="true" />
          Practice interview defense
        </Link>
      </CardBody>
    </Card>
  );
}
