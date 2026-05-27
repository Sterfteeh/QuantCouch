import { SlidersHorizontal } from "lucide-react";

import { Button } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";

export function SensitivityLabParameterCard({
  momentumWindows,
  groupCounts,
  transactionCosts,
  forwardHorizon,
  canRun,
  isRunning,
  onMomentumWindowsChange,
  onGroupCountsChange,
  onTransactionCostsChange,
  onForwardHorizonChange,
  onRun
}: {
  momentumWindows: string;
  groupCounts: string;
  transactionCosts: string;
  forwardHorizon: number;
  canRun: boolean;
  isRunning: boolean;
  onMomentumWindowsChange: (value: string) => void;
  onGroupCountsChange: (value: string) => void;
  onTransactionCostsChange: (value: string) => void;
  onForwardHorizonChange: (value: number) => void;
  onRun: () => void;
}) {
  return (
    <Card>
      <CardHeader eyebrow="Scan Settings" title="Parameter grid" />
      <CardBody className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="block">
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">momentum_windows</span>
            <input
              value={momentumWindows}
              onChange={(event) => onMomentumWindowsChange(event.target.value)}
              className="mt-2 w-full rounded-md border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition focus:border-indigo-300 focus:ring-4 focus:ring-indigo-100"
            />
          </label>
          <label className="block">
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">group_counts</span>
            <input
              value={groupCounts}
              onChange={(event) => onGroupCountsChange(event.target.value)}
              className="mt-2 w-full rounded-md border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition focus:border-indigo-300 focus:ring-4 focus:ring-indigo-100"
            />
          </label>
          <label className="block">
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">transaction_costs</span>
            <input
              value={transactionCosts}
              onChange={(event) => onTransactionCostsChange(event.target.value)}
              className="mt-2 w-full rounded-md border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition focus:border-indigo-300 focus:ring-4 focus:ring-indigo-100"
            />
          </label>
        </div>

        <label className="block max-w-xs">
          <span className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">forward_horizon</span>
          <input
            type="number"
            min={1}
            value={forwardHorizon}
            onChange={(event) => onForwardHorizonChange(Math.max(1, Number(event.target.value) || 1))}
            className="mt-2 w-full rounded-md border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition focus:border-indigo-300 focus:ring-4 focus:ring-indigo-100"
          />
        </label>

        <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-800">
          Comma-separated values define the scan grid. This is a stability teaching demo, not parameter optimization for trading.
        </div>

        <Button type="button" disabled={!canRun || isRunning} onClick={onRun}>
          <SlidersHorizontal size={16} aria-hidden="true" />
          {isRunning ? "Running..." : "Run Sensitivity Analysis"}
        </Button>
      </CardBody>
    </Card>
  );
}
