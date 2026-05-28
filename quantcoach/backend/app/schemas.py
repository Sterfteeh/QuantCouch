from typing import Any, Literal

from pydantic import BaseModel, Field


TaskType = Literal[
    "factor_research",
    "timing_backtest",
    "ml_prediction",
    "pair_trading",
    "general_quant_training",
]

Difficulty = Literal["beginner", "intermediate", "advanced"]
StepStatus = Literal["ready", "in_progress", "done"]
KnowledgeLevel = Literal["core", "supporting", "advanced"]
RiskLevel = Literal["INFO", "WARNING", "BLOCKER"]
MindMapNodeType = Literal["root", "stage", "metric", "risk", "output"]


class HealthResponse(BaseModel):
    status: Literal["ok"]
    service: str


class AnalyzeRequest(BaseModel):
    user_input: str = Field(..., min_length=1, description="Quant problem or strategy idea.")
    mode: str = Field(default="intern_training", description="Training mode for the MVP.")


class ProblemCard(BaseModel):
    title: str
    task_type: TaskType
    difficulty: Difficulty
    summary: str
    core_goal: str
    expected_deliverables: list[str]


class KnowledgePoint(BaseModel):
    name: str
    level: KnowledgeLevel
    plain_explanation: str
    formula: str | None = None
    common_mistakes: list[str]


class LearningStep(BaseModel):
    id: str
    title: str
    description: str
    why_it_matters: str
    output: str
    status: StepStatus


class Parameter(BaseModel):
    name: str
    value: str
    meaning: str
    risk: str


class Risk(BaseModel):
    level: RiskLevel
    title: str
    description: str
    mitigation: str


class MindMapNode(BaseModel):
    id: str
    label: str
    type: MindMapNodeType
    description: str | None = None


class MindMapEdge(BaseModel):
    id: str
    source: str
    target: str


class MindMap(BaseModel):
    nodes: list[MindMapNode]
    edges: list[MindMapEdge]


class InterviewQuestion(BaseModel):
    question: str
    expected_answer_points: list[str]
    difficulty: Literal["easy", "medium", "hard"]


class StudySummary(BaseModel):
    what_user_should_learn: list[str]
    next_recommended_topic: str


class AnalyzeResponse(BaseModel):
    problem_card: ProblemCard
    knowledge_points: list[KnowledgePoint]
    learning_steps: list[LearningStep]
    parameters: list[Parameter]
    risks: list[Risk]
    mindmap: MindMap
    interview_questions: list[InterviewQuestion]
    study_summary: StudySummary


CoachSourceType = Literal["factor_lab", "backtest_lab", "sensitivity_lab", "oos_lab", "data_audit", "workspace", "interview"]
CoachMode = Literal["learning", "interview", "risk_review"]
CoachProvider = Literal["fallback", "openai"]


class CoachExplainRequest(BaseModel):
    source_type: CoachSourceType
    user_prompt: str | None = None
    payload: dict[str, Any] = Field(default_factory=dict)
    mode: CoachMode = "learning"


class CoachExplanationBlock(BaseModel):
    title: str
    content: str


class CoachRiskReviewItem(BaseModel):
    level: RiskLevel
    title: str
    explanation: str
    mitigation: str


class CoachInterviewAnswer(BaseModel):
    short_answer: str
    structured_answer: str
    possible_followups: list[str]
    weak_points_to_prepare: list[str]


class CoachExplainResponse(BaseModel):
    source_type: CoachSourceType
    mode: CoachMode
    provider: CoachProvider
    executive_summary: str
    learning_explanation: list[CoachExplanationBlock]
    risk_review: list[CoachRiskReviewItem]
    interview_answer: CoachInterviewAnswer
    next_steps: list[str]
    disclaimer: str
