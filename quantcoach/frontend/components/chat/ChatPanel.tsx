"use client";

import { SendHorizontal, Sparkles } from "lucide-react";
import { FormEvent, useState } from "react";

import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import type { AnalyzeResponse, ChatEntry } from "@/lib/types";

import { ChatMessage } from "./ChatMessage";

export function ChatPanel({
  messages,
  analysis,
  mode,
  isLoading,
  isFallback,
  onSubmit
}: {
  messages: ChatEntry[];
  analysis: AnalyzeResponse | null;
  mode: string;
  isLoading: boolean;
  isFallback: boolean;
  onSubmit: (prompt: string) => void;
}) {
  const [draft, setDraft] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const prompt = draft.trim();
    if (!prompt || isLoading) {
      return;
    }
    setDraft("");
    onSubmit(prompt);
  }

  return (
    <Card className="flex min-h-[720px] flex-col overflow-hidden">
      <CardHeader
        eyebrow="Chat"
        title="Training Dialogue"
        action={<Badge tone={isFallback ? "orange" : "blue"}>{isFallback ? "Fallback" : mode}</Badge>}
      />
      <CardBody className="flex flex-1 flex-col gap-4">
        <div className="rounded-lg border border-blue-100 bg-gradient-to-br from-blue-50 to-violet-50 p-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-blue-800">
            <Sparkles size={16} aria-hidden="true" />
            Agent Snapshot
          </div>
          {analysis ? (
            <div className="mt-3 space-y-2 text-sm text-slate-700">
              <p>
                Task type:
                <span className="font-semibold text-slate-950"> {analysis.problem_card.title}</span>
              </p>
              <p>{analysis.problem_card.core_goal}</p>
            </div>
          ) : (
            <p className="mt-3 text-sm leading-6 text-slate-600">
              Enter a quant task. QuantCoach will return task type, concepts, steps, parameters, risks, and interview prompts.
            </p>
          )}
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto pr-1">
          {messages.map((entry) => (
            <ChatMessage key={entry.id} entry={entry} />
          ))}
          {isLoading ? (
            <div className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-500">
              QuantCoach is decomposing the task and building the training route...
            </div>
          ) : null}
        </div>

        <form onSubmit={handleSubmit} className="space-y-3 border-t border-slate-100 pt-4">
          <textarea
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            rows={4}
            placeholder="Enter a new task, for example: use moving averages for timing and backtest it."
            className="w-full resize-none rounded-md border border-slate-200 bg-slate-50 px-4 py-3 text-sm leading-6 text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-300 focus:bg-white focus:ring-4 focus:ring-blue-100"
          />
          <Button type="submit" className="w-full" disabled={isLoading || !draft.trim()}>
            <SendHorizontal size={16} aria-hidden="true" />
            Re-analyze
          </Button>
        </form>
      </CardBody>
    </Card>
  );
}
