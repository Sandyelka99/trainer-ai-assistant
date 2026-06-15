const prisma = require('../lib/prisma');

function buildMemberSearchQuery(userId, query) {
  const { search, status } = query;
  const where = { trainerId: userId };

  if (search) {
    where.name = {
      contains: String(search),
      mode: 'insensitive',
    };
  }

  if (status) {
    where.status = String(status);
  }

  return where;
}

function normalizeMemberPayload(body) {
  const payload = {
    name: body.name?.trim(),
    phone: body.phone?.trim() || null,
    age: body.age !== undefined ? Number(body.age) : null,
    gender: body.gender?.trim() || null,
    heightCm: body.heightCm !== undefined ? Number(body.heightCm) : null,
    startingWeightKg: body.startingWeightKg !== undefined ? Number(body.startingWeightKg) : null,
    mainGoal: body.mainGoal?.trim() || null,
    specificTarget: body.specificTarget?.trim() || null,
    trainingLevel: body.trainingLevel?.trim() || null,
    status: body.status?.trim() || 'active',
    startDate: body.startDate ? new Date(body.startDate) : null,
    notes: body.notes?.trim() || null,
  };

  return payload;
}

async function getMembers(req, res, next) {
  try {
    const where = buildMemberSearchQuery(req.user.id, req.query);

    const members = await prisma.member.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });

    return res.json({ members });
  } catch (error) {
    next(error);
  }
}

async function getMemberById(req, res, next) {
  try {
    const { id } = req.params;
    const member = await prisma.member.findUnique({
      where: { id },
    });

    if (!member || member.trainerId !== req.user.id) {
      return res.status(404).json({ error: 'Member not found.' });
    }

    return res.json({ member });
  } catch (error) {
    next(error);
  }
}

async function createMember(req, res, next) {
  try {
    const payload = normalizeMemberPayload(req.body);
    if (!payload.name) {
      return res.status(400).json({ error: 'Member name is required.' });
    }

    const member = await prisma.member.create({
      data: {
        ...payload,
        trainerId: req.user.id,
        status: payload.status || 'active',
      },
    });

    return res.status(201).json({ member });
  } catch (error) {
    next(error);
  }
}

async function updateMember(req, res, next) {
  try {
    const { id } = req.params;
    const existing = await prisma.member.findUnique({
      where: { id },
    });

    if (!existing || existing.trainerId !== req.user.id) {
      return res.status(404).json({ error: 'Member not found.' });
    }

    const updateData = {};
    const body = req.body;

    if (Object.prototype.hasOwnProperty.call(body, 'name')) {
      const nameValue = body.name?.trim();
      if (nameValue === '') {
        return res.status(400).json({ error: 'Member name cannot be empty.' });
      }
      updateData.name = nameValue;
    }

    if (Object.prototype.hasOwnProperty.call(body, 'phone')) {
      updateData.phone = body.phone !== undefined && body.phone !== null ? String(body.phone).trim() : null;
    }

    if (Object.prototype.hasOwnProperty.call(body, 'age')) {
      updateData.age = body.age !== undefined && body.age !== null ? Number(body.age) : null;
    }

    if (Object.prototype.hasOwnProperty.call(body, 'gender')) {
      updateData.gender = body.gender !== undefined && body.gender !== null ? String(body.gender).trim() : null;
    }

    if (Object.prototype.hasOwnProperty.call(body, 'heightCm')) {
      updateData.heightCm = body.heightCm !== undefined && body.heightCm !== null ? Number(body.heightCm) : null;
    }

    if (Object.prototype.hasOwnProperty.call(body, 'startingWeightKg')) {
      updateData.startingWeightKg = body.startingWeightKg !== undefined && body.startingWeightKg !== null ? Number(body.startingWeightKg) : null;
    }

    if (Object.prototype.hasOwnProperty.call(body, 'mainGoal')) {
      updateData.mainGoal = body.mainGoal !== undefined && body.mainGoal !== null ? String(body.mainGoal).trim() : null;
    }

    if (Object.prototype.hasOwnProperty.call(body, 'specificTarget')) {
      updateData.specificTarget = body.specificTarget !== undefined && body.specificTarget !== null ? String(body.specificTarget).trim() : null;
    }

    if (Object.prototype.hasOwnProperty.call(body, 'trainingLevel')) {
      updateData.trainingLevel = body.trainingLevel !== undefined && body.trainingLevel !== null ? String(body.trainingLevel).trim() : null;
    }

    if (Object.prototype.hasOwnProperty.call(body, 'status')) {
      updateData.status = body.status !== undefined && body.status !== null ? String(body.status).trim() : existing.status;
    }

    if (Object.prototype.hasOwnProperty.call(body, 'startDate')) {
      updateData.startDate = body.startDate ? new Date(body.startDate) : null;
    }

    if (Object.prototype.hasOwnProperty.call(body, 'notes')) {
      updateData.notes = body.notes !== undefined && body.notes !== null ? String(body.notes).trim() : null;
    }

    const member = await prisma.member.update({
      where: { id },
      data: updateData,
    });

    return res.json({ member });
  } catch (error) {
    next(error);
  }
}

async function deleteMember(req, res, next) {
  try {
    const { id } = req.params;
    const existing = await prisma.member.findUnique({
      where: { id },
    });

    if (!existing || existing.trainerId !== req.user.id) {
      return res.status(404).json({ error: 'Member not found.' });
    }

    const member = await prisma.member.update({
      where: { id },
      data: { status: 'inactive' },
    });

    return res.json({ member });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getMembers,
  getMemberById,
  createMember,
  updateMember,
  deleteMember,
};
