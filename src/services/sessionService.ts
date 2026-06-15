import { Session } from '../types';
import { initialSessions } from '../data/mockData';

export async function fetchSessions(): Promise<Session[]> {
  return Promise.resolve(initialSessions);
}

export async function fetchSessionById(id: string): Promise<Session | undefined> {
  return Promise.resolve(initialSessions.find((session) => session.id === id));
}

export async function saveSession(sessionData: Session): Promise<Session> {
  console.warn('[SessionService] saveSession mock', sessionData);
  return Promise.resolve({ ...sessionData });
}
