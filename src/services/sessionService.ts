import { fetchFromApi } from './api';

export type SessionPayload = {
  date?: string;
  sessionNumber?: number;
  durationMinutes?: number;
  focus?: string;
  status?: string;
  energyLevel?: number;
  performanceLevel?: number;
  painLevel?: string;
  painArea?: string;
  trainerNotes?: string;
};

export type WorkoutPayload = {
  exerciseName: string;
  category?: string;
  sets?: number;
  reps?: string;
  load?: string;
  loadUnit?: string;
  duration?: string | null;
  rpe?: number;
  techniqueNotes?: string;
  order?: number;
};

export async function listMemberSessions(memberId: string) {
  return fetchFromApi<{ sessions: any[] }>(`/members/${memberId}/sessions`);
}

export async function getMemberSession(memberId: string, sessionId: string) {
  return fetchFromApi<{ session: any }>(`/members/${memberId}/sessions/${sessionId}`);
}

export async function createMemberSession(memberId: string, payload: SessionPayload) {
  return fetchFromApi<{ session: any }>(`/members/${memberId}/sessions`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function updateMemberSession(
  memberId: string,
  sessionId: string,
  payload: Partial<SessionPayload>
) {
  return fetchFromApi<{ session: any }>(`/members/${memberId}/sessions/${sessionId}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export async function createWorkoutLog(
  memberId: string,
  sessionId: string,
  payload: WorkoutPayload
) {
  return fetchFromApi<{ workoutLog: any }>(
    `/members/${memberId}/sessions/${sessionId}/workouts`,
    {
      method: 'POST',
      body: JSON.stringify(payload),
    }
  );
}

export async function updateWorkoutLog(
  memberId: string,
  sessionId: string,
  workoutId: string,
  payload: Partial<WorkoutPayload>
) {
  return fetchFromApi<{ workoutLog: any }>(
    `/members/${memberId}/sessions/${sessionId}/workouts/${workoutId}`,
    {
      method: 'PUT',
      body: JSON.stringify(payload),
    }
  );
}
