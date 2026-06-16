import { useEffect, useMemo, useState } from 'react';
import { getAssessment, saveAssessment, updateAssessment } from '../../services/assessmentService';

type Props = {
  memberId: string;
};

type SectionKey = 'body' | 'goal' | 'activity' | 'health' | 'preference';

type AssessmentFormState = {
  currentWeightKg: string;
  waistCm: string;
  hipCm: string;
  armCm: string;
  thighCm: string;
  chestCm: string;
  dailyActivity: string;
  gymExperience: string;
  previousPersonalTrainer: string;
  trainingFrequencyPerWeek: string;
  injuryHistory: string;
  backPain: string;
  kneePain: string;
  jointPain: string;
  medicalNotes: string;
  movementLimitations: string;
  likedExercises: string;
  dislikedExercises: string;
  availableEquipment: string;
  trainerNotes: string;
};

const emptyForm: AssessmentFormState = {
  currentWeightKg: '',
  waistCm: '',
  hipCm: '',
  armCm: '',
  thighCm: '',
  chestCm: '',
  dailyActivity: '',
  gymExperience: '',
  previousPersonalTrainer: '',
  trainingFrequencyPerWeek: '',
  injuryHistory: '',
  backPain: '',
  kneePain: '',
  jointPain: '',
  medicalNotes: '',
  movementLimitations: '',
  likedExercises: '',
  dislikedExercises: '',
  availableEquipment: '',
  trainerNotes: '',
};

const sections: Array<{
  key: SectionKey;
  code: string;
  title: string;
  subtitle: string;
}> = [
  { key: 'body', code: 'A', title: 'Data Tubuh', subtitle: 'Antropometri & Ukuran' },
  { key: 'goal', code: 'B', title: 'Parameter Awal', subtitle: 'Metrik Dasar Klien' },
  { key: 'activity', code: 'C', title: 'Aktivitas & Riwayat', subtitle: 'Latar Belakang Olahraga' },
  { key: 'health', code: 'D', title: 'Kesehatan & Batasan', subtitle: 'Cedera & Keluhan Sendi' },
  { key: 'preference', code: 'E', title: 'Preferensi Latihan', subtitle: 'Saran & Ketertarikan' },
];

const dailyActivityOptions = [
  'Banyak duduk',
  'Aktif ringan',
  'Aktif sedang',
  'Sangat aktif',
];

const gymExperienceOptions = [
  'Pemula',
  'Pernah gym',
  'Rutin gym',
  'Intermediate',
  'Advanced',
];

const previousPersonalTrainerOptions = [
  'Belum pernah',
  'Pernah',
  'Pernah beberapa bulan',
  'Sedang menggunakan personal trainer',
];

const trainingFrequencyOptions = ['1', '2', '3', '4', '5', '6', '7'];

const injuryHistoryOptions = [
  'Tidak ada cedera serius',
  'Cedera ringan',
  'Cedera lutut',
  'Cedera punggung',
  'Cedera bahu',
  'Pasca operasi',
  'Lainnya',
];

const backPainOptions = [
  'Tidak ada',
  'Kadang pegal punggung bawah',
  'Nyeri ringan',
  'Nyeri sedang',
  'Nyeri berat',
  'Perlu rujukan profesional',
];

const kneePainOptions = [
  'Tidak ada',
  'Kadang bunyi tanpa nyeri',
  'Nyeri ringan',
  'Nyeri sedang',
  'Nyeri berat',
  'Perlu rujukan profesional',
];

const jointPainOptions = [
  'Tidak ada',
  'Bahu',
  'Pergelangan tangan',
  'Pinggul',
  'Pergelangan kaki',
  'Nyeri beberapa sendi',
  'Perlu rujukan profesional',
];

const availableEquipmentOptions = [
  'Gym lengkap',
  'Home gym',
  'Dumbbell only',
  'Resistance band',
  'Bodyweight only',
  'Outdoor / tanpa alat',
];

function toFormValue(value: unknown): string {
  if (value === null || value === undefined) return '';
  return String(value);
}

function toNumberOrUndefined(value: string): number | undefined {
  const trimmed = String(value ?? '').trim();
  if (!trimmed) return undefined;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : undefined;
}

