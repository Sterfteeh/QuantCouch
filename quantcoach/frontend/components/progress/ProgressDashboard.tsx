"use client";

import { useEffect, useMemo, useState } from "react";

import { AppShell } from "@/components/layout/AppShell";
import { Badge } from "@/components/ui/Badge";
import {
  clearTrainingHistory,
  getTrainingHistory,
  getTrainingStats,
  TRAINING_HISTORY_STORAGE_KEY,
  type TrainingRecord
} from "@/lib/trainingHistory";

import { ClearHistoryButton } from "./ClearHistoryButton";
import { MissingPointsPanel } from "./MissingPointsPanel";
import { RecentSessions } from "./RecentSessions";
import { RecommendedPromptsPanel } from "./RecommendedPromptsPanel";
import { StatsCards } from "./StatsCards";
import { WeakAreasPanel } from "./WeakAreasPanel";

export function ProgressDashboard() {
  const [records, setRecords] = useState<TrainingRecord[]>([]);
  const stats = useMemo(() => getTrainingStats(records), [records]);

  useEffect(() => {
    setRecords(getTrainingHistory());
  }, []);

  function handleClearHistory() {
    const confirmed = window.confirm("Clear all local QuantCoach training history?");
    if (!confirmed) {
      return;
    }

    clearTrainingHistory();
    setRecords([]);
  }

  return (
    <AppShell>
      <div className="mx-auto max-w-[1500px] px-5 py-6">
        <section className="rounded-lg border border-slate-200 bg-white/85 p-6 shadow-sm backdrop-blur">
          <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="blue">Progress</Badge>
                <Badge tone="slate">localStorage</Badge>
              </div>
              <h1 className="mt-4 text-3xl font-black text-slate-950 md:text-4xl">Progress Dashboard</h1>
              <p className="mt-2 text-lg font-semibold text-slate-700">你的量化训练画像</p>
              <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600">
                Track workspace analyses, lab runs, and interview answer scores locally, then use weak-area signals to choose the next practice task. Current limit: this learning profile is browser-local localStorage, not a synced database-backed account.
              </p>
              <p className="mt-2 text-xs font-medium text-slate-400">Storage key: {TRAINING_HISTORY_STORAGE_KEY}</p>
            </div>
            <ClearHistoryButton disabled={records.length === 0} onClear={handleClearHistory} />
          </div>
        </section>

        <div className="mt-5">
          <StatsCards stats={stats} />
        </div>

        <div className="mt-5 grid gap-5 xl:grid-cols-[0.95fr_1.05fr]">
          <WeakAreasPanel weakAreas={stats.weakAreas} />
          <RecommendedPromptsPanel prompts={stats.recommendedNextPrompts} />
        </div>

        <div className="mt-5">
          <MissingPointsPanel missingPoints={stats.mostCommonMissingPoints} risks={stats.mostCommonRisks} />
        </div>

        <div className="mt-5">
          <RecentSessions records={records} />
        </div>
      </div>
    </AppShell>
  );
}
