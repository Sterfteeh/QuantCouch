export type TrainingRecordSource = "workspace" | "interview" | "data_audit" | "factor_lab" | "backtest_lab" | "sensitivity_lab" | "oos_lab";
export type WeakAreaSeverity = "low" | "medium" | "high";

export interface TrainingRecord {
  id: string;
  createdAt: string;
  source: TrainingRecordSource;
  prompt: string;
  taskType?: string;
  problemTitle?: string;
  question?: string;
  answer?: string;
  totalScore?: number;
  coverageScore?: number;
  clarityScore?: number;
  riskAwarenessScore?: number;
  coveredPoints?: string[];
  missingPoints?: string[];
  knowledgePoints?: string[];
  risks?: string[];
  nextRecommendedTopic?: string;
}

export interface TrainingStats {
  totalSessions: number;
  interviewSessions: number;
  workspaceSessions: number;
  dataAuditSessions: number;
  factorLabSessions: number;
  backtestLabSessions: number;
  sensitivityLabSessions: number;
  oosLabSessions: number;
  averageScore: number | null;
  averageCoverageScore: number | null;
  averageClarityScore: number | null;
  averageRiskAwarenessScore: number | null;
  mostCommonTaskTypes: { name: string; count: number }[];
  mostCommonMissingPoints: { name: string; count: number }[];
  mostCommonRisks: { name: string; count: number }[];
  weakAreas: { name: string; reason: string; severity: WeakAreaSeverity }[];
  recommendedNextPrompts: string[];
}

export const TRAINING_HISTORY_STORAGE_KEY = "quantcoach_training_history_v1";

const WORKSPACE_DUPLICATE_WINDOW_MS = 10_000;
const MAX_HISTORY_RECORDS = 200;

const DEFAULT_RECOMMENDED_PROMPTS = [
  "给定股票日频数据，设计一个因子并回测，评价它是否有效。",
  "使用 LightGBM 预测未来收益，并说明如何避免过拟合。",
  "给定两个 ETF 的历史价格，设计价差回归策略并回测。"
];

