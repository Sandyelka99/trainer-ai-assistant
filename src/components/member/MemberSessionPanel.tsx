import { useEffect, useMemo, useState } from 'react';
import SessionAiSummaryPanel from './SessionAiSummaryPanel';
import {
  createMemberSession,
  createWorkoutLog,
  listMemberSessions,
} from '../../services/sessionService';

type Props = {
  memberId: string;
};

function todayInputValue() {
  return new Date().toISOString().slice(0, 10);
}

function numberOrUndefined(value: string): number | undefined {
  const trimmed = String(value ?? '').trim();
  if (!trimmed) return undefined;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : undefined;
}

const EXERCISE_NAME_OPTIONS = [
  'Goblet Squat',
  'Bodyweight Squat',
  'Back Squat',
  'Front Squat',
  'Leg Press',
  'Romanian Deadlift',
  'Deadlift',
  'Hip Thrust',
  'Glute Bridge',
  'Lunges',
  'Step Up',
  'Leg Extension',
  'Leg Curl',
  'Calf Raise',

  'Push Up',
  'Bench Press',
  'Dumbbell Press',
  'Shoulder Press',
  'Incline Dumbbell Press',
  'Chest Press Machine',
  'Lateral Raise',
  'Triceps Pushdown',
  'Overhead Triceps Extension',

  'Lat Pulldown',
  'Seated Row',
  'Bent Over Row',
  'Dumbbell Row',
  'Face Pull',
  'Assisted Pull Up',
  'Biceps Curl',
  'Hammer Curl',
  'Rear Delt Fly',

  'Plank',
  'Side Plank',
  'Dead Bug',
  'Bird Dog',
  'Crunch',
  'Leg Raise',
  'Russian Twist',
  'Pallof Press',
  'Mountain Climber',

  'Treadmill Walk',
  'Treadmill Run',
  'Incline Walk',
  'Static Bike',
  'Elliptical',
  'Rowing Machine',
  'Jump Rope',
  'HIIT Circuit',

  'Cat Cow',
  'Hip Flexor Stretch',
  'Hamstring Stretch',
  'Thoracic Rotation',
  'Shoulder Mobility',
  'Ankle Mobility',
  'Glute Activation',
  'Band Pull Apart',

  'Kettlebell Swing',
  'Farmer Carry',
  'Battle Rope',
  'Medicine Ball Slam',
  'Sled Push',
  'Box Step Up',
  'TRX Row',
  'Wall Ball',
];

const CUSTOM_EXERCISE_VALUE = '__CUSTOM_EXERCISE__';

