"use client";

import { AlertCircle, Layers3, Loader2 } from "lucide-react";
import { useState } from "react";

import { CoachExplainAction, CoachExplanationPanel } from "@/components/coach/CoachExplanationPanel";
import { SafetyNotice } from "@/components/common/SafetyNotice";
import { AppShell } from "@/components/layout/AppShell";
import { Badge } from "@/components/ui/Badge";
import { explainWithCoach, runBacktestLab } from "@/lib/api";
import { saveTrainingRecord } from "@/lib/trainingHistory";
import type { BacktestLabResponse, CoachExplainResponse } from "@/lib/types";

import { BacktestLabMetricsCards } from "./BacktestLabMetricsCards";
import { BacktestLabParameterCard } from "./BacktestLabParameterCard";
import { BacktestDataProfilePanel, BacktestExplanationCards, BacktestNextStepsPanel, BacktestRiskPanel } from "./BacktestLabPanels";
import { BacktestPreviewTable, DailyGroupReturnsTable, GroupReturnsTable } from "./BacktestLabTables";
import { BacktestLabUploadCard } from "./BacktestLabUploadCard";

const FACTOR_NAME = "momentum_1d";
const NEXT_TOPIC = "样本外验证与参数敏感性";

function saveBacktestLabHistory(fileName: string, result: BacktestLabResponse) {
  saveTrainingRecord({
    source: "backtest_lab",
    prompt: `Backtest Lab: ${fileName}`,
    taskType: "backtest_lab",
    problemTitle: "Quantile Backtest Demo",
    knowledgePoints: ["分组回测", "因子单调性", "Top-Bottom Spread", "交易成本", "未来函数风险"],
    risks: result.risks.map((risk) => risk.title),
    nextRecommendedTopic: NEXT_TOPIC
  });
}

export function BacktestLabClient() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [momentumWindow, setMomentumWindow] = useState(1);
  const [forwardHorizon, setForwardHorizon] = useState(1);
  const [groupCount, setGroupCount] = useState(3);
  const [transactionCost, setTransactionCost] = useState(0.001);
  const [result, setResult] = useState<BacktestLabResponse | null>(null);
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
      const response = await fetch("/samples/backtest_lab_sample.csv");
      if (!response.ok) {
        setError("Unable to load the sample CSV.");
        return;
      }
      const blob = await response.blob();
      const sampleFile = new File([blob], "backtest_lab_sample.csv", { type: "text/csv" });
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
      const response = await runBacktestLab(selectedFile, {
        factorName: FACTOR_NAME,
        momentumWindow,
        forwardHorizon,
        groupCount,
        transactionCost
      });
      setResult(response);
      setCoachExplanation(null);
      setCoachError(null);
      saveBacktestLabHistory(selectedFile.name, response);
      setSavedNotice("Saved to training history.");
    } catch (runError) {
      const message = runError instanceof Error ? runError.message : "Unable to run Backtest Lab.";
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
      const response = await explainWithCoach("backtest_lab", result as unknown as Record<string, unknown>, "learning", selectedFile ? `Backtest Lab: ${selectedFile.name}` : undefined);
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
                <Badge tone="purple">Backtest Lab</Badge>
                <Badge tone="slate">Quantile return demo</Badge>
              </div>
              <h1 className="mt-4 text-3xl font-black text-slate-950 md:text-4xl">Backtest Lab</h1>
              <p className="mt-2 text-lg font-semibold text-slate-700">分组回测训练实验：从因子到分层收益</p>
              <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600">
                上传一份包含 date、symbol、close 的 CSV，系统会计算一个最小动量因子，并训练你用分组收益、top-bottom spread、交易成本和单调性检查因子分层效果。当前限制：这是教学用分组回测 demo，不是真实交易系统。
              </p>
            </div>
            {isRunning ? (
              <div className="flex items-center gap-2 rounded-lg border border-violet-100 bg-violet-50 px-4 py-3 text-sm font-semibold text-violet-700">
                <Loader2 className="animate-spin" size={16} aria-hidden="true" />
                Running quantile backtest
              </div>
            ) : (
              <div className="flex items-center gap-2 rounded-lg border border-amber-100 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-700">
                <Layers3 size={16} aria-hidden="true" />
                Teaching demo only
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
          <BacktestLabUploadCard
            selectedFileName={selectedFile?.name ?? null}
            isLoadingSample={isLoadingSample}
            onFileSelect={handleFileSelect}
            onUseSample={handleUseSample}
          />
          <BacktestLabParameterCard
            factorName={FACTOR_NAME}
            momentumWindow={momentumWindow}
            forwardHorizon={forwardHorizon}
            groupCount={groupCount}
            transactionCost={transactionCost}
            canRun={Boolean(selectedFile)}
            isRunning={isRunning}
            onMomentumWindowChange={setMomentumWindow}
            onForwardHorizonChange={setForwardHorizon}
            onGroupCountChange={setGroupCount}
            onTransactionCostChange={setTransactionCost}
            onRun={handleRun}
          />
        </div>

        {result ? (
          <>
            <div className="mt-5">
              <BacktestLabMetricsCards result={result} />
            </div>

            <div className="mt-5 grid gap-5 xl:grid-cols-[0.95fr_1.05fr]">
              <BacktestDataProfilePanel result={result} />
              <BacktestExplanationCards result={result} />
            </div>

            <div className="mt-5 grid gap-5 xl:grid-cols-[0.85fr_1.15fr]">
              <GroupReturnsTable result={result} />
              <DailyGroupReturnsTable result={result} />
            </div>

            <div className="mt-5">
              <BacktestPreviewTable result={result} />
            </div>

            <div className="mt-5 grid gap-5 xl:grid-cols-[1fr_1fr]">
              <BacktestRiskPanel result={result} />
              <BacktestNextStepsPanel result={result} savedNotice={savedNotice} />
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
