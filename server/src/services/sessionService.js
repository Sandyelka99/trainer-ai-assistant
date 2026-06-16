const prisma = require('../lib/prisma');

function createHttpError(message, statusCode = 400) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function sessionDelegate() {
  const delegate = prisma.trainingSession || prisma.session;

  if (!delegate) {
    console.error('Available Prisma delegates:', Object.keys(prisma).sort());
    throw createHttpError(
      'TrainingSession Prisma delegate is not available. Run npx prisma generate and check schema model name.',
      500
    );
  }

  return delegate;
}

function workoutDelegate() {
  const delegate = prisma.workoutLog || prisma.workout;

  if (!delegate) {
    console.error('Available Prisma delegates:', Object.keys(prisma).sort());
    throw createHttpError(
      'WorkoutLog Prisma delegate is not available. Run npx prisma generate and check schema model name.',
      500
    );
  }

  return delegate;
}

function toIntOrNull(value) {
  if (value === undefined || value === null || value === '') return null;
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return null;
  return Math.trunc(parsed);
}

function toStringOrNull(value) {
  if (value === undefined || value === null) return null;
  const trimmed = String(value).trim();
  return trimmed ? trimmed : null;
}

function toDate(value) {
  if (!value) return new Date();
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw createHttpError('Invalid session date.', 400);
  }
  return date;
}

function cleanUndefined(data) {
  return Object.fromEntries(
    Object.entries(data).filter(([, value]) => value !== undefined)
  );
}

async function ensureOwnedMember(memberId, trainerId) {
  const member = await prisma.member.findFirst({
    where: {
      id: memberId,
      trainerId,
    },
  });

  if (!member) {
    throw createHttpError('Member not found.', 404);
  }

  return member;
}

async function ensureOwnedSession(sessionId, memberId, trainerId) {
  await ensureOwnedMember(memberId, trainerId);

  const session = await sessionDelegate().findFirst({
    where: {
      id: sessionId,
      memberId,
    },
    include: {
      workoutLogs: {
        orderBy: [{ order: 'asc' }, { createdAt: 'asc' }],
      },
    },
  });

  if (!session) {
    throw createHttpError('Session not found.', 404);
  }

  return session;
}

function mapSessionPayload(payload = {}) {
  return cleanUndefined({
    date: payload.date !== undefined ? toDate(payload.date) : undefined,
    sessionNumber: payload.sessionNumber !== undefined ? toIntOrNull(payload.sessionNumber) : undefined,
    durationMinutes:
      payload.durationMinutes !== undefined ? toIntOrNull(payload.durationMinutes) : undefined,
    focus: payload.focus !== undefined ? toStringOrNull(payload.focus) : undefined,
    status: payload.status !== undefined ? toStringOrNull(payload.status) || 'planned' : undefined,
    energyLevel: payload.energyLevel !== undefined ? toIntOrNull(payload.energyLevel) : undefined,
    performanceLevel:
      payload.performanceLevel !== undefined ? toIntOrNull(payload.performanceLevel) : undefined,
    painLevel: payload.painLevel !== undefined ? toStringOrNull(payload.painLevel) : undefined,
    painArea: payload.painArea !== undefined ? toStringOrNull(payload.painArea) : undefined,
    trainerNotes: payload.trainerNotes !== undefined ? toStringOrNull(payload.trainerNotes) : undefined,
  });
}

function mapWorkoutPayload(payload = {}) {
  const exerciseName = toStringOrNull(payload.exerciseName);

  return cleanUndefined({
    exerciseName: payload.exerciseName !== undefined ? exerciseName : undefined,
    category: payload.category !== undefined ? toStringOrNull(payload.category) : undefined,
    sets: payload.sets !== undefined ? toIntOrNull(payload.sets) : undefined,
    reps: payload.reps !== undefined ? toStringOrNull(payload.reps) : undefined,
    load: payload.load !== undefined ? toStringOrNull(payload.load) : undefined,
    loadUnit: payload.loadUnit !== undefined ? toStringOrNull(payload.loadUnit) : undefined,
    duration: payload.duration !== undefined ? toStringOrNull(payload.duration) : undefined,
    rpe: payload.rpe !== undefined ? toIntOrNull(payload.rpe) : undefined,
    techniqueNotes:
      payload.techniqueNotes !== undefined ? toStringOrNull(payload.techniqueNotes) : undefined,
    order: payload.order !== undefined ? toIntOrNull(payload.order) || 0 : undefined,
  });
}

