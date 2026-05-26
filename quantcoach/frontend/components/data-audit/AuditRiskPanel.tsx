import { AlertTriangle } from "lucide-react";

import { Badge } from "@/components/ui/Badge";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import type { DataAuditRisk, DataAuditRiskLevel } from "@/lib/dataAudit";

function riskTone(level: DataAuditRiskLevel): "blue" | "orange" | "red" {
  if (level === "BLOCKER") {
    return "red";
  }
  if (level === "WARNING") {
    return "orange";
  }
  return "blue";
}

export function AuditRiskPanel({ risks }: { risks: DataAuditRisk[] }) {
  return (
    <Card>
      <CardHeader eyebrow="Risk Alerts" title="风险提示面板" />
      <CardBody>
        <div className="space-y-3">
          {risks.map((risk) => (
            <article key={`${risk.level}-${risk.title}`} className="rounded-lg border border-slate-200 bg-white p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-sm font-bold text-slate-950">
                  <AlertTriangle size={16} aria-hidden="true" />
                  {risk.title}
                </div>
                <Badge tone={riskTone(risk.level)}>{risk.level}</Badge>
              </div>
              <p className="mt-2 text-sm leading-6 text-slate-600">{risk.description}</p>
              <p className="mt-2 rounded-lg bg-slate-50 px-3 py-2 text-xs leading-5 text-slate-500">{risk.mitigation}</p>
            </article>
          ))}
        </div>
      </CardBody>
    </Card>
  );
}