function toTextOrUndefined(value: string): string | undefined {
  const trimmed = String(value ?? '').trim();
  return trimmed ? trimmed : undefined;
}

function mapAssessmentToForm(assessment: any): AssessmentFormState {
  return {
    currentWeightKg: toFormValue(assessment?.currentWeightKg),
    waistCm: toFormValue(assessment?.waistCm),
    hipCm: toFormValue(assessment?.hipCm),
    armCm: toFormValue(assessment?.armCm),
    thighCm: toFormValue(assessment?.thighCm),
    chestCm: toFormValue(assessment?.chestCm),
    dailyActivity: toFormValue(assessment?.dailyActivity),
    gymExperience: toFormValue(assessment?.gymExperience),
    previousPersonalTrainer: toFormValue(assessment?.previousPersonalTrainer),
    trainingFrequencyPerWeek: toFormValue(assessment?.trainingFrequencyPerWeek),
    injuryHistory: toFormValue(assessment?.injuryHistory),
    backPain: toFormValue(assessment?.backPain),
    kneePain: toFormValue(assessment?.kneePain),
    jointPain: toFormValue(assessment?.jointPain),
    medicalNotes: toFormValue(assessment?.medicalNotes),
    movementLimitations: toFormValue(assessment?.movementLimitations),
    likedExercises: toFormValue(assessment?.likedExercises),
    dislikedExercises: toFormValue(assessment?.dislikedExercises),
    availableEquipment: toFormValue(assessment?.availableEquipment),
    trainerNotes: toFormValue(assessment?.trainerNotes),
  };
}

function buildPayload(form: AssessmentFormState) {
  return {
    currentWeightKg: toNumberOrUndefined(form.currentWeightKg),
    waistCm: toNumberOrUndefined(form.waistCm),
    hipCm: toNumberOrUndefined(form.hipCm),
    armCm: toNumberOrUndefined(form.armCm),
    thighCm: toNumberOrUndefined(form.thighCm),
    chestCm: toNumberOrUndefined(form.chestCm),
    dailyActivity: toTextOrUndefined(form.dailyActivity),
    gymExperience: toTextOrUndefined(form.gymExperience),
    previousPersonalTrainer: toTextOrUndefined(form.previousPersonalTrainer),
    trainingFrequencyPerWeek: toNumberOrUndefined(form.trainingFrequencyPerWeek),
    injuryHistory: toTextOrUndefined(form.injuryHistory),
    backPain: toTextOrUndefined(form.backPain),
    kneePain: toTextOrUndefined(form.kneePain),
    jointPain: toTextOrUndefined(form.jointPain),
    medicalNotes: toTextOrUndefined(form.medicalNotes),
    movementLimitations: toTextOrUndefined(form.movementLimitations),
    likedExercises: toTextOrUndefined(form.likedExercises),
    dislikedExercises: toTextOrUndefined(form.dislikedExercises),
    availableEquipment: toTextOrUndefined(form.availableEquipment),
    trainerNotes: toTextOrUndefined(form.trainerNotes),
  };
}

function SelectField({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
}) {
  const hasLegacyValue = value && !options.includes(value);

  return (
    <label>
      <span className="mb-1.5 block text-[11px] font-extrabold uppercase tracking-wide text-neutral-500">
        {label}
      </span>
      <select
        className="w-full rounded-2xl border border-neutral-200 bg-neutral-50 px-4 py-3 text-sm font-semibold text-neutral-900 outline-none transition focus:border-emerald-400 focus:bg-white focus:ring-4 focus:ring-emerald-50"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        <option value="">Pilih...</option>
        {hasLegacyValue && <option value={value}>{value}</option>}
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  );
}

