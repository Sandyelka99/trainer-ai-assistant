import { fetchFromApi } from './api';

export async function getLatestAiProfiling(memberId: string) {
  return fetchFromApi<{ aiProfiling: any }>(`/members/${memberId}/ai-profiling/latest`);
}

export async function listAiProfilings(memberId: string) {
  return fetchFromApi<{ aiProfilings: any[] }>(`/members/${memberId}/ai-profilings`);
}

export async function generateAiProfiling(memberId: string) {
  return fetchFromApi<{ aiProfiling: any }>(`/members/${memberId}/ai-profiling/generate`, {
    method: 'POST',
  });
}
