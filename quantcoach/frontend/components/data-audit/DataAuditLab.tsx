"use client";

import Papa from "papaparse";
import { Loader2, ShieldCheck } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";

import { AppShell } from "@/components/layout/AppShell";
import { Badge } from "@/components/ui/Badge";
import { auditCsvRows, MAX_AUDIT_ROWS, type DataAuditResult } from "@/lib/dataAudit";
import { saveTrainingRecord } from "@/lib/trainingHistory";

import { AuditRiskPanel } from "./AuditRiskPanel";
import { AuditScorePanel } from "./AuditScorePanel";
import { DataPreviewTable } from "./DataPreviewTable";
import { FieldRecognitionPanel } from "./FieldRecognitionPanel";
import { FileOverviewCard } from "./FileOverviewCard";
import { RecommendedNextPanel } from "./RecommendedNextPanel";
import { UploadCard } from "./UploadCard";

type CsvRow = Record<string, unknown>;

function columnsFromMeta(fields: unknown): string[] {
  if (!Array.isArray(fields)) {
    return [];
  }
  return fields.filter((field): field is string => typeof field === "string" && field.trim().length > 0);
}

function parseCsvText({
  text,
  fileName,
  fileSize
}: {
  text: string;
  fileName: string;
  fileSize: number;
}): Promise<DataAuditResult> {
  return new Promise((resolve, reject) => {
    Papa.parse<CsvRow>(text, {
      header: true,
      preview: MAX_AUDIT_ROWS,
      skipEmptyLines: true,
      complete: (parseResult) => {
        const columns = columnsFromMeta(parseResult.meta.fields);
        const rows = parseResult.data.filter((row) => Object.values(row).some((value) => String(value ?? "").trim().length > 0));

        if (columns.length === 0) {
          reject(new Error("No CSV header row found."));
          return;
        }

        resolve(
          auditCsvRows({
            fileName,
            fileSize,
            columns,
            rows,
            isPreviewLimited: rows.length >= MAX_AUDIT_ROWS || fileSize > 1024 * 1024
          })
        );
      },
      error: (error: Error) => reject(error)
    });
  });
}

function parseCsvFile(file: File): Promise<DataAuditResult> {
  return new Promise((resolve, reject) => {
    Papa.parse<CsvRow>(file, {
      header: true,
      preview: MAX_AUDIT_ROWS,
      skipEmptyLines: true,
      complete: (parseResult) => {
        const columns = columnsFromMeta(parseResult.meta.fields);
        const rows = parseResult.data.filter((row) => Object.values(row).some((value) => String(value ?? "").trim().length > 0));

        if (columns.length === 0) {
          reject(new Error("No CSV header row found."));
          return;
        }

        resolve(
          auditCsvRows({
            fileName: file.name,
            fileSize: file.size,
            columns,
            rows,
            isPreviewLimited: rows.length >= MAX_AUDIT_ROWS || file.size > 1024 * 1024
          })
        );
      },
      error: (error: Error) => reject(error)
    });
  });
}

function saveAuditHistory(result: DataAuditResult) {
  saveTrainingRecord({
    source: "data_audit",
    prompt: `CSV audit: ${result.fileName}`,
    taskType: "data_audit",
    problemTitle: "CSV Data Audit",
    knowledgePoints: ["数据字段检查", "时间序列数据", "标签泄露", "回测数据要求"],
    risks: result.risks.map((risk) => risk.title),
    nextRecommendedTopic: result.nextRecommendedTopic
  });
}

