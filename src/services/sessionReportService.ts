import { fetchFromApi } from './api';

export type SessionReportUpdatePayload = {
  aiSummary?: string;
  performanceNotes?: string;
  techniqueNotes?: string;
  riskNotes?: string;
  nextSessionRecommendation?: string;
  homework?: string;
  trainerNotes?: string;
  memberFriendlyMessage?: string;
  status?: string;
};

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5055/api').replace(
  /\/$/,
  ''
);

export async function getSessionReport(memberId: string, sessionId: string) {
  return fetchFromApi<{ report: any }>(`/members/${memberId}/sessions/${sessionId}/report`);
}

export async function generateSessionReport(memberId: string, sessionId: string) {
  return fetchFromApi<{ report: any }>(
    `/members/${memberId}/sessions/${sessionId}/ai-summary/generate`,
    {
      method: 'POST',
    }
  );
}

export async function updateSessionReport(
  memberId: string,
  sessionId: string,
  payload: SessionReportUpdatePayload
) {
  return fetchFromApi<{ report: any }>(`/members/${memberId}/sessions/${sessionId}/report`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

function isJwtLike(value: string | null): value is string {
  return Boolean(value && value.split('.').length === 3 && value.length > 80);
}

function findTokenInObject(value: any): string | null {
  if (!value || typeof value !== 'object') return null;

  const tokenKeys = ['token', 'accessToken', 'authToken', 'jwt'];

  for (const key of tokenKeys) {
    if (isJwtLike(value[key])) return value[key];
  }

  for (const nestedValue of Object.values(value)) {
    if (typeof nestedValue === 'string' && isJwtLike(nestedValue)) {
      return nestedValue;
    }

    if (nestedValue && typeof nestedValue === 'object') {
      const nestedToken = findTokenInObject(nestedValue);
      if (nestedToken) return nestedToken;
    }
  }

  return null;
}

function findAuthToken(): string {
  const knownKeys = [
    'token',
    'authToken',
    'accessToken',
    'trainerToken',
    'trainer_ai_token',
    'trainer-ai-token',
    'trainerAuth',
    'trainer-auth',
    'auth',
    'user',
  ];

  for (const key of knownKeys) {
    const raw = localStorage.getItem(key);

    if (isJwtLike(raw)) return raw;

    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        const token = findTokenInObject(parsed);
        if (token) return token;
      } catch {
        // ignore non-JSON localStorage values
      }
    }
  }

  for (let index = 0; index < localStorage.length; index += 1) {
    const key = localStorage.key(index);
    if (!key) continue;

    const raw = localStorage.getItem(key);

    if (isJwtLike(raw)) return raw;

    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        const token = findTokenInObject(parsed);
        if (token) return token;
      } catch {
        // ignore non-JSON localStorage values
      }
    }
  }

  throw new Error('Token login tidak ditemukan. Silakan logout lalu login ulang.');
}

function extractFilename(contentDisposition: string | null, fallback: string) {
  if (!contentDisposition) return fallback;

  const filenameStarMatch = contentDisposition.match(/filename\*=UTF-8''([^;]+)/i);
  if (filenameStarMatch?.[1]) {
    return decodeURIComponent(filenameStarMatch[1].replace(/"/g, ''));
  }

  const filenameMatch = contentDisposition.match(/filename="?([^"]+)"?/i);
  if (filenameMatch?.[1]) {
    return filenameMatch[1].replace(/"/g, '');
  }

  return fallback;
}

export async function downloadSessionReportPdf(memberId: string, sessionId: string) {
  const token = findAuthToken();

  const response = await fetch(
    `${API_BASE_URL}/members/${memberId}/sessions/${sessionId}/report/pdf`,
    {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  if (!response.ok) {
    const text = await response.text();

    try {
      const parsed = JSON.parse(text);
      throw new Error(parsed.error || parsed.message || 'Gagal download PDF.');
    } catch {
      throw new Error(text || 'Gagal download PDF.');
    }
  }

  const blob = await response.blob();
  const filename = extractFilename(
    response.headers.get('Content-Disposition'),
    `session-report-${sessionId}.pdf`
  );

  return {
    blob,
    filename,
  };
}