export default function MemberAssessmentPanel({ memberId }: Props) {
  const [activeSection, setActiveSection] = useState<SectionKey>('body');
  const [form, setForm] = useState<AssessmentFormState>(emptyForm);
  const [assessmentExists, setAssessmentExists] = useState(false);
  const [assessmentId, setAssessmentId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const activeIndex = useMemo(
    () => sections.findIndex((section) => section.key === activeSection),
    [activeSection]
  );

  async function loadAssessment() {
    if (!memberId) return;

    setIsLoading(true);
    setErrorMessage('');

    try {
      const response = await getAssessment(memberId);
      const assessment = response?.assessment;

      if (assessment) {
        setForm(mapAssessmentToForm(assessment));
        setAssessmentExists(true);
        setAssessmentId(assessment.id || null);
      } else {
        setForm(emptyForm);
        setAssessmentExists(false);
        setAssessmentId(null);
      }
    } catch (error: any) {
      const message = error?.message || String(error);

      if (message.includes('Assessment not found') || message.includes('404')) {
        setForm(emptyForm);
        setAssessmentExists(false);
        setAssessmentId(null);
      } else {
        setErrorMessage('Gagal mengambil data assessment dari backend.');
        console.error('GET assessment failed:', error);
      }
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadAssessment();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [memberId]);

  function updateField(field: keyof AssessmentFormState, value: string) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function goPrevious() {
    const previousIndex = Math.max(0, activeIndex - 1);
    setActiveSection(sections[previousIndex].key);
  }

  function goNext() {
    const nextIndex = Math.min(sections.length - 1, activeIndex + 1);
    setActiveSection(sections[nextIndex].key);
  }

  async function handleSave() {
    if (!memberId) {
      setErrorMessage('Member tidak ditemukan.');
      return;
    }

    setIsSaving(true);
    setErrorMessage('');
    setSuccessMessage('');

    try {
      const payload = buildPayload(form);

      if (assessmentExists || assessmentId) {
        await updateAssessment(memberId, payload);
      } else {
        await saveAssessment(memberId, payload);
      }

      await loadAssessment();
      setSuccessMessage('Assessment berhasil disimpan.');
    } catch (error) {
      setErrorMessage('Gagal menyimpan assessment.');
      console.error('SAVE assessment failed:', error);
    } finally {
      setIsSaving(false);
    }
  }

  const inputClass =
    'w-full rounded-2xl border border-neutral-200 bg-neutral-50 px-4 py-3 text-sm font-semibold text-neutral-900 outline-none transition focus:border-emerald-400 focus:bg-white focus:ring-4 focus:ring-emerald-50';
  const textareaClass =
    'w-full min-h-[88px] rounded-2xl border border-neutral-200 bg-neutral-50 px-4 py-3 text-sm font-semibold text-neutral-900 outline-none transition focus:border-emerald-400 focus:bg-white focus:ring-4 focus:ring-emerald-50';
  const labelClass =
    'mb-1.5 block text-[11px] font-extrabold uppercase tracking-wide text-neutral-500';

  return (
    <section className="grid gap-5 lg:grid-cols-[270px_minmax(0,1fr)]">
      <aside className="space-y-4">
        <div className="rounded-3xl border border-neutral-200 bg-white p-5 shadow-sm">
          <p className="mb-4 text-[10px] font-black uppercase tracking-[0.22em] text-neutral-400">
            Bagian Penilaian
          </p>

          <div className="space-y-2">
            {sections.map((section) => {
              const isActive = section.key === activeSection;

              return (
                <button
                  key={section.key}
                  type="button"
                  onClick={() => setActiveSection(section.key)}
                  className={`flex w-full items-center gap-3 rounded-2xl p-3 text-left transition ${
                    isActive
                      ? 'bg-neutral-950 text-white shadow-sm'
                      : 'bg-white text-neutral-600 hover:bg-neutral-50'
                  }`}
                >
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-black ${
                      isActive
                        ? 'bg-emerald-500 text-neutral-950'
                        : 'bg-emerald-50 text-emerald-700'
                    }`}
                  >
                    {section.code}
                  </span>

                  <span>
                    <span className="block text-sm font-black">{section.title}</span>
                    <span
                      className={`block text-xs font-semibold ${
                        isActive ? 'text-neutral-300' : 'text-neutral-400'
                      }`}
                    >
                      {section.subtitle}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="rounded-3xl border border-emerald-200 bg-emerald-50 p-5 text-emerald-950">
          <p className="mb-2 text-sm font-black">Formula Biomekanika AI</p>
          <p className="text-xs font-semibold leading-relaxed text-emerald-900/80">
            Data yang Anda input di assessment akan menjadi dasar AI Profiling untuk risk flag,
            repetisi RPE, larangan gerakan, dan program adaptasi awal.
          </p>
        </div>
      </aside>

      <div className="rounded-3xl border border-neutral-200 bg-white p-5 shadow-sm md:p-8">
        {isLoading ? (
          <div className="rounded-2xl bg-neutral-50 p-6 text-sm font-bold text-neutral-500">
            Mengambil data assessment...
          </div>
        ) : (
          <>
            {activeSection === 'body' && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-xl font-black text-neutral-950">Seksi A: Data Tubuh</h2>
                  <p className="mt-1 text-sm font-semibold text-neutral-400">
                    Input ukuran antropometri utama sebagai baseline awal.
                  </p>
                </div>

                <div className="grid gap-4 md:grid-cols-3">
                  <label>
                    <span className={labelClass}>Berat Saat Ini (kg)</span>
                    <input
                      type="number"
                      className={inputClass}
                      value={form.currentWeightKg}
                      onChange={(event) => updateField('currentWeightKg', event.target.value)}
                    />
                  </label>

                  <label>
                    <span className={labelClass}>Lingkar Perut (cm)</span>
                    <input
                      type="number"
                      className={inputClass}
                      value={form.waistCm}
                      onChange={(event) => updateField('waistCm', event.target.value)}
                    />
                  </label>

                  <label>
                    <span className={labelClass}>Lingkar Pinggul (cm)</span>
                    <input
                      type="number"
                      className={inputClass}
                      value={form.hipCm}
                      onChange={(event) => updateField('hipCm', event.target.value)}
                    />
                  </label>

                  <label>
                    <span className={labelClass}>Lingkar Lengan (cm)</span>
                    <input
                      type="number"
                      className={inputClass}
                      value={form.armCm}
                      onChange={(event) => updateField('armCm', event.target.value)}
                    />
                  </label>

                  <label>
                    <span className={labelClass}>Lingkar Paha (cm)</span>
                    <input
                      type="number"
                      className={inputClass}
                      value={form.thighCm}
                      onChange={(event) => updateField('thighCm', event.target.value)}
                    />
                  </label>

                  <label>
                    <span className={labelClass}>Lingkar Dada (cm)</span>
                    <input
                      type="number"
                      className={inputClass}
                      value={form.chestCm}
                      onChange={(event) => updateField('chestCm', event.target.value)}
                    />
                  </label>
                </div>
              </div>
            )}

            {activeSection === 'goal' && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-xl font-black text-neutral-950">Seksi B: Parameter Awal</h2>
                  <p className="mt-1 text-sm font-semibold text-neutral-400">
                    Parameter ringkas yang dipakai sebagai acuan penilaian awal.
                  </p>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <SelectField
                    label="Training Frequency / Week"
                    value={form.trainingFrequencyPerWeek}
                    options={trainingFrequencyOptions}
                    onChange={(value) => updateField('trainingFrequencyPerWeek', value)}
                  />

                  <SelectField
                    label="Riwayat Personal Trainer"
                    value={form.previousPersonalTrainer}
                    options={previousPersonalTrainerOptions}
                    onChange={(value) => updateField('previousPersonalTrainer', value)}
                  />
                </div>
              </div>
            )}

            {activeSection === 'activity' && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-xl font-black text-neutral-950">
                    Seksi C: Aktivitas & Riwayat
                  </h2>
                  <p className="mt-1 text-sm font-semibold text-neutral-400">
                    Data kebiasaan harian dan pengalaman latihan sebelumnya.
                  </p>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <SelectField
                    label="Aktivitas Harian"
                    value={form.dailyActivity}
                    options={dailyActivityOptions}
                    onChange={(value) => updateField('dailyActivity', value)}
                  />

                  <SelectField
                    label="Pengalaman Gym"
                    value={form.gymExperience}
                    options={gymExperienceOptions}
                    onChange={(value) => updateField('gymExperience', value)}
                  />

                  <SelectField
                    label="Alat Tersedia"
                    value={form.availableEquipment}
                    options={availableEquipmentOptions}
                    onChange={(value) => updateField('availableEquipment', value)}
                  />
                </div>
              </div>
            )}

            {activeSection === 'health' && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-xl font-black text-red-600">
                    Seksi D: Kondisi Kesehatan & Riwayat Cedera
                  </h2>
                  <p className="mt-1 text-sm font-semibold text-neutral-400">
                    Aspek vital demi keselamatan latihan dan pembatasan gerakan berisiko.
                  </p>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <SelectField
                    label="Riwayat Cedera"
                    value={form.injuryHistory}
                    options={injuryHistoryOptions}
                    onChange={(value) => updateField('injuryHistory', value)}
                  />

                  <label>
                    <span className={labelClass}>Catatan Kesehatan</span>
                    <input
                      type="text"
                      className={inputClass}
                      value={form.medicalNotes}
                      onChange={(event) => updateField('medicalNotes', event.target.value)}
                    />
                  </label>

                  <SelectField
                    label="Keluhan Punggung"
                    value={form.backPain}
                    options={backPainOptions}
                    onChange={(value) => updateField('backPain', value)}
                  />

                  <SelectField
                    label="Keluhan Lutut"
                    value={form.kneePain}
                    options={kneePainOptions}
                    onChange={(value) => updateField('kneePain', value)}
                  />

                  <SelectField
                    label="Keluhan Sendi"
                    value={form.jointPain}
                    options={jointPainOptions}
                    onChange={(value) => updateField('jointPain', value)}
                  />

                  <label className="md:col-span-2">
                    <span className={labelClass}>Batasan Gerakan</span>
                    <textarea
                      className={textareaClass}
                      value={form.movementLimitations}
                      onChange={(event) => updateField('movementLimitations', event.target.value)}
                    />
                  </label>
                </div>
              </div>
            )}

            {activeSection === 'preference' && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-xl font-black text-neutral-950">
                    Seksi E: Preferensi Latihan
                  </h2>
                  <p className="mt-1 text-sm font-semibold text-neutral-400">
                    Catatan preferensi sebagai bahan pendekatan program personal.
                  </p>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <label>
                    <span className={labelClass}>Latihan Disukai</span>
                    <input
                      type="text"
                      className={inputClass}
                      value={form.likedExercises}
                      onChange={(event) => updateField('likedExercises', event.target.value)}
                    />
                  </label>

                  <label>
                    <span className={labelClass}>Latihan Dihindari</span>
                    <input
                      type="text"
                      className={inputClass}
                      value={form.dislikedExercises}
                      onChange={(event) => updateField('dislikedExercises', event.target.value)}
                    />
                  </label>

                  <label className="md:col-span-2">
                    <span className={labelClass}>Catatan Trainer</span>
                    <textarea
                      className={textareaClass}
                      value={form.trainerNotes}
                      onChange={(event) => updateField('trainerNotes', event.target.value)}
                    />
                  </label>
                </div>
              </div>
            )}

            <div className="mt-8 flex flex-col gap-3 border-t border-neutral-100 pt-6 md:flex-row md:items-center md:justify-between">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={goPrevious}
                  disabled={activeIndex === 0}
                  className="rounded-2xl border border-neutral-200 bg-white px-5 py-3 text-sm font-black text-neutral-600 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Sebelumnya
                </button>

                {activeIndex < sections.length - 1 ? (
                  <button
                    type="button"
                    onClick={goNext}
                    className="rounded-2xl bg-neutral-950 px-5 py-3 text-sm font-black text-white"
                  >
                    Lanjut Bagian {activeIndex + 2}/5
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleSave}
                    disabled={isSaving}
                    className="rounded-2xl bg-emerald-500 px-5 py-3 text-sm font-black text-neutral-950 shadow-sm transition hover:bg-emerald-400 disabled:cursor-wait disabled:opacity-60"
                  >
                    {isSaving
                      ? 'Menyimpan...'
                      : assessmentExists
                        ? 'Perbarui Assessment'
                        : 'Simpan Assessment'}
                  </button>
                )}
              </div>

              <div className="min-h-[20px] text-sm font-bold">
                {successMessage && <span className="text-emerald-600">{successMessage}</span>}
                {errorMessage && <span className="text-red-600">{errorMessage}</span>}
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
