import type { AnalyzeResponse } from "./types";

const DEFAULT_API_BASE_URL = "http://127.0.0.1:8000";

export class QuantCoachApiError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "QuantCoachApiError";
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
    throw new QuantCoachApiError(`Analyze request failed with status ${response.status}`);
  }

  return response.json() as Promise<AnalyzeResponse>;
}
