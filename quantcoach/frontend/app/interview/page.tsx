import { Suspense } from "react";

import { InterviewTrainer } from "@/components/interview/InterviewTrainer";

export default function InterviewPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-slate-500">Loading interview trainer...</div>}>
      <InterviewTrainer />
    </Suspense>
  );
}
