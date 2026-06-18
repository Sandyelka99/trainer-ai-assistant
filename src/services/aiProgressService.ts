import { API_BASE_URL } from './api';

export type AIProgressStatus = 'GENERATED' | 'REVIEWED' | 'ARCHIVED';

export interface BackendAIProgressAnalysis {
  id: string;
  memberId: string;
  trainerId: string;
  result: Record<string, unknown>;
  summary: string;
  trendAnalysis: string;
  bodyMetricNotes: string;
  trainingConsistency: string;
  riskNotes: string;
  recommendationFocus: string;
  recommendationMonitoring: string;
  trainerNotes: string | null;
  status: AIProgressStatus | string;
  generatedAt: string;
  createdAt: string;
  updatedAt: string;
}

function extractTokenCandidate(value: unknown): string {
  if (!value) return '';

  if (typeof value === 'string') {
    const trimmed = value.trim();

    if (!trimmed) return '';

    if (
      trimmed.startsWith('eyJ') ||
      trimmed.length > 40
    ) {
      return trimmed;
    }

    try {
      return extractTokenCandidate(JSON.parse(trimmed));
    } catch {
      return '';
    }
  }

  if (typeof value === 'object' && value !== null) {
    const record = value as Record<string, unknown>;

    const direct =
      record.token ||
      record.accessToken ||
      record.authToken ||
      record.jwt ||
      record.idToken;

    if (typeof direct === 'string' && direct.trim()) {
      return direct.trim();
    }

    for (const nestedKey of ['data', 'user', 'auth', 'session', 'trainer']) {
      const nestedToken = extractTokenCandidate(record[nestedKey]);
      if (nestedToken) return nestedToken;
    }

    for (const nestedValue of Object.values(record)) {
      const nestedToken = extractTokenCandidate(nestedValue);
      if (nestedToken) return nestedToken;
    }
  }

  return '';
}

function findTokenInStorage(storage: Storage): string {
  const priorityKeys = [
    'trainer_ai_token',
    'trainer-ai-token',
    'trainerToken',
    'trainer_token',
    'token',
    'authToken',
    'accessToken',
    'auth',
    'trainer_ai_auth',
    'trainer-ai-auth',
    'trainer_ai_session',
    'trainer-ai-session',
    'user',
    'session',
  ];

  for (const key of priorityKeys) {
    const token = extractTokenCandidate(storage.getItem(key));
    if (token) return token;
  }

  for (let i = 0; i < storage.length; i += 1) {
    const key = storage.key(i);
    if (!key) continue;

    const raw = storage.getItem(key);
    const lowerKey = key.toLowerCase();
    const lowerRaw = (raw || '').toLowerCase();

    if (
      lowerKey.includes('token') ||
      lowerKey.includes('auth') ||
      lowerKey.includes('session') ||
      lowerRaw.includes('token') ||
      lowerRaw.includes('auth') ||
      lowerRaw.includes('jwt')
    ) {
      const token = extractTokenCandidate(raw);
      if (token) return token;
    }
  }

  return '';
}

function getAuthToken(): string {
  if (typeof window === 'undefined') return '';

  return (
    findTokenInStorage(window.localStorage) ||
    findTokenInStorage(window.sessionStorage) ||
    ''
  );
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getAuthToken();

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const message =
      data?.message ||
      data?.error ||
      `Request failed with status ${response.status}`;
    throw new Error(message);
  }

  return data as T;
}

export async function getLatestAIProgressAnalysis(
  memberId: string,
): Promise<BackendAIProgressAnalysis | null> {
  const data = await request<{ aiProgressAnalysis: BackendAIProgressAnalysis | null }>(
    `/members/${memberId}/ai-progress/latest`,
  );

  return data.aiProgressAnalysis ?? null;
}

export async function generateAIProgressAnalysis(
  memberId: string,
): Promise<BackendAIProgressAnalysis> {
  const data = await request<{ aiProgressAnalysis: BackendAIProgressAnalysis }>(
    `/members/${memberId}/ai-progress/generate`,
    {
      method: 'POST',
    },
  );

  return data.aiProgressAnalysis;
}

export async function updateAIProgressAnalysis(
  memberId: string,
  analysisId: string,
  payload: {
    trainerNotes?: string;
    status?: AIProgressStatus | string;
  },
): Promise<BackendAIProgressAnalysis> {
  const data = await request<{ aiProgressAnalysis: BackendAIProgressAnalysis }>(
    `/members/${memberId}/ai-progress/${analysisId}`,
    {
      method: 'PUT',
      body: JSON.stringify(payload),
    },
  );

  return data.aiProgressAnalysis;
}
