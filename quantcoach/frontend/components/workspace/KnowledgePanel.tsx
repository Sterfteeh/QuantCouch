import { BookOpen } from "lucide-react";

import { Badge } from "@/components/ui/Badge";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import type { KnowledgeLevel, KnowledgePoint } from "@/lib/types";

function toneForLevel(level: KnowledgeLevel): "blue" | "purple" | "slate" {
  if (level === "core") {
    return "blue";
  }
  if (level === "advanced") {
    return "purple";
  }
  return "slate";
}

export function KnowledgePanel({ knowledgePoints }: { knowledgePoints: KnowledgePoint[] }) {
  return (
    <Card className="overflow-hidden">
      <CardHeader eyebrow="Concepts" title="Knowledge Breakdown" />
      <CardBody>
        <div className="grid gap-4 lg:grid-cols-2">
          {knowledgePoints.map((point) => (
            <article key={point.name} className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                    <BookOpen size={15} aria-hidden="true" />
                  </span>
                  <h3 className="font-semibold text-slate-950">{point.name}</h3>
                </div>
                <Badge tone={toneForLevel(point.level)}>{point.level}</Badge>
              </div>
              <p className="mt-3 text-sm leading-6 text-slate-600">{point.plain_explanation}</p>
              {point.formula ? (
                <pre className="mt-3 overflow-x-auto rounded-lg bg-slate-950 px-3 py-2 text-xs text-slate-100">
                  {point.formula}
                </pre>
              ) : null}
              <div className="mt-3">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">Common mistakes</p>
                <ul className="mt-2 space-y-1 text-sm text-slate-600">
                  {point.common_mistakes.map((mistake) => (
                    <li key={mistake}>- {mistake}</li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>
      </CardBody>
    </Card>
  );
}
