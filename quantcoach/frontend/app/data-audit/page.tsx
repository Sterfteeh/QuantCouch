import { Suspense } from "react";

import { DataAuditLab } from "@/components/data-audit/DataAuditLab";

export default function DataAuditPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-slate-500">Loading data audit lab...</div>}>
      <DataAuditLab />
    </Suspense>
  );
}
