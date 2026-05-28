import { SendHorizontal } from "lucide-react";
import Link from "next/link";

import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import type { InterviewQuestion, InterviewScoreResult, QuestionCategory } from "@/lib/types";

import { ScoreCard } from "./ScoreCard";

export function AnswerPracticePanel({
  question,
  category,
  answer,
  score,
  savedNotice,
  onAnswerChange,
  onScore
}: {
  question: InterviewQuestion | null;
  category: QuestionCategory | null;
  answer: string;
  score: InterviewScoreResult | null;
  savedNotice?: string | null;
  onAnswerChange: (answer: string) => void;
  onScore: () => void;
}) {
  if (!question) {
    return (
      <Card>
        <CardHeader eyebrow="Practice" title="Select a question" />
        <CardBody>
          <p className="text-sm leading-6 text-slate-600">
            Generate interview questions, then click Practice Answer on a question to start scoring your response.
          </p>
        </CardBody>
      </Card>
    );
  }

  return (
    <div className="space-y-5">
      <Card className="overflow-hidden">
        <CardHeader
          eyebrow="Practice"
          title="Answer Defense"
          action={category ? <Badge tone="purple">{category}</Badge> : null}
        />
        <CardBody className="space-y-4">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">Current question</p>
            <p className="mt-2 text-sm font-semibold leading-6 text-slate-950">{question.question}</p>
          </div>

          <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-800">
            Current scoring is rule-template scoring. Later versions can connect LLM semantic scoring.
          </div>

          <textarea
            value={answer}
            onChange={(event) => onAnswerChange(event.target.value)}
            rows={8}
            placeholder="Type your answer here. Try to include logic, metrics, validation, costs, and risk controls."
            className="w-full resize-none rounded-md border border-slate-200 bg-white px-4 py-3 text-sm leading-6 text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-300 focus:ring-4 focus:ring-blue-100"
          />

          <Button type="button" onClick={onScore} disabled={!answer.trim()}>
            <SendHorizontal size={16} aria-hidden="true" />
            Score My Answer
          </Button>
          {savedNotice ? (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-700">
              <p>{savedNotice}</p>
              <Link
                href="/progress"
                className="mt-2 inline-flex items-center gap-2 rounded-md bg-emerald-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700"
              >
                Review Progress Dashboard
              </Link>
            </div>
          ) : null}
        </CardBody>
      </Card>

      {score ? <ScoreCard score={score} /> : null}
    </div>
  );
}
