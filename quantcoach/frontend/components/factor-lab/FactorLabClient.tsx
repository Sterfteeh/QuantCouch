"use client";

import { AlertCircle, Loader2, Sigma } from "lucide-react";
import { useState } from "react";

import { AppShell } from "@/components/layout/AppShell";
import { CoachExplainAction, CoachExplanationPanel } from "@/components/coach/CoachExplanationPanel";
import { SafetyNotice } from "@/components/common/SafetyNotice";
import { Badge } from "@/components/ui/Badge";
import { explainWithCoach, runFactorLab } from "@/lib/api";
import { saveTrainingRecord } from "@/lib/trainingHistory";
import type { CoachExplainResponse, FactorLabResponse } from "@/lib/types";

import { FactorLabMetricsCards } from "./FactorLabMetricsCards";
import { DataProfilePanel, ExplanationCards, FactorRiskPanel, NextStepsPanel } from "./FactorLabPanels";
import { FactorLabParameterCard } from "./FactorLabParameterCard";
import { FactorPreviewTable, ICSeriesTable } from "./FactorLabTables";
import { FactorLabUploadCard } from "./FactorLabUploadCard";

const FACTOR_NAME = "momentum_1d";
const NEXT_TOPIC = "分组回测与交易成本";

function saveFactorLabHistory(fileName: string, result: FactorLabResponse) {
  saveTrainingRecord({
    source: "factor_lab",
    prompt: `Factor Lab: ${fileName}`,
    taskType: "factor_lab",
    problemTitle: "Momentum Factor IC Demo",
    knowledgePoints: ["因子", "IC", "Rank IC", "未来收益", "未来函数风险"],
    risks: result.risks.map((risk) => risk.title),
    nextRecommendedTopic: NEXT_TOPIC
  });
}

