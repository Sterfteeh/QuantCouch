import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import type { FactorLabResponse } from "@/lib/types";

function formatNumber(value: number | null): string {
  return value === null ? "—" : value.toFixed(6);
}

export function ICSeriesTable({ result }: { result: FactorLabResponse }) {
  return (
    <Card>
      <CardHeader eyebrow="IC Series" title="IC / Rank IC by date" />
      <CardBody>
        <div className="overflow-x-auto rounded-lg border border-slate-200">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-4 py-3 font-bold text-slate-950">date</th>
                <th className="px-4 py-3 font-bold text-slate-950">IC</th>
                <th className="px-4 py-3 font-bold text-slate-950">Rank IC</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {result.ic_series.length > 0 ? (
                result.ic_series.map((point) => (
                  <tr key={point.date}>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-700">{point.date}</td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-600">{formatNumber(point.ic)}</td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-600">{formatNumber(point.rank_ic)}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={3} className="px-4 py-4 text-sm text-slate-500">
                    No valid IC dates. Add more assets or dates to compute cross-sectional correlations.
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

export function FactorPreviewTable({ result }: { result: FactorLabResponse }) {
  return (
    <Card>
      <CardHeader eyebrow="Preview" title="Calculated factor rows" />
      <CardBody>
        <div className="overflow-x-auto rounded-lg border border-slate-200">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50">
              <tr>
                {["date", "symbol", "close", "factor", "future_return"].map((column) => (
                  <th key={column} className="whitespace-nowrap px-4 py-3 font-bold text-slate-950">
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {result.preview_rows.map((row, index) => (
                <tr key={`${row.date}-${row.symbol}-${index}`}>
                  <td className="whitespace-nowrap px-4 py-3 text-slate-700">{row.date}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-slate-700">{row.symbol}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-slate-600">{formatNumber(row.close)}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-slate-600">{formatNumber(row.factor)}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-slate-600">{formatNumber(row.future_return)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardBody>
    </Card>
  );
}
