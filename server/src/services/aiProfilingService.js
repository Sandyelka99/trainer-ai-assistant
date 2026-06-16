const prisma = require('../lib/prisma');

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

function normalizeProfilingResult(raw) {
  return {
    summary: raw.summary || '',
    goalInterpretation: raw.goalInterpretation || '',
    riskLevel: raw.riskLevel || 'medium',
    riskFlags: Array.isArray(raw.riskFlags) ? raw.riskFlags : [],
    trainingFocus: Array.isArray(raw.trainingFocus) ? raw.trainingFocus : [],
    recommendedProgram4Weeks: raw.recommendedProgram4Weeks || {
      frequencyPerWeek: null,
      phaseGoal: '',
      weeklyStructure: [],
    },
    recommendedExercises: Array.isArray(raw.recommendedExercises) ? raw.recommendedExercises : [],
    avoidExercises: Array.isArray(raw.avoidExercises) ? raw.avoidExercises : [],
    progressParameters: Array.isArray(raw.progressParameters) ? raw.progressParameters : [],
    trainerNotes: raw.trainerNotes || '',
    memberFriendlyNotes: raw.memberFriendlyNotes || '',
    disclaimer:
      raw.disclaimer ||
      'Rekomendasi ini bersifat pendamping untuk trainer dan bukan pengganti konsultasi dokter, fisioterapis, atau tenaga kesehatan profesional.',
  };
}

function buildPrompt({ member, assessment }) {
  return `
Anda adalah AI assistant untuk personal trainer profesional.

Tugas:
Buat AI Profiling awal untuk member berdasarkan data member dan assessment.

Batasan:
- Jangan memberi diagnosis medis.
- Jangan memberi terapi medis.
- Jangan memberi saran obat atau suplemen medis.
- Jangan membuat klaim hasil pasti.
- Jika ada keluhan cedera/nyeri, beri risk flag dan rekomendasi kehati-hatian latihan.
- Output harus JSON valid saja, tanpa markdown, tanpa penjelasan tambahan.

Data Member:
${JSON.stringify(member, null, 2)}

Data Assessment:
${JSON.stringify(assessment, null, 2)}

Format JSON wajib:
{
  "summary": "Ringkasan kondisi awal member",
  "goalInterpretation": "Interpretasi goal member",
  "riskLevel": "low | medium | high",
  "riskFlags": ["Catatan risiko"],
  "trainingFocus": ["Fokus latihan"],
  "recommendedProgram4Weeks": {
    "frequencyPerWeek": 3,
    "phaseGoal": "Tujuan fase awal",
    "weeklyStructure": [
      {
        "week": 1,
        "focus": "Fokus minggu",
        "notes": "Catatan pendek"
      }
    ]
  },
  "recommendedExercises": [
    {
      "name": "Nama latihan",
      "category": "Warm Up | Strength | Cardio | Core | Mobility | Cooldown",
      "sets": 3,
      "reps": "10-12",
      "intensity": "Ringan | Ringan-sedang | Sedang",
      "notes": "Catatan teknik"
    }
  ],
  "avoidExercises": [
    {
      "name": "Nama latihan",
      "reason": "Alasan dihindari"
    }
  ],
  "progressParameters": ["Parameter progress"],
  "trainerNotes": "Catatan khusus untuk trainer",
  "memberFriendlyNotes": "Catatan yang mudah dipahami member",
  "disclaimer": "Rekomendasi ini bersifat pendamping untuk trainer dan bukan pengganti konsultasi dokter, fisioterapis, atau tenaga kesehatan profesional."
}
`;
}

async function callGemini(prompt) {
  const apiKey = process.env.GEMINI_API_KEY;
  const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is missing in server/.env');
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
    throw new Error(data?.error?.message || 'Gemini API request failed.');
  }

  const text = data?.candidates?.[0]?.content?.parts
    ?.map((part) => part.text || '')
    .join('')
    .trim();

  return safeJsonParse(text);
}

async function getOwnedMemberWithAssessment(memberId, trainerId) {
  const member = await prisma.member.findFirst({
    where: {
      id: memberId,
      trainerId,
    },
  });

  if (!member) {
    const error = new Error('Member not found.');
    error.statusCode = 404;
    throw error;
  }

  const assessment = await prisma.memberAssessment.findUnique({
    where: {
      memberId,
    },
  });

  if (!assessment) {
    const error = new Error('Assessment is required before AI Profiling.');
    error.statusCode = 400;
    throw error;
  }

  return { member, assessment };
}

async function generateAiProfiling({ memberId, trainerId }) {
  const { member, assessment } = await getOwnedMemberWithAssessment(memberId, trainerId);

  const inputSnapshot = {
    member,
    assessment,
    generatedAt: new Date().toISOString(),
  };

  const prompt = buildPrompt({ member, assessment });
  const rawResult = await callGemini(prompt);
  const result = normalizeProfilingResult(rawResult);

  const saved = await prisma.aiProfiling.create({
    data: {
      memberId,
      inputSnapshot,
      result,
      summary: result.summary,
      riskLevel: result.riskLevel,
    },
  });

  return saved;
}

async function getLatestAiProfiling({ memberId, trainerId }) {
  await getOwnedMemberWithAssessment(memberId, trainerId);

  const profiling = await prisma.aiProfiling.findFirst({
    where: {
      memberId,
    },
    orderBy: {
      createdAt: 'desc',
    },
  });

  if (!profiling) {
    const error = new Error('AI profiling not found.');
    error.statusCode = 404;
    throw error;
  }

  return profiling;
}

async function listAiProfilings({ memberId, trainerId }) {
  await getOwnedMemberWithAssessment(memberId, trainerId);

  return prisma.aiProfiling.findMany({
    where: {
      memberId,
    },
    orderBy: {
      createdAt: 'desc',
    },
  });
}

module.exports = {
  generateAiProfiling,
  getLatestAiProfiling,
  listAiProfilings,
};
