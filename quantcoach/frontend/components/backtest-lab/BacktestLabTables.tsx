import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import type { BacktestLabResponse } from "@/lib/types";

function formatNumber(value: number | string | null): string {
  if (value === null) {
    return "N/A";
  }
  if (typeof value === "string") {
    return value;
  }
  return value.toFixed(6);
}

export function GroupReturnsTable({ result }: { result: BacktestLabResponse }) {
  return (
    <Card>
      <CardHeader eyebrow="Group Returns" title="Mean forward return by quantile" />
      <CardBody>
        <div className="overflow-x-auto rounded-lg border border-slate-200">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-4 py-3 font-bold text-slate-950">group</th>
                <th className="px-4 py-3 font-bold text-slate-950">mean_forward_return</th>
                <th className="px-4 py-3 font-bold text-slate-950">count</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {result.group_returns.map((row) => (
                <tr key={row.group}>
                  <td className="whitespace-nowrap px-4 py-3 font-semibold text-slate-700">{row.group}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-slate-600">{formatNumber(row.mean_forward_return)}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-slate-600">{row.count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardBody>
    </Card>
  );
}

export function DailyGroupReturnsTable({ result }: { result: BacktestLabResponse }) {
  const groupColumns = result.group_returns.map((item) => item.group);
  const columns = ["date", ...groupColumns, "top_bottom"];

  return (
    <Card>
      <CardHeader eyebrow="Daily Returns" title="Daily group return snapshot" />
      <CardBody>
        <div className="overflow-x-auto rounded-lg border border-slate-200">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50">
              <tr>
                {columns.map((column) => (
                  <th key={column} className="whitespace-nowrap px-4 py-3 font-bold text-slate-950">
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {result.daily_group_returns.length > 0 ? (
                result.daily_group_returns.map((row) => (
                  <tr key={row.date}>
                    {columns.map((column) => (
                      <td key={`${row.date}-${column}`} className="whitespace-nowrap px-4 py-3 text-slate-600">
                        {formatNumber(row[column])}
                      </td>
                    ))}
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={columns.length} className="px-4 py-4 text-sm text-slate-500">
                    No valid grouped dates. Add more assets per date or reduce group_count.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </CardBody>
    </Card>
  );
}

export function BacktestPreviewTable({ result }: { result: BacktestLabResponse }) {
  return (
    <Card>
      <CardHeader eyebrow="Preview" title="Calculated rows with assigned groups" />
      <CardBody>
        <div className="overflow-x-auto rounded-lg border border-slate-200">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50">
              <tr>
                {["date", "symbol", "close", "factor", "future_return", "group"].map((column) => (
                  <th key={column} className="whitespace-nowrap px-4 py-3 font-bold text-slate-950">
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {result.preview_rows.length > 0 ? (
                result.preview_rows.map((row, index) => (
                  <tr key={`${row.date}-${row.symbol}-${index}`}>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-700">{row.date}</td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-700">{row.symbol}</td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-600">{formatNumber(row.close)}</td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-600">{formatNumber(row.factor)}</td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-600">{formatNumber(row.future_return)}</td>
                    <td className="whitespace-nowrap px-4 py-3 font-semibold text-slate-700">{row.group}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-4 py-4 text-sm text-slate-500">
                    No grouped preview rows are available for this sample.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </CardBody>
    </Card>
  );
}
