"use client";

import { ChevronDown, MessageSquareQuote } from "lucide-react";
import { useState } from "react";

import { Badge } from "@/components/ui/Badge";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import type { InterviewQuestion } from "@/lib/types";

export function InterviewPanel({ questions }: { questions: InterviewQuestion[] }) {
  const [openQuestion, setOpenQuestion] = useState<string | null>(questions[0]?.question ?? null);

  return (
    <Card className="overflow-hidden">
      <CardHeader eyebrow="Interview" title="Interview Follow-ups" />
      <CardBody className="space-y-3">
        {questions.map((question) => {
          const isOpen = openQuestion === question.question;
          return (
            <article key={question.question} className="rounded-lg border border-slate-200 bg-slate-50 p-4">
              <button
                type="button"
                onClick={() => setOpenQuestion(isOpen ? null : question.question)}
                className="flex w-full items-start justify-between gap-4 text-left"
              >
                <span className="flex gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-violet-600 shadow-sm">
                    <MessageSquareQuote size={15} aria-hidden="true" />
                  </span>
                  <span>
                    <span className="block text-sm font-semibold leading-6 text-slate-950">{question.question}</span>
                    <Badge tone={question.difficulty === "hard" ? "red" : question.difficulty === "medium" ? "orange" : "blue"} className="mt-2">
                      {question.difficulty}
                    </Badge>
                  </span>
                </span>
                <ChevronDown
                  size={18}
                  className={`mt-1 shrink-0 text-slate-400 transition ${isOpen ? "rotate-180" : ""}`}
                  aria-hidden="true"
                />
              </button>
              {isOpen ? (
                <div className="mt-4 rounded-lg bg-white p-3">
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">Expected answer points</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {question.expected_answer_points.map((point) => (
                      <Badge key={point} tone="purple">
                        {point}
                      </Badge>
                    ))}
                  </div>
                </div>
              ) : null}
            </article>
          );
        })}
      </CardBody>
    </Card>
  );
}
