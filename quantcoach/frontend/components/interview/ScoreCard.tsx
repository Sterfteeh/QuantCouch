import { AlertCircle, CheckCircle2, Gauge } from "lucide-react";

import { Badge } from "@/components/ui/Badge";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import type { InterviewScoreResult } from "@/lib/types";

function scoreTone(score: number): "green" | "orange" | "red" {
  if (score >= 80) {
    return "green";
  }
  if (score >= 60) {
    return "orange";
  }
  return "red";
}

function ProgressBar({ label, score }: { label: string; score: number }) {
  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-xs font-semibold text-slate-500">
        <span>{label}</span>
        <span>{score}</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-slate-100">
        <div className="h-full rounded-full bg-blue-600" style={{ width: `${Math.max(0, Math.min(100, score))}%` }} />
      </div>
    </div>
  );
}

export function ScoreCard({ score }: { score: InterviewScoreResult }) {
  return (
    <Card className="overflow-hidden">
      <CardHeader
        eyebrow="Mock scoring"
        title="Answer Score"
        action={<Badge tone={scoreTone(score.totalScore)}>{score.totalScore}/100</Badge>}
      />
      <CardBody className="space-y-5">
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
          <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-800">
            <Gauge size={16} aria-hidden="true" />
            Total score
          </div>
          <div className="h-3 overflow-hidden rounded-full bg-white">
            <div className="h-full rounded-full bg-slate-950" style={{ width: `${score.totalScore}%` }} />
          </div>
          <p className="mt-2 text-xs text-slate-500">Rule template score. LLM semantic scoring is not connected yet.</p>
        </div>

        <div className="grid gap-3">
          <ProgressBar label="Coverage" score={score.coverageScore} />
          <ProgressBar label="Clarity" score={score.clarityScore} />
          <ProgressBar label="Risk awareness" score={score.riskAwarenessScore} />
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4">
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-emerald-900">
              <CheckCircle2 size={16} aria-hidden="true" />
              Covered points
            </div>
            <div className="flex flex-wrap gap-2">
              {score.coveredPoints.length > 0 ? (
                score.coveredPoints.map((point) => (
                  <Badge key={point} tone="green">
                    {point}
                  </Badge>
                ))
              ) : (
                <p className="text-sm text-emerald-800">No expected points covered yet.</p>
              )}
            </div>
          </div>

          <div className="rounded-lg border border-red-200 bg-red-50 p-4">
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-red-900">
              <AlertCircle size={16} aria-hidden="true" />
              Missing points
            </div>
            <div className="flex flex-wrap gap-2">
              {score.missingPoints.length > 0 ? (
                score.missingPoints.map((point) => (
                  <Badge key={point} tone="red">
                    {point}
                  </Badge>
                ))
              ) : (
                <p className="text-sm text-red-800">No missing points. Now polish the delivery.</p>
              )}
            </div>
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">Feedback</p>
          <p className="mt-2 text-sm leading-6 text-slate-700">{score.feedback}</p>
        </div>

        <div className="rounded-lg border border-blue-100 bg-blue-50 p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-500">Improved answer</p>
          <p className="mt-2 text-sm leading-6 text-blue-950">{score.improvedAnswer}</p>
        </div>
      </CardBody>
    </Card>
  );
}