export function DataAuditLab() {
  const searchParams = useSearchParams();
  const hasAutoLoadedDemo = useRef(false);
  const [result, setResult] = useState<DataAuditResult | null>(null);
  const [isParsing, setIsParsing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  async function handleAudit(nextResultPromise: Promise<DataAuditResult>) {
    setIsParsing(true);
    setError(null);
    setSavedNotice(null);

    try {
      const nextResult = await nextResultPromise;
      setResult(nextResult);
      saveAuditHistory(nextResult);
      setSavedNotice("Saved to training history.");
    } catch (auditError) {
      const message = auditError instanceof Error ? auditError.message : "Unable to parse this CSV file.";
      setError(message);
    } finally {
      setIsParsing(false);
    }
  }

  function handleFileSelect(file: File) {
    if (!file.name.toLowerCase().endsWith(".csv")) {
      setError("Please choose a .csv file.");
      return;
    }
    void handleAudit(parseCsvFile(file));
  }

  async function handleUseSample() {
    try {
      const response = await fetch("/samples/factor_sample.csv");
      if (!response.ok) {
        setError("Unable to load the sample CSV.");
        return;
      }
      const text = await response.text();
      void handleAudit(
        parseCsvText({
          text,
          fileName: "factor_sample.csv",
          fileSize: new Blob([text]).size
        })
      );
    } catch {
      setError("Unable to load the sample CSV.");
    }
  }

  useEffect(() => {
    if (searchParams.get("demo") !== "1" || hasAutoLoadedDemo.current) {
      return;
    }

    hasAutoLoadedDemo.current = true;
    void handleUseSample();
    // Guided demo should load the sample once when entered from the homepage.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  return (
    <AppShell>
      <div className="mx-auto max-w-[1500px] px-5 py-6">
        <section className="rounded-lg border border-slate-200 bg-white/85 p-6 shadow-sm backdrop-blur">
          <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="blue">Data Audit</Badge>
                <Badge tone="slate">Local CSV parsing</Badge>
              </div>
              <h1 className="mt-4 text-3xl font-black text-slate-950 md:text-4xl">Data Audit Lab</h1>
              <p className="mt-2 text-lg font-semibold text-slate-700">量化数据字段审计训练</p>
              <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600">
                上传一份 CSV，系统会检查字段结构、识别可用于量化分析的字段，并训练你发现标签泄露、未来字段和回测数据边界。当前限制：只在浏览器本地解析前 100 行，不上传原始文件，也不做真实回测。
              </p>
            </div>
            {isParsing ? (
              <div className="flex items-center gap-2 rounded-lg border border-blue-100 bg-blue-50 px-4 py-3 text-sm font-semibold text-blue-700">
                <Loader2 className="animate-spin" size={16} aria-hidden="true" />
                Parsing first 100 rows
              </div>
            ) : (
              <div className="flex items-center gap-2 rounded-lg border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">
                <ShieldCheck size={16} aria-hidden="true" />
                No backend upload
              </div>
            )}
          </div>
        </section>

        <div className="mt-5 grid gap-5 xl:grid-cols-[0.8fr_1.2fr]">
          <UploadCard isParsing={isParsing} error={error} onFileSelect={handleFileSelect} onUseSample={handleUseSample} />
          {result ? <FileOverviewCard result={result} /> : (
            <div className="rounded-lg border border-slate-200 bg-white/80 p-5 shadow-sm">
              <p className="text-sm leading-7 text-slate-600">
                Start with the sample CSV or upload your own file. QuantCoach will preview up to 100 rows and show the first 5 rows in the table.
              </p>
            </div>
          )}
        </div>

        {result ? (
          <>
            <div className="mt-5 grid gap-5 xl:grid-cols-[1.05fr_0.95fr]">
              <FieldRecognitionPanel result={result} />
              <div className="space-y-5">
                <AuditScorePanel result={result} />
                <AuditRiskPanel risks={result.risks} />
              </div>
            </div>

            <div className="mt-5 grid gap-5 xl:grid-cols-[1.1fr_0.9fr]">
              <DataPreviewTable result={result} />
              <RecommendedNextPanel result={result} savedNotice={savedNotice} />
            </div>
          </>
        ) : null}
      </div>
    </AppShell>
  );
}
