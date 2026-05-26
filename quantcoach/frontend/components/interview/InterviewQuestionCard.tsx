import { ChevronDown, Dumbbell } from "lucide-react";

import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { buildImprovedAnswer, difficultyTone } from "@/lib/interviewScoring";
import type { InterviewQuestion, QuestionCategory } from "@/lib/types";

export function InterviewQuestionCard({
  question,
  category,
  isExpanded,
  isActive,
  onToggle,
  onPractice
}: {
  question: InterviewQuestion;
  category: QuestionCategory;
  isExpanded: boolean;
  isActive: boolean;
  onToggle: () => void;
  onPractice: () => void;
}) {
  return (
    <article
      className={`rounded-lg border bg-white p-4 shadow-sm transition ${
        isActive ? "border-blue-300 ring-4 ring-blue-100" : "border-slate-200 hover:border-slate-300"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone={difficultyTone(question.difficulty)}>{question.difficulty}</Badge>
            <Badge tone="slate">{category}</Badge>
          </div>
          <h3 className="mt-3 text-sm font-bold leading-6 text-slate-950">{question.question}</h3>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {question.expected_answer_points.map((point) => (
          <Badge key={point} tone="purple">
            {point}
          </Badge>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <Button type="button" variant="secondary" onClick={onToggle}>
          <ChevronDown className={`transition ${isExpanded ? "rotate-180" : ""}`} size={16} aria-hidden="true" />
          {isExpanded ? "Hide Reference" : "Show Reference"}
        </Button>
        <Button type="button" onClick={onPractice}>
          <Dumbbell size={16} aria-hidden="true" />
          Practice Answer
        </Button>
      </div>

      {isExpanded ? (
        <div className="mt-4 rounded-lg border border-blue-100 bg-blue-50 p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-500">Reference answer</p>
          <p className="mt-2 text-sm leading-6 text-blue-950">{buildImprovedAnswer(question)}</p>
        </div>
      ) : null}
    </article>
  );
}
