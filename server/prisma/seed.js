const path = require('path');
const bcrypt = require('bcrypt');
const { PrismaClient } = require('@prisma/client');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const prisma = new PrismaClient();

function readEnv(name, fallback) {
  return process.env[name] || fallback;
}

async function main() {
  const isProduction = process.env.NODE_ENV === 'production';

  const username = readEnv('SEED_TRAINER_USERNAME', 'trainer');
  const password = process.env.SEED_TRAINER_PASSWORD || (!isProduction ? 'password123' : '');
  const trainerName = readEnv('SEED_TRAINER_NAME', 'Indria');
  const gymName = readEnv('SEED_GYM_NAME', "Zen's Studio");

  if (!username) {
    throw new Error('SEED_TRAINER_USERNAME is required.');
  }

  if (!password) {
    throw new Error('SEED_TRAINER_PASSWORD is required in production.');
  }

  if (isProduction && password === 'password123') {
    throw new Error('Do not use the local fallback password in production.');
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const user = await prisma.user.upsert({
    where: { username },
    update: {
      passwordHash,
      displayName: trainerName,
      role: 'trainer',
      status: 'active',
    },
    create: {
      username,
      passwordHash,
      displayName: trainerName,
      role: 'trainer',
      status: 'active',
    },
  });

  await prisma.trainerProfile.upsert({
    where: { userId: user.id },
    update: {
      trainerName,
      gymName,
    },
    create: {
      userId: user.id,
      trainerName,
      gymName,
    },
  });

  console.log(`Seed trainer account ready: ${username}`);
  console.log('Trainer profile ready.');
}

main()
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
