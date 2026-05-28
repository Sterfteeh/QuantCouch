import { GitBranch, Play } from "lucide-react";

import { Button } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";

export function OosLabParameterCard({
  trainRatio,
  momentumWindows,
  groupCount,
  transactionCost,
  forwardHorizon,
  canRun,
  isRunning,
  onTrainRatioChange,
  onMomentumWindowsChange,
  onGroupCountChange,
  onTransactionCostChange,
  onForwardHorizonChange,
  onRun
}: {
  trainRatio: number;
  momentumWindows: string;
  groupCount: number;
  transactionCost: number;
  forwardHorizon: number;
  canRun: boolean;
  isRunning: boolean;
  onTrainRatioChange: (value: number) => void;
  onMomentumWindowsChange: (value: string) => void;
  onGroupCountChange: (value: number) => void;
  onTransactionCostChange: (value: number) => void;
  onForwardHorizonChange: (value: number) => void;
  onRun: () => void;
}) {
  return (
    <Card>
      <CardHeader eyebrow="Validation Settings" title="Train/test parameter selection" />
      <CardBody className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <label className="block">
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">train_ratio</span>
            <input
              type="number"
              min={0.1}
              max={0.9}
              step={0.05}
              value={trainRatio}
              onChange={(event) => onTrainRatioChange(Math.max(0.1, Math.min(0.9, Number(event.target.value) || 0.6)))}
              className="mt-2 w-full rounded-md border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition focus:border-blue-300 focus:ring-4 focus:ring-blue-100"
            />
          </label>
          <label className="block lg:col-span-2">
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">momentum_windows</span>
            <input
              value={momentumWindows}
              onChange={(event) => onMomentumWindowsChange(event.target.value)}
              className="mt-2 w-full rounded-md border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition focus:border-blue-300 focus:ring-4 focus:ring-blue-100"
            />
          </label>
          <label className="block">
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">group_count</span>
            <input
              type="number"
              min={2}
              value={groupCount}
              onChange={(event) => onGroupCountChange(Math.max(2, Number(event.target.value) || 3))}
              className="mt-2 w-full rounded-md border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition focus:border-blue-300 focus:ring-4 focus:ring-blue-100"
            />
          </label>
          <label className="block">
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">forward_horizon</span>
            <input
              type="number"
              min={1}
              value={forwardHorizon}
              onChange={(event) => onForwardHorizonChange(Math.max(1, Number(event.target.value) || 1))}
              className="mt-2 w-full rounded-md border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition focus:border-blue-300 focus:ring-4 focus:ring-blue-100"
            />
          </label>
        </div>

        <label className="block max-w-xs">
          <span className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">transaction_cost</span>
          <input
            type="number"
            min={0}
            step={0.0005}
            value={transactionCost}
            onChange={(event) => onTransactionCostChange(Math.max(0, Number(event.target.value) || 0))}
            className="mt-2 w-full rounded-md border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition focus:border-blue-300 focus:ring-4 focus:ring-blue-100"
          />
        </label>

        <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-800">
          The train split chooses a parameter. The test split only evaluates that same parameter, so it should not be used for tuning.
        </div>

        <Button type="button" disabled={!canRun || isRunning} onClick={onRun}>
          {isRunning ? <GitBranch className="animate-pulse" size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
          {isRunning ? "Running..." : "Run OOS Validation"}
        </Button>
      </CardBody>
    </Card>
  );
}
