import { SlidersHorizontal } from "lucide-react";

import { Button } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";

export function BacktestLabParameterCard({
  factorName,
  momentumWindow,
  forwardHorizon,
  groupCount,
  transactionCost,
  canRun,
  isRunning,
  onMomentumWindowChange,
  onForwardHorizonChange,
  onGroupCountChange,
  onTransactionCostChange,
  onRun
}: {
  factorName: string;
  momentumWindow: number;
  forwardHorizon: number;
  groupCount: number;
  transactionCost: number;
  canRun: boolean;
  isRunning: boolean;
  onMomentumWindowChange: (value: number) => void;
  onForwardHorizonChange: (value: number) => void;
  onGroupCountChange: (value: number) => void;
  onTransactionCostChange: (value: number) => void;
  onRun: () => void;
}) {
  return (
    <Card>
      <CardHeader eyebrow="Parameters" title="Quantile backtest setup" />
      <CardBody className="space-y-4">
        <label className="block">
          <span className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">factor_name</span>
          <input
            value={factorName}
            readOnly
            className="mt-2 w-full rounded-md border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-semibold text-slate-800 outline-none"
          />
        </label>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">momentum_window</span>
            <input
              type="number"
              min={1}
              value={momentumWindow}
              onChange={(event) => onMomentumWindowChange(Math.max(1, Number(event.target.value) || 1))}
              className="mt-2 w-full rounded-md border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition focus:border-violet-300 focus:ring-4 focus:ring-violet-100"
            />
          </label>
          <label className="block">
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">forward_horizon</span>
            <input
              type="number"
              min={1}
              value={forwardHorizon}
              onChange={(event) => onForwardHorizonChange(Math.max(1, Number(event.target.value) || 1))}
              className="mt-2 w-full rounded-md border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition focus:border-violet-300 focus:ring-4 focus:ring-violet-100"
            />
          </label>
          <label className="block">
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">group_count</span>
            <input
              type="number"
              min={2}
              max={10}
              value={groupCount}
              onChange={(event) => onGroupCountChange(Math.max(2, Number(event.target.value) || 3))}
              className="mt-2 w-full rounded-md border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition focus:border-violet-300 focus:ring-4 focus:ring-violet-100"
            />
          </label>
          <label className="block">
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">transaction_cost</span>
            <input
              type="number"
              min={0}
              step={0.0005}
              value={transactionCost}
              onChange={(event) => onTransactionCostChange(Math.max(0, Number(event.target.value) || 0))}
              className="mt-2 w-full rounded-md border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition focus:border-violet-300 focus:ring-4 focus:ring-violet-100"
            />
          </label>
        </div>

        <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-800">
          This is a teaching demo for quantile returns. It is not a full trading backtest and does not produce investment advice.
        </div>

        <Button type="button" disabled={!canRun || isRunning} onClick={onRun}>
          <SlidersHorizontal size={16} aria-hidden="true" />
          {isRunning ? "Running..." : "Run Quantile Backtest"}
        </Button>
      </CardBody>
    </Card>
  );
}
