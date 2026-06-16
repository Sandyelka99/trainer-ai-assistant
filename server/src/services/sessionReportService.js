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
    throw createHttpError('TrainingSession Prisma delegate is not available.', 500);
  }

  return delegate;
}

function reportDelegate() {
  const delegate = prisma.sessionReport;

  if (!delegate) {
    console.error('Available Prisma delegates:', Object.keys(prisma).sort());
    throw createHttpError('SessionReport Prisma delegate is not available.', 500);
  }

  return delegate;
}

function safeJsonParse(text) {
  if (!text || typeof text !== 'string') {
    throw new Error('AI response is empty.');
  }

  const cleaned = text
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```$/i, '')
    .trim();

  try {
    return JSON.parse(cleaned);
  } catch (_) {
    const first = cleaned.indexOf('{');
    const last = cleaned.lastIndexOf('}');
    if (first >= 0 && last > first) {
      return JSON.parse(cleaned.slice(first, last + 1));
    }
    throw new Error('AI response is not valid JSON.');
  }
}

function normalizeSessionSummary(raw) {
  return {
    sessionSummary: raw.sessionSummary || '',
    performanceEvaluation: raw.performanceEvaluation || '',
    techniqueNotes: raw.techniqueNotes || '',
    riskNotes: raw.riskNotes || '',
    nextSessionRecommendation: raw.nextSessionRecommendation || '',
    homework: raw.homework || '',
    trainerNotes: raw.trainerNotes || '',
    memberFriendlyMessage: raw.memberFriendlyMessage || '',
    disclaimer:
      raw.disclaimer ||
      'Laporan ini adalah ringkasan pendamping latihan dan bukan pengganti konsultasi dokter, fisioterapis, atau tenaga kesehatan profesional.',
  };
}

function buildPrompt({ member, assessment, aiProfiling, session }) {
  return `
Anda adalah AI assistant untuk personal trainer profesional.

Tugas:
Buat ringkasan sesi latihan berdasarkan data member, assessment awal, AI Profiling awal, data sesi, dan workout log.

Batasan:
- Jangan memberi diagnosis medis.
- Jangan memberi terapi medis.
- Jangan memberi saran obat atau suplemen medis.
- Jangan membuat klaim hasil pasti.
- Jika ada keluhan cedera/nyeri, buat risk note dan saran kehati-hatian latihan.
- Bahasa utama: Indonesia.
- Output harus JSON valid saja, tanpa markdown, tanpa penjelasan tambahan.

Data Member:
${JSON.stringify(member, null, 2)}

Assessment Awal:
${JSON.stringify(assessment, null, 2)}

AI Profiling Awal:
${JSON.stringify(aiProfiling, null, 2)}

Data Sesi dan Workout Log:
${JSON.stringify(session, null, 2)}

Format JSON wajib:
{
  "sessionSummary": "Ringkasan sesi hari ini",
  "performanceEvaluation": "Evaluasi performa member",
  "techniqueNotes": "Catatan teknik gerakan",
  "riskNotes": "Catatan perhatian/risk note",
  "nextSessionRecommendation": "Rekomendasi sesi berikutnya",
  "homework": "Homework ringan untuk member",
  "trainerNotes": "Catatan khusus untuk trainer",
  "memberFriendlyMessage": "Pesan singkat yang mudah dipahami member",
  "disclaimer": "Laporan ini adalah ringkasan pendamping latihan dan bukan pengganti konsultasi dokter, fisioterapis, atau tenaga kesehatan profesional."
}
`;
}

async function callGemini(prompt) {
  const apiKey = process.env.GEMINI_API_KEY;
  const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

  if (!apiKey) {
    throw createHttpError('GEMINI_API_KEY is missing in server/.env', 500);
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      contents: [
        {
          role: 'user',
          parts: [{ text: prompt }],
        },
      ],
      generationConfig: {
        responseMimeType: 'application/json',
        temperature: 0.4,
      },
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw createHttpError(data?.error?.message || 'Gemini API request failed.', response.status);
  }

  const text = data?.candidates?.[0]?.content?.parts
    ?.map((part) => part.text || '')
    .join('')
    .trim();

  return safeJsonParse(text);
}

async function getOwnedSessionWithContext({ memberId, sessionId, trainerId }) {
  const session = await sessionDelegate().findFirst({
    where: {
      id: sessionId,
      memberId,
      member: {
        trainerId,
      },
    },
    include: {
      member: true,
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

async function getSessionReport({ memberId, sessionId, trainerId }) {
  await getOwnedSessionWithContext({ memberId, sessionId, trainerId });

  const report = await reportDelegate().findUnique({
    where: {
      sessionId,
    },
  });

  if (!report) {
    throw createHttpError('Session report not found.', 404);
  }

  return report;
}

async function generateSessionReport({ memberId, sessionId, trainerId }) {
  const session = await getOwnedSessionWithContext({ memberId, sessionId, trainerId });

  if (!session.workoutLogs || session.workoutLogs.length === 0) {
    throw createHttpError('Workout log is required before generating AI session summary.', 400);
  }

  const assessment = await prisma.memberAssessment.findUnique({
    where: {
      memberId,
    },
  });

  const aiProfiling = await prisma.aiProfiling.findFirst({
    where: {
      memberId,
    },
    orderBy: {
      createdAt: 'desc',
    },
  });

  const prompt = buildPrompt({
    member: session.member,
    assessment,
    aiProfiling,
    session,
  });

  const rawResult = await callGemini(prompt);
  const result = normalizeSessionSummary(rawResult);

  const inputSnapshot = {
    member: session.member,
    assessment,
    aiProfiling,
    session,
    generatedAt: new Date().toISOString(),
  };

  const saved = await reportDelegate().upsert({
    where: {
      sessionId,
    },
    create: {
      sessionId,
      memberId,
      result: {
        ...result,
        inputSnapshot,
      },
      aiSummary: result.sessionSummary,
      performanceNotes: result.performanceEvaluation,
      techniqueNotes: result.techniqueNotes,
      riskNotes: result.riskNotes,
      nextSessionRecommendation: result.nextSessionRecommendation,
      homework: result.homework,
      trainerNotes: result.trainerNotes,
      memberFriendlyMessage: result.memberFriendlyMessage,
      status: 'draft',
    },
    update: {
      result: {
        ...result,
        inputSnapshot,
      },
      aiSummary: result.sessionSummary,
      performanceNotes: result.performanceEvaluation,
      techniqueNotes: result.techniqueNotes,
      riskNotes: result.riskNotes,
      nextSessionRecommendation: result.nextSessionRecommendation,
      homework: result.homework,
      trainerNotes: result.trainerNotes,
      memberFriendlyMessage: result.memberFriendlyMessage,
      status: 'draft',
    },
  });

  return saved;
}

async function updateSessionReport({ memberId, sessionId, trainerId, payload }) {
  await getOwnedSessionWithContext({ memberId, sessionId, trainerId });

  const existing = await reportDelegate().findUnique({
    where: {
      sessionId,
    },
  });

  if (!existing) {
    throw createHttpError('Session report not found.', 404);
  }

  const allowed = [
    'aiSummary',
    'performanceNotes',
    'techniqueNotes',
    'riskNotes',
    'nextSessionRecommendation',
    'homework',
    'trainerNotes',
    'memberFriendlyMessage',
    'status',
  ];

  const data = {};

  for (const key of allowed) {
    if (Object.prototype.hasOwnProperty.call(payload, key)) {
      data[key] = payload[key] === undefined ? null : payload[key];
    }
  }

  return reportDelegate().update({
    where: {
      sessionId,
    },
    data,
  });
}

module.exports = {
  generateSessionReport,
  getSessionReport,
  updateSessionReport,
};
