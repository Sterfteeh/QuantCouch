import { SlidersHorizontal } from "lucide-react";

import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import type { ParameterItem } from "@/lib/types";

export function ParameterPanel({ parameters }: { parameters: ParameterItem[] }) {
  return (
    <Card className="overflow-hidden">
      <CardHeader eyebrow="Parameters" title="Key Parameters" />
      <CardBody className="space-y-3">
        {parameters.map((parameter) => (
          <article key={parameter.name} className="rounded-lg border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-start gap-3">
              <span className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-blue-600 shadow-sm">
                <SlidersHorizontal size={15} aria-hidden="true" />
              </span>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-bold text-slate-950">{parameter.name}</h3>
                  <span className="rounded-md bg-blue-600 px-2 py-1 text-xs font-bold text-white">{parameter.value}</span>
                </div>
                <p className="mt-2 text-sm leading-6 text-slate-600">{parameter.meaning}</p>
                <p className="mt-2 text-xs leading-5 text-amber-700">Risk: {parameter.risk}</p>
              </div>
            </div>
          </article>
        ))}
      </CardBody>
    </Card>
  );
}
