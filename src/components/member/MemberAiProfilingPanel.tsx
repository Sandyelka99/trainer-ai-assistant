import { useEffect, useMemo, useState } from 'react';
import { generateAiProfiling, getLatestAiProfiling } from '../../services/aiProfilingService';

type Props = {
  memberId: string;
};

function asArray(value: unknown): any[] {
  return Array.isArray(value) ? value : [];
}

function riskBadgeClass(riskLevel?: string) {
  const level = String(riskLevel || '').toLowerCase();

  if (level === 'high') {
    return 'bg-red-50 text-red-700 border-red-200';
  }

  if (level === 'medium') {
    return 'bg-amber-50 text-amber-700 border-amber-200';
  }

  return 'bg-emerald-50 text-emerald-700 border-emerald-200';
}

export default function MemberAiProfilingPanel({ memberId }: Props) {
  const [aiProfiling, setAiProfiling] = useState<any | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const result = aiProfiling?.result || {};

  const riskFlags = useMemo(() => asArray(result.riskFlags), [result.riskFlags]);
  const trainingFocus = useMemo(() => asArray(result.trainingFocus), [result.trainingFocus]);
  const recommendedExercises = useMemo(
    () => asArray(result.recommendedExercises),
    [result.recommendedExercises]
  );
  const avoidExercises = useMemo(() => asArray(result.avoidExercises), [result.avoidExercises]);
  const progressParameters = useMemo(
    () => asArray(result.progressParameters),
    [result.progressParameters]
  );
  const weeklyStructure = useMemo(
    () => asArray(result.recommendedProgram4Weeks?.weeklyStructure),
    [result.recommendedProgram4Weeks]
  );

  async function loadLatest() {
    if (!memberId) return;

    setIsLoading(true);
    setErrorMessage('');

    try {
      const response = await getLatestAiProfiling(memberId);
      setAiProfiling(response.aiProfiling || null);
    } catch (error: any) {
      const message = error?.message || String(error);

      if (message.includes('AI profiling not found') || message.includes('404')) {
        setAiProfiling(null);
      } else {
        setErrorMessage('Gagal mengambil AI Profiling dari backend.');
        console.error('GET latest AI Profiling failed:', error);
      }
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadLatest();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [memberId]);

  async function handleGenerate() {
    if (!memberId) {
      setErrorMessage('Member tidak ditemukan.');
      return;
    }

    setIsGenerating(true);
    setErrorMessage('');
    setSuccessMessage('');

    try {
      const response = await generateAiProfiling(memberId);
      setAiProfiling(response.aiProfiling || null);
      setSuccessMessage('AI Profiling berhasil dibuat.');
    } catch (error: any) {
      setErrorMessage(error?.message || 'Gagal generate AI Profiling.');
      console.error('Generate AI Profiling failed:', error);
    } finally {
      setIsGenerating(false);
    }
  }

  return (
    <section className="space-y-5">
      <div className="rounded-3xl border border-neutral-200 bg-white p-5 shadow-sm md:p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.22em] text-emerald-600">
              AI Profiling
            </p>
            <h3 className="mt-1 text-xl font-black text-neutral-950">
              Profiling Awal Berbasis Assessment
            </h3>
            <p className="mt-1 max-w-2xl text-sm font-semibold leading-relaxed text-neutral-500">
              AI membaca data member dan assessment untuk membuat ringkasan kondisi awal, risk flag,
              fokus latihan, dan rekomendasi program adaptasi awal.
            </p>
          </div>

          <button
            type="button"
            onClick={handleGenerate}
            disabled={isGenerating}
            className="rounded-2xl bg-neutral-950 px-5 py-3 text-sm font-black text-white shadow-sm transition hover:bg-neutral-800 disabled:cursor-wait disabled:opacity-60"
          >
            {isGenerating ? 'Generate AI...' : aiProfiling ? 'Generate Ulang' : 'Generate AI Profiling'}
          </button>
        </div>

        <div className="mt-4 min-h-[20px] text-sm font-bold">
          {isLoading && <span className="text-neutral-500">Mengambil AI Profiling...</span>}
          {successMessage && <span className="text-emerald-600">{successMessage}</span>}
          {errorMessage && <span className="text-red-600">{errorMessage}</span>}
        </div>
      </div>

      {!isLoading && !aiProfiling && (
        <div className="rounded-3xl border border-dashed border-neutral-300 bg-neutral-50 p-8 text-center">
          <h4 className="text-lg font-black text-neutral-900">Belum ada AI Profiling</h4>
          <p className="mx-auto mt-2 max-w-xl text-sm font-semibold leading-relaxed text-neutral-500">
            Pastikan assessment sudah terisi, lalu klik Generate AI Profiling untuk membuat
            rekomendasi awal.
          </p>
        </div>
      )}

      {aiProfiling && (
        <div className="space-y-5">
          <div className="rounded-3xl border border-neutral-200 bg-white p-5 shadow-sm md:p-6">
            <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.22em] text-neutral-400">
                  Ringkasan Kondisi Awal
                </p>
                <h4 className="mt-1 text-lg font-black text-neutral-950">
                  {result.summary || aiProfiling.summary || 'Ringkasan belum tersedia'}
                </h4>
              </div>

              <span
                className={`w-fit rounded-full border px-3 py-1 text-xs font-black uppercase ${riskBadgeClass(
                  result.riskLevel || aiProfiling.riskLevel
                )}`}
              >
                Risk: {result.riskLevel || aiProfiling.riskLevel || 'medium'}
              </span>
            </div>

            {result.goalInterpretation && (
              <p className="mt-4 rounded-2xl bg-neutral-50 p-4 text-sm font-semibold leading-relaxed text-neutral-600">
                {result.goalInterpretation}
              </p>
            )}
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            <div className="rounded-3xl border border-neutral-200 bg-white p-5 shadow-sm">
              <h4 className="text-base font-black text-neutral-950">Risk Flag</h4>
              <div className="mt-3 space-y-2">
                {riskFlags.length > 0 ? (
                  riskFlags.map((item, index) => (
                    <p key={index} className="rounded-2xl bg-red-50 p-3 text-sm font-bold text-red-700">
                      {item}
                    </p>
                  ))
                ) : (
                  <p className="text-sm font-semibold text-neutral-400">Tidak ada risk flag khusus.</p>
                )}
              </div>
            </div>

            <div className="rounded-3xl border border-neutral-200 bg-white p-5 shadow-sm">
              <h4 className="text-base font-black text-neutral-950">Fokus Latihan</h4>
              <div className="mt-3 space-y-2">
                {trainingFocus.length > 0 ? (
                  trainingFocus.map((item, index) => (
                    <p
                      key={index}
                      className="rounded-2xl bg-emerald-50 p-3 text-sm font-bold text-emerald-700"
                    >
                      {item}
                    </p>
                  ))
                ) : (
                  <p className="text-sm font-semibold text-neutral-400">Belum ada fokus latihan.</p>
                )}
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-neutral-200 bg-white p-5 shadow-sm">
            <h4 className="text-base font-black text-neutral-950">Program 4 Minggu Awal</h4>
            <p className="mt-1 text-sm font-semibold text-neutral-500">
              {result.recommendedProgram4Weeks?.phaseGoal || 'Program awal belum tersedia.'}
            </p>

            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {weeklyStructure.map((week, index) => (
                <div key={index} className="rounded-2xl border border-neutral-200 bg-neutral-50 p-4">
                  <p className="text-xs font-black uppercase tracking-wide text-neutral-400">
                    Minggu {week.week || index + 1}
                  </p>
                  <h5 className="mt-1 text-sm font-black text-neutral-900">
                    {week.focus || 'Fokus belum tersedia'}
                  </h5>
                  <p className="mt-2 text-sm font-semibold leading-relaxed text-neutral-500">
                    {week.notes || '-'}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-neutral-200 bg-white p-5 shadow-sm">
            <h4 className="text-base font-black text-neutral-950">Rekomendasi Latihan</h4>
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {recommendedExercises.map((exercise, index) => (
                <div key={index} className="rounded-2xl border border-neutral-200 p-4">
                  <p className="text-xs font-black uppercase tracking-wide text-neutral-400">
                    {exercise.category || 'Exercise'}
                  </p>
                  <h5 className="mt-1 text-sm font-black text-neutral-950">
                    {exercise.name || 'Latihan'}
                  </h5>
                  <p className="mt-1 text-sm font-semibold text-neutral-500">
                    {exercise.sets ? `${exercise.sets} set` : ''}{' '}
                    {exercise.reps ? `• ${exercise.reps}` : ''}{' '}
                    {exercise.intensity ? `• ${exercise.intensity}` : ''}
                  </p>
                  {exercise.notes && (
                    <p className="mt-2 text-sm font-semibold leading-relaxed text-neutral-500">
                      {exercise.notes}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            <div className="rounded-3xl border border-neutral-200 bg-white p-5 shadow-sm">
              <h4 className="text-base font-black text-neutral-950">Latihan Dihindari</h4>
              <div className="mt-3 space-y-2">
                {avoidExercises.length > 0 ? (
                  avoidExercises.map((item, index) => (
                    <div key={index} className="rounded-2xl bg-amber-50 p-3">
                      <p className="text-sm font-black text-amber-800">{item.name || 'Latihan'}</p>
                      <p className="mt-1 text-sm font-semibold text-amber-700">
                        {item.reason || '-'}
                      </p>
                    </div>
                  ))
                ) : (
                  <p className="text-sm font-semibold text-neutral-400">Tidak ada daftar khusus.</p>
                )}
              </div>
            </div>

            <div className="rounded-3xl border border-neutral-200 bg-white p-5 shadow-sm">
              <h4 className="text-base font-black text-neutral-950">Parameter Progress</h4>
              <div className="mt-3 flex flex-wrap gap-2">
                {progressParameters.length > 0 ? (
                  progressParameters.map((item, index) => (
                    <span
                      key={index}
                      className="rounded-full bg-neutral-100 px-3 py-1 text-xs font-black text-neutral-600"
                    >
                      {item}
                    </span>
                  ))
                ) : (
                  <p className="text-sm font-semibold text-neutral-400">Belum ada parameter.</p>
                )}
              </div>
            </div>
          </div>

          {(result.trainerNotes || result.memberFriendlyNotes || result.disclaimer) && (
            <div className="rounded-3xl border border-neutral-200 bg-white p-5 shadow-sm">
              <h4 className="text-base font-black text-neutral-950">Catatan AI</h4>
              {result.trainerNotes && (
                <p className="mt-3 rounded-2xl bg-neutral-50 p-4 text-sm font-semibold leading-relaxed text-neutral-600">
                  <strong>Untuk Trainer:</strong> {result.trainerNotes}
                </p>
              )}
              {result.memberFriendlyNotes && (
                <p className="mt-3 rounded-2xl bg-emerald-50 p-4 text-sm font-semibold leading-relaxed text-emerald-800">
                  <strong>Untuk Member:</strong> {result.memberFriendlyNotes}
                </p>
              )}
              {result.disclaimer && (
                <p className="mt-3 text-xs font-semibold leading-relaxed text-neutral-400">
                  {result.disclaimer}
                </p>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
