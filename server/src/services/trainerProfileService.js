const prisma = require('../lib/prisma');

function createHttpError(message, statusCode = 400) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function profileDelegate() {
  const delegate = prisma.trainerProfile;

  if (!delegate) {
    console.error('Available Prisma delegates:', Object.keys(prisma).sort());
    throw createHttpError('TrainerProfile Prisma delegate is not available.', 500);
  }

  return delegate;
}

function normalizePayload(payload = {}) {
  return {
    trainerName: String(payload.trainerName || payload.name || '').trim(),
    gymName: String(payload.gymName || '').trim(),
    bio: payload.bio === undefined || payload.bio === null ? '' : String(payload.bio).trim(),
  };
}

function defaultProfileFromUser(user) {
  return {
    userId: user.id,
    trainerName: user.displayName || user.username || 'Trainer',
    gymName: 'Gold Standard Gym & Athletics',
    bio: 'Certified Strength & Conditioning Specialist (CSCS) & Sports Biomechanics Specialist.',
  };
}

async function getOrCreateTrainerProfile(user) {
  if (!user?.id) {
    throw createHttpError('Unauthorized.', 401);
  }

  const existing = await profileDelegate().findUnique({
    where: {
      userId: user.id,
    },
  });

  if (existing) {
    return existing;
  }

  return profileDelegate().create({
    data: defaultProfileFromUser(user),
  });
}

async function updateTrainerProfile(user, payload) {
  if (!user?.id) {
    throw createHttpError('Unauthorized.', 401);
  }

  const normalized = normalizePayload(payload);

  if (!normalized.trainerName) {
    throw createHttpError('Trainer name is required.', 400);
  }

  if (!normalized.gymName) {
    throw createHttpError('Gym name is required.', 400);
  }

  return profileDelegate().upsert({
    where: {
      userId: user.id,
    },
    create: {
      userId: user.id,
      trainerName: normalized.trainerName,
      gymName: normalized.gymName,
      bio: normalized.bio,
    },
    update: {
      trainerName: normalized.trainerName,
      gymName: normalized.gymName,
      bio: normalized.bio,
    },
  });
}

module.exports = {
  getOrCreateTrainerProfile,
  updateTrainerProfile,
};
