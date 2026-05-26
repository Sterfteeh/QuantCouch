import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import type { DataAuditResult } from "@/lib/dataAudit";

function displayValue(value: string | undefined): string {
  return value && value.trim() ? value : "—";
}

export function DataPreviewTable({ result }: { result: DataAuditResult }) {
  const columnNames = result.columns.map((column) => column.name);

  return (
    <Card>
      <CardHeader eyebrow="Preview" title="前 5 行数据预览" />
      <CardBody>
        <div className="overflow-x-auto rounded-lg border border-slate-200">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50">
              <tr>
                {columnNames.map((column) => (
                  <th key={column} className="whitespace-nowrap px-4 py-3 font-bold text-slate-950">
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {result.previewRows.map((row, index) => (
                <tr key={`${result.fileName}-${index}`}>
                  {columnNames.map((column) => (
                    <td key={`${column}-${index}`} className="whitespace-nowrap px-4 py-3 text-slate-600">
                      {displayValue(row[column])}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardBody>
    </Card>
  );
}
