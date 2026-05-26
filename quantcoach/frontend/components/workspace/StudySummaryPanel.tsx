import { GraduationCap } from "lucide-react";

import { Badge } from "@/components/ui/Badge";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import type { StudySummary } from "@/lib/types";

export function StudySummaryPanel({ summary }: { summary: StudySummary }) {
  return (
    <Card className="overflow-hidden">
      <CardHeader eyebrow="Study Summary" title="Study Summary" />
      <CardBody>
        <div className="flex items-start gap-4 rounded-lg border border-emerald-200 bg-emerald-50 p-5">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-600 text-white">
            <GraduationCap size={18} aria-hidden="true" />
          </span>
          <div>
            <p className="text-sm font-semibold text-emerald-900">What to learn</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {summary.what_user_should_learn.map((item) => (
                <Badge key={item} tone="green">
                  {item}
                </Badge>
              ))}
            </div>
            <p className="mt-4 text-sm leading-6 text-emerald-900">
              <span className="font-semibold">Next topic: </span>
              {summary.next_recommended_topic}
            </p>
          </div>
        </div>
      </CardBody>
    </Card>
  );
}
