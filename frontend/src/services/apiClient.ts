import type { ConceptCardData, TutorTurnResult } from '../types/tutor';

const configuredBase = import.meta.env.VITE_API_BASE_URL?.trim();
const API_BASE = configuredBase
  ? `${configuredBase.replace(/\/api\/?$/i, '').replace(/\/+$/, '')}/api`
  : '/api';

export class ApiClientError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
    this.code = code;
  }
}

async function requestJson<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${url}`, {
    headers: {
      'Content-Type': 'application/json',
    },
    ...options,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new ApiClientError(
      response.status,
      data?.error || 'REQUEST_FAILED',
      data?.message || 'Unable to communicate with the MINDORA server.'
    );
  }

  return data as T;
}

export async function fetchHealth(): Promise<{
  status: string;
  model: string;
  aiConfigured: boolean;
}> {
  return requestJson('/health');
}

export async function fetchConceptCard(): Promise<{ concept: ConceptCardData }> {
  return requestJson('/concept');
}

export async function createNewRun(
  researchFirstMode = false
): Promise<TutorTurnResult> {
  return requestJson('/tutor/reset', {
    method: 'POST',
    body: JSON.stringify({ researchFirstMode }),
  });
}

export async function submitTutorTurn(
  sessionToken: string,
  message: string,
  researchFirstMode?: boolean
): Promise<TutorTurnResult> {
  return requestJson('/tutor/message', {
    method: 'POST',
    body: JSON.stringify({ sessionToken, message, researchFirstMode }),
  });
}

export async function requestTutorHint(
  sessionToken: string
): Promise<TutorTurnResult> {
  return requestJson('/tutor/hint', {
    method: 'POST',
    body: JSON.stringify({ sessionToken }),
  });
}

export async function declineTutorHint(
  sessionToken: string
): Promise<TutorTurnResult> {
  return requestJson('/tutor/hint-decline', {
    method: 'POST',
    body: JSON.stringify({ sessionToken }),
  });
}

export async function revealReferenceSolution(
  sessionToken: string
): Promise<TutorTurnResult> {
  return requestJson('/tutor/solution', {
    method: 'POST',
    body: JSON.stringify({ sessionToken }),
  });
}
