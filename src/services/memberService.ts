import { Member } from '../types';
import { fetchFromApi } from './api';

export async function fetchMembers(filters: { search?: string; status?: string } = {}): Promise<Member[]> {
  const params = new URLSearchParams();
  if (filters.search) params.set('search', filters.search);
  if (filters.status) params.set('status', filters.status);
  const query = params.toString() ? `?${params.toString()}` : '';
  const res = await fetchFromApi<{ members: Member[] }>(`/members${query}`, { method: 'GET' });
  return res.members || [];
}

export async function fetchMemberById(id: string): Promise<Member | undefined> {
  const res = await fetchFromApi<{ member?: Member }>(`/members/${id}`, { method: 'GET' });
  return res.member;
}

export async function createMember(memberData: Partial<Member>): Promise<Member> {
  const res = await fetchFromApi<{ member: Member }>(`/members`, {
    method: 'POST',
    body: JSON.stringify(memberData),
  });
  return res.member;
}

export async function updateMember(id: string, patch: Partial<Member>): Promise<Member> {
  const res = await fetchFromApi<{ member: Member }>(`/members/${id}`, {
    method: 'PUT',
    body: JSON.stringify(patch),
  });
  return res.member;
}

export async function deleteMember(id: string): Promise<Member> {
  const res = await fetchFromApi<{ member: Member }>(`/members/${id}`, {
    method: 'DELETE',
  });
  return res.member;
}
