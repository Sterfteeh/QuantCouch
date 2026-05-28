"use client";

import { AlertCircle, Loader2, SlidersHorizontal } from "lucide-react";
import { useState } from "react";

import { CoachExplainAction, CoachExplanationPanel } from "@/components/coach/CoachExplanationPanel";
import { SafetyNotice } from "@/components/common/SafetyNotice";
import { AppShell } from "@/components/layout/AppShell";
import { Badge } from "@/components/ui/Badge";
import { explainWithCoach, runSensitivityLab } from "@/lib/api";
import { saveTrainingRecord } from "@/lib/trainingHistory";
import type { CoachExplainResponse, SensitivityLabResponse } from "@/lib/types";

import { SensitivityLabMetricsCards } from "./SensitivityLabMetricsCards";
import { SensitivityLabParameterCard } from "./SensitivityLabParameterCard";
import { SensitivityDataProfilePanel, SensitivityExplanationCards, SensitivityNextStepsPanel, SensitivityRiskPanel } from "./SensitivityLabPanels";
import { SensitivityBestWorstCards, SensitivityResultsTable } from "./SensitivityLabTables";
import { SensitivityLabUploadCard } from "./SensitivityLabUploadCard";

const NEXT_TOPIC = "样本外验证与滚动窗口回测";

function saveSensitivityLabHistory(fileName: string, result: SensitivityLabResponse) {
  saveTrainingRecord({
    source: "sensitivity_lab",
    prompt: `Sensitivity Lab: ${fileName}`,
    taskType: "sensitivity_lab",
    problemTitle: "Parameter Sensitivity Analysis",
    knowledgePoints: ["参数敏感性", "参数过拟合", "交易成本敏感性", "因子稳健性", "样本外验证"],
    risks: result.risks.map((risk) => risk.title),
    nextRecommendedTopic: NEXT_TOPIC
  });
}

export function SensitivityLabClient() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [momentumWindows, setMomentumWindows] = useState("1,2,3");
  const [groupCounts, setGroupCounts] = useState("2,3,5");
  const [transactionCosts, setTransactionCosts] = useState("0,0.001,0.003");
  const [forwardHorizon, setForwardHorizon] = useState(1);
  const [result, setResult] = useState<SensitivityLabResponse | null>(null);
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
      const response = await runSensitivityLab(selectedFile, {
        momentumWindows,
        groupCounts,
        transactionCosts,
        forwardHorizon
      });
      setResult(response);
      setCoachExplanation(null);
      setCoachError(null);
      saveSensitivityLabHistory(selectedFile.name, response);
      setSavedNotice("Saved to training history.");
    } catch (runError) {
      const message = runError instanceof Error ? runError.message : "Unable to run Sensitivity Lab.";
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
      const response = await explainWithCoach("sensitivity_lab", result as unknown as Record<string, unknown>, "learning", selectedFile ? `Sensitivity Lab: ${selectedFile.name}` : undefined);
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
                <Badge tone="purple">Sensitivity Lab</Badge>
                <Badge tone="slate">Parameter stability demo</Badge>
              </div>
              <h1 className="mt-4 text-3xl font-black text-slate-950 md:text-4xl">Sensitivity Lab</h1>
              <p className="mt-2 text-lg font-semibold text-slate-700">参数敏感性分析：检查策略是否稳健</p>
              <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600">
                上传一份包含 date、symbol、close 的 CSV，系统会扫描不同窗口、分组数和交易成本，训练你判断结果是否稳定、是否可能只是某个参数组合下好看。当前限制：这是参数敏感性教学 demo，不证明策略可实盘。
              </p>
            </div>
            {isRunning ? (
              <div className="flex items-center gap-2 rounded-lg border border-indigo-100 bg-indigo-50 px-4 py-3 text-sm font-semibold text-indigo-700">
                <Loader2 className="animate-spin" size={16} aria-hidden="true" />
                Running parameter scan
              </div>
            ) : (
              <div className="flex items-center gap-2 rounded-lg border border-amber-100 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-700">
                <SlidersHorizontal size={16} aria-hidden="true" />
                Robustness, not optimization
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

        <div className="mt-5 grid gap-5 xl:grid-cols-[0.75fr_1.25fr]">
          <SensitivityLabUploadCard
            selectedFileName={selectedFile?.name ?? null}
            isLoadingSample={isLoadingSample}
            onFileSelect={handleFileSelect}
            onUseSample={handleUseSample}
          />
          <SensitivityLabParameterCard
            momentumWindows={momentumWindows}
            groupCounts={groupCounts}
            transactionCosts={transactionCosts}
            forwardHorizon={forwardHorizon}
            canRun={Boolean(selectedFile)}
            isRunning={isRunning}
            onMomentumWindowsChange={setMomentumWindows}
            onGroupCountsChange={setGroupCounts}
            onTransactionCostsChange={setTransactionCosts}
            onForwardHorizonChange={setForwardHorizon}
            onRun={handleRun}
          />
        </div>

        {result ? (
          <>
            <div className="mt-5">
              <SensitivityLabMetricsCards result={result} />
            </div>

            <div className="mt-5">
              <SensitivityBestWorstCards result={result} />
            </div>

            <div className="mt-5 grid gap-5 xl:grid-cols-[0.85fr_1.15fr]">
              <SensitivityDataProfilePanel result={result} />
              <SensitivityExplanationCards result={result} />
            </div>

            <div className="mt-5">
              <SensitivityResultsTable result={result} />
            </div>

            <div className="mt-5 grid gap-5 xl:grid-cols-[1fr_1fr]">
              <SensitivityRiskPanel result={result} />
              <SensitivityNextStepsPanel result={result} savedNotice={savedNotice} />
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
