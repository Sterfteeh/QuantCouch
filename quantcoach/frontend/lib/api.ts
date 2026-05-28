import type {
  AnalyzeResponse,
  BacktestLabResponse,
  CoachExplainMode,
  CoachExplainResponse,
  CoachSourceType,
  FactorLabResponse,
  OosLabResponse,
  SensitivityLabResponse
} from "./types";

const DEFAULT_API_BASE_URL = "http://127.0.0.1:8000";

export class QuantCoachApiError extends Error {
  status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.name = "QuantCoachApiError";
    this.status = status;
  }
}

export function getApiBaseUrl(): string {
  return process.env.NEXT_PUBLIC_API_BASE_URL || DEFAULT_API_BASE_URL;
}

export async function analyzeQuantTask(
  userInput: string,
  mode = "intern_training",
  timeoutMs = 8000
): Promise<AnalyzeResponse> {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), timeoutMs);

  let response: Response;
  try {
    response = await fetch(`${getApiBaseUrl()}/api/analyze`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        user_input: userInput,
        mode
      }),
      signal: controller.signal
    });
  } finally {
    window.clearTimeout(timeoutId);
  }

  if (!response.ok) {
    throw new QuantCoachApiError(`Analyze request failed with status ${response.status}`, response.status);
  }

  return response.json() as Promise<AnalyzeResponse>;
}

export async function runFactorLab(
  file: File,
  options: {
    factorName?: string;
    momentumWindow?: number;
    forwardHorizon?: number;
  } = {},
  timeoutMs = 12000
): Promise<FactorLabResponse> {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), timeoutMs);
  const formData = new FormData();
  formData.append("file", file);
  formData.append("factor_name", options.factorName ?? "momentum_1d");
  formData.append("momentum_window", String(options.momentumWindow ?? 1));
  formData.append("forward_horizon", String(options.forwardHorizon ?? 1));

  let response: Response;
  try {
    response = await fetch(`${getApiBaseUrl()}/api/factor-lab/analyze`, {
      method: "POST",
      body: formData,
      signal: controller.signal
    });
  } finally {
    window.clearTimeout(timeoutId);
  }

  if (!response.ok) {
    let detail = `Factor Lab request failed with status ${response.status}`;
    try {
      const body = (await response.json()) as { detail?: string };
      if (body.detail) {
        detail = body.detail;
      }
    } catch {
      // Keep the status-based message when the backend does not return JSON.
    }
    throw new QuantCoachApiError(detail, response.status);
  }

  return response.json() as Promise<FactorLabResponse>;
}

export async function runBacktestLab(
  file: File,
  options: {
    factorName?: string;
    momentumWindow?: number;
    forwardHorizon?: number;
    groupCount?: number;
    transactionCost?: number;
  } = {},
  timeoutMs = 12000
): Promise<BacktestLabResponse> {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), timeoutMs);
  const formData = new FormData();
  formData.append("file", file);
  formData.append("factor_name", options.factorName ?? "momentum_1d");
  formData.append("momentum_window", String(options.momentumWindow ?? 1));
  formData.append("forward_horizon", String(options.forwardHorizon ?? 1));
  formData.append("group_count", String(options.groupCount ?? 3));
  formData.append("transaction_cost", String(options.transactionCost ?? 0.001));

  let response: Response;
  try {
    response = await fetch(`${getApiBaseUrl()}/api/backtest-lab/analyze`, {
      method: "POST",
      body: formData,
      signal: controller.signal
    });
  } finally {
    window.clearTimeout(timeoutId);
  }

  if (!response.ok) {
    let detail = `Backtest Lab request failed with status ${response.status}`;
    try {
      const body = (await response.json()) as { detail?: string };
      if (body.detail) {
        detail = body.detail;
      }
    } catch {
      // Keep the status-based message when the backend does not return JSON.
    }
    throw new QuantCoachApiError(detail, response.status);
  }

  return response.json() as Promise<BacktestLabResponse>;
}

export async function runSensitivityLab(
  file: File,
  options: {
    momentumWindows?: string;
    groupCounts?: string;
    transactionCosts?: string;
    forwardHorizon?: number;
  } = {},
  timeoutMs = 18000
): Promise<SensitivityLabResponse> {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), timeoutMs);
  const formData = new FormData();
  formData.append("file", file);
  formData.append("momentum_windows", options.momentumWindows ?? "1,2,3");
  formData.append("group_counts", options.groupCounts ?? "2,3,5");
  formData.append("transaction_costs", options.transactionCosts ?? "0,0.001,0.003");
  formData.append("forward_horizon", String(options.forwardHorizon ?? 1));

  let response: Response;
  try {
    response = await fetch(`${getApiBaseUrl()}/api/sensitivity-lab/analyze`, {
      method: "POST",
      body: formData,
      signal: controller.signal
    });
  } finally {
    window.clearTimeout(timeoutId);
  }

  if (!response.ok) {
    let detail = `Sensitivity Lab request failed with status ${response.status}`;
    try {
      const body = (await response.json()) as { detail?: string };
      if (body.detail) {
        detail = body.detail;
      }
    } catch {
      // Keep the status-based message when the backend does not return JSON.
    }
    throw new QuantCoachApiError(detail, response.status);
  }

  return response.json() as Promise<SensitivityLabResponse>;
}

export async function runOosLab(
  file: File,
  options: {
    trainRatio?: number;
    momentumWindows?: string;
    groupCount?: number;
    transactionCost?: number;
    forwardHorizon?: number;
  } = {},
  timeoutMs = 18000
): Promise<OosLabResponse> {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), timeoutMs);
  const formData = new FormData();
  formData.append("file", file);
  formData.append("train_ratio", String(options.trainRatio ?? 0.6));
  formData.append("momentum_windows", options.momentumWindows ?? "1,2,3");
  formData.append("group_count", String(options.groupCount ?? 3));
  formData.append("transaction_cost", String(options.transactionCost ?? 0.001));
  formData.append("forward_horizon", String(options.forwardHorizon ?? 1));

  let response: Response;
  try {
    response = await fetch(`${getApiBaseUrl()}/api/oos-lab/analyze`, {
      method: "POST",
      body: formData,
      signal: controller.signal
    });
  } finally {
    window.clearTimeout(timeoutId);
  }

  if (!response.ok) {
    let detail = `OOS Lab request failed with status ${response.status}`;
    try {
      const body = (await response.json()) as { detail?: string };
      if (body.detail) {
        detail = body.detail;
      }
    } catch {
      // Keep the status-based message when the backend does not return JSON.
    }
    throw new QuantCoachApiError(detail, response.status);
  }

  return response.json() as Promise<OosLabResponse>;
}

export async function explainWithCoach(
  sourceType: CoachSourceType,
  payload: Record<string, unknown>,
  mode: CoachExplainMode = "learning",
  userPrompt?: string,
  timeoutMs = 12000
): Promise<CoachExplainResponse> {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), timeoutMs);

  let response: Response;
  try {
    response = await fetch(`${getApiBaseUrl()}/api/coach/explain`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        source_type: sourceType,
        user_prompt: userPrompt,
        payload,
        mode
      }),
      signal: controller.signal
    });
  } finally {
    window.clearTimeout(timeoutId);
  }

  if (!response.ok) {
    let detail = `Coach explain request failed with status ${response.status}`;
    try {
      const body = (await response.json()) as { detail?: string };
      if (body.detail) {
        detail = body.detail;
      }
    } catch {
      // Keep the status-based message when the backend does not return JSON.
    }
    throw new QuantCoachApiError(detail, response.status);
  }

  return response.json() as Promise<CoachExplainResponse>;
}
