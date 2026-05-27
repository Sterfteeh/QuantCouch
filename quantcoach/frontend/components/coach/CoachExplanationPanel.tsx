import { AlertTriangle, Bot, BookOpenCheck, Lightbulb, MessageSquareText, ShieldCheck } from "lucide-react";

import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import type { CoachExplainResponse, RiskLevel } from "@/lib/types";

function riskTone(level: RiskLevel): "blue" | "orange" | "red" {
  if (level === "BLOCKER") {
    return "red";
  }
  if (level === "WARNING") {
    return "orange";
  }
  return "blue";
}

export function CoachExplainAction({
  isLoading,
  error,
  onExplain
}: {
  isLoading: boolean;
  error: string | null;
  onExplain: () => void;
}) {
  return (
    <Card>
      <CardHeader eyebrow="Coach Explain" title="Turn this result into learning notes" />
      <CardBody className="space-y-3">
        <p className="text-sm leading-6 text-slate-600">
          Ask QuantCoach to explain the existing result, review risks, and generate interview-ready wording. It will not recalculate or alter metrics.
        </p>
        {error ? (
          <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm leading-6 text-red-800">
            {error}
          </p>
        ) : null}
        <Button type="button" disabled={isLoading} onClick={onExplain}>
          <Bot size={16} aria-hidden="true" />
          {isLoading ? "Explaining..." : "Explain this result"}
        </Button>
      </CardBody>
    </Card>
  );
}

export function CoachExplanationPanel({ explanation }: { explanation: CoachExplainResponse }) {
  return (
    <Card>
      <CardHeader
        eyebrow="Coach Explanation"
        title="Learning explanation and interview framing"
        action={<Badge tone={explanation.provider === "openai" ? "purple" : "slate"}>{explanation.provider === "openai" ? "LLM assisted explanation" : "Template explanation"}</Badge>}
      />
      <CardBody className="space-y-5">
        <div className="rounded-lg border border-blue-100 bg-blue-50 p-4">
          <div className="flex items-center gap-2 text-sm font-bold text-blue-950">
            <Lightbulb size={16} aria-hidden="true" />
            Executive Summary
          </div>
          <p className="mt-2 text-sm leading-6 text-blue-900">{explanation.executive_summary}</p>
        </div>

        <section>
          <div className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-950">
            <BookOpenCheck size={16} aria-hidden="true" />
            Learning Explanation
          </div>
          <div className="grid gap-3 lg:grid-cols-2">
            {explanation.learning_explanation.map((item) => (
              <article key={item.title} className="rounded-lg border border-slate-200 bg-white p-4">
                <h3 className="text-sm font-bold text-slate-950">{item.title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">{item.content}</p>
              </article>
            ))}
          </div>
        </section>

        <section>
          <div className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-950">
            <AlertTriangle size={16} aria-hidden="true" />
            Risk Review
          </div>
          <div className="space-y-3">
            {explanation.risk_review.map((risk) => (
              <article key={`${risk.level}-${risk.title}`} className="rounded-lg border border-slate-200 bg-white p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="text-sm font-bold text-slate-950">{risk.title}</h3>
                  <Badge tone={riskTone(risk.level)}>{risk.level}</Badge>
                </div>
                <p className="mt-2 text-sm leading-6 text-slate-600">{risk.explanation}</p>
                <p className="mt-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm leading-6 text-slate-600">
                  {risk.mitigation}
                </p>
              </article>
            ))}
          </div>
        </section>

        <section className="rounded-lg border border-emerald-100 bg-emerald-50 p-4">
          <div className="flex items-center gap-2 text-sm font-bold text-emerald-950">
            <MessageSquareText size={16} aria-hidden="true" />
            Interview Answer
          </div>
          <p className="mt-3 text-sm font-semibold leading-6 text-emerald-950">{explanation.interview_answer.short_answer}</p>
          <p className="mt-2 text-sm leading-6 text-emerald-900">{explanation.interview_answer.structured_answer}</p>
          <div className="mt-4 grid gap-3 lg:grid-cols-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-emerald-700">Possible followups</p>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-emerald-900">
                {explanation.interview_answer.possible_followups.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-emerald-700">Weak points to prepare</p>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-emerald-900">
                {explanation.interview_answer.weak_points_to_prepare.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section>
          <div className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-950">
            <ShieldCheck size={16} aria-hidden="true" />
            Next Steps
          </div>
          <div className="flex flex-wrap gap-2">
            {explanation.next_steps.map((item) => (
              <Badge key={item} tone="blue">
                {item}
              </Badge>
            ))}
          </div>
        </section>

        <p className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs leading-5 text-slate-500">
          {explanation.disclaimer}
        </p>
      </CardBody>
    </Card>
  );
}
