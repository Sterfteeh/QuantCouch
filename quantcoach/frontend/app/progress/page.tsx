import { AppShell } from "@/components/layout/AppShell";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";

export default function ProgressPage() {
  return (
    <AppShell>
      <div className="mx-auto max-w-4xl px-5 py-10">
        <Card>
          <CardHeader eyebrow="Coming Next" title="Learning Progress" />
          <CardBody>
            <p className="text-sm leading-7 text-slate-600">
              Learning Progress is reserved for a later round. There is no database or user persistence yet.
            </p>
          </CardBody>
        </Card>
      </div>
    </AppShell>
  );
}
