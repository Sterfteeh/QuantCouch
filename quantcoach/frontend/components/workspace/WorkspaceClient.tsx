"use client";

import { AlertCircle, Loader2, PlayCircle } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { FormEvent, useEffect, useMemo, useRef, useState } from "react";

import { ChatPanel } from "@/components/chat/ChatPanel";
import { AppShell } from "@/components/layout/AppShell";
import { MindMap } from "@/components/mindmap/MindMap";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { analyzeQuantTask } from "@/lib/api";
import { FALLBACK_ANALYSIS } from "@/lib/fallback";
import { saveTrainingRecord } from "@/lib/trainingHistory";
import type { AnalyzeResponse, ChatEntry } from "@/lib/types";

import { InterviewPanel } from "./InterviewPanel";
import { KnowledgePanel } from "./KnowledgePanel";
import { LearningTimeline } from "./LearningTimeline";
import { ParameterPanel } from "./ParameterPanel";
import { RiskPanel } from "./RiskPanel";
import { StudySummaryPanel } from "./StudySummaryPanel";

const TRAINING_MODE = "intern_training";
const FALLBACK_NOTICE =
  "\u540e\u7aef\u4e0d\u53ef\u7528\uff0c\u5f53\u524d\u5c55\u793a\u793a\u4f8b\u6570\u636e\u3002 Please confirm the backend is running at http://127.0.0.1:8000.";
const STARTER_PLACEHOLDER =
  "\u7ed9\u5b9a\u80a1\u7968\u65e5\u9891\u6570\u636e\uff0c\u8bbe\u8ba1\u4e00\u4e2a\u56e0\u5b50\u5e76\u56de\u6d4b\uff0c\u8bc4\u4ef7\u5b83\u662f\u5426\u6709\u6548\u3002";

function buildAgentSummary(analysis: AnalyzeResponse): string {
  const deliverables = analysis.problem_card.expected_deliverables.join(", ");
  return `I classify this as ${analysis.problem_card.title}. Core goal: ${analysis.problem_card.core_goal} Training deliverables: ${deliverables}.`;
}

function createMessage(role: ChatEntry["role"], content: string, meta?: string): ChatEntry {
  return {
    id: `${role}-${Date.now()}-${Math.random().toString(16).slice(2)}`,
    role,
    content,
    meta
  };
}

