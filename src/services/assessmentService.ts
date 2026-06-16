import { fetchFromApi } from './api';

export async function getAssessment(memberId: string) {
  return fetchFromApi<{ assessment: any }>(`/members/${memberId}/assessment`, {
    method: 'GET',
  });
}

export async function saveAssessment(memberId: string, payload: Record<string, any>) {
  return fetchFromApi<{ assessment: any }>(`/members/${memberId}/assessment`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function updateAssessment(memberId: string, payload: Record<string, any>) {
  return fetchFromApi<{ assessment: any }>(`/members/${memberId}/assessment`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export async function deleteAssessment(memberId: string) {
  return fetchFromApi<{ success: boolean }>(`/members/${memberId}/assessment`, {
    method: 'DELETE',
  });
}
