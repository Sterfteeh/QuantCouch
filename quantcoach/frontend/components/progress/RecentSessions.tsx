import { Clock3 } from "lucide-react";

import { Badge } from "@/components/ui/Badge";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import type { TrainingRecord } from "@/lib/trainingHistory";

function summarize(text: string, maxLength = 88): string {
  if (text.length <= maxLength) {
    return text;
  }
  return `${text.slice(0, maxLength)}...`;
}

function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }
  return date.toLocaleString();
}

function sourceTone(source: TrainingRecord["source"]): "blue" | "purple" | "orange" | "green" | "red" {
  if (source === "workspace") {
    return "blue";
  }
  if (source === "data_audit") {
    return "orange";
  }
  if (source === "factor_lab") {
    return "green";
  }
  if (source === "backtest_lab") {
    return "red";
  }
  if (source === "sensitivity_lab") {
    return "purple";
  }
  if (source === "oos_lab") {
    return "blue";
  }
  return "purple";
}

export function RecentSessions({ records }: { records: TrainingRecord[] }) {
  const recentRecords = records.slice(0, 10);

  return (
    <Card>
      <CardHeader eyebrow="Recent Sessions" title="最近训练记录" />
      <CardBody>
        {recentRecords.length > 0 ? (
          <div className="space-y-3">
            {recentRecords.map((record) => (
              <article key={record.id} className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone={sourceTone(record.source)}>{record.source}</Badge>
                  {record.taskType ? <Badge tone="slate">{record.taskType}</Badge> : null}
                  {typeof record.totalScore === "number" ? <Badge tone="green">{record.totalScore}/100</Badge> : null}
                </div>
                <p className="mt-3 text-sm font-semibold leading-6 text-slate-950">{summarize(record.prompt)}</p>
                {record.question ? <p className="mt-2 text-sm leading-6 text-slate-600">{summarize(record.question, 110)}</p> : null}
                {record.missingPoints && record.missingPoints.length > 0 ? (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {record.missingPoints.slice(0, 4).map((point) => (
                      <Badge key={point} tone="red">
                        {point}
                      </Badge>
                    ))}
                  </div>
                ) : null}
                <div className="mt-3 flex items-center gap-2 text-xs font-medium text-slate-400">
                  <Clock3 size={14} aria-hidden="true" />
                  {formatDate(record.createdAt)}
                </div>
              </article>
            ))}
          </div>
        ) : (
          <p className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm leading-6 text-slate-600">
            No training history yet. Run one workspace analysis or score one interview answer to start your profile.
          </p>
        )}
      </CardBody>
    </Card>
  );
}
