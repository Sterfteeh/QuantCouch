import { Badge } from "@/components/ui/Badge";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import type { SensitivityLabResponse, SensitivityLabResult } from "@/lib/types";

function formatNumber(value: number | null): string {
  return value === null ? "N/A" : value.toFixed(6);
}

function formatCost(value: number): string {
  return value.toFixed(4);
}

function ComboCard({
  title,
  result,
  tone
}: {
  title: string;
  result: SensitivityLabResult | null;
  tone: "green" | "red";
}) {
  return (
    <Card>
      <CardHeader eyebrow="Parameter Combo" title={title} action={<Badge tone={tone}>{result ? "Valid" : "No valid combo"}</Badge>} />
      <CardBody>
        {result ? (
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">window / groups</p>
              <p className="mt-2 text-lg font-black text-slate-950">
                {result.momentum_window} / {result.group_count}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">transaction_cost</p>
              <p className="mt-2 text-lg font-black text-slate-950">{formatCost(result.transaction_cost)}</p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">cost_adjusted</p>
              <p className="mt-2 text-lg font-black text-slate-950">{formatNumber(result.cost_adjusted_spread)}</p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">valid dates</p>
              <p className="mt-2 text-lg font-black text-slate-950">{result.valid_dates}</p>
            </div>
          </div>
        ) : (
          <p className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm leading-6 text-slate-600">
            No parameter combination had enough data to calculate a cost-adjusted spread.
          </p>
        )}
      </CardBody>
    </Card>
  );
}

export function SensitivityBestWorstCards({ result }: { result: SensitivityLabResponse }) {
  return (
    <div className="grid gap-5 xl:grid-cols-2">
      <ComboCard title="Best by cost-adjusted spread" result={result.summary_metrics.best_by_cost_adjusted_spread} tone="green" />
      <ComboCard title="Worst by cost-adjusted spread" result={result.summary_metrics.worst_by_cost_adjusted_spread} tone="red" />
    </div>
  );
}

export function SensitivityResultsTable({ result }: { result: SensitivityLabResponse }) {
  return (
    <Card>
      <CardHeader eyebrow="Results Table" title="Parameter grid results" action={<Badge tone="slate">{result.results.length} combos</Badge>} />
      <CardBody>
        <div className="overflow-x-auto rounded-lg border border-slate-200">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50">
              <tr>
                {[
                  "momentum_window",
                  "group_count",
                  "transaction_cost",
                  "top_bottom_spread",
                  "cost_adjusted_spread",
                  "is_monotonic",
                  "valid_dates",
                  "valid_rows"
                ].map((column) => (
                  <th key={column} className="whitespace-nowrap px-4 py-3 font-bold text-slate-950">
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {result.results.map((row) => (
                <tr key={`${row.momentum_window}-${row.group_count}-${row.transaction_cost}`}>
                  <td className="whitespace-nowrap px-4 py-3 text-slate-700">{row.momentum_window}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-slate-700">{row.group_count}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-slate-600">{formatCost(row.transaction_cost)}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-slate-600">{formatNumber(row.top_bottom_spread)}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-slate-600">{formatNumber(row.cost_adjusted_spread)}</td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <Badge tone={row.is_monotonic ? "green" : "orange"}>{row.is_monotonic ? "true" : "false"}</Badge>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-slate-600">{row.valid_dates}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-slate-600">{row.valid_rows}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardBody>
    </Card>
  );
}
