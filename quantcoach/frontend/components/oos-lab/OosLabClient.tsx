"use client";

import { AlertCircle, GitBranch, Loader2 } from "lucide-react";
import { useState } from "react";

import { CoachExplainAction, CoachExplanationPanel } from "@/components/coach/CoachExplanationPanel";
import { SafetyNotice } from "@/components/common/SafetyNotice";
import { AppShell } from "@/components/layout/AppShell";
import { Badge } from "@/components/ui/Badge";
import { explainWithCoach, runOosLab } from "@/lib/api";
import { saveTrainingRecord } from "@/lib/trainingHistory";
import type { CoachExplainResponse, OosLabResponse } from "@/lib/types";

import { OosLabMetricsCards } from "./OosLabMetricsCards";
import { OosLabParameterCard } from "./OosLabParameterCard";
import { OosExplanationCards, OosNextStepsPanel, OosRiskPanel, OosSplitAndDataPanel } from "./OosLabPanels";
import { OosSelectedAndTestCards, OosTrainResultsTable } from "./OosLabTables";
import { OosLabUploadCard } from "./OosLabUploadCard";

const NEXT_TOPIC = "滚动窗口验证与更严格样本外测试";

function saveOosLabHistory(fileName: string, result: OosLabResponse) {
  saveTrainingRecord({
    source: "oos_lab",
    prompt: `OOS Lab: ${fileName}`,
    taskType: "oos_lab",
    problemTitle: "Out-of-Sample Validation Demo",
    knowledgePoints: ["样本外验证", "参数过拟合", "训练/测试切分", "稳健性", "交易成本"],
    risks: result.risks.map((risk) => risk.title),
    nextRecommendedTopic: NEXT_TOPIC
  });
}

export function OosLabClient() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [trainRatio, setTrainRatio] = useState(0.6);
  const [momentumWindows, setMomentumWindows] = useState("1,2,3");
  const [groupCount, setGroupCount] = useState(3);
  const [transactionCost, setTransactionCost] = useState(0.001);
  const [forwardHorizon, setForwardHorizon] = useState(1);
  const [result, setResult] = useState<OosLabResponse | null>(null);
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
      const response = await fetch("/samples/oos_lab_sample.csv");
      if (!response.ok) {
        setError("Unable to load the sample CSV.");
        return;
      }
      const blob = await response.blob();
      const sampleFile = new File([blob], "oos_lab_sample.csv", { type: "text/csv" });
      setSelectedFile(sampleFile);
      setResult(null);
      setCoachExplanation(null);
      setCoachError(null);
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
      const response = await runOosLab(selectedFile, {
        trainRatio,
        momentumWindows,
        groupCount,
        transactionCost,
        forwardHorizon
      });
      setResult(response);
      setCoachExplanation(null);
      setCoachError(null);
      saveOosLabHistory(selectedFile.name, response);
      setSavedNotice("Saved to training history.");
    } catch (runError) {
      const message = runError instanceof Error ? runError.message : "Unable to run OOS Lab.";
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
      const response = await explainWithCoach("oos_lab", result as unknown as Record<string, unknown>, "learning", selectedFile ? `OOS Lab: ${selectedFile.name}` : undefined);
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
                <Badge tone="blue">OOS Lab</Badge>
                <Badge tone="slate">Train/test validation demo</Badge>
              </div>
              <h1 className="mt-4 text-3xl font-black text-slate-950 md:text-4xl">Out-of-Sample Lab</h1>
              <p className="mt-2 text-lg font-semibold text-slate-700">样本外验证训练：检查策略是否过拟合</p>
              <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600">
                上传一份包含 date、symbol、close 的 CSV，系统会先在训练期选择参数，再在测试期验证同一参数，训练你理解样本外退化、参数过拟合和面试中的稳健性表达。当前限制：该实验用于理解样本外验证，不是完整交易系统，不构成投资建议。
              </p>
            </div>
            {isRunning ? (
              <div className="flex items-center gap-2 rounded-lg border border-blue-100 bg-blue-50 px-4 py-3 text-sm font-semibold text-blue-700">
                <Loader2 className="animate-spin" size={16} aria-hidden="true" />
                Running OOS validation
              </div>
            ) : (
              <div className="flex items-center gap-2 rounded-lg border border-amber-100 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-700">
                <GitBranch size={16} aria-hidden="true" />
                Validate, then explain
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
          <OosLabUploadCard
            selectedFileName={selectedFile?.name ?? null}
            isLoadingSample={isLoadingSample}
            onFileSelect={handleFileSelect}
            onUseSample={handleUseSample}
          />
          <OosLabParameterCard
            trainRatio={trainRatio}
            momentumWindows={momentumWindows}
            groupCount={groupCount}
            transactionCost={transactionCost}
            forwardHorizon={forwardHorizon}
            canRun={Boolean(selectedFile)}
            isRunning={isRunning}
            onTrainRatioChange={setTrainRatio}
            onMomentumWindowsChange={setMomentumWindows}
            onGroupCountChange={setGroupCount}
            onTransactionCostChange={setTransactionCost}
            onForwardHorizonChange={setForwardHorizon}
            onRun={handleRun}
          />
        </div>

        {result ? (
          <>
            <div className="mt-5">
              <OosMetricsSection result={result} />
            </div>

            <div className="mt-5 grid gap-5 xl:grid-cols-[0.85fr_1.15fr]">
              <OosSplitAndDataPanel result={result} />
              <OosExplanationCards result={result} />
            </div>

            <div className="mt-5">
              <OosTrainResultsTable result={result} />
            </div>

            <div className="mt-5">
              <OosSelectedAndTestCards result={result} />
            </div>

            <div className="mt-5 grid gap-5 xl:grid-cols-[1fr_1fr]">
              <OosRiskPanel result={result} />
              <OosNextStepsPanel result={result} savedNotice={savedNotice} />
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

function OosMetricsSection({ result }: { result: OosLabResponse }) {
  return <OosLabMetricsCards result={result} />;
}
