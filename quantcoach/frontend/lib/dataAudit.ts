export type DataAuditRiskLevel = "BLOCKER" | "WARNING" | "INFO";
export type DataColumnCategory = "time" | "asset" | "price" | "volume" | "return" | "danger" | "other";

export interface DataColumnProfile {
  name: string;
  normalizedName: string;
  category: DataColumnCategory;
  nonEmptyCount: number;
  sampleValues: string[];
}

export interface DataAuditRisk {
  level: DataAuditRiskLevel;
  title: string;
  description: string;
  mitigation: string;
}

export interface DataAuditScore {
  totalScore: number;
  penalties: {
    label: string;
    points: number;
    reason: string;
  }[];
}

export interface DataAuditResult {
  fileName: string;
  fileSize: number;
  parsedRows: number;
  previewRows: Record<string, string>[];
  columns: DataColumnProfile[];
  recognizedFields: Record<DataColumnCategory, string[]>;
  risks: DataAuditRisk[];
  score: DataAuditScore;
  suitableTasks: string[];
  nextRecommendedTopic: string;
  isPreviewLimited: boolean;
}

export const MAX_AUDIT_ROWS = 100;
export const PREVIEW_ROWS = 5;

const FIELD_CANDIDATES: Record<Exclude<DataColumnCategory, "other">, string[]> = {
  time: ["date", "datetime", "time", "timestamp", "trade_date"],
  asset: ["symbol", "ticker", "code", "asset", "instrument"],
  price: ["open", "high", "low", "close", "adj_close", "price", "nav"],
  volume: ["volume", "amount", "turnover", "traded_value"],
  return: ["return", "ret", "pct_change"],
  danger: ["future_return", "next_return", "label", "target", "y", "forward_return"]
};

function normalizeColumnName(name: string): string {
  return name.trim().toLowerCase().replace(/[\s-]+/g, "_");
}

function inferCategory(columnName: string): DataColumnCategory {
  const normalized = normalizeColumnName(columnName);
  const orderedCategories: Exclude<DataColumnCategory, "other">[] = [
    "danger",
    "time",
    "asset",
    "price",
    "volume",
    "return"
  ];

  return (
    orderedCategories.find((category) => FIELD_CANDIDATES[category].includes(normalized)) ??
    "other"
  );
}

function hasAny(recognizedFields: DataAuditResult["recognizedFields"], category: DataColumnCategory): boolean {
  return recognizedFields[category].length > 0;
}

function stringValue(value: unknown): string {
  if (value === null || value === undefined) {
    return "";
  }
  return String(value).trim();
}

function buildColumnProfiles(columns: string[], rows: Record<string, unknown>[]): DataColumnProfile[] {
  return columns.map((name) => {
    const values = rows.map((row) => stringValue(row[name]));
    const nonEmptyValues = values.filter(Boolean);

    return {
      name,
      normalizedName: normalizeColumnName(name),
      category: inferCategory(name),
      nonEmptyCount: nonEmptyValues.length,
      sampleValues: Array.from(new Set(nonEmptyValues)).slice(0, 3)
    };
  });
}

function buildRecognizedFields(columns: DataColumnProfile[]): DataAuditResult["recognizedFields"] {
  return {
    time: columns.filter((column) => column.category === "time").map((column) => column.name),
    asset: columns.filter((column) => column.category === "asset").map((column) => column.name),
    price: columns.filter((column) => column.category === "price").map((column) => column.name),
    volume: columns.filter((column) => column.category === "volume").map((column) => column.name),
    return: columns.filter((column) => column.category === "return").map((column) => column.name),
    danger: columns.filter((column) => column.category === "danger").map((column) => column.name),
    other: columns.filter((column) => column.category === "other").map((column) => column.name)
  };
}

function buildRisks(
  columns: DataColumnProfile[],
  recognizedFields: DataAuditResult["recognizedFields"]
): DataAuditRisk[] {
  const risks: DataAuditRisk[] = [];

  if (!hasAny(recognizedFields, "time")) {
    risks.push({
      level: "BLOCKER",
      title: "缺少时间字段",
      description: "无法做严格时间序列切分、训练测试划分或回测时点对齐。",
      mitigation: "补充 date、datetime、timestamp 或 trade_date 等字段。"
    });
  }

  if (!hasAny(recognizedFields, "price")) {
    risks.push({
      level: "BLOCKER",
      title: "缺少价格字段",
      description: "无法计算收益率、动量因子、均线信号或净值曲线。",
      mitigation: "补充 close、adj_close、price、nav 或 OHLC 字段。"
    });
  }

  if (hasAny(recognizedFields, "danger")) {
    risks.push({
      level: "WARNING",
      title: "疑似标签或未来收益字段",
      description: `${recognizedFields.danger.join(", ")} 可能是预测目标，不能作为特征或交易信号直接使用。`,
      mitigation: "把这些字段放在 label/target 区域，训练特征只能使用交易时点前已知数据。"
    });
  }

  if (!hasAny(recognizedFields, "asset")) {
    risks.push({
      level: "WARNING",
      title: "缺少资产标识字段",
      description: "无法做横截面多资产因子研究、分组回测或 Rank IC，但仍可能做单资产时间序列策略。",
      mitigation: "如需多资产训练，补充 symbol、ticker、code、asset 或 instrument 字段。"
    });
  }

  if (!hasAny(recognizedFields, "volume")) {
    risks.push({
      level: "INFO",
      title: "缺少成交量或流动性字段",
      description: "无法评估流动性、换手率、冲击成本和成交约束。",
      mitigation: "补充 volume、amount、turnover 或 traded_value 字段以做更真实的成本分析。"
    });
  }

  if (columns.length < 3) {
    risks.push({
      level: "WARNING",
      title: "字段数量过少",
      description: "可构造的因子、特征和风控检查有限，训练空间较窄。",
      mitigation: "至少准备时间、价格和资产或成交量字段，方便覆盖基础量化流程。"
    });
  }

  if (risks.length === 0) {
    risks.push({
      level: "INFO",
      title: "字段结构适合基础量化训练",
      description: "当前字段已覆盖时间、资产、价格和流动性信息，可以进入下一步策略设定。",
      mitigation: "继续检查缺失值、复权口径、交易日对齐和样本外切分。"
    });
  }

  return risks;
}

