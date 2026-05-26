import { Suspense } from "react";

import { WorkspaceClient } from "@/components/workspace/WorkspaceClient";

export default function WorkspacePage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-slate-500">Loading workspace...</div>}>
      <WorkspaceClient />
    </Suspense>
  );
}
