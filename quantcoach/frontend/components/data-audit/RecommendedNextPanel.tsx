import Link from "next/link";
import { ArrowRight, CheckCircle2, FlaskConical } from "lucide-react";

import { Badge } from "@/components/ui/Badge";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import type { DataAuditResult } from "@/lib/dataAudit";

function workspaceHref(topic: string): string {
  return `/workspace?prompt=${encodeURIComponent(topic)}`;
}

export function RecommendedNextPanel({
  result,
  savedNotice
}: {
  result: DataAuditResult;
  savedNotice: string | null;
}) {
  return (
    <Card>
      <CardHeader eyebrow="Next Step" title="推荐下一步" action={savedNotice ? <Badge tone="green">Saved</Badge> : null} />
      <CardBody className="space-y-5">
        {savedNotice ? (
          <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-700">
            {savedNotice}
          </p>
        ) : null}

        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">Suitable tasks</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {result.suitableTasks.map((task) => (
              <Badge key={task} tone="blue">
                {task}
              </Badge>
            ))}
          </div>
        </div>

        <div className="rounded-lg border border-blue-100 bg-blue-50 p-4">
          <div className="flex items-center gap-2 text-sm font-bold text-blue-950">
            <CheckCircle2 size={16} aria-hidden="true" />
            Next recommended topic
          </div>
          <p className="mt-2 text-sm leading-6 text-blue-900">{result.nextRecommendedTopic}</p>
          <Link
            href={workspaceHref(result.nextRecommendedTopic)}
            className="mt-3 inline-flex items-center gap-2 rounded-lg bg-slate-950 px-3 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            <ArrowRight size={15} aria-hidden="true" />
            Start in Workspace
          </Link>
          <Link
            href="/factor-lab"
            className="ml-2 mt-3 inline-flex items-center gap-2 rounded-lg border border-blue-200 bg-white px-3 py-2 text-sm font-semibold text-blue-700 transition hover:border-blue-300 hover:bg-blue-50"
          >
            <FlaskConical size={15} aria-hidden="true" />
            Run a minimal Factor Lab demo
          </Link>
        </div>
      </CardBody>
    </Card>
  );
}