export function WorkspaceClient() {
  const searchParams = useSearchParams();
  const initialPrompt = searchParams.get("prompt") ?? "";
  const analyzedInitialPrompt = useRef<string | null>(null);
  const [prompt, setPrompt] = useState(initialPrompt);
  const [analysis, setAnalysis] = useState<AnalyzeResponse | null>(null);
  const [messages, setMessages] = useState<ChatEntry[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isFallback, setIsFallback] = useState(false);

  const hasPrompt = useMemo(() => prompt.trim().length > 0, [prompt]);

  async function runAnalysis(userInput: string) {
    const trimmed = userInput.trim();
    if (!trimmed || isLoading) {
      return;
    }

    setIsLoading(true);
    setError(null);
    setMessages((current) => [...current, createMessage("user", trimmed, "User prompt")]);

    try {
      const result = await analyzeQuantTask(trimmed, TRAINING_MODE);
      setAnalysis(result);
      setIsFallback(false);
      saveTrainingRecord({
        source: "workspace",
        prompt: trimmed,
        taskType: result.problem_card.task_type,
        problemTitle: result.problem_card.title,
        knowledgePoints: result.knowledge_points.map((point) => point.name),
        risks: result.risks.map((risk) => risk.title),
        nextRecommendedTopic: result.study_summary.next_recommended_topic
      });
      setMessages((current) => [...current, createMessage("agent", buildAgentSummary(result), result.problem_card.task_type)]);
    } catch {
      setError(FALLBACK_NOTICE);
      setAnalysis(FALLBACK_ANALYSIS);
      setIsFallback(true);
      setMessages((current) => [
        ...current,
        createMessage("system", FALLBACK_NOTICE, "Fallback mode"),
        createMessage("agent", buildAgentSummary(FALLBACK_ANALYSIS), FALLBACK_ANALYSIS.problem_card.task_type)
      ]);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    const browserPrompt =
      typeof window === "undefined" ? "" : new URLSearchParams(window.location.search).get("prompt") ?? "";
    const trimmed = (browserPrompt || initialPrompt).trim();
    if (!trimmed || analyzedInitialPrompt.current === trimmed) {
      return;
    }
    analyzedInitialPrompt.current = trimmed;
    setPrompt(trimmed);
    void runAnalysis(trimmed);
    // The URL prompt should trigger exactly once per distinct prompt value.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialPrompt]);

  function handleStarterSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void runAnalysis(prompt);
  }

  return (
    <AppShell>
      <div className="mx-auto max-w-[1560px] px-5 py-6">
        <div className="mb-5 flex flex-col justify-between gap-4 rounded-lg border border-slate-200 bg-white/85 px-5 py-4 shadow-sm backdrop-blur md:flex-row md:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="blue">Workspace</Badge>
              <Badge tone={isFallback ? "orange" : "green"}>{isFallback ? "Fallback sample" : "Backend API"}</Badge>
              <Badge tone="slate">{TRAINING_MODE}</Badge>
            </div>
            <h1 className="mt-3 text-2xl font-bold text-slate-950">Quant Learning Training Workspace</h1>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              The chat starts the workflow, but the output is a structured training board: task type, route, mind map, parameters, risks, and interview prompts.
            </p>
          </div>
          {isLoading ? (
            <div className="flex items-center gap-2 rounded-lg border border-blue-100 bg-blue-50 px-4 py-3 text-sm font-semibold text-blue-700">
              <Loader2 className="animate-spin" size={16} aria-hidden="true" />
              Analyzing
            </div>
          ) : null}
        </div>

        {error ? (
          <div className="mb-5 flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-800">
            <AlertCircle className="mt-0.5 shrink-0" size={17} aria-hidden="true" />
            <p>{error}</p>
          </div>
        ) : null}

        {!analysis ? (
          <Card className="mx-auto max-w-3xl">
            <CardHeader eyebrow="Start" title="Enter a quant problem to begin" />
            <CardBody>
              <form onSubmit={handleStarterSubmit} className="space-y-4">
                <textarea
                  value={prompt}
                  onChange={(event) => setPrompt(event.target.value)}
                  rows={6}
                  placeholder={STARTER_PLACEHOLDER}
                  className="w-full resize-none rounded-md border border-slate-200 bg-slate-50 px-4 py-4 text-base leading-7 text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-300 focus:bg-white focus:ring-4 focus:ring-blue-100"
                />
                <Button type="submit" disabled={!hasPrompt || isLoading}>
                  <PlayCircle size={17} aria-hidden="true" />
                  Analyze
                </Button>
              </form>
            </CardBody>
          </Card>
        ) : (
          <>
            <div className="grid gap-5 xl:grid-cols-[minmax(280px,0.78fr)_minmax(420px,1.28fr)_minmax(320px,0.94fr)]">
              <ChatPanel
                messages={messages}
                analysis={analysis}
                mode={TRAINING_MODE}
                isLoading={isLoading}
                isFallback={isFallback}
                onSubmit={runAnalysis}
              />
              <LearningTimeline problemCard={analysis.problem_card} steps={analysis.learning_steps} />
              <aside className="space-y-5">
                <MindMap mindmap={analysis.mindmap} />
                <ParameterPanel parameters={analysis.parameters} />
                <RiskPanel risks={analysis.risks} />
              </aside>
            </div>

            <div className="mt-5 grid gap-5 xl:grid-cols-[1.1fr_0.9fr]">
              <KnowledgePanel knowledgePoints={analysis.knowledge_points} />
              <div className="space-y-5">
                <InterviewPanel questions={analysis.interview_questions} />
                <StudySummaryPanel summary={analysis.study_summary} />
              </div>
            </div>
          </>
        )}
      </div>
    </AppShell>
  );
}
