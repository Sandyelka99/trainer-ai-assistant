import { fetchFromApi } from './api';

export type TrainerProfile = {
  id?: string;
  userId?: string;
  trainerName: string;
  gymName: string;
  bio?: string;
  createdAt?: string;
  updatedAt?: string;
};

export type TrainerProfilePayload = {
  trainerName: string;
  gymName: string;
  bio?: string;
};

export async function getTrainerProfile() {
  return fetchFromApi<{ profile: TrainerProfile }>('/trainer/profile');
}

export async function updateTrainerProfile(payload: TrainerProfilePayload) {
  return fetchFromApi<{ profile: TrainerProfile }>('/trainer/profile', {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}
