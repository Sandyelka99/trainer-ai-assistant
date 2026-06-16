import React, { useEffect, useState } from 'react';
import * as assessmentService from '../../services/assessmentService';

interface Props {
  memberId: string;
}

export default function MemberAssessmentPanel({ memberId }: Props) {
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [assessmentExists, setAssessmentExists] = useState(false);
  const [assessment, setAssessment] = useState<any>(null);
  const [authToken, setAuthToken] = useState<string | null>(() => localStorage.getItem('auth_token'));

  const initialForm: Record<string, any> = {
    currentWeightKg: '',
    waistCm: '',
    hipCm: '',
    armCm: '',
    thighCm: '',
    chestCm: '',
    dailyActivity: '',
    gymExperience: '',
    previousPersonalTrainer: '',
    trainingFrequencyPerWeek: 3,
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

  const [form, setForm] = useState<Record<string, any>>(initialForm);

  const load = async () => {
    console.log('GET assessment called', memberId);
    setIsLoading(true);
    setError(null);
    try {
      const res = await assessmentService.getAssessment(memberId);
      console.log('GET assessment response', res);
      const a = res?.assessment;
      if (a) {
        setAssessment(a);
        setAssessmentExists(true);
        setForm({
          currentWeightKg: a.currentWeightKg ?? '',
          waistCm: a.waistCm ?? '',
          hipCm: a.hipCm ?? '',
          armCm: a.armCm ?? '',
          thighCm: a.thighCm ?? '',
          chestCm: a.chestCm ?? '',
          dailyActivity: a.dailyActivity ?? '',
          gymExperience: a.gymExperience ?? '',
          previousPersonalTrainer: a.previousPersonalTrainer ?? '',
          trainingFrequencyPerWeek: a.trainingFrequencyPerWeek ?? 3,
          injuryHistory: a.injuryHistory ?? '',
          backPain: a.backPain ?? '',
          kneePain: a.kneePain ?? '',
          jointPain: a.jointPain ?? '',
          medicalNotes: a.medicalNotes ?? '',
          movementLimitations: a.movementLimitations ?? '',
          likedExercises: a.likedExercises ?? '',
          dislikedExercises: a.dislikedExercises ?? '',
          availableEquipment: a.availableEquipment ?? '',
          trainerNotes: a.trainerNotes ?? '',
        });
        console.log('GET assessment success', a);
      } else {
        setAssessment(null);
        setAssessmentExists(false);
      }
      return res;
    } catch (err: any) {
      if (err?.status === 404) {
        setAssessment(null);
        setAssessmentExists(false);
      } else {
        setError(err?.message || 'Gagal memuat assessment');
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === 'auth_token') {
        setAuthToken(e.newValue);
      }
    };

    const intervalId = window.setInterval(() => {
      const token = localStorage.getItem('auth_token');
      setAuthToken((prev) => (prev === token ? prev : token));
    }, 1000);

    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener('storage', onStorage);
      window.clearInterval(intervalId);
    };
  }, []);

  useEffect(() => {
    if (authToken) {
      console.log('GET assessment after login', memberId);
      load();
    } else {
      console.log('authToken removed, clearing assessment state', memberId);
      setAssessment(null);
      setAssessmentExists(false);
      setForm(initialForm);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authToken, memberId]);

  useEffect(() => {
    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        console.log('visibilitychange visible, refetching assessment', memberId);
        load();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [memberId]);

  const handleChange = (key: string, value: any) => {
    setForm((s) => ({ ...s, [key]: value }));
  };

  const handleSave = async () => {
    setIsSaving(true);
    setError(null);
    setSuccess(null);
    try {
      console.log('Assessment form state before save', form);
      const payload: Record<string, any> = {
        currentWeightKg: form.currentWeightKg,
        waistCm: form.waistCm,
        hipCm: form.hipCm,
        armCm: form.armCm,
        thighCm: form.thighCm,
        chestCm: form.chestCm,
        dailyActivity: form.dailyActivity,
        gymExperience: form.gymExperience,
        previousPersonalTrainer: form.previousPersonalTrainer,
        trainingFrequencyPerWeek: form.trainingFrequencyPerWeek,
        injuryHistory: form.injuryHistory,
        backPain: form.backPain,
        kneePain: form.kneePain,
        jointPain: form.jointPain,
        medicalNotes: form.medicalNotes,
        movementLimitations: form.movementLimitations,
        likedExercises: form.likedExercises,
        dislikedExercises: form.dislikedExercises,
        availableEquipment: form.availableEquipment,
        trainerNotes: form.trainerNotes,
      };

      console.log('Assessment save payload', payload);

      const res = assessmentExists
        ? await assessmentService.updateAssessment(memberId, payload)
        : await assessmentService.saveAssessment(memberId, payload);

      console.log('Assessment save response', res);

      // always refetch canonical assessment and return it
      const refetch = await load();
      console.log('Assessment refetch after save', refetch?.assessment);
      setSuccess('Assessment berhasil disimpan.');
      return res;
    } catch (err: any) {
      setError(err?.message || 'Gagal menyimpan assessment');
      throw err;
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="bg-white border border-neutral-200 rounded-3xl p-6 shadow-xs">
      {isLoading ? (
        <div className="text-sm text-neutral-500">Memuat assessment...</div>
      ) : error ? (
        <div className="text-sm text-red-600">{error}</div>
      ) : (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            await handleSave();
          }}
          className="space-y-3"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-neutral-600">Berat Saat Ini (kg)</label>
              <input type="number" value={form.currentWeightKg} onChange={(e) => handleChange('currentWeightKg', e.target.value === '' ? '' : Number(e.target.value))} className="w-full p-2 border rounded" />
            </div>
            <div>
              <label className="block text-xs font-bold text-neutral-600">Lingkar Perut (cm)</label>
              <input type="number" value={form.waistCm} onChange={(e) => handleChange('waistCm', e.target.value === '' ? '' : Number(e.target.value))} className="w-full p-2 border rounded" />
            </div>
            <div>
              <label className="block text-xs font-bold text-neutral-600">Lingkar Pinggul (cm)</label>
              <input type="number" value={form.hipCm} onChange={(e) => handleChange('hipCm', e.target.value === '' ? '' : Number(e.target.value))} className="w-full p-2 border rounded" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-neutral-600">Lingkar Lengan (cm)</label>
              <input type="number" value={form.armCm} onChange={(e) => handleChange('armCm', e.target.value === '' ? '' : Number(e.target.value))} className="w-full p-2 border rounded" />
            </div>
            <div>
              <label className="block text-xs font-bold text-neutral-600">Lingkar Paha (cm)</label>
              <input type="number" value={form.thighCm} onChange={(e) => handleChange('thighCm', e.target.value === '' ? '' : Number(e.target.value))} className="w-full p-2 border rounded" />
            </div>
            <div>
              <label className="block text-xs font-bold text-neutral-600">Lingkar Dada (cm)</label>
              <input type="number" value={form.chestCm} onChange={(e) => handleChange('chestCm', e.target.value === '' ? '' : Number(e.target.value))} className="w-full p-2 border rounded" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-neutral-600">Aktivitas Harian</label>
            <input type="text" value={form.dailyActivity} onChange={(e) => handleChange('dailyActivity', e.target.value)} className="w-full p-2 border rounded" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-neutral-600">Pengalaman Gym</label>
              <textarea value={form.gymExperience} onChange={(e) => handleChange('gymExperience', e.target.value)} className="w-full p-2 border rounded" />
            </div>
            <div>
              <label className="block text-xs font-bold text-neutral-600">Riwayat Personal Trainer</label>
              <input type="text" value={form.previousPersonalTrainer} onChange={(e) => handleChange('previousPersonalTrainer', e.target.value)} className="w-full p-2 border rounded" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-neutral-600">Training Frequency / week</label>
            <input type="number" value={form.trainingFrequencyPerWeek} onChange={(e) => handleChange('trainingFrequencyPerWeek', Number(e.target.value))} className="w-32 p-2 border rounded" />
          </div>

          <div>
            <label className="block text-xs font-bold text-neutral-600">Riwayat Cedera</label>
            <input type="text" value={form.injuryHistory} onChange={(e) => handleChange('injuryHistory', e.target.value)} className="w-full p-2 border rounded" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-neutral-600">Keluhan Punggung</label>
              <input type="text" value={form.backPain} onChange={(e) => handleChange('backPain', e.target.value)} className="w-full p-2 border rounded" />
            </div>
            <div>
              <label className="block text-xs font-bold text-neutral-600">Keluhan Lutut</label>
              <input type="text" value={form.kneePain} onChange={(e) => handleChange('kneePain', e.target.value)} className="w-full p-2 border rounded" />
            </div>
            <div>
              <label className="block text-xs font-bold text-neutral-600">Keluhan Sendi</label>
              <input type="text" value={form.jointPain} onChange={(e) => handleChange('jointPain', e.target.value)} className="w-full p-2 border rounded" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-neutral-600">Catatan Kesehatan</label>
            <textarea value={form.medicalNotes} onChange={(e) => handleChange('medicalNotes', e.target.value)} className="w-full p-2 border rounded" />
          </div>

          <div>
            <label className="block text-xs font-bold text-neutral-600">Batasan Gerakan</label>
            <textarea value={form.movementLimitations} onChange={(e) => handleChange('movementLimitations', e.target.value)} className="w-full p-2 border rounded" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-neutral-600">Latihan Disukai</label>
              <input type="text" value={form.likedExercises} onChange={(e) => handleChange('likedExercises', e.target.value)} className="w-full p-2 border rounded" />
            </div>
            <div>
              <label className="block text-xs font-bold text-neutral-600">Latihan Dihindari</label>
              <input type="text" value={form.dislikedExercises} onChange={(e) => handleChange('dislikedExercises', e.target.value)} className="w-full p-2 border rounded" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-neutral-600">Alat Tersedia</label>
            <input type="text" value={form.availableEquipment} onChange={(e) => handleChange('availableEquipment', e.target.value)} className="w-full p-2 border rounded" />
          </div>

          <div>
            <label className="block text-xs font-bold text-neutral-600">Catatan Trainer</label>
            <textarea value={form.trainerNotes} onChange={(e) => handleChange('trainerNotes', e.target.value)} className="w-full p-2 border rounded" />
          </div>

          <div className="flex items-center space-x-3">
            <button type="submit" disabled={isSaving} className="bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2 rounded font-bold disabled:opacity-60">
              {isSaving ? 'Menyimpan...' : assessmentExists ? 'Perbarui Assessment' : 'Simpan Assessment'}
            </button>
            {success && <span className="text-emerald-600">{success}</span>}
            {error && <span className="text-red-600">{error}</span>}
          </div>
        </form>
      )}
    </div>
  );
}
