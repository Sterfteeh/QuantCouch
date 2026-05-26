import { Badge } from "@/components/ui/Badge";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import type { DataAuditResult, DataColumnCategory } from "@/lib/dataAudit";

const categoryLabels: Record<DataColumnCategory, string> = {
  time: "Time",
  asset: "Asset",
  price: "Price",
  volume: "Volume",
  return: "Return",
  danger: "Potential Leakage",
  other: "Other"
};

const categoryTones: Record<DataColumnCategory, "blue" | "green" | "orange" | "red" | "purple" | "slate"> = {
  time: "blue",
  asset: "purple",
  price: "green",
  volume: "slate",
  return: "orange",
  danger: "red",
  other: "slate"
};

export function FieldRecognitionPanel({ result }: { result: DataAuditResult }) {
  return (
    <Card>
      <CardHeader eyebrow="Field Recognition" title="字段识别面板" />
      <CardBody className="space-y-5">
        <div className="grid gap-3 md:grid-cols-2">
          {(Object.keys(categoryLabels) as DataColumnCategory[]).map((category) => {
            const fields = result.recognizedFields[category];
            return (
              <div key={category} className="rounded-lg border border-slate-200 bg-white p-4">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <p className="text-sm font-bold text-slate-950">{categoryLabels[category]}</p>
                  <Badge tone={categoryTones[category]}>{fields.length}</Badge>
                </div>
                <div className="flex flex-wrap gap-2">
                  {fields.length > 0 ? (
                    fields.map((field) => (
                      <Badge key={field} tone={categoryTones[category]}>
                        {field}
                      </Badge>
                    ))
                  ) : (
                    <span className="text-sm text-slate-400">No matched fields</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="overflow-hidden rounded-lg border border-slate-200">
          <div className="grid grid-cols-[minmax(140px,1fr)_120px_120px_minmax(160px,1fr)] bg-slate-50 px-4 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-slate-400">
            <span>Column</span>
            <span>Category</span>
            <span>Non-empty</span>
            <span>Samples</span>
          </div>
          <div className="divide-y divide-slate-100">
            {result.columns.map((column) => (
              <div
                key={column.name}
                className="grid grid-cols-[minmax(140px,1fr)_120px_120px_minmax(160px,1fr)] items-center gap-3 px-4 py-3 text-sm"
              >
                <span className="font-semibold text-slate-900">{column.name}</span>
                <Badge tone={categoryTones[column.category]}>{column.category}</Badge>
                <span className="text-slate-600">{column.nonEmptyCount}</span>
                <span className="truncate text-slate-500">{column.sampleValues.length > 0 ? column.sampleValues.join(", ") : "—"}</span>
              </div>
            ))}
          </div>
        </div>
      </CardBody>
    </Card>
  );
}
