export type TaskType =
  | "factor_research"
  | "timing_backtest"
  | "ml_prediction"
  | "pair_trading"
  | "general_quant_training";

export type Difficulty = "beginner" | "intermediate" | "advanced";
export type StepStatus = "ready" | "in_progress" | "done";
export type KnowledgeLevel = "core" | "supporting" | "advanced";
export type RiskLevel = "INFO" | "WARNING" | "BLOCKER";
export type CoachSourceType = "factor_lab" | "backtest_lab" | "sensitivity_lab" | "oos_lab" | "data_audit" | "workspace" | "interview";
export type CoachExplainMode = "learning" | "interview" | "risk_review";
export type CoachProvider = "fallback" | "openai";
export type MindMapNodeType = "root" | "stage" | "metric" | "risk" | "output";
export type QuestionDifficulty = "easy" | "medium" | "hard";
export type QuestionCategory =
  | "strategy_logic"
  | "risk_control"
  | "metrics"
  | "overfitting"
  | "data_validity";

export interface AnalyzeRequest {
  user_input: string;
  mode?: string;
}

export interface ProblemCard {
  title: string;
  task_type: TaskType;
  difficulty: Difficulty;
  summary: string;
  core_goal: string;
  expected_deliverables: string[];
}

export interface KnowledgePoint {
  name: string;
  level: KnowledgeLevel;
  plain_explanation: string;
  formula: string | null;
  common_mistakes: string[];
}

export interface LearningStep {
  id: string;
  title: string;
  description: string;
  why_it_matters: string;
  output: string;
  status: StepStatus;
}

export interface ParameterItem {
  name: string;
  value: string;
  meaning: string;
  risk: string;
}

export interface RiskItem {
  level: RiskLevel;
  title: string;
  description: string;
  mitigation: string;
}

export interface MindMapNode {
  id: string;
  label: string;
  type: MindMapNodeType;
  description?: string | null;
}

export interface MindMapEdge {
  id: string;
  source: string;
  target: string;
}

export interface MindMapData {
  nodes: MindMapNode[];
  edges: MindMapEdge[];
}

export interface InterviewQuestion {
  question: string;
  expected_answer_points: string[];
  difficulty: QuestionDifficulty;
}

export interface InterviewScoreResult {
  totalScore: number;
  coverageScore: number;
  clarityScore: number;
  riskAwarenessScore: number;
  coveredPoints: string[];
  missingPoints: string[];
  feedback: string;
  improvedAnswer: string;
}

export interface StudySummary {
  what_user_should_learn: string[];
  next_recommended_topic: string;
}

export interface AnalyzeResponse {
  problem_card: ProblemCard;
  knowledge_points: KnowledgePoint[];
  learning_steps: LearningStep[];
  parameters: ParameterItem[];
  risks: RiskItem[];
  mindmap: MindMapData;
  interview_questions: InterviewQuestion[];
  study_summary: StudySummary;
}

export interface ChatEntry {
  id: string;
  role: "user" | "agent" | "system";
  content: string;
  meta?: string;
}

export interface FactorLabExperiment {
  factor_name: string;
  momentum_window: number;
  forward_horizon: number;
  task_type: "factor_lab";
  summary: string;
}

export interface FactorLabDataProfile {
  rows: number;
  columns: string[];
  date_column: string;
  symbol_column: string;
  price_column: string;
  start_date: string;
  end_date: string;
  asset_count: number;
}

export interface FactorLabMetrics {
  ic_mean: number | null;
  rank_ic_mean: number | null;
  ic_valid_dates: number;
  sample_rows_after_calculation: number;
}

export interface FactorLabICPoint {
  date: string;
  ic: number | null;
  rank_ic: number | null;
}

export interface FactorLabPreviewRow {
  date: string;
  symbol: string;
  close: number | null;
  factor: number | null;
  future_return: number | null;
}

export interface FactorLabExplanation {
  title: string;
  content: string;
}

export interface FactorLabRisk {
  level: RiskLevel;
  title: string;
  description: string;
}

export interface FactorLabResponse {
  experiment: FactorLabExperiment;
  data_profile: FactorLabDataProfile;
  metrics: FactorLabMetrics;
  ic_series: FactorLabICPoint[];
  preview_rows: FactorLabPreviewRow[];
  explanations: FactorLabExplanation[];
  risks: FactorLabRisk[];
  next_steps: string[];
}

export interface BacktestLabExperiment {
  task_type: "backtest_lab";
  factor_name: string;
  momentum_window: number;
  forward_horizon: number;
  group_count: number;
  transaction_cost: number;
  summary: string;
}

export interface BacktestLabDataProfile {
  rows: number;
  columns: string[];
  date_column: string;
  symbol_column: string;
  price_column: string;
  start_date: string;
  end_date: string;
  asset_count: number;
}

export interface BacktestLabGroupReturn {
  group: string;
  mean_forward_return: number | null;
  count: number;
}

