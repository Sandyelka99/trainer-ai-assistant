export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5055/api';

export interface ApiOptions extends RequestInit {
  auth?: boolean; // attach Authorization header from localStorage
}

function getAuthToken() {
  try {
    return localStorage.getItem('auth_token');
  } catch {
    return null;
  }
}

export async function fetchFromApi<T>(endpoint: string, options: ApiOptions = {}): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {}),
  };

  if (options.auth !== false) {
    const token = getAuthToken();
    if (token) headers['Authorization'] = `Bearer ${token}`;
  }

  const resp = await fetch(url, {
    ...options,
    headers,
  });

  if (!resp.ok) {
    const text = await resp.text();
    let body: any = text;
    try { body = JSON.parse(text); } catch {}
    const err: any = new Error(body?.error || resp.statusText || 'API Error');
    err.status = resp.status;
    err.body = body;
    throw err;
  }

  // try to parse json, otherwise return empty
  const contentType = resp.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    return resp.json();
  }
  return (await resp.text()) as unknown as T;
}
