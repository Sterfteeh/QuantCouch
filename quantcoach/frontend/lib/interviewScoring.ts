import type {
  InterviewQuestion,
  InterviewScoreResult,
  QuestionCategory,
  QuestionDifficulty
} from "./types";

const RISK_KEYWORDS = [
  "risk",
  "overfit",
  "overfitting",
  "out-of-sample",
  "out of sample",
  "sample outside",
  "slippage",
  "fee",
  "cost",
  "drawdown",
  "stability",
  "leakage",
  "look-ahead",
  "lookahead",
  "future function",
  "未来函数",
  "过拟合",
  "样本外",
  "滑点",
  "手续费",
  "交易成本",
  "回撤",
  "稳定性",
  "泄露",
  "风险"
];

const LOGIC_CONNECTORS = [
  "first",
  "second",
  "third",
  "because",
  "therefore",
  "however",
  "then",
  "finally",
  "首先",
  "其次",
  "然后",
  "因此",
  "所以",
  "但是",
  "最后",
  "同时"
];

const POINT_ALIASES: Record<string, string[]> = {
  ic: ["ic", "information coefficient", "相关性", "因子相关"],
  "rank ic": ["rank ic", "rankic", "排序", "排序相关"],
  icir: ["icir", "ic stability", "ic 稳定", "稳定性"],
  "分组单调性": ["分组", "单调", "monotonic", "group"],
  "样本外验证": ["样本外", "out-of-sample", "out of sample", "holdout", "walk-forward"],
  "交易成本": ["交易成本", "手续费", "滑点", "cost", "fee", "slippage"],
  "未来函数": ["未来函数", "look-ahead", "lookahead", "leakage", "泄露"],
  "信号时点对齐": ["信号时点", "时点对齐", "signal timestamp", "timestamp", "execution alignment", "align the signal"],
  "未来收益只做标签": ["未来收益", "future return", "future returns", "label", "only be the label", "not the signal"],
  "滚动标准化": ["滚动标准化", "rolling normalization", "rolling standardization", "rolling z-score"],
  "延迟执行": ["延迟执行", "delayed execution", "execution delay", "next day", "next bar"],
  "时间序列切分": ["时间切分", "time split", "walk-forward", "滚动验证"],
  "特征泄露": ["特征泄露", "标签泄露", "leakage"],
  "最大回撤": ["最大回撤", "drawdown", "mdd"],
  "夏普": ["夏普", "sharpe"],
  "z-score": ["z-score", "zscore", "标准差", "偏离"],
  "协整": ["协整", "cointegration", "长期均衡"],
  "止损": ["止损", "stop loss"],
  "换手率": ["换手", "turnover"]
};

function normalizeText(text: string): string {
  return text.toLowerCase().replace(/\s+/g, " ").trim();
}

function aliasesForPoint(point: string): string[] {
  const normalizedPoint = normalizeText(point);
  const direct = [point, normalizedPoint];
  const mapped = Object.entries(POINT_ALIASES)
    .filter(([key]) => normalizedPoint.includes(normalizeText(key)) || normalizeText(key).includes(normalizedPoint))
    .flatMap(([, aliases]) => aliases);

  return Array.from(new Set([...direct, ...mapped])).filter(Boolean);
}

function pointCovered(answer: string, point: string): boolean {
  const normalizedAnswer = normalizeText(answer);
  return aliasesForPoint(point).some((alias) => normalizedAnswer.includes(normalizeText(alias)));
}

function scoreClarity(answer: string): number {
  const length = answer.trim().length;
  const hasConnector = LOGIC_CONNECTORS.some((word) => normalizeText(answer).includes(normalizeText(word)));

  if (length < 30) {
    return hasConnector ? 35 : 20;
  }
  if (length < 150) {
    return hasConnector ? 70 : 55;
  }
  return hasConnector ? 95 : 78;
}

function scoreRiskAwareness(answer: string): number {
  const normalizedAnswer = normalizeText(answer);
  const hits = RISK_KEYWORDS.filter((keyword) => normalizedAnswer.includes(normalizeText(keyword)));

  if (hits.length >= 4) {
    return 100;
  }
  if (hits.length >= 2) {
    return 78;
  }
  if (hits.length === 1) {
    return 55;
  }
  return 20;
}

function buildFeedback(totalScore: number, missingPoints: string[]): string {
  if (totalScore >= 85) {
    return "Strong answer. You covered the core points and showed risk awareness. Tighten the structure and connect metrics to business intuition.";
  }
  if (totalScore >= 65) {
    return "Solid start. Add the missing points and make the answer more structured: setup, metric, risk, validation, conclusion.";
  }
  if (missingPoints.length > 0) {
    return "The answer is still incomplete. Focus on the missing points and explicitly mention validation, cost, and failure modes.";
  }
  return "The answer needs more structure and concrete quant language. Use clear steps and explain why each metric matters.";
}

export function buildImprovedAnswer(question: InterviewQuestion): string {
  const points = question.expected_answer_points.join(", ");
  return `A strong answer should start by restating the goal, then cover ${points}. I would explain the research setup, define the key metric or signal, validate it out of sample, include costs and execution assumptions, and close with the main risks and when the method may fail.`;
}

export function scoreInterviewAnswer(question: InterviewQuestion, answer: string): InterviewScoreResult {
  const coveredPoints = question.expected_answer_points.filter((point) => pointCovered(answer, point));
  const missingPoints = question.expected_answer_points.filter((point) => !coveredPoints.includes(point));
  const coverageScore =
    question.expected_answer_points.length === 0
      ? 0
      : Math.round((coveredPoints.length / question.expected_answer_points.length) * 100);
  const clarityScore = scoreClarity(answer);
  const riskAwarenessScore = scoreRiskAwareness(answer);
  const totalScore = Math.round(0.5 * coverageScore + 0.25 * clarityScore + 0.25 * riskAwarenessScore);

  return {
    totalScore,
    coverageScore,
    clarityScore,
    riskAwarenessScore,
    coveredPoints,
    missingPoints,
    feedback: buildFeedback(totalScore, missingPoints),
    improvedAnswer: buildImprovedAnswer(question)
  };
}

export function inferQuestionCategory(question: InterviewQuestion): QuestionCategory {
  const text = normalizeText(`${question.question} ${question.expected_answer_points.join(" ")}`);

  if (["overfit", "overfitting", "过拟合", "调参", "测试集"].some((word) => text.includes(word))) {
    return "overfitting";
  }
  if (["ic", "rank ic", "sharpe", "夏普", "指标", "metric", "有效"].some((word) => text.includes(word))) {
    return "metrics";
  }
  if (["data", "feature", "label", "leakage", "future", "数据", "特征", "标签", "未来函数", "泄露"].some((word) => text.includes(word))) {
    return "data_validity";
  }
  if (["risk", "drawdown", "slippage", "cost", "stop", "风险", "回撤", "滑点", "成本", "止损"].some((word) => text.includes(word))) {
    return "risk_control";
  }
  return "strategy_logic";
}

export function difficultyTone(difficulty: QuestionDifficulty): "blue" | "orange" | "red" {
  if (difficulty === "hard") {
    return "red";
  }
  if (difficulty === "medium") {
    return "orange";
  }
  return "blue";
}