export interface BacktestLabSpreadMetrics {
  top_group: string;
  bottom_group: string;
  top_mean_return: number | null;
  bottom_mean_return: number | null;
  top_bottom_spread: number | null;
  cost_adjusted_spread: number | null;
  is_monotonic: boolean;
}

export interface BacktestLabDailyGroupReturn {
  date: string;
  top_bottom: number | null;
  [groupName: string]: string | number | null;
}

export interface BacktestLabPreviewRow {
  date: string;
  symbol: string;
  close: number | null;
  factor: number | null;
  future_return: number | null;
  group: string;
}

export interface BacktestLabExplanation {
  title: string;
  content: string;
}

export interface BacktestLabRisk {
  level: RiskLevel;
  title: string;
  description: string;
}

export interface BacktestLabResponse {
  experiment: BacktestLabExperiment;
  data_profile: BacktestLabDataProfile;
  group_returns: BacktestLabGroupReturn[];
  spread_metrics: BacktestLabSpreadMetrics;
  daily_group_returns: BacktestLabDailyGroupReturn[];
  preview_rows: BacktestLabPreviewRow[];
  explanations: BacktestLabExplanation[];
  risks: BacktestLabRisk[];
  next_steps: string[];
}

export interface SensitivityLabExperiment {
  task_type: "sensitivity_lab";
  factor_name: string;
  momentum_windows: number[];
  group_counts: number[];
  transaction_costs: number[];
  forward_horizon: number;
  summary: string;
}

export interface SensitivityLabDataProfile {
  rows: number;
  columns: string[];
  start_date: string;
  end_date: string;
  asset_count: number;
}

export interface SensitivityLabResult {
  momentum_window: number;
  group_count: number;
  transaction_cost: number;
  top_bottom_spread: number | null;
  cost_adjusted_spread: number | null;
  is_monotonic: boolean;
  valid_dates: number;
  valid_rows: number;
}

export interface SensitivityLabSummaryMetrics {
  best_by_cost_adjusted_spread: SensitivityLabResult | null;
  worst_by_cost_adjusted_spread: SensitivityLabResult | null;
  positive_ratio: number;
  monotonic_ratio: number;
  cost_sensitive: boolean;
  stability_score: number;
}

export interface SensitivityLabRisk {
  level: RiskLevel;
  title: string;
  description: string;
}

export interface SensitivityLabResponse {
  experiment: SensitivityLabExperiment;
  data_profile: SensitivityLabDataProfile;
  results: SensitivityLabResult[];
  summary_metrics: SensitivityLabSummaryMetrics;
  explanations: BacktestLabExplanation[];
  risks: SensitivityLabRisk[];
  next_steps: string[];
}

export interface OosLabExperiment {
  task_type: "oos_lab";
  train_ratio: number;
  momentum_windows: number[];
  group_count: number;
  transaction_cost: number;
  forward_horizon: number;
  summary: string;
}

export interface OosLabDataProfile {
  rows: number;
  columns: string[];
  start_date: string;
  end_date: string;
  asset_count: number;
  train_start: string;
  train_end: string;
  test_start: string;
  test_end: string;
}

export interface OosLabTrainResult {
  momentum_window: number;
  top_bottom_spread: number | null;
  cost_adjusted_spread: number | null;
  is_monotonic: boolean;
  valid_dates: number;
}

export interface OosLabSelectedParameter {
  momentum_window: number;
  selection_metric: string;
  reason: string;
}

export interface OosLabTestResult {
  momentum_window: number;
  top_bottom_spread: number | null;
  cost_adjusted_spread: number | null;
  is_monotonic: boolean;
  valid_dates: number;
}

export interface OosLabGeneralization {
  train_cost_adjusted_spread: number | null;
  test_cost_adjusted_spread: number | null;
  degradation: number | null;
  degradation_ratio: number | null;
  passed_oos: boolean;
  overfitting_risk: "low" | "medium" | "high";
}

export interface OosLabRisk {
  level: RiskLevel;
  title: string;
  description: string;
}

export interface OosLabResponse {
  experiment: OosLabExperiment;
  data_profile: OosLabDataProfile;
  train_results: OosLabTrainResult[];
  selected_parameter: OosLabSelectedParameter;
  test_result: OosLabTestResult;
  generalization: OosLabGeneralization;
  explanations: BacktestLabExplanation[];
  risks: OosLabRisk[];
  next_steps: string[];
}

export interface CoachExplanationBlock {
  title: string;
  content: string;
}

export interface CoachRiskReviewItem {
  level: RiskLevel;
  title: string;
  explanation: string;
  mitigation: string;
}

export interface CoachInterviewAnswer {
  short_answer: string;
  structured_answer: string;
  possible_followups: string[];
  weak_points_to_prepare: string[];
}

export interface CoachExplainResponse {
  source_type: CoachSourceType;
  mode: CoachExplainMode;
  provider: CoachProvider;
  executive_summary: string;
  learning_explanation: CoachExplanationBlock[];
  risk_review: CoachRiskReviewItem[];
  interview_answer: CoachInterviewAnswer;
  next_steps: string[];
  disclaimer: string;
}
