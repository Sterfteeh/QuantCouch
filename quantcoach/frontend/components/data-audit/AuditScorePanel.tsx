import { Gauge } from "lucide-react";

import { Badge } from "@/components/ui/Badge";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import type { DataAuditResult } from "@/lib/dataAudit";

function scoreTone(score: number): "green" | "orange" | "red" {
  if (score >= 80) {
    return "green";
  }
  if (score >= 60) {
    return "orange";
  }
  return "red";
}

export function AuditScorePanel({ result }: { result: DataAuditResult }) {
  return (
    <Card>
      <CardHeader
        eyebrow="Audit Result"
        title="Data Readiness Score"
        action={<Badge tone={scoreTone(result.score.totalScore)}>{result.score.totalScore}/100</Badge>}
      />
      <CardBody className="space-y-5">
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
          <div className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-950">
            <Gauge size={17} aria-hidden="true" />
            Data Readiness Score: {result.score.totalScore} / 100
          </div>
          <div className="h-3 overflow-hidden rounded-full bg-white">
            <div className="h-full rounded-full bg-slate-950" style={{ width: `${result.score.totalScore}%` }} />
          </div>
        </div>

        {result.score.penalties.length > 0 ? (
          <div className="space-y-2">
            {result.score.penalties.map((penalty) => (
              <div key={penalty.label} className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2">
                <div className="flex items-center justify-between gap-3 text-sm font-semibold text-amber-900">
                  <span>{penalty.label}</span>
                  <span>-{penalty.points}</span>
                </div>
                <p className="mt-1 text-xs leading-5 text-amber-800">{penalty.reason}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm leading-6 text-emerald-800">
            No readiness penalties from the first-pass field audit.
          </p>
        )}
      </CardBody>
    </Card>
  );
}
