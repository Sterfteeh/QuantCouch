import { Badge } from "@/components/ui/Badge";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import type { OosLabResponse, OosLabTestResult, OosLabTrainResult } from "@/lib/types";

function formatNumber(value: number | null): string {
  return value === null ? "N/A" : value.toFixed(6);
}

function ResultCells({ row }: { row: OosLabTrainResult | OosLabTestResult }) {
  return (
    <>
      <td className="whitespace-nowrap px-4 py-3 text-slate-700">{row.momentum_window}</td>
      <td className="whitespace-nowrap px-4 py-3 text-slate-600">{formatNumber(row.top_bottom_spread)}</td>
      <td className="whitespace-nowrap px-4 py-3 text-slate-600">{formatNumber(row.cost_adjusted_spread)}</td>
      <td className="whitespace-nowrap px-4 py-3">
        <Badge tone={row.is_monotonic ? "green" : "orange"}>{row.is_monotonic ? "true" : "false"}</Badge>
      </td>
      <td className="whitespace-nowrap px-4 py-3 text-slate-600">{row.valid_dates}</td>
    </>
  );
}

export function OosTrainResultsTable({ result }: { result: OosLabResponse }) {
  return (
    <Card>
      <CardHeader eyebrow="Train Results" title="Parameter scan on train period" action={<Badge tone="slate">{result.train_results.length} windows</Badge>} />
      <CardBody>
        <div className="overflow-x-auto rounded-lg border border-slate-200">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50">
              <tr>
                {["momentum_window", "top_bottom_spread", "cost_adjusted_spread", "is_monotonic", "valid_dates"].map((column) => (
                  <th key={column} className="whitespace-nowrap px-4 py-3 font-bold text-slate-950">
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {result.train_results.map((row) => (
                <tr key={row.momentum_window} className={row.momentum_window === result.selected_parameter.momentum_window ? "bg-blue-50/60" : ""}>
                  <ResultCells row={row} />
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardBody>
    </Card>
  );
}

export function OosSelectedAndTestCards({ result }: { result: OosLabResponse }) {
  return (
    <div className="grid gap-5 xl:grid-cols-2">
      <Card>
        <CardHeader eyebrow="Selected Parameter" title="Train-selected momentum window" action={<Badge tone="blue">train only</Badge>} />
        <CardBody className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">momentum_window</p>
              <p className="mt-2 text-2xl font-black text-slate-950">{result.selected_parameter.momentum_window}</p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">selection_metric</p>
              <p className="mt-2 text-sm font-bold text-slate-950">{result.selected_parameter.selection_metric}</p>
            </div>
          </div>
          <p className="rounded-lg border border-blue-100 bg-blue-50 px-3 py-2 text-sm leading-6 text-blue-900">
            {result.selected_parameter.reason}
          </p>
        </CardBody>
      </Card>

      <Card>
        <CardHeader eyebrow="Test Result" title="Same parameter on test period" action={<Badge tone={result.test_result.is_monotonic ? "green" : "orange"}>{result.test_result.is_monotonic ? "Monotonic" : "Not monotonic"}</Badge>} />
        <CardBody>
          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50">
                <tr>
                  {["momentum_window", "top_bottom_spread", "cost_adjusted_spread", "is_monotonic", "valid_dates"].map((column) => (
                    <th key={column} className="whitespace-nowrap px-4 py-3 font-bold text-slate-950">
                      {column}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="bg-white">
                <tr>
                  <ResultCells row={result.test_result} />
                </tr>
              </tbody>
            </table>
          </div>
        </CardBody>
      </Card>
    </div>
  );
}