export function FactorLabClient() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [momentumWindow, setMomentumWindow] = useState(1);
  const [forwardHorizon, setForwardHorizon] = useState(1);
  const [result, setResult] = useState<FactorLabResponse | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [isLoadingSample, setIsLoadingSample] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [coachExplanation, setCoachExplanation] = useState<CoachExplainResponse | null>(null);
  const [isExplaining, setIsExplaining] = useState(false);
  const [coachError, setCoachError] = useState<string | null>(null);

  async function handleUseSample() {
    setIsLoadingSample(true);
    setError(null);
    setSavedNotice(null);

    try {
      const response = await fetch("/samples/factor_lab_sample.csv");
      if (!response.ok) {
        setError("Unable to load the sample CSV.");
        return;
      }
      const blob = await response.blob();
      const sampleFile = new File([blob], "factor_lab_sample.csv", { type: "text/csv" });
      setSelectedFile(sampleFile);
      setResult(null);
      setCoachExplanation(null);
    } catch {
      setError("Unable to load the sample CSV.");
    } finally {
      setIsLoadingSample(false);
    }
  }

  function handleFileSelect(file: File) {
    if (!file.name.toLowerCase().endsWith(".csv")) {
      setError("Please choose a .csv file.");
      return;
    }
    setSelectedFile(file);
    setResult(null);
    setError(null);
    setSavedNotice(null);
    setCoachExplanation(null);
    setCoachError(null);
  }

  async function handleRun() {
    if (!selectedFile || isRunning) {
      return;
    }

    setIsRunning(true);
    setError(null);
    setSavedNotice(null);

    try {
      const response = await runFactorLab(selectedFile, {
        factorName: FACTOR_NAME,
        momentumWindow,
        forwardHorizon
      });
      setResult(response);
      setCoachExplanation(null);
      setCoachError(null);
      saveFactorLabHistory(selectedFile.name, response);
      setSavedNotice("Saved to training history.");
    } catch (runError) {
      const message = runError instanceof Error ? runError.message : "Unable to run Factor Lab.";
      setError(message);
    } finally {
      setIsRunning(false);
    }
  }

  async function handleExplain() {
    if (!result || isExplaining) {
      return;
    }

    setIsExplaining(true);
    setCoachError(null);

    try {
      const response = await explainWithCoach("factor_lab", result as unknown as Record<string, unknown>, "learning", selectedFile ? `Factor Lab: ${selectedFile.name}` : undefined);
      setCoachExplanation(response);
    } catch (explainError) {
      const message = explainError instanceof Error ? explainError.message : "Unable to explain this result.";
      setCoachError(message);
    } finally {
      setIsExplaining(false);
    }
  }

  return (
    <AppShell>
      <div className="mx-auto max-w-[1500px] px-5 py-6">
        <section className="rounded-lg border border-slate-200 bg-white/85 p-6 shadow-sm backdrop-blur">
          <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="blue">Factor Lab</Badge>
                <Badge tone="slate">Minimal IC demo</Badge>
              </div>
              <h1 className="mt-4 text-3xl font-black text-slate-950 md:text-4xl">Factor Lab</h1>
              <p className="mt-2 text-lg font-semibold text-slate-700">最小因子实验：从 CSV 到 IC</p>
              <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600">
                上传一份包含 date、symbol、close 的 CSV，系统会计算一个最小动量因子，并训练你解释 IC、Rank IC、未来收益评价和未来函数边界。当前限制：这不是完整回测，不含交易成本和实盘执行。
              </p>
            </div>
            {isRunning ? (
              <div className="flex items-center gap-2 rounded-lg border border-blue-100 bg-blue-50 px-4 py-3 text-sm font-semibold text-blue-700">
                <Loader2 className="animate-spin" size={16} aria-hidden="true" />
                Running factor calculation
              </div>
            ) : (
              <div className="flex items-center gap-2 rounded-lg border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">
                <Sigma size={16} aria-hidden="true" />
                IC / Rank IC only
              </div>
            )}
          </div>
        </section>

        <div className="mt-5">
          <SafetyNotice />
        </div>

        {error ? (
          <div className="mt-5 flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm leading-6 text-red-800">
            <AlertCircle className="mt-0.5 shrink-0" size={17} aria-hidden="true" />
            <p>{error}</p>
          </div>
        ) : null}

        <div className="mt-5 grid gap-5 xl:grid-cols-[0.8fr_1.2fr]">
          <FactorLabUploadCard
            selectedFileName={selectedFile?.name ?? null}
            isLoadingSample={isLoadingSample}
            onFileSelect={handleFileSelect}
            onUseSample={handleUseSample}
          />
          <FactorLabParameterCard
            factorName={FACTOR_NAME}
            momentumWindow={momentumWindow}
            forwardHorizon={forwardHorizon}
            canRun={Boolean(selectedFile)}
            isRunning={isRunning}
            onMomentumWindowChange={setMomentumWindow}
            onForwardHorizonChange={setForwardHorizon}
            onRun={handleRun}
          />
        </div>

        {result ? (
          <>
            <div className="mt-5">
              <FactorLabMetricsCards result={result} />
            </div>

            <div className="mt-5 grid gap-5 xl:grid-cols-[0.95fr_1.05fr]">
              <DataProfilePanel result={result} />
              <ExplanationCards result={result} />
            </div>

            <div className="mt-5 grid gap-5 xl:grid-cols-[0.9fr_1.1fr]">
              <ICSeriesTable result={result} />
              <FactorPreviewTable result={result} />
            </div>

            <div className="mt-5 grid gap-5 xl:grid-cols-[1fr_1fr]">
              <FactorRiskPanel result={result} />
              <NextStepsPanel result={result} savedNotice={savedNotice} />
            </div>

            <div className="mt-5 grid gap-5 xl:grid-cols-[0.75fr_1.25fr]">
              <CoachExplainAction isLoading={isExplaining} error={coachError} onExplain={handleExplain} />
              {coachExplanation ? <CoachExplanationPanel explanation={coachExplanation} /> : null}
            </div>
          </>
        ) : null}
      </div>
    </AppShell>
  );
}