export default function MemberSessionPanel({ memberId }: Props) {
  const [sessions, setSessions] = useState<any[]>([]);
  const [selectedSessionId, setSelectedSessionId] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSavingSession, setIsSavingSession] = useState(false);
  const [isSavingWorkout, setIsSavingWorkout] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [dataVersion, setDataVersion] = useState(0);

  const [sessionForm, setSessionForm] = useState({
    date: todayInputValue(),
    sessionNumber: '',
    durationMinutes: '60',
    focus: 'Full Body Adaptation',
    status: 'completed',
    energyLevel: '4',
    performanceLevel: '4',
    painLevel: 'tidak ada',
    painArea: '',
    trainerNotes: '',
  });

  const [workoutForm, setWorkoutForm] = useState({
    exerciseName: 'Goblet Squat',
    category: 'Strength',
    sets: '3',
    reps: '10-12',
    load: '8',
    loadUnit: 'kg',
    duration: '',
    rpe: '6',
    techniqueNotes: '',
  });

  const selectedSession = useMemo(
    () => sessions.find((session) => session.id === selectedSessionId) || sessions[0] || null,
    [sessions, selectedSessionId]
  );

  async function loadSessions() {
    if (!memberId) return;

    setIsLoading(true);
    setErrorMessage('');

    try {
      const response = await listMemberSessions(memberId);
      const nextSessions = response.sessions || [];
      setSessions(nextSessions);

      if (nextSessions.length > 0) {
        setSelectedSessionId((current) =>
          current && nextSessions.some((session) => session.id === current)
            ? current
            : nextSessions[0].id
        );

        setSessionForm((current) => ({
          ...current,
          sessionNumber: String(nextSessions.length + 1),
        }));
      } else {
        setSelectedSessionId('');
        setSessionForm((current) => ({
          ...current,
          sessionNumber: '1',
        }));
      }
    } catch (error: any) {
      setErrorMessage(error?.message || 'Gagal memuat riwayat sesi.');
      console.error('GET sessions failed:', error);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadSessions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [memberId]);

  // SESSION_REFRESH_AFTER_AUTH_RESTORE
  useEffect(() => {
    if (!memberId) return;

    const timerOne = window.setTimeout(() => {
      loadSessions();
    }, 300);

    const timerTwo = window.setTimeout(() => {
      loadSessions();
    }, 1200);

    function handleFocus() {
      loadSessions();
    }

    function handleVisibilityChange() {
      if (document.visibilityState === 'visible') {
        loadSessions();
      }
    }

    window.addEventListener('focus', handleFocus);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.clearTimeout(timerOne);
      window.clearTimeout(timerTwo);
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [memberId]);

  function updateSessionForm(field: keyof typeof sessionForm, value: string) {
    setSessionForm((current) => ({ ...current, [field]: value }));
  }

  function updateWorkoutForm(field: keyof typeof workoutForm, value: string) {
    setWorkoutForm((current) => ({ ...current, [field]: value }));
  }

  async function handleCreateSession() {
    if (!memberId) return;

    setIsSavingSession(true);
    setErrorMessage('');
    setSuccessMessage('');

    try {
      const response = await createMemberSession(memberId, {
        date: sessionForm.date,
        sessionNumber: numberOrUndefined(sessionForm.sessionNumber),
        durationMinutes: numberOrUndefined(sessionForm.durationMinutes),
        focus: sessionForm.focus,
        status: sessionForm.status,
        energyLevel: numberOrUndefined(sessionForm.energyLevel),
        performanceLevel: numberOrUndefined(sessionForm.performanceLevel),
        painLevel: sessionForm.painLevel,
        painArea: sessionForm.painArea,
        trainerNotes: sessionForm.trainerNotes,
      });

      setSelectedSessionId(response.session.id);
      setSuccessMessage('Sesi berhasil dibuat.');
      await loadSessions();
      setDataVersion((current) => current + 1);
    } catch (error: any) {
      setErrorMessage(error?.message || 'Gagal membuat sesi.');
      console.error('CREATE session failed:', error);
    } finally {
      setIsSavingSession(false);
    }
  }

  async function handleCreateWorkout() {
    const session = selectedSession;

    if (!memberId || !session?.id) {
      setErrorMessage('Pilih sesi terlebih dahulu.');
      return;
    }

    if (!workoutForm.exerciseName.trim()) {
      setErrorMessage('Nama latihan wajib diisi.');
      return;
    }

    setIsSavingWorkout(true);
    setErrorMessage('');
    setSuccessMessage('');

    try {
      await createWorkoutLog(memberId, session.id, {
        exerciseName: workoutForm.exerciseName,
        category: workoutForm.category,
        sets: numberOrUndefined(workoutForm.sets),
        reps: workoutForm.reps,
        load: workoutForm.load,
        loadUnit: workoutForm.loadUnit,
        duration: workoutForm.duration || null,
        rpe: numberOrUndefined(workoutForm.rpe),
        techniqueNotes: workoutForm.techniqueNotes,
        order: (session.workoutLogs?.length || 0) + 1,
      });

      setSuccessMessage('Workout log berhasil ditambahkan.');
      await loadSessions();
      setDataVersion((current) => current + 1);
    } catch (error: any) {
      setErrorMessage(error?.message || 'Gagal menambahkan workout log.');
      console.error('CREATE workout failed:', error);
    } finally {
      setIsSavingWorkout(false);
    }
  }

  const inputClass =
    'w-full rounded-2xl border border-neutral-200 bg-neutral-50 px-4 py-3 text-sm font-semibold text-neutral-900 outline-none transition focus:border-emerald-400 focus:bg-white focus:ring-4 focus:ring-emerald-50';
  const labelClass =
    'mb-1.5 block text-[11px] font-extrabold uppercase tracking-wide text-neutral-500';

  return (
    <section className="space-y-5">
      <div className="rounded-3xl border border-neutral-200 bg-white p-5 shadow-sm md:p-6">
        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.22em] text-emerald-600">
              Sesi Latihan
            </p>
            <h3 className="mt-1 text-xl font-black text-neutral-950">
              Sesi Latihan & Workout Log
            </h3>
            <p className="mt-1 max-w-2xl text-sm font-semibold leading-relaxed text-neutral-500">
              Data sesi dan log latihan tersimpan otomatis di sistem. Data akan tetap ada setelah refresh
              dan logout-login.
            </p>
          </div>

          <button
            type="button"
            onClick={loadSessions}
            disabled={isLoading}
            className="rounded-2xl border border-neutral-200 bg-white px-4 py-3 text-sm font-black text-neutral-700 transition hover:bg-neutral-50 disabled:opacity-50"
          >
            {isLoading ? 'Memuat...' : 'Refresh Sesi'}
          </button>
        </div>

        <div className="mt-4 min-h-[20px] text-sm font-bold">
          {successMessage && <span className="text-emerald-600">{successMessage}</span>}
          {errorMessage && <span className="text-red-600">{errorMessage}</span>}
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-3xl border border-neutral-200 bg-white p-5 shadow-sm">
          <h4 className="text-base font-black text-neutral-950">Buat Sesi Baru</h4>

          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <label>
              <span className={labelClass}>Tanggal</span>
              <input
                type="date"
                className={inputClass}
                value={sessionForm.date}
                onChange={(event) => updateSessionForm('date', event.target.value)}
              />
            </label>

            <label>
              <span className={labelClass}>Sesi Ke</span>
              <input
                type="number"
                className={inputClass}
                value={sessionForm.sessionNumber}
                onChange={(event) => updateSessionForm('sessionNumber', event.target.value)}
              />
            </label>

            <label>
              <span className={labelClass}>Durasi Menit</span>
              <input
                type="number"
                className={inputClass}
                value={sessionForm.durationMinutes}
                onChange={(event) => updateSessionForm('durationMinutes', event.target.value)}
              />
            </label>

            <label>
              <span className={labelClass}>Status</span>
              <select
                className={inputClass}
                value={sessionForm.status}
                onChange={(event) => updateSessionForm('status', event.target.value)}
              >
                <option value="planned">Planned</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
                <option value="no_show">No Show</option>
              </select>
            </label>

            <label className="md:col-span-2">
              <span className={labelClass}>Fokus Sesi</span>
              <input
                type="text"
                className={inputClass}
                value={sessionForm.focus}
                onChange={(event) => updateSessionForm('focus', event.target.value)}
              />
            </label>

            <label>
              <span className={labelClass}>Energi 1-5</span>
              <input
                type="number"
                className={inputClass}
                min="1"
                max="5"
                value={sessionForm.energyLevel}
                onChange={(event) => updateSessionForm('energyLevel', event.target.value)}
              />
            </label>

            <label>
              <span className={labelClass}>Performa 1-5</span>
              <input
                type="number"
                className={inputClass}
                min="1"
                max="5"
                value={sessionForm.performanceLevel}
                onChange={(event) => updateSessionForm('performanceLevel', event.target.value)}
              />
            </label>

            <label>
              <span className={labelClass}>Keluhan Nyeri</span>
              <input
                type="text"
                className={inputClass}
                value={sessionForm.painLevel}
                onChange={(event) => updateSessionForm('painLevel', event.target.value)}
              />
            </label>

            <label>
              <span className={labelClass}>Area Nyeri</span>
              <input
                type="text"
                className={inputClass}
                value={sessionForm.painArea}
                onChange={(event) => updateSessionForm('painArea', event.target.value)}
              />
            </label>

            <label className="md:col-span-2">
              <span className={labelClass}>Catatan Trainer</span>
              <textarea
                className={`${inputClass} min-h-[88px]`}
                value={sessionForm.trainerNotes}
                onChange={(event) => updateSessionForm('trainerNotes', event.target.value)}
              />
            </label>
          </div>

          <button
            type="button"
            onClick={handleCreateSession}
            disabled={isSavingSession}
            className="mt-4 rounded-2xl bg-emerald-500 px-5 py-3 text-sm font-black text-neutral-950 transition hover:bg-emerald-400 disabled:cursor-wait disabled:opacity-60"
          >
            {isSavingSession ? 'Menyimpan...' : 'Simpan Sesi'}
          </button>
        </div>

        <div className="rounded-3xl border border-neutral-200 bg-white p-5 shadow-sm">
          <h4 className="text-base font-black text-neutral-950">Tambah Workout Log</h4>

          <label className="mt-4 block">
            <span className={labelClass}>Pilih Sesi</span>
            <select
              className={inputClass}
              value={selectedSession?.id || ''}
              onChange={(event) => setSelectedSessionId(event.target.value)}
            >
              {sessions.map((session) => (
                <option key={session.id} value={session.id}>
                  Sesi {session.sessionNumber || '-'} — {session.focus || 'Tanpa fokus'}
                </option>
              ))}
            </select>
          </label>

          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <label className="md:col-span-2">
              <span className={labelClass}>Nama Latihan</span>
              <select
                value={EXERCISE_NAME_OPTIONS.includes(workoutForm.exerciseName) ? workoutForm.exerciseName : workoutForm.exerciseName ? CUSTOM_EXERCISE_VALUE : ''}
                onChange={(event) => {
                  const selectedExercise = event.target.value;
                  updateWorkoutForm('exerciseName', selectedExercise === CUSTOM_EXERCISE_VALUE ? '' : selectedExercise);
                }}
                className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-3 text-sm font-semibold text-neutral-900 outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
              >
                <option value="" disabled>Pilih nama latihan</option>
                {EXERCISE_NAME_OPTIONS.map((exerciseOption) => (
                  <option key={exerciseOption} value={exerciseOption}>
                    {exerciseOption}
                  </option>
                ))}
                <option value={CUSTOM_EXERCISE_VALUE}>Lainnya / Custom</option>
              </select>
              {(!EXERCISE_NAME_OPTIONS.includes(workoutForm.exerciseName) && workoutForm.exerciseName !== '') || workoutForm.exerciseName === '' ? (
                <input
                  type="text"
                  value={workoutForm.exerciseName}
                  onChange={(event) => updateWorkoutForm('exerciseName', event.target.value)}
                  placeholder="Tulis nama latihan custom"
                  className="mt-2 w-full rounded-xl border border-dashed border-neutral-300 bg-white px-4 py-3 text-sm font-semibold text-neutral-900 outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
                />
              ) : null}
            </label>

            <label>
              <span className={labelClass}>Kategori</span>
              <select
                className={inputClass}
                value={workoutForm.category}
                onChange={(event) => updateWorkoutForm('category', event.target.value)}
              >
                <option value="Warm Up">Warm Up</option>
                <option value="Strength">Strength</option>
                <option value="Cardio">Cardio</option>
                <option value="Core">Core</option>
                <option value="Mobility">Mobility</option>
                <option value="Cooldown">Cooldown</option>
              </select>
            </label>

            <label>
              <span className={labelClass}>Set</span>
              <input
                type="number"
                className={inputClass}
                value={workoutForm.sets}
                onChange={(event) => updateWorkoutForm('sets', event.target.value)}
              />
            </label>

            <label>
              <span className={labelClass}>Reps</span>
              <input
                className={inputClass}
                value={workoutForm.reps}
                onChange={(event) => updateWorkoutForm('reps', event.target.value)}
              />
            </label>

            <label>
              <span className={labelClass}>Beban</span>
              <input
                className={inputClass}
                value={workoutForm.load}
                onChange={(event) => updateWorkoutForm('load', event.target.value)}
              />
            </label>

            <label>
              <span className={labelClass}>Satuan Beban</span>
              <select
                className={inputClass}
                value={workoutForm.loadUnit}
                onChange={(event) => updateWorkoutForm('loadUnit', event.target.value)}
              >
                <option value="kg">kg</option>
                <option value="bodyweight">bodyweight</option>
                <option value="assisted">assisted</option>
              </select>
            </label>

            <label>
              <span className={labelClass}>RPE</span>
              <input
                type="number"
                min="1"
                max="10"
                className={inputClass}
                value={workoutForm.rpe}
                onChange={(event) => updateWorkoutForm('rpe', event.target.value)}
              />
            </label>

            <label className="md:col-span-2">
              <span className={labelClass}>Catatan Teknik</span>
              <textarea
                className={`${inputClass} min-h-[88px]`}
                value={workoutForm.techniqueNotes}
                onChange={(event) => updateWorkoutForm('techniqueNotes', event.target.value)}
              />
            </label>
          </div>

          <button
            type="button"
            onClick={handleCreateWorkout}
            disabled={isSavingWorkout || !selectedSession}
            className="mt-4 rounded-2xl bg-neutral-950 px-5 py-3 text-sm font-black text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSavingWorkout ? 'Menyimpan...' : 'Tambah Workout'}
          </button>
        </div>
      </div>

      {selectedSession && (
        <SessionAiSummaryPanel
          memberId={memberId}
          sessionId={selectedSession.id}
          dataVersion={dataVersion}
        />
      )}

      <div className="rounded-3xl border border-neutral-200 bg-white p-5 shadow-sm">
        <h4 className="text-base font-black text-neutral-950">
          Riwayat Sesi Latihan ({sessions.length})
        </h4>

        {sessions.length === 0 ? (
          <p className="mt-4 rounded-2xl bg-neutral-50 p-5 text-sm font-bold text-neutral-500">
            Belum ada sesi latihan yang tersimpan.
          </p>
        ) : (
          <div className="mt-4 space-y-4">
            {sessions.map((session) => (
              <div key={session.id} className="rounded-2xl border border-neutral-200 p-4">
                <div className="flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
                  <div>
                    <p className="text-xs font-black uppercase tracking-wide text-neutral-400">
                      Sesi {session.sessionNumber || '-'} • {session.status || 'planned'}
                    </p>
                    <h5 className="mt-1 text-base font-black text-neutral-950">
                      {session.focus || 'Tanpa fokus'}
                    </h5>
                    <p className="mt-1 text-sm font-semibold text-neutral-500">
                      Durasi {session.durationMinutes || '-'} menit • Energi{' '}
                      {session.energyLevel || '-'} • Performa {session.performanceLevel || '-'}
                    </p>
                    {session.trainerNotes && (
                      <p className="mt-2 text-sm font-semibold text-neutral-600">
                        {session.trainerNotes}
                      </p>
                    )}
                  </div>

                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-black text-emerald-700">
                    {session.workoutLogs?.length || 0} latihan
                  </span>
                </div>

                {session.workoutLogs?.length > 0 && (
                  <div className="mt-4 grid gap-2 md:grid-cols-2">
                    {session.workoutLogs.map((workout: any) => (
                      <div key={workout.id} className="rounded-xl bg-neutral-50 p-3">
                        <p className="text-sm font-black text-neutral-900">
                          {workout.exerciseName}
                        </p>
                        <p className="mt-1 text-xs font-bold text-neutral-500">
                          {workout.category || '-'} • {workout.sets || '-'} set •{' '}
                          {workout.reps || '-'} reps • {workout.load || '-'}{' '}
                          {workout.loadUnit || ''}
                        </p>
                        {workout.techniqueNotes && (
                          <p className="mt-1 text-xs font-semibold text-neutral-500">
                            {workout.techniqueNotes}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
