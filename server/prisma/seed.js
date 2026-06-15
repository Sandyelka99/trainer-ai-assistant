const bcrypt = require('bcrypt');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const username = 'trainer';
  const password = 'password123';
  const displayName = 'Trainer Demo';

  const existing = await prisma.user.findUnique({
    where: { username },
  });

  if (existing) {
    console.log('Seed user already exists.');
    return;
  }

  const passwordHash = await bcrypt.hash(password, 10);
  await prisma.user.create({
    data: {
      username,
      passwordHash,
      displayName,
      role: 'trainer',
      status: 'active',
    },
  });

  console.log('Seed user created:', username);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