function buildScore(
  columns: DataColumnProfile[],
  recognizedFields: DataAuditResult["recognizedFields"]
): DataAuditScore {
  const penalties: DataAuditScore["penalties"] = [];

  if (!hasAny(recognizedFields, "time")) {
    penalties.push({ label: "缺少时间字段", points: 30, reason: "无法做时间序列切分和回测对齐。" });
  }
  if (!hasAny(recognizedFields, "price")) {
    penalties.push({ label: "缺少价格字段", points: 35, reason: "无法计算收益率、动量或净值曲线。" });
  }
  if (hasAny(recognizedFields, "danger")) {
    penalties.push({ label: "疑似泄露字段", points: 15, reason: "target、label 或 future_return 不能直接作为特征。" });
  }
  if (!hasAny(recognizedFields, "asset")) {
    penalties.push({ label: "缺少资产字段", points: 10, reason: "横截面因子研究和分组回测会受限。" });
  }
  if (!hasAny(recognizedFields, "volume")) {
    penalties.push({ label: "缺少成交量字段", points: 5, reason: "流动性、换手和冲击成本难以评估。" });
  }
  if (columns.length < 3) {
    penalties.push({ label: "字段数量过少", points: 10, reason: "可建模空间有限。" });
  }

  const totalPenalty = penalties.reduce((sum, penalty) => sum + penalty.points, 0);
  return {
    totalScore: Math.max(0, 100 - totalPenalty),
    penalties
  };
}

function buildSuitableTasks(recognizedFields: DataAuditResult["recognizedFields"]): string[] {
  const tasks: string[] = [];
  const hasDate = hasAny(recognizedFields, "time");
  const hasCloseLike = recognizedFields.price.some((field) =>
    ["close", "adj_close", "price", "nav"].includes(normalizeColumnName(field))
  );

  if (hasDate && hasCloseLike) {
    tasks.push("单资产择时回测");
    tasks.push("动量/均线策略");
  }

  if (hasDate && hasAny(recognizedFields, "asset") && hasCloseLike) {
    tasks.push("横截面因子研究");
    tasks.push("分组回测");
    tasks.push("Rank IC 分析");
  }

  if (hasAny(recognizedFields, "danger")) {
    tasks.push("机器学习预测训练（target 只能作为标签，不能作为特征）");
  }

  if (hasAny(recognizedFields, "volume")) {
    tasks.push("流动性、换手率和交易成本分析");
  }

  if (tasks.length === 0) {
    tasks.push("字段补齐训练：先补充时间、价格和资产字段");
  }

  return tasks;
}

function buildNextTopic(
  risks: DataAuditRisk[],
  recognizedFields: DataAuditResult["recognizedFields"]
): string {
  if (risks.some((risk) => risk.level === "BLOCKER")) {
    return "补齐时间和价格字段后，再进入基础回测训练";
  }
  if (hasAny(recognizedFields, "danger")) {
    return "标签泄露识别与特征边界训练";
  }
  if (hasAny(recognizedFields, "asset")) {
    return "横截面因子研究、Rank IC 与分组回测";
  }
  return "单资产择时回测与交易成本检查";
}

export function auditCsvRows({
  fileName,
  fileSize,
  columns,
  rows,
  isPreviewLimited
}: {
  fileName: string;
  fileSize: number;
  columns: string[];
  rows: Record<string, unknown>[];
  isPreviewLimited: boolean;
}): DataAuditResult {
  const normalizedRows = rows.map((row) =>
    Object.fromEntries(columns.map((column) => [column, stringValue(row[column])]))
  );
  const columnProfiles = buildColumnProfiles(columns, rows);
  const recognizedFields = buildRecognizedFields(columnProfiles);
  const risks = buildRisks(columnProfiles, recognizedFields);

  return {
    fileName,
    fileSize,
    parsedRows: rows.length,
    previewRows: normalizedRows.slice(0, PREVIEW_ROWS),
    columns: columnProfiles,
    recognizedFields,
    risks,
    score: buildScore(columnProfiles, recognizedFields),
    suitableTasks: buildSuitableTasks(recognizedFields),
    nextRecommendedTopic: buildNextTopic(risks, recognizedFields),
    isPreviewLimited
  };
}
