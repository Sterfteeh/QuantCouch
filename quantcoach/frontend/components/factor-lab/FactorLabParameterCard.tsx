import { SlidersHorizontal } from "lucide-react";

import { Button } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";

export function FactorLabParameterCard({
  factorName,
  momentumWindow,
  forwardHorizon,
  canRun,
  isRunning,
  onMomentumWindowChange,
  onForwardHorizonChange,
  onRun
}: {
  factorName: string;
  momentumWindow: number;
  forwardHorizon: number;
  canRun: boolean;
  isRunning: boolean;
  onMomentumWindowChange: (value: number) => void;
  onForwardHorizonChange: (value: number) => void;
  onRun: () => void;
}) {
  return (
    <Card>
      <CardHeader eyebrow="Parameters" title="Factor experiment setup" />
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

        <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-800">
          This is a factor evaluation demo. It does not create trades, positions, transaction costs, or an equity curve.
        </div>

        <Button type="button" disabled={!canRun || isRunning} onClick={onRun}>
          <SlidersHorizontal size={16} aria-hidden="true" />
          {isRunning ? "Running..." : "Run Factor Experiment"}
        </Button>
      </CardBody>
    </Card>
  );
}
