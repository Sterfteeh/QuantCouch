import { Download, FileSpreadsheet, Wand2 } from "lucide-react";

import { Button } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";

export function UploadCard({
  isParsing,
  error,
  onFileSelect,
  onUseSample
}: {
  isParsing: boolean;
  error: string | null;
  onFileSelect: (file: File) => void;
  onUseSample: () => void;
}) {
  return (
    <Card>
      <CardHeader eyebrow="Upload" title="CSV upload" />
      <CardBody className="space-y-4">
        <label className="flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-blue-200 bg-blue-50/60 px-5 py-8 text-center transition hover:border-blue-300 hover:bg-blue-50">
          <FileSpreadsheet className="text-blue-600" size={28} aria-hidden="true" />
          <span className="mt-3 text-sm font-bold text-slate-950">Choose a local CSV file</span>
          <span className="mt-1 text-xs leading-5 text-slate-500">The file is parsed in your browser and is not uploaded to the backend.</span>
          <input
            type="file"
            accept=".csv,text/csv"
            className="sr-only"
            disabled={isParsing}
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) {
                onFileSelect(file);
              }
              event.target.value = "";
            }}
          />
        </label>

        {error ? <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}

        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="secondary" disabled={isParsing} onClick={onUseSample}>
            <Wand2 size={16} aria-hidden="true" />
            Use sample schema
          </Button>
          <a
            href="/samples/factor_sample.csv"
            download
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition hover:border-slate-300 hover:bg-slate-50"
          >
            <Download size={16} aria-hidden="true" />
            Download sample CSV
          </a>
        </div>
      </CardBody>
    </Card>
  );
}
