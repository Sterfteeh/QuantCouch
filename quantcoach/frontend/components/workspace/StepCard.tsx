import { CheckCircle2 } from "lucide-react";

import { Badge } from "@/components/ui/Badge";
import type { LearningStep } from "@/lib/types";

export function StepCard({ step, index }: { step: LearningStep; index: number }) {
  return (
    <article className="relative rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <div className="absolute -left-3 top-5 flex h-8 w-8 items-center justify-center rounded-full border-4 border-slate-50 bg-slate-950 text-xs font-bold text-white">
        {index + 1}
      </div>
      <div className="ml-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-slate-950">{step.title}</h3>
          <p className="mt-2 text-sm leading-6 text-slate-600">{step.description}</p>
        </div>
        <Badge tone="green">{step.status}</Badge>
      </div>
      <div className="ml-4 mt-4 grid gap-3 md:grid-cols-2">
        <div className="rounded-lg bg-slate-50 p-3">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">Why it matters</p>
          <p className="mt-2 text-sm leading-6 text-slate-700">{step.why_it_matters}</p>
        </div>
        <div className="rounded-lg bg-blue-50 p-3">
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-blue-500">
            <CheckCircle2 size={14} aria-hidden="true" />
            Output
          </p>
          <p className="mt-2 text-sm font-semibold text-blue-950">{step.output}</p>
        </div>
      </div>
    </article>
  );
}
