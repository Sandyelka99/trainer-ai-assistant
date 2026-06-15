const prisma = require('../lib/prisma');

function normalizeAssessmentPayload(body) {
  return {
    currentWeightKg: body.currentWeightKg !== undefined ? Number(body.currentWeightKg) : undefined,
    waistCm: body.waistCm !== undefined ? Number(body.waistCm) : undefined,
    hipCm: body.hipCm !== undefined ? Number(body.hipCm) : undefined,
    armCm: body.armCm !== undefined ? Number(body.armCm) : undefined,
    thighCm: body.thighCm !== undefined ? Number(body.thighCm) : undefined,
    chestCm: body.chestCm !== undefined ? Number(body.chestCm) : undefined,
    dailyActivity: body.dailyActivity?.trim() || undefined,
    gymExperience: body.gymExperience?.trim() || undefined,
    previousPersonalTrainer: body.previousPersonalTrainer !== undefined && body.previousPersonalTrainer !== null ? String(body.previousPersonalTrainer).trim() : undefined,
    trainingFrequencyPerWeek: body.trainingFrequencyPerWeek !== undefined ? Number(body.trainingFrequencyPerWeek) : undefined,
    injuryHistory: body.injuryHistory?.trim() || undefined,
    backPain: body.backPain !== undefined && body.backPain !== null ? String(body.backPain).trim() : undefined,
    kneePain: body.kneePain !== undefined && body.kneePain !== null ? String(body.kneePain).trim() : undefined,
    jointPain: body.jointPain !== undefined && body.jointPain !== null ? String(body.jointPain).trim() : undefined,
    medicalNotes: body.medicalNotes?.trim() || undefined,
    movementLimitations: body.movementLimitations?.trim() || undefined,
    likedExercises: body.likedExercises?.trim() || undefined,
    dislikedExercises: body.dislikedExercises?.trim() || undefined,
    availableEquipment: body.availableEquipment?.trim() || undefined,
    trainerNotes: body.trainerNotes?.trim() || undefined,
  };
}

async function ensureMemberOwnedByTrainer(memberId, trainerId) {
  const member = await prisma.member.findUnique({ where: { id: memberId } });
  if (!member) return { ok: false, status: 404, error: 'Member not found.' };
  if (member.trainerId !== trainerId) return { ok: false, status: 403, error: 'Access denied.' };
  return { ok: true, member };
}

async function getAssessment(req, res, next) {
  try {
    const { memberId } = req.params;
    if (!memberId) return res.status(400).json({ error: 'memberId is required.' });

    const ok = await ensureMemberOwnedByTrainer(memberId, req.user.id);
    if (!ok.ok) return res.status(ok.status).json({ error: ok.error });

    const assessment = await prisma.memberAssessment.findUnique({ where: { memberId } });
    if (!assessment) return res.status(404).json({ error: 'Assessment not found.' });

    return res.json({ assessment });
  } catch (error) {
    next(error);
  }
}

async function createOrUpsertAssessment(req, res, next) {
  try {
    const { memberId } = req.params;
    if (!memberId) return res.status(400).json({ error: 'memberId is required.' });

    const ok = await ensureMemberOwnedByTrainer(memberId, req.user.id);
    if (!ok.ok) return res.status(ok.status).json({ error: ok.error });

    const payload = normalizeAssessmentPayload(req.body);

    const existing = await prisma.memberAssessment.findUnique({ where: { memberId } });
    if (existing) {
      // update only provided fields
      const updateData = {};
      Object.keys(payload).forEach((k) => {
        if (payload[k] !== undefined) updateData[k] = payload[k];
      });
      const updated = await prisma.memberAssessment.update({ where: { memberId }, data: updateData });
      return res.json({ assessment: updated });
    }

    const created = await prisma.memberAssessment.create({ data: { memberId, ...payload } });
    return res.status(201).json({ assessment: created });
  } catch (error) {
    next(error);
  }
}

async function updateAssessment(req, res, next) {
  try {
    const { memberId } = req.params;
    if (!memberId) return res.status(400).json({ error: 'memberId is required.' });

    const ok = await ensureMemberOwnedByTrainer(memberId, req.user.id);
    if (!ok.ok) return res.status(ok.status).json({ error: ok.error });

    const existing = await prisma.memberAssessment.findUnique({ where: { memberId } });
    if (!existing) return res.status(404).json({ error: 'Assessment not found.' });

    const body = req.body || {};
    const updateData = {};
    // only set fields that are present in body
    const fields = [
      'currentWeightKg','waistCm','hipCm','armCm','thighCm','chestCm','dailyActivity','gymExperience','previousPersonalTrainer','trainingFrequencyPerWeek','injuryHistory','backPain','kneePain','jointPain','medicalNotes','movementLimitations','likedExercises','dislikedExercises','availableEquipment','trainerNotes'
    ];
    fields.forEach((f) => {
      if (Object.prototype.hasOwnProperty.call(body, f)) {
        const val = body[f];
        updateData[f] = (val === null || val === undefined) ? null : val;
      }
    });

    const updated = await prisma.memberAssessment.update({ where: { memberId }, data: updateData });
    return res.json({ assessment: updated });
  } catch (error) {
    next(error);
  }
}

async function deleteAssessment(req, res, next) {
  try {
    const { memberId } = req.params;
    if (!memberId) return res.status(400).json({ error: 'memberId is required.' });

    const ok = await ensureMemberOwnedByTrainer(memberId, req.user.id);
    if (!ok.ok) return res.status(ok.status).json({ error: ok.error });

    const existing = await prisma.memberAssessment.findUnique({ where: { memberId } });
    if (!existing) return res.status(404).json({ error: 'Assessment not found.' });

    await prisma.memberAssessment.delete({ where: { memberId } });
    return res.json({ success: true });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getAssessment,
  createOrUpsertAssessment,
  updateAssessment,
  deleteAssessment,
};
