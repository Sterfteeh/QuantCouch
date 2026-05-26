import { AlertTriangle } from "lucide-react";

import { Badge } from "@/components/ui/Badge";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import type { TrainingStats, WeakAreaSeverity } from "@/lib/trainingHistory";

function severityTone(severity: WeakAreaSeverity): "green" | "orange" | "red" {
  if (severity === "high") {
    return "red";
  }
  if (severity === "medium") {
    return "orange";
  }
  return "green";
}

export function WeakAreasPanel({ weakAreas }: { weakAreas: TrainingStats["weakAreas"] }) {
  return (
    <Card>
      <CardHeader eyebrow="Weak Areas" title="薄弱能力维度" />
      <CardBody>
        {weakAreas.length > 0 ? (
          <div className="space-y-3">
            {weakAreas.map((area) => (
              <div key={`${area.name}-${area.reason}`} className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-sm font-bold text-slate-950">
                    <AlertTriangle size={16} aria-hidden="true" />
                    {area.name}
                  </div>
                  <Badge tone={severityTone(area.severity)}>{area.severity}</Badge>
                </div>
                <p className="mt-2 text-sm leading-6 text-slate-600">{area.reason}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm leading-6 text-slate-600">
            No weak areas yet. Complete several scored interview sessions to build a stable profile.
          </p>
        )}
      </CardBody>
    </Card>
  );
}
