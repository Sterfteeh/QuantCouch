import { AlertCircle, ShieldAlert } from "lucide-react";

import { Badge } from "@/components/ui/Badge";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import type { TrainingStats } from "@/lib/trainingHistory";

function FrequencyList({
  items,
  emptyText,
  tone
}: {
  items: { name: string; count: number }[];
  emptyText: string;
  tone: "orange" | "red";
}) {
  if (items.length === 0) {
    return <p className="rounded-lg bg-slate-50 px-4 py-3 text-sm leading-6 text-slate-500">{emptyText}</p>;
  }

  return (
    <div className="space-y-2">
      {items.map((item) => (
        <div key={item.name} className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white px-3 py-2">
          <span className="text-sm font-semibold text-slate-800">{item.name}</span>
          <Badge tone={tone}>{item.count}</Badge>
        </div>
      ))}
    </div>
  );
}

export function MissingPointsPanel({
  missingPoints,
  risks
}: {
  missingPoints: TrainingStats["mostCommonMissingPoints"];
  risks: TrainingStats["mostCommonRisks"];
}) {
  return (
    <Card>
      <CardHeader eyebrow="Patterns" title="常见缺口与风险点" />
      <CardBody className="grid gap-5 lg:grid-cols-2">
        <div>
          <div className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-950">
            <AlertCircle size={16} aria-hidden="true" />
            Missing Points
          </div>
          <FrequencyList items={missingPoints} tone="red" emptyText="No missing points yet. Score an interview answer to collect gaps." />
        </div>
        <div>
          <div className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-950">
            <ShieldAlert size={16} aria-hidden="true" />
            Most Common Risks
          </div>
          <FrequencyList items={risks} tone="orange" emptyText="No workspace risks yet. Analyze a quant task to collect risk patterns." />
        </div>
      </CardBody>
    </Card>
  );
}
