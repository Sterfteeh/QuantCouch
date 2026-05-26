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