function canUseLocalStorage(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function createRecordId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `record-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function safeStringArray(value: unknown): string[] | undefined {
  if (!Array.isArray(value)) {
    return undefined;
  }
  return value.filter((item): item is string => typeof item === "string");
}

function sanitizeRecord(value: unknown): TrainingRecord | null {
  if (!value || typeof value !== "object") {
    return null;
  }

  const candidate = value as Partial<TrainingRecord>;
  if (
    typeof candidate.id !== "string" ||
    typeof candidate.createdAt !== "string" ||
    typeof candidate.prompt !== "string" ||
    (candidate.source !== "workspace" &&
      candidate.source !== "interview" &&
      candidate.source !== "data_audit" &&
      candidate.source !== "factor_lab" &&
      candidate.source !== "backtest_lab" &&
      candidate.source !== "sensitivity_lab" &&
      candidate.source !== "oos_lab")
  ) {
    return null;
  }

  return {
    id: candidate.id,
    createdAt: candidate.createdAt,
    source: candidate.source,
    prompt: candidate.prompt,
    taskType: candidate.taskType,
    problemTitle: candidate.problemTitle,
    question: candidate.question,
    answer: candidate.answer,
    totalScore: candidate.totalScore,
    coverageScore: candidate.coverageScore,
    clarityScore: candidate.clarityScore,
    riskAwarenessScore: candidate.riskAwarenessScore,
    coveredPoints: safeStringArray(candidate.coveredPoints),
    missingPoints: safeStringArray(candidate.missingPoints),
    knowledgePoints: safeStringArray(candidate.knowledgePoints),
    risks: safeStringArray(candidate.risks),
    nextRecommendedTopic: candidate.nextRecommendedTopic
  };
}

function descendingByDate(a: TrainingRecord, b: TrainingRecord): number {
  return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
}

function roundAverage(values: number[]): number | null {
  if (values.length === 0) {
    return null;
  }
  return Math.round(values.reduce((sum, value) => sum + value, 0) / values.length);
}

function countValues(values: string[]): { name: string; count: number }[] {
  const counts = new Map<string, number>();
  values
    .map((value) => value.trim())
    .filter(Boolean)
    .forEach((value) => counts.set(value, (counts.get(value) ?? 0) + 1));

  return Array.from(counts.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
    .slice(0, 8);
}

function containsAny(text: string, keywords: string[]): boolean {
  const normalized = text.toLowerCase();
  return keywords.some((keyword) => normalized.includes(keyword.toLowerCase()));
}

function addUnique(items: string[], value: string) {
  if (!items.includes(value)) {
    items.push(value);
  }
}

function buildWeakAreas(
  records: TrainingRecord[],
  stats: Pick<
    TrainingStats,
    "averageCoverageScore" | "averageRiskAwarenessScore" | "mostCommonMissingPoints"
  >
): TrainingStats["weakAreas"] {
  const weakAreas: TrainingStats["weakAreas"] = [];
  const missingText = stats.mostCommonMissingPoints.map((item) => item.name).join(" ");
  const mlRecords = records.filter((record) => record.taskType === "ml_prediction");
  const mlScore = roundAverage(
    mlRecords
      .map((record) => record.totalScore)
      .filter((score): score is number => typeof score === "number")
  );

  if (stats.averageCoverageScore !== null && stats.averageCoverageScore < 60) {
    weakAreas.push({
      name: "答案要点覆盖不足",
      reason: `Coverage 平均分为 ${stats.averageCoverageScore}，说明回答还没有稳定覆盖期望要点。`,
      severity: "high"
    });
  }

  if (stats.averageRiskAwarenessScore !== null && stats.averageRiskAwarenessScore < 60) {
    weakAreas.push({
      name: "风险意识不足",
      reason: `Risk Awareness 平均分为 ${stats.averageRiskAwarenessScore}，需要更主动提到成本、样本外和失效场景。`,
      severity: "high"
    });
  }

  if (containsAny(missingText, ["IC", "Rank IC", "ICIR", "分组", "单调"])) {
    weakAreas.push({
      name: "因子评价薄弱",
      reason: "缺失要点中频繁出现 IC、Rank IC 或分组回测相关内容。",
      severity: "medium"
    });
  }

  if (containsAny(missingText, ["overfit", "overfitting", "过拟合", "样本外", "out-of-sample", "测试集"])) {
    weakAreas.push({
      name: "过拟合控制薄弱",
      reason: "回答中容易漏掉时间序列切分、样本外验证或测试集调参风险。",
      severity: "medium"
    });
  }

  if (containsAny(missingText, ["slippage", "transaction", "cost", "手续费", "滑点", "交易成本"])) {
    weakAreas.push({
      name: "交易成本意识薄弱",
      reason: "缺失要点中出现滑点、手续费或交易成本，回测解释需要更接近真实交易。",
      severity: "medium"
    });
  }

  if (mlRecords.length > 0 && mlScore !== null && mlScore < 65) {
    weakAreas.push({
      name: "机器学习预测题薄弱",
      reason: `已有 ${mlRecords.length} 次 ML prediction 训练，平均分 ${mlScore}，建议补强特征泄露和时间切分。`,
      severity: "medium"
    });
  }

  if (weakAreas.length === 0 && records.length > 0) {
    weakAreas.push({
      name: "持续训练样本仍偏少",
      reason: "当前历史记录还不足以稳定判断弱项，建议继续完成 workspace 分析和 interview 评分。",
      severity: "low"
    });
  }

  return weakAreas.slice(0, 6);
}

function buildRecommendedPrompts(stats: Pick<TrainingStats, "totalSessions" | "averageCoverageScore" | "averageClarityScore" | "averageRiskAwarenessScore" | "mostCommonMissingPoints" | "mostCommonRisks">): string[] {
  if (stats.totalSessions === 0) {
    return DEFAULT_RECOMMENDED_PROMPTS;
  }

  const prompts: string[] = [];
  const missingText = stats.mostCommonMissingPoints.map((item) => item.name).join(" ");

  if (stats.averageRiskAwarenessScore !== null && stats.averageRiskAwarenessScore < 60) {
    addUnique(prompts, "给定一个高换手率策略，请分析交易成本和滑点如何影响回测结果。");
  }

  if (stats.averageCoverageScore !== null && stats.averageCoverageScore < 60) {
    addUnique(prompts, "给定股票日频数据，设计一个因子并用 IC、Rank IC 和分组回测评价有效性。");
  }

  if (stats.averageClarityScore !== null && stats.averageClarityScore < 60) {
    addUnique(prompts, "请用 1 分钟向面试官解释一个 20 日动量因子策略。");
  }

  if (containsAny(missingText, ["overfit", "overfitting", "过拟合", "样本外", "out-of-sample"])) {
    addUnique(prompts, "使用 LightGBM 预测未来收益，说明如何做时间序列切分并避免过拟合。");
  }

  const riskText = stats.mostCommonRisks.map((item) => item.name).join(" ");
  if (containsAny(riskText, ["缺少时间字段", "缺少价格字段", "疑似标签", "未来收益字段"])) {
    addUnique(prompts, "上传一份包含 date、symbol、close、volume 和 label 的 CSV，并解释哪些字段能做特征。");
  }
  if (containsAny(riskText, ["future_return", "完整回测", "小样本"])) {
    addUnique(prompts, "基于一个动量因子实验，继续设计分组回测和交易成本检查。");
  }

  DEFAULT_RECOMMENDED_PROMPTS.forEach((prompt) => addUnique(prompts, prompt));
  return prompts.slice(0, 5);
}

export function getTrainingHistory(): TrainingRecord[] {
  if (!canUseLocalStorage()) {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(TRAINING_HISTORY_STORAGE_KEY);
    if (!raw) {
      return [];
    }

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed
      .map(sanitizeRecord)
      .filter((record): record is TrainingRecord => record !== null)
      .sort(descendingByDate);
  } catch (error) {
    console.warn("Unable to read QuantCoach training history.", error);
    return [];
  }
}

export function saveTrainingRecord(record: Omit<TrainingRecord, "id" | "createdAt">): TrainingRecord {
  const nextRecord: TrainingRecord = {
    ...record,
    id: createRecordId(),
    createdAt: new Date().toISOString()
  };

  if (!canUseLocalStorage()) {
    return nextRecord;
  }

  try {
    const current = getTrainingHistory();
    const now = new Date(nextRecord.createdAt).getTime();
    const duplicateWorkspaceRecord = current.find((item) => {
      if (item.source !== "workspace" || nextRecord.source !== "workspace") {
        return false;
      }
      const ageMs = now - new Date(item.createdAt).getTime();
      return item.prompt === nextRecord.prompt && ageMs >= 0 && ageMs < WORKSPACE_DUPLICATE_WINDOW_MS;
    });

    if (duplicateWorkspaceRecord) {
      return duplicateWorkspaceRecord;
    }

    const nextHistory = [nextRecord, ...current].slice(0, MAX_HISTORY_RECORDS);
    window.localStorage.setItem(TRAINING_HISTORY_STORAGE_KEY, JSON.stringify(nextHistory));
  } catch (error) {
    console.warn("Unable to save QuantCoach training history.", error);
  }

  return nextRecord;
}

export function clearTrainingHistory(): void {
  if (!canUseLocalStorage()) {
    return;
  }

  try {
    window.localStorage.removeItem(TRAINING_HISTORY_STORAGE_KEY);
  } catch (error) {
    console.warn("Unable to clear QuantCoach training history.", error);
  }
}

export function getTrainingStats(records: TrainingRecord[]): TrainingStats {
  const interviewRecords = records.filter((record) => record.source === "interview");
  const workspaceRecords = records.filter((record) => record.source === "workspace");
  const dataAuditRecords = records.filter((record) => record.source === "data_audit");
  const factorLabRecords = records.filter((record) => record.source === "factor_lab");
  const backtestLabRecords = records.filter((record) => record.source === "backtest_lab");
  const sensitivityLabRecords = records.filter((record) => record.source === "sensitivity_lab");
  const oosLabRecords = records.filter((record) => record.source === "oos_lab");
  const scoredRecords = interviewRecords.filter((record) => typeof record.totalScore === "number");
  const averageScore = roundAverage(scoredRecords.map((record) => record.totalScore as number));
  const averageCoverageScore = roundAverage(
    scoredRecords
      .map((record) => record.coverageScore)
      .filter((score): score is number => typeof score === "number")
  );
  const averageClarityScore = roundAverage(
    scoredRecords
      .map((record) => record.clarityScore)
      .filter((score): score is number => typeof score === "number")
  );
  const averageRiskAwarenessScore = roundAverage(
    scoredRecords
      .map((record) => record.riskAwarenessScore)
      .filter((score): score is number => typeof score === "number")
  );

  const baseStats = {
    totalSessions: records.length,
    interviewSessions: interviewRecords.length,
    workspaceSessions: workspaceRecords.length,
    dataAuditSessions: dataAuditRecords.length,
    factorLabSessions: factorLabRecords.length,
    backtestLabSessions: backtestLabRecords.length,
    sensitivityLabSessions: sensitivityLabRecords.length,
    oosLabSessions: oosLabRecords.length,
    averageScore,
    averageCoverageScore,
    averageClarityScore,
    averageRiskAwarenessScore,
    mostCommonTaskTypes: countValues(records.flatMap((record) => (record.taskType ? [record.taskType] : []))),
    mostCommonMissingPoints: countValues(records.flatMap((record) => record.missingPoints ?? [])),
    mostCommonRisks: countValues(records.flatMap((record) => record.risks ?? []))
  };

  const weakAreas = buildWeakAreas(records, baseStats);
  const recommendedNextPrompts = buildRecommendedPrompts({
    totalSessions: baseStats.totalSessions,
    averageCoverageScore,
    averageClarityScore,
    averageRiskAwarenessScore,
    mostCommonMissingPoints: baseStats.mostCommonMissingPoints,
    mostCommonRisks: baseStats.mostCommonRisks
  });

  return {
    ...baseStats,
    weakAreas,
    recommendedNextPrompts
  };
}
