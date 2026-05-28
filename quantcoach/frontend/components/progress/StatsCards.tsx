import { BarChart3, Brain, ClipboardCheck, Database, FlaskConical, GitBranch, Layers3, MessageSquareText, SlidersHorizontal } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import type { TrainingStats } from "@/lib/trainingHistory";

function formatScore(score: number | null): string {
  return score === null ? "No score" : `${score}/100`;
}

function ScoreProgress({ label, score }: { label: string; score: number | null }) {
  const value = score ?? 0;

  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-3 text-sm font-semibold text-slate-700">
        <span>{label}</span>
        <span className={score === null ? "text-slate-400" : "text-slate-950"}>{formatScore(score)}</span>
      </div>
      <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full rounded-full bg-blue-600 transition-all"
          style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
        />
      </div>
    </div>
  );
}

function StatTile({
  label,
  value,
  helper,
  icon: Icon
}: {
  label: string;
  value: string | number;
  helper: string;
  icon: LucideIcon;
}) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-4 py-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">{label}</p>
          <p className="mt-2 text-2xl font-black text-slate-950">{value}</p>
        </div>
        <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
          <Icon size={18} aria-hidden="true" />
        </span>
      </div>
      <p className="mt-3 text-sm leading-5 text-slate-500">{helper}</p>
    </div>
  );
}

export function StatsCards({ stats }: { stats: TrainingStats }) {
  return (
    <div className="space-y-5">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4 2xl:grid-cols-9">
        <StatTile label="Total Sessions" value={stats.totalSessions} helper="All QuantCoach training records" icon={BarChart3} />
        <StatTile label="Interview Sessions" value={stats.interviewSessions} helper="Mock-scored answer practices" icon={MessageSquareText} />
        <StatTile label="Workspace Sessions" value={stats.workspaceSessions} helper="Structured analyze runs" icon={ClipboardCheck} />
        <StatTile label="Data Audit Sessions" value={stats.dataAuditSessions} helper="Local CSV field audits" icon={Database} />
        <StatTile label="Factor Lab Sessions" value={stats.factorLabSessions} helper="Minimal IC experiments" icon={FlaskConical} />
        <StatTile label="Backtest Lab Sessions" value={stats.backtestLabSessions} helper="Quantile return demos" icon={Layers3} />
        <StatTile label="Sensitivity Sessions" value={stats.sensitivityLabSessions} helper="Parameter scans" icon={SlidersHorizontal} />
        <StatTile label="OOS Lab Sessions" value={stats.oosLabSessions} helper="Train/test validation demos" icon={GitBranch} />
        <StatTile label="Average Score" value={formatScore(stats.averageScore)} helper="Only scored interview answers" icon={Brain} />
      </div>

      <Card>
        <CardHeader eyebrow="Ability Dimensions" title="Interview scoring profile" />
        <CardBody className="space-y-4">
          {stats.averageScore === null ? (
            <p className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm leading-6 text-slate-600">
              No interview score yet. Practice one answer in Interview Defense Mode to unlock ability dimensions.
            </p>
          ) : null}
          <ScoreProgress label="Coverage" score={stats.averageCoverageScore} />
          <ScoreProgress label="Clarity" score={stats.averageClarityScore} />
          <ScoreProgress label="Risk Awareness" score={stats.averageRiskAwarenessScore} />
        </CardBody>
      </Card>
    </div>
  );
}
