export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5055/api';

export interface ApiOptions extends RequestInit {
  mock?: boolean;
}

export async function fetchFromApi<T>(endpoint: string, options: ApiOptions = {}): Promise<T> {
  console.warn(`[API Placeholder] ${options.method || 'GET'} ${API_BASE_URL}${endpoint}`);
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({} as T);
    }, 200);
  });
}
