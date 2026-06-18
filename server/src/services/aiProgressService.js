const prisma = require('../lib/prisma');

function createHttpError(message, statusCode = 500) {
  const error = new Error(message);
  error.statusCode = statusCode;
  error.status = statusCode;
  return error;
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

function safeText(value, fallback = '') {
  if (value === null || value === undefined) return fallback;
  return String(value).trim() || fallback;
}

function buildProgressResult({ member, assessments, sessions }) {
  const latestAssessment = assessments[0] || null;
  const totalSessions = sessions.length;

  const completedSessions = sessions.filter((session) => {
    const status = safeText(session.status).toLowerCase();
    return status.includes('complete') || status.includes('selesai') || status === 'done';
  }).length;

  const memberName = safeText(member.name, 'Member');
  const goal = safeText(member.goal, safeText(member.primaryGoal, 'belum tercatat'));

  const summary = `${memberName} memiliki ${totalSessions} sesi tercatat. Fokus analisa progress saat ini adalah konsistensi latihan, perubahan metrik tubuh, dan tindak lanjut program berdasarkan data backend.`;

  const trendAnalysis =
    totalSessions > 0
      ? `Terdapat ${totalSessions} sesi latihan pada data terakhir. ${completedSessions} sesi terdeteksi selesai/complete. Trend perlu dibaca bersama catatan sesi, intensitas latihan, dan update assessment.`
      : 'Belum ada sesi latihan yang cukup untuk membaca trend performa secara kuat.';

  const bodyMetricNotes = latestAssessment
    ? 'Assessment terakhir tersedia. Gunakan perubahan berat, lingkar tubuh, dan catatan biometrik sebagai dasar evaluasi progress.'
    : 'Belum ada assessment terbaru yang cukup untuk menganalisa perubahan metrik tubuh.';

  const trainingConsistency =
    totalSessions >= 8
      ? 'Konsistensi latihan mulai terbaca dari histori sesi. Evaluasi pola kehadiran, RPE, dan progres beban secara berkala.'
      : 'Data sesi masih terbatas. Prioritaskan pencatatan sesi yang konsisten agar analisa berikutnya lebih akurat.';

  const riskNotes =
    'Tidak ada diagnosis medis dari sistem. Jika terdapat keluhan nyeri, pusing, cedera, atau gejala tidak biasa, trainer perlu menurunkan intensitas dan menyarankan konsultasi profesional kesehatan.';

  const recommendationFocus =
    goal !== 'belum tercatat'
      ? `Fokus rekomendasi: sesuaikan program dengan goal member (${goal}), progres aktual, dan toleransi latihan.`
      : 'Fokus rekomendasi: lengkapi goal member, assessment, dan histori sesi agar program lebih presisi.';

  const recommendationMonitoring =
    'Monitor minimal: konsistensi sesi, RPE, catatan nyeri/kelelahan, perubahan metrik tubuh, dan kepatuhan terhadap program.';

  return {
    summary,
    trendAnalysis,
    bodyMetricNotes,
    trainingConsistency,
    riskNotes,
    recommendationFocus,
    recommendationMonitoring,
    metadata: {
      generatedBy: 'backend-ai-progress-v1',
      memberId: member.id,
      memberName,
      goal,
      totalAssessments: assessments.length,
      totalRecentSessions: totalSessions,
      completedRecentSessions: completedSessions,
      latestAssessmentId: latestAssessment ? latestAssessment.id : null,
    },
    disclaimer:
      'Analisa ini bersifat pendamping untuk trainer dan bukan pengganti konsultasi dokter, fisioterapis, atau tenaga kesehatan profesional.',
  };
}

async function getLatestAIProgressAnalysis({ memberId, trainerId }) {
  await ensureOwnedMember(memberId, trainerId);

  return prisma.aiProgressAnalysis.findFirst({
    where: {
      memberId,
      trainerId,
    },
    orderBy: {
      generatedAt: 'desc',
    },
  });
}

async function listAIProgressAnalyses({ memberId, trainerId }) {
  await ensureOwnedMember(memberId, trainerId);

  return prisma.aiProgressAnalysis.findMany({
    where: {
      memberId,
      trainerId,
    },
    orderBy: {
      generatedAt: 'desc',
    },
  });
}

async function generateAIProgressAnalysis({ memberId, trainerId }) {
  const member = await ensureOwnedMember(memberId, trainerId);

  const [assessments, sessions] = await Promise.all([
    prisma.memberAssessment.findMany({
      where: { memberId },
      orderBy: { createdAt: 'desc' },
      take: 5,
    }),
    prisma.trainingSession.findMany({
      where: {
        memberId,
      },
      orderBy: { createdAt: 'desc' },
      take: 20,
    }),
  ]);

  const result = buildProgressResult({
    member,
    assessments,
    sessions,
  });

  return prisma.aiProgressAnalysis.create({
    data: {
      memberId,
      trainerId,
      result,
      summary: result.summary,
      trendAnalysis: result.trendAnalysis,
      bodyMetricNotes: result.bodyMetricNotes,
      trainingConsistency: result.trainingConsistency,
      riskNotes: result.riskNotes,
      recommendationFocus: result.recommendationFocus,
      recommendationMonitoring: result.recommendationMonitoring,
      status: 'GENERATED',
    },
  });
}

async function updateAIProgressAnalysis({ memberId, trainerId, analysisId, payload }) {
  await ensureOwnedMember(memberId, trainerId);

  const existing = await prisma.aiProgressAnalysis.findFirst({
    where: {
      id: analysisId,
      memberId,
      trainerId,
    },
  });

  if (!existing) {
    throw createHttpError('AI progress analysis not found.', 404);
  }

  const allowedStatus = ['GENERATED', 'REVIEWED', 'ARCHIVED'];
  const nextStatus = payload.status ? String(payload.status).toUpperCase() : undefined;

  if (nextStatus && !allowedStatus.includes(nextStatus)) {
    throw createHttpError('Invalid AI progress analysis status.', 400);
  }

  return prisma.aiProgressAnalysis.update({
    where: {
      id: analysisId,
    },
    data: {
      trainerNotes:
        payload.trainerNotes === undefined ? existing.trainerNotes : String(payload.trainerNotes || ''),
      status: nextStatus || existing.status,
    },
  });
}

module.exports = {
  getLatestAIProgressAnalysis,
  listAIProgressAnalyses,
  generateAIProgressAnalysis,
  updateAIProgressAnalysis,
};
