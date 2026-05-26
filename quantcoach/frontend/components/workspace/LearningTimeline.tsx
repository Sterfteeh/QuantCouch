import { ClipboardList } from "lucide-react";

import { Badge } from "@/components/ui/Badge";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import type { LearningStep, ProblemCard } from "@/lib/types";

import { StepCard } from "./StepCard";

export function LearningTimeline({
  problemCard,
  steps
}: {
  problemCard: ProblemCard;
  steps: LearningStep[];
}) {
  return (
    <Card className="overflow-hidden">
      <CardHeader
        eyebrow="Learning Route"
        title="Structured Training Flow"
        action={<Badge tone="purple">{problemCard.difficulty}</Badge>}
      />
      <CardBody>
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-5">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-950 text-white">
              <ClipboardList size={18} aria-hidden="true" />
            </span>
            <div>
              <h1 className="text-xl font-bold text-slate-950">{problemCard.title}</h1>
              <p className="mt-2 text-sm leading-6 text-slate-600">{problemCard.summary}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {problemCard.expected_deliverables.map((item) => (
                  <Badge key={item} tone="blue">
                    {item}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="relative mt-6 space-y-4 pl-3">
          <div className="absolute left-[0.95rem] top-2 h-[calc(100%-1rem)] w-px bg-slate-200" />
          {steps.map((step, index) => (
            <StepCard key={step.id} step={step} index={index} />
          ))}
        </div>
      </CardBody>
    </Card>
  );
}
