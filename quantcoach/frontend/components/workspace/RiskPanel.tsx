import { AlertTriangle, ShieldAlert } from "lucide-react";

import { Badge } from "@/components/ui/Badge";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import type { RiskItem, RiskLevel } from "@/lib/types";

function toneForRisk(level: RiskLevel): "red" | "orange" | "blue" {
  if (level === "BLOCKER") {
    return "red";
  }
  if (level === "WARNING") {
    return "orange";
  }
  return "blue";
}

function borderForRisk(level: RiskLevel): string {
  if (level === "BLOCKER") {
    return "border-red-200 bg-red-50";
  }
  if (level === "WARNING") {
    return "border-amber-200 bg-amber-50";
  }
  return "border-blue-200 bg-blue-50";
}

export function RiskPanel({ risks }: { risks: RiskItem[] }) {
  return (
    <Card className="overflow-hidden">
      <CardHeader eyebrow="Risk Review" title="Risk Alerts" />
      <CardBody className="space-y-3">
        {risks.map((risk) => (
          <article key={`${risk.level}-${risk.title}`} className={`rounded-lg border p-4 ${borderForRisk(risk.level)}`}>
            <div className="flex items-start gap-3">
              <span className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-slate-800 shadow-sm">
                {risk.level === "BLOCKER" ? <ShieldAlert size={16} aria-hidden="true" /> : <AlertTriangle size={16} aria-hidden="true" />}
              </span>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone={toneForRisk(risk.level)}>{risk.level}</Badge>
                  <h3 className="text-sm font-bold text-slate-950">{risk.title}</h3>
                </div>
                <p className="mt-2 text-sm leading-6 text-slate-700">{risk.description}</p>
                <p className="mt-3 rounded-lg bg-white/70 p-3 text-sm leading-6 text-slate-700">
                  <span className="font-semibold text-slate-950">Mitigation: </span>
                  {risk.mitigation}
                </p>
              </div>
            </div>
          </article>
        ))}
      </CardBody>
    </Card>
  );
}
