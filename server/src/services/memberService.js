const prisma = require('../lib/prisma');

async function fetchMembers(userId, filters = {}) {
  const where = { trainerId: userId };

  if (filters.status) {
    where.status = String(filters.status);
  }

  if (filters.search) {
    where.name = {
      contains: String(filters.search),
      mode: 'insensitive',
    };
  }

  return prisma.member.findMany({
    where,
    orderBy: { createdAt: 'desc' },
  });
}

async function fetchMemberById(userId, id) {
  return prisma.member.findFirst({
    where: {
      id,
      trainerId: userId,
    },
  });
}

async function createMember(userId, data) {
  return prisma.member.create({
    data: {
      trainerId: userId,
      ...data,
    },
  });
}

async function updateMember(id, data) {
  return prisma.member.update({
    where: { id },
    data,
  });
}

async function softDeleteMember(id) {
  return prisma.member.update({
    where: { id },
    data: { status: 'inactive' },
  });
}

module.exports = {
  fetchMembers,
  fetchMemberById,
  createMember,
  updateMember,
  softDeleteMember,
};
