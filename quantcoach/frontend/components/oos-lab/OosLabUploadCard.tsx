import { Download, FileSpreadsheet, GitBranch } from "lucide-react";

import { Button } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";

export function OosLabUploadCard({
  selectedFileName,
  isLoadingSample,
  onFileSelect,
  onUseSample
}: {
  selectedFileName: string | null;
  isLoadingSample: boolean;
  onFileSelect: (file: File) => void;
  onUseSample: () => void;
}) {
  return (
    <Card>
      <CardHeader eyebrow="CSV" title="Load train/test data" />
      <CardBody className="space-y-4">
        <label className="flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-blue-200 bg-blue-50/60 px-5 py-8 text-center transition hover:border-blue-300 hover:bg-blue-50">
          <FileSpreadsheet className="text-blue-600" size={28} aria-hidden="true" />
          <span className="mt-3 text-sm font-bold text-slate-950">Choose a CSV with date, symbol, close</span>
          <span className="mt-1 text-xs leading-5 text-slate-500">
            The backend splits dates into train/test periods and evaluates the same selected parameter out of sample.
          </span>
          <input
            type="file"
            accept=".csv,text/csv"
            className="sr-only"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) {
                onFileSelect(file);
              }
              event.target.value = "";
            }}
          />
        </label>

        {selectedFileName ? (
          <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-700">
            Loaded: {selectedFileName}
          </p>
        ) : (
          <p className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm leading-6 text-slate-500">
            Files stay local until you run the backend experiment. No raw CSV is saved in training history.
          </p>
        )}

        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="secondary" disabled={isLoadingSample} onClick={onUseSample}>
            <GitBranch size={16} aria-hidden="true" />
            Use sample CSV
          </Button>
          <a
            href="/samples/oos_lab_sample.csv"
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
