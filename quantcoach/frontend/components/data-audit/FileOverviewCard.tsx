import { Database, FileText, Rows3 } from "lucide-react";

import { Badge } from "@/components/ui/Badge";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import type { DataAuditResult } from "@/lib/dataAudit";

function formatBytes(size: number): string {
  if (size < 1024) {
    return `${size} B`;
  }
  if (size < 1024 * 1024) {
    return `${(size / 1024).toFixed(1)} KB`;
  }
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}

function OverviewTile({
  label,
  value,
  icon: Icon
}: {
  label: string;
  value: string | number;
  icon: typeof FileText;
}) {
  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">
        <Icon size={15} aria-hidden="true" />
        {label}
      </div>
      <p className="mt-2 text-lg font-black text-slate-950">{value}</p>
    </div>
  );
}

export function FileOverviewCard({ result }: { result: DataAuditResult }) {
  return (
    <Card>
      <CardHeader
        eyebrow="File Overview"
        title={result.fileName}
        action={result.isPreviewLimited ? <Badge tone="orange">Preview first 100 rows</Badge> : <Badge tone="green">Local only</Badge>}
      />
      <CardBody className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-3">
          <OverviewTile label="Size" value={formatBytes(result.fileSize)} icon={FileText} />
          <OverviewTile label="Parsed rows" value={result.parsedRows} icon={Rows3} />
          <OverviewTile label="Columns" value={result.columns.length} icon={Database} />
        </div>
        {result.isPreviewLimited ? (
          <p className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-800">
            当前仅预览前 100 行并基于这些行做字段识别。原始文件不会上传到后端。
          </p>
        ) : (
          <p className="rounded-lg border border-blue-100 bg-blue-50 px-4 py-3 text-sm leading-6 text-blue-800">
            CSV is parsed locally in the browser. QuantCoach does not store the raw file.
          </p>
        )}
      </CardBody>
    </Card>
  );
}
