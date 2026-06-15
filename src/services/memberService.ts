import { Member } from '../types';
import { initialMembers } from '../data/mockData';

export async function fetchMembers(): Promise<Member[]> {
  return Promise.resolve(initialMembers);
}

export async function fetchMemberById(id: string): Promise<Member | undefined> {
  return Promise.resolve(initialMembers.find((member) => member.id === id));
}

export async function saveMember(memberData: Member): Promise<Member> {
  console.warn('[MemberService] saveMember mock', memberData);
  return Promise.resolve({ ...memberData });
}

export async function deleteMember(id: string): Promise<void> {
  console.warn('[MemberService] deleteMember mock', id);
  return Promise.resolve();
}
