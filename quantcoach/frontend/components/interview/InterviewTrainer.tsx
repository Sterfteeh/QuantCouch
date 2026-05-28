"use client";

import { AlertCircle, Loader2, ShieldQuestion } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { FormEvent, useEffect, useMemo, useRef, useState } from "react";

import { AppShell } from "@/components/layout/AppShell";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { analyzeQuantTask } from "@/lib/api";
import { FALLBACK_ANALYSIS, FALLBACK_PROMPT } from "@/lib/fallback";
import {
  inferQuestionCategory,
  scoreInterviewAnswer
} from "@/lib/interviewScoring";
import { saveTrainingRecord } from "@/lib/trainingHistory";
import type {
  AnalyzeResponse,
  InterviewQuestion,
  InterviewScoreResult,
  QuestionCategory,
  QuestionDifficulty
} from "@/lib/types";

import { AnswerPracticePanel } from "./AnswerPracticePanel";
import { ExamplePromptButtons } from "./ExamplePromptButtons";
import { InterviewQuestionCard } from "./InterviewQuestionCard";
import { QuestionFilters } from "./QuestionFilters";

type DifficultyFilter = "all" | QuestionDifficulty;
type CategoryFilter = "all" | QuestionCategory;

type EnrichedQuestion = InterviewQuestion & {
  id: string;
  category: QuestionCategory;
};

const DEFAULT_PROMPT = "给定股票日频数据，设计一个因子并回测，评价它是否有效。";

function enrichQuestions(analysis: AnalyzeResponse | null): EnrichedQuestion[] {
  if (!analysis) {
    return [];
  }

  return analysis.interview_questions.map((question, index) => ({
    ...question,
    id: `${index}-${question.difficulty}-${question.question}`,
    category: inferQuestionCategory(question)
  }));
}

function scoreLabel(score: InterviewScoreResult | null): string {
  return score ? `${score.totalScore}/100` : "Not scored";
}

