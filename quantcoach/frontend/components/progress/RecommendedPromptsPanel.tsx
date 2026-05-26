import Link from "next/link";
import { ArrowRight, MessageSquareText } from "lucide-react";

import { Card, CardBody, CardHeader } from "@/components/ui/Card";

function buildHref(pathname: "/workspace" | "/interview", prompt: string): string {
  return `${pathname}?prompt=${encodeURIComponent(prompt)}`;
}

export function RecommendedPromptsPanel({ prompts }: { prompts: string[] }) {
  return (
    <Card>
      <CardHeader eyebrow="Next Practice" title="推荐下一题" />
      <CardBody>
        <div className="space-y-3">
          {prompts.map((prompt) => (
            <div key={prompt} className="rounded-lg border border-blue-100 bg-blue-50/60 p-4">
              <p className="text-sm font-semibold leading-6 text-blue-950">{prompt}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Link
                  href={buildHref("/workspace", prompt)}
                  className="inline-flex items-center gap-2 rounded-lg bg-slate-950 px-3 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
                >
                  <ArrowRight size={15} aria-hidden="true" />
                  Start in Workspace
                </Link>
                <Link
                  href={buildHref("/interview", prompt)}
                  className="inline-flex items-center gap-2 rounded-lg border border-blue-200 bg-white px-3 py-2 text-sm font-semibold text-blue-700 transition hover:border-blue-300 hover:bg-blue-50"
                >
                  <MessageSquareText size={15} aria-hidden="true" />
                  Practice Interview
                </Link>
              </div>
            </div>
          ))}
        </div>
      </CardBody>
    </Card>
  );
}