async function listSessions({ memberId, trainerId }) {
  await ensureOwnedMember(memberId, trainerId);

  return sessionDelegate().findMany({
    where: { memberId },
    orderBy: [{ date: 'desc' }, { createdAt: 'desc' }],
    include: {
      workoutLogs: {
        orderBy: [{ order: 'asc' }, { createdAt: 'asc' }],
      },
    },
  });
}

async function getSession({ memberId, sessionId, trainerId }) {
  return ensureOwnedSession(sessionId, memberId, trainerId);
}

async function createSession({ memberId, trainerId, payload }) {
  await ensureOwnedMember(memberId, trainerId);

  const data = mapSessionPayload(payload);

  if (!data.date) {
    data.date = new Date();
  }

  return sessionDelegate().create({
    data: {
      memberId,
      ...data,
    },
    include: {
      workoutLogs: true,
    },
  });
}

async function updateSession({ memberId, sessionId, trainerId, payload }) {
  await ensureOwnedSession(sessionId, memberId, trainerId);

  const data = mapSessionPayload(payload);

  return sessionDelegate().update({
    where: { id: sessionId },
    data,
    include: {
      workoutLogs: {
        orderBy: [{ order: 'asc' }, { createdAt: 'asc' }],
      },
    },
  });
}

async function cancelSession({ memberId, sessionId, trainerId }) {
  await ensureOwnedSession(sessionId, memberId, trainerId);

  return sessionDelegate().update({
    where: { id: sessionId },
    data: {
      status: 'cancelled',
    },
    include: {
      workoutLogs: {
        orderBy: [{ order: 'asc' }, { createdAt: 'asc' }],
      },
    },
  });
}

async function createWorkoutLog({ memberId, sessionId, trainerId, payload }) {
  await ensureOwnedSession(sessionId, memberId, trainerId);

  const data = mapWorkoutPayload(payload);

  if (!data.exerciseName) {
    throw createHttpError('Exercise name is required.', 400);
  }

  return workoutDelegate().create({
    data: {
      sessionId,
      ...data,
    },
  });
}

async function updateWorkoutLog({ memberId, sessionId, workoutId, trainerId, payload }) {
  await ensureOwnedSession(sessionId, memberId, trainerId);

  const existing = await workoutDelegate().findFirst({
    where: {
      id: workoutId,
      sessionId,
    },
  });

  if (!existing) {
    throw createHttpError('Workout log not found.', 404);
  }

  const data = mapWorkoutPayload(payload);

  if (Object.prototype.hasOwnProperty.call(data, 'exerciseName') && !data.exerciseName) {
    throw createHttpError('Exercise name cannot be empty.', 400);
  }

  return workoutDelegate().update({
    where: { id: workoutId },
    data,
  });
}

async function deleteWorkoutLog({ memberId, sessionId, workoutId, trainerId }) {
  await ensureOwnedSession(sessionId, memberId, trainerId);

  const existing = await workoutDelegate().findFirst({
    where: {
      id: workoutId,
      sessionId,
    },
  });

  if (!existing) {
    throw createHttpError('Workout log not found.', 404);
  }

  await workoutDelegate().delete({
    where: { id: workoutId },
  });

  return { success: true };
}

module.exports = {
  listSessions,
  getSession,
  createSession,
  updateSession,
  cancelSession,
  createWorkoutLog,
  updateWorkoutLog,
  deleteWorkoutLog,
};