export function InterviewTrainer() {
  const searchParams = useSearchParams();
  const urlPrompt = searchParams.get("prompt") ?? "";
  const generatedUrlPrompt = useRef<string | null>(null);
  const [prompt, setPrompt] = useState(urlPrompt.trim() || DEFAULT_PROMPT);
  const [analysis, setAnalysis] = useState<AnalyzeResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isFallback, setIsFallback] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [difficultyFilter, setDifficultyFilter] = useState<DifficultyFilter>("all");
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>("all");
  const [expandedQuestionId, setExpandedQuestionId] = useState<string | null>(null);
  const [activeQuestionId, setActiveQuestionId] = useState<string | null>(null);
  const [answer, setAnswer] = useState("");
  const [score, setScore] = useState<InterviewScoreResult | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const questions = useMemo(() => enrichQuestions(analysis), [analysis]);
  const activeQuestion = questions.find((question) => question.id === activeQuestionId) ?? questions[0] ?? null;
  const filteredQuestions = questions.filter((question) => {
    const difficultyMatches = difficultyFilter === "all" || question.difficulty === difficultyFilter;
    const categoryMatches = categoryFilter === "all" || question.category === categoryFilter;
    return difficultyMatches && categoryMatches;
  });
  const missingPointCount = score?.missingPoints.length ?? 0;

  async function generateQuestions(inputPrompt = prompt) {
    const trimmed = inputPrompt.trim() || FALLBACK_PROMPT;
    setPrompt(trimmed);
    setIsLoading(true);
    setError(null);
    setScore(null);
    setSavedNotice(null);
    setAnswer("");
    setActiveQuestionId(null);

    try {
      const result = await analyzeQuantTask(trimmed, "intern_training");
      setAnalysis(result);
      setIsFallback(false);
      const nextQuestion = enrichQuestions(result)[0] ?? null;
      setActiveQuestionId(nextQuestion?.id ?? null);
    } catch {
      setAnalysis(FALLBACK_ANALYSIS);
      setIsFallback(true);
      setError("Backend unavailable. Showing fallback interview questions.");
      const nextQuestion = enrichQuestions(FALLBACK_ANALYSIS)[0] ?? null;
      setActiveQuestionId(nextQuestion?.id ?? null);
    } finally {
      setIsLoading(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void generateQuestions();
  }

  function handlePractice(question: EnrichedQuestion) {
    setActiveQuestionId(question.id);
    setAnswer("");
    setScore(null);
    setSavedNotice(null);
  }

  function handleScore() {
    if (!activeQuestion) {
      return;
    }
    const nextScore = scoreInterviewAnswer(activeQuestion, answer);
    setScore(nextScore);
    saveTrainingRecord({
      source: "interview",
      prompt,
      taskType: analysis?.problem_card.task_type,
      problemTitle: analysis?.problem_card.title,
      question: activeQuestion.question,
      answer,
      totalScore: nextScore.totalScore,
      coverageScore: nextScore.coverageScore,
      clarityScore: nextScore.clarityScore,
      riskAwarenessScore: nextScore.riskAwarenessScore,
      coveredPoints: nextScore.coveredPoints,
      missingPoints: nextScore.missingPoints
    });
    setSavedNotice("Saved to training history.");
  }

  useEffect(() => {
    const trimmed = urlPrompt.trim();
    if (!trimmed || generatedUrlPrompt.current === trimmed) {
      return;
    }

    generatedUrlPrompt.current = trimmed;
    setPrompt(trimmed);
    void generateQuestions(trimmed);
    // The URL prompt should generate one interview set per distinct prompt value.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [urlPrompt]);

  return (
    <AppShell>
      <div className="mx-auto max-w-[1500px] px-5 py-6">
        <section className="rounded-lg border border-slate-200 bg-white/85 p-6 shadow-sm backdrop-blur">
          <div className="grid gap-6 lg:grid-cols-[1fr_0.95fr] lg:items-end">
            <div>
              <Badge tone="blue">Interview Defense</Badge>
              <h1 className="mt-4 text-3xl font-black text-slate-950 md:text-4xl">Interview Defense Mode</h1>
              <p className="mt-2 text-lg font-semibold text-slate-700">量化项目面试答辩训练</p>
              <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600">
                Train follow-up answers around strategy logic, risk awareness, parameter explanation, metric interpretation, and overfitting control. Current limit: scoring is a transparent rule template, not LLM semantic grading or real voice interview assessment.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-4">
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">Questions Generated</p>
                <p className="mt-2 text-2xl font-black text-slate-950">{questions.length}</p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">Current Difficulty</p>
                <p className="mt-2 text-lg font-black text-slate-950">{activeQuestion?.difficulty ?? "None"}</p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">Last Score</p>
                <p className="mt-2 text-lg font-black text-slate-950">{scoreLabel(score)}</p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">Missing Points</p>
                <p className="mt-2 text-2xl font-black text-red-600">{missingPointCount}</p>
              </div>
            </div>
          </div>
        </section>

        {error ? (
          <div className="mt-5 flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-800">
            <AlertCircle className="mt-0.5 shrink-0" size={17} aria-hidden="true" />
            <p>{error}</p>
          </div>
        ) : null}

        <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(360px,0.95fr)_minmax(520px,1.05fr)]">
          <div className="space-y-5">
            <Card className="overflow-hidden">
              <CardHeader eyebrow="Prompt" title="Generate interview questions" action={isFallback ? <Badge tone="orange">Fallback</Badge> : null} />
              <CardBody>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <textarea
                    value={prompt}
                    onChange={(event) => setPrompt(event.target.value)}
                    rows={6}
                    placeholder="Paste a quant project or written-test task."
                    className="w-full resize-none rounded-md border border-slate-200 bg-slate-50 px-4 py-3 text-sm leading-6 text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-300 focus:bg-white focus:ring-4 focus:ring-blue-100"
                  />
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-xs leading-5 text-slate-500">
                      Current scoring is a transparent rule template, not LLM semantic scoring.
                    </p>
                    <Button type="button" disabled={isLoading} onClick={() => void generateQuestions()}>
                      {isLoading ? <Loader2 className="animate-spin" size={16} aria-hidden="true" /> : <ShieldQuestion size={16} aria-hidden="true" />}
                      Generate Interview Questions
                    </Button>
                  </div>
                </form>

                <div className="mt-5">
                  <ExamplePromptButtons
                    onSelect={(examplePrompt) => {
                      setPrompt(examplePrompt);
                      void generateQuestions(examplePrompt);
                    }}
                  />
                </div>
              </CardBody>
            </Card>

            <QuestionFilters
              difficulty={difficultyFilter}
              category={categoryFilter}
              onDifficultyChange={setDifficultyFilter}
              onCategoryChange={setCategoryFilter}
              visibleCount={filteredQuestions.length}
              totalCount={questions.length}
            />

            <div className="space-y-3">
              {filteredQuestions.length > 0 ? (
                filteredQuestions.map((question) => (
                  <InterviewQuestionCard
                    key={question.id}
                    question={question}
                    category={question.category}
                    isExpanded={expandedQuestionId === question.id}
                    isActive={activeQuestion?.id === question.id}
                    onToggle={() => setExpandedQuestionId(expandedQuestionId === question.id ? null : question.id)}
                    onPractice={() => handlePractice(question)}
                  />
                ))
              ) : (
                <Card>
                  <CardBody>
                    <p className="text-sm leading-6 text-slate-600">
                      No questions match the current filters. Generate questions or loosen the filters.
                    </p>
                  </CardBody>
                </Card>
              )}
            </div>
          </div>

          <AnswerPracticePanel
            question={activeQuestion}
            category={activeQuestion?.category ?? null}
            answer={answer}
            score={score}
            savedNotice={savedNotice}
            onAnswerChange={setAnswer}
            onScore={handleScore}
          />
        </div>
      </div>
    </AppShell>
  );
}
