import type { AnalyzeResponse } from "./types";

export const FALLBACK_PROMPT =
  "\u7ed9\u5b9a\u80a1\u7968\u65e5\u9891\u6570\u636e\uff0c\u8bbe\u8ba1\u4e00\u4e2a\u56e0\u5b50\u5e76\u56de\u6d4b\uff0c\u8bc4\u4ef7\u5b83\u662f\u5426\u6709\u6548\u3002";

export const FALLBACK_ANALYSIS: AnalyzeResponse = {
  problem_card: {
    title: "Factor Research",
    task_type: "factor_research",
    difficulty: "intermediate",
    summary: "Backend unavailable sample data used to demonstrate the QuantCoach workspace structure.",
    core_goal: "Complete data checks, factor construction, IC validation, grouped backtest, and risk review.",
    expected_deliverables: ["Data check", "Factor build", "IC validation", "Grouped backtest", "Risk review"]
  },
  knowledge_points: [
    {
      name: "IC",
      level: "core",
      plain_explanation: "IC measures correlation between factor values and future returns.",
      formula: "IC_t = corr(factor_t, future_return_{t+1})",
      common_mistakes: ["Only checking one period", "Ignoring IC stability"]
    },
    {
      name: "Grouped backtest",
      level: "core",
      plain_explanation: "Group assets by factor value and check monotonic performance.",
      formula: null,
      common_mistakes: ["Only looking at long-only returns", "Ignoring transaction costs"]
    }
  ],
  learning_steps: [
    {
      id: "step_1",
      title: "Understand deliverables",
      description: "Clarify the required data checks, factor build, IC analysis, grouped backtest, and risk review.",
      why_it_matters: "Clear deliverables keep the research route focused.",
      output: "Problem Card",
      status: "ready"
    },
    {
      id: "step_2",
      title: "Build factor and label",
      description: "Generate factor values from historical information and use future returns only as labels.",
      why_it_matters: "Signals and labels must be separated to avoid look-ahead bias.",
      output: "Factor Dataset",
      status: "ready"
    },
    {
      id: "step_3",
      title: "Validate IC and groups",
      description: "Compute IC over time and inspect grouped return monotonicity.",
      why_it_matters: "Interviewers will ask whether the factor is stable and explainable.",
      output: "Validation Report",
      status: "ready"
    }
  ],
  parameters: [
    {
      name: "lookback_window",
      value: "20",
      meaning: "Factor lookback window",
      risk: "Short windows are noisy; long windows react slowly."
    },
    {
      name: "transaction_cost",
      value: "0.1%",
      meaning: "One-way trading cost assumption",
      risk: "Low cost assumptions overstate high-turnover performance."
    }
  ],
  risks: [
    {
      level: "BLOCKER",
      title: "Look-ahead bias",
      description: "Using future returns to generate signals makes the backtest invalid.",
      mitigation: "Signals can only use data known before the execution point."
    },
    {
      level: "WARNING",
      title: "Missing costs",
      description: "Ignoring fees and slippage overstates strategy performance.",
      mitigation: "Add cost assumptions and run sensitivity analysis."
    }
  ],
  mindmap: {
    nodes: [
      { id: "root", label: "Factor Research", type: "root", description: "Training route" },
      { id: "data", label: "Data check", type: "stage", description: "Check fields, missing values, and timing" },
      { id: "factor", label: "Factor build", type: "stage", description: "Create signals from historical information" },
      { id: "ic", label: "IC validation", type: "metric", description: "Measure predictive explanation" },
      { id: "risk", label: "Risk review", type: "risk", description: "Check leakage and cost assumptions" }
    ],
    edges: [
      { id: "e-root-data", source: "root", target: "data" },
      { id: "e-data-factor", source: "data", target: "factor" },
      { id: "e-factor-ic", source: "factor", target: "ic" },
      { id: "e-ic-risk", source: "ic", target: "risk" }
    ]
  },
  interview_questions: [
    {
      question: "How do you decide whether a factor is effective?",
      expected_answer_points: ["IC", "Rank IC", "Group monotonicity", "Out-of-sample validation", "Trading costs"],
      difficulty: "medium"
    }
  ],
  study_summary: {
    what_user_should_learn: ["Factor research workflow", "IC interpretation", "Look-ahead risk"],
    next_recommended_topic: "Grouped backtest and transaction costs"
  }
};
