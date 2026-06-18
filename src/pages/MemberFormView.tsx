import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  ArrowLeft, 
  ArrowRight, 
  Save, 
  User, 
  Scale, 
  Target, 
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { Member } from '../types';

interface MemberFormViewProps {
  memberToEdit?: Member | null;
  onSave: (memberData: Omit<Member, 'id'> & { id?: string }) => void;
  onBack: () => void;
}

export default function MemberFormView({ memberToEdit, onSave, onBack }: MemberFormViewProps) {
  const isEditMode = !!memberToEdit;
  const [step, setStep] = useState(1);
  const [errorMsg, setErrorMsg] = useState('');

  // Form Fields State
  const [nama, setNama] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [usia, setUsia] = useState<number | ''>('');
  const [gender, setGender] = useState<'Laki-laki' | 'Perempuan'>('Laki-laki');
  const [tinggiBadan, setTinggiBadan] = useState<number | ''>('');
  const [beratBadan, setBeratBadan] = useState<number | ''>('');
  const [goalUtama, setGoalUtama] = useState('Fat Loss & Conditioning');
  const [targetSpesifik, setTargetSpesifik] = useState('');
  const [levelLatihan, setLevelLatihan] = useState<'Pemula' | 'Menengah' | 'Mahir'>('Pemula');
  const [statusMember, setStatusMember] = useState<'Aktif' | 'Nonaktif' | 'Trial'>('Aktif');
  const [tanggalMulai, setTanggalMulai] = useState('');

  // Pre-load data if we are editing
  useEffect(() => {
    if (memberToEdit) {
      setNama(memberToEdit.nama);
      setWhatsapp(memberToEdit.whatsapp);
      setUsia(memberToEdit.usia);
      setGender(memberToEdit.gender);
      setTinggiBadan(memberToEdit.tinggiBadan);
      setBeratBadan(memberToEdit.beratBadan);
      setGoalUtama(memberToEdit.goalUtama);
      setTargetSpesifik(memberToEdit.targetSpesifik);
      setLevelLatihan(memberToEdit.levelLatihan);
      setStatusMember(memberToEdit.statusMember);
      setTanggalMulai(memberToEdit.tanggalMulai);
    } else {
      // Set default date to today
      const today = new Date().toISOString().split('T')[0];
      setTanggalMulai(today);
    }
  }, [memberToEdit]);

  const validateStep = (currentStep: number): boolean => {
    setErrorMsg('');
    if (currentStep === 1) {
      if (!nama.trim()) {
        setErrorMsg('Nama lengkap wajib diisi');
        return false;
      }
      if (!whatsapp.trim()) {
        setErrorMsg('Nomor WhatsApp wajib diisi');
        return false;
      }
    } else if (currentStep === 2) {
      if (!usia || Number(usia) < 10 || Number(usia) > 90) {
      setErrorMsg('Masukkan usia yang valid. Rentang aman: 10–90 tahun.');
      return;
    }

    if (!tinggiBadan || Number(tinggiBadan) < 100 || Number(tinggiBadan) > 230) {
        setErrorMsg('Masukkan tinggi badan yang valid dalam cm, contoh: 165. Rentang aman: 100–230 cm.');
        return false;
      }

    if (!beratBadan || Number(beratBadan) < 25 || Number(beratBadan) > 250) {
      setErrorMsg('Masukkan berat badan yang valid dalam kg. Rentang aman: 25–250 kg.');
      return;
    }
      if (!tanggalMulai) {
        setErrorMsg('Pilih tanggal mulai keanggotaan');
        return false;
      }
    } else if (currentStep === 3) {
      if (!targetSpesifik.trim()) {
        setErrorMsg('Harap masukkan target latihan spesifik (e.g., squat 50kg, turun 5kg)');
        return false;
      }
    }
    return true;
  };

  const handleNextStep = () => {
    if (validateStep(step)) {
      setStep((p) => p + 1);
    }
  };

  const handlePrevStep = () => {
    setErrorMsg('');
    setStep((p) => p - 1);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateStep(3)) return;

    onSave({
      id: memberToEdit?.id,
      nama,
      whatsapp,
      usia: Number(usia),
      gender,
      tinggiBadan: Number(tinggiBadan),
      beratBadan: Number(beratBadan),
      goalUtama,
      targetSpesifik,
      levelLatihan,
      statusMember,
      tanggalMulai,
      // Retain existing assessment/AI profiling if editing
      assessment: memberToEdit?.assessment,
      aiProfiling: memberToEdit?.aiProfiling
    });
  };

  const stepTitles = [
    { num: 1, title: 'Profil Personal', desc: 'Nama & Kontak', icon: User },
    { num: 2, title: 'Kondisi Fisik', desc: 'Ukuran Tubuh', icon: Scale },
    { num: 3, title: 'Target Latihan', desc: 'Goal & Kemampuan', icon: Target },
  ];

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      
      {/* Header back bar */}
      <div className="flex items-center space-x-3">
        <button
          id="back-from-form-btn"
          onClick={onBack}
          className="p-2 border border-neutral-200 rounded-xl hover:bg-neutral-100 transition-colors cursor-pointer text-neutral-600"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h2 className="text-2xl font-extrabold text-neutral-900">
            {isEditMode ? `Edit Profil: ${memberToEdit?.nama}` : 'Tambah Member Baru'}
          </h2>
          <span className="text-xs text-neutral-500">Silakan isi formulir di bawah secara bertahap.</span>
        </div>
      </div>

      {/* Steps Visual Progress Tracker */}
      <div className="bg-white rounded-2xl border border-neutral-200/80 p-4 shadow-xs">
        <div className="grid grid-cols-3 gap-2">
          {stepTitles.map((s) => {
            const Icon = s.icon;
            const isCompleted = step > s.num;
            const isActive = step === s.num;
            return (
              <div 
                key={s.num}
                className={`flex flex-col items-center text-center p-2 rounded-xl transition-all ${
                  isActive 
                    ? 'bg-emerald-50 text-emerald-700 font-semibold' 
                    : isCompleted 
                      ? 'text-emerald-600' 
                      : 'text-neutral-400'
                }`}
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center font-mono font-bold text-xs mb-1.5 transition-colors ${
                  isActive 
                    ? 'bg-emerald-500 text-neutral-950 font-extrabold' 
                    : isCompleted 
                      ? 'bg-emerald-150 text-emerald-700' 
                      : 'bg-neutral-100 text-neutral-400'
                }`}>
                  {isCompleted ? <CheckCircle2 className="w-5 h-5 stroke-[2.5]" /> : s.num}
                </div>
                <span className="text-xs font-bold leading-tight line-clamp-1">{s.title}</span>
                <span className="text-[10px] text-neutral-400 leading-none hidden sm:block mt-0.5">{s.desc}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Form Card Content */}
      <div className="bg-white rounded-2.5xl border border-neutral-200 p-6 md:p-8 shadow-xs relative">
        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* Error Message banner */}
          {errorMsg && (
            <div className="p-4 bg-red-50 border border-red-200 text-red-700 text-sm font-semibold rounded-xl flex items-center space-x-2 animate-pulse">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* STEP 1: Profil Personal */}
          {step === 1 && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.2 }}
              className="space-y-4"
            >
              <div>
                <label className="block text-xs font-bold text-neutral-500 uppercase tracking-wider mb-1.5">Nama Lengkap Member <span className="text-red-500">*</span></label>
                <input
                  id="form-member-name"
                  type="text"
                  required
                  placeholder="Contoh: Adrian Wijaya"
                  value={nama}
                  onChange={(e) => setNama(e.target.value)}
                  className="w-full bg-neutral-50 text-neutral-800 p-3 rounded-xl border border-neutral-200 text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-400 focus:bg-white transition-all font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-neutral-500 uppercase tracking-wider mb-1.5">No. WhatsApp <span className="text-red-500">*</span></label>
                <input
                  id="form-member-whatsapp"
                  type="tel"
                  required
                  placeholder="Contoh: 08123456789"
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  className="w-full bg-neutral-50 text-neutral-800 p-3 rounded-xl border border-neutral-200 text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-400 focus:bg-white transition-all font-semibold"
                />
                <span className="text-[10px] text-neutral-400 mt-1 block">Pastikan nomor aktif agar link report dapat dikirimkan lancar.</span>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-neutral-500 uppercase tracking-wider mb-1.5">Usia <span className="text-red-500">*</span></label>
                  <input
                    id="form-member-age"
                    type="number"
                    required
                    placeholder="Contoh: 28"
                    value={usia}
                    onChange={(e) => setUsia(e.target.value === '' ? '' : Number(e.target.value))}
                    className="w-full bg-neutral-50 text-neutral-800 p-3 rounded-xl border border-neutral-200 text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-400 focus:bg-white transition-all font-semibold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-neutral-500 uppercase tracking-wider mb-1.5">Gender <span className="text-red-500">*</span></label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      id="form-gender-male"
                      type="button"
                      onClick={() => setGender('Laki-laki')}
                      className={`py-3 rounded-xl text-xs font-bold text-center cursor-pointer border transition-all ${
                        gender === 'Laki-laki'
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-800 font-extrabold ring-2 ring-emerald-400'
                          : 'border-neutral-200 text-neutral-500 hover:bg-neutral-50'
                      }`}
                    >
                      Laki-laki
                    </button>
                    <button
                      id="form-gender-female"
                      type="button"
                      onClick={() => setGender('Perempuan')}
                      className={`py-3 rounded-xl text-xs font-bold text-center cursor-pointer border transition-all ${
                        gender === 'Perempuan'
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-800 font-extrabold ring-2 ring-emerald-400'
                          : 'border-neutral-200 text-neutral-500 hover:bg-neutral-50'
                      }`}
                    >
                      Perempuan
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* STEP 2: Kondisi Fisik */}
          {step === 2 && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.2 }}
              className="space-y-4"
            >
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-neutral-500 uppercase tracking-wider mb-1.5">Tinggi Badan (cm) <span className="text-red-500">*</span></label>
                  <input
                    id="form-member-height"
                    type="number"
                    required
                    placeholder="Contoh: 172"
                    value={tinggiBadan}
                    onChange={(e) => setTinggiBadan(e.target.value === '' ? '' : Number(e.target.value))}
                    className="w-full bg-neutral-50 text-neutral-800 p-3 rounded-xl border border-neutral-200 text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-400 focus:bg-white transition-all font-semibold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-neutral-500 uppercase tracking-wider mb-1.5">Berat Badan (kg) <span className="text-red-500">*</span></label>
                  <input
                    id="form-member-weight"
                    type="number"
                    required
                    placeholder="Contoh: 75.4"
                    value={beratBadan}
                    onChange={(e) => setBeratBadan(e.target.value === '' ? '' : Number(e.target.value))}
                    className="w-full bg-neutral-50 text-neutral-800 p-3 rounded-xl border border-neutral-200 text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-400 focus:bg-white transition-all font-semibold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-neutral-500 uppercase tracking-wider mb-1.5">Tanggal Mulai Keanggotaan <span className="text-red-500">*</span></label>
                <input
                  id="form-member-start-date"
                  type="date"
                  required
                  value={tanggalMulai}
                  onChange={(e) => setTanggalMulai(e.target.value)}
                  className="w-full bg-neutral-50 text-neutral-800 p-3 rounded-xl border border-neutral-200 text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-400 focus:bg-white transition-all font-semibold"
                />
              </div>
            </motion.div>
          )}

          {/* STEP 3: Target & Kemampuan */}
          {step === 3 && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.2 }}
              className="space-y-4"
            >
              <div>
                <label className="block text-xs font-bold text-neutral-500 uppercase tracking-wider mb-1.5">Goal Utama Member <span className="text-red-500">*</span></label>
                <select
                  id="form-member-goal"
                  value={goalUtama}
                  onChange={(e) => setGoalUtama(e.target.value)}
                  className="w-full bg-neutral-50 text-neutral-800 p-3 rounded-xl border border-neutral-200 text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-400 focus:bg-white transition-all font-semibold"
                >
                  <option value="Fat Loss & Conditioning">Fat Loss & Conditioning</option>
                  <option value="Muscle Gain & Strength">Muscle Gain & Strength</option>
                  <option value="General Health & Mobility">General Health & Mobility</option>
                  <option value="Athletic / Power training">Athletic / Power training</option>
                  <option value="Cedera Rehab / Postural Adjustment">Cedera Rehab / Postural Adjustment</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-neutral-500 uppercase tracking-wider mb-1.5">Target Spesifik & Milestones <span className="text-red-500">*</span></label>
                <textarea
                  id="form-member-target-spec"
                  required
                  rows={2}
                  placeholder="Contoh: Menurunkan perut buncit (lingkar < 90), squat beban tubuh 10 reps."
                  value={targetSpesifik}
                  onChange={(e) => setTargetSpesifik(e.target.value)}
                  className="w-full bg-neutral-50 text-neutral-800 p-3 rounded-xl border border-neutral-200 text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-400 focus:bg-white transition-all font-semibold"
                ></textarea>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-neutral-500 uppercase tracking-wider mb-1.5">Tingkat Kemampuan <span className="text-red-500">*</span></label>
                  <select
                    id="form-member-level"
                    value={levelLatihan}
                    onChange={(e) => setLevelLatihan(e.target.value as any)}
                    className="w-full bg-neutral-50 text-neutral-800 p-3 rounded-xl border border-neutral-200 text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-400 focus:bg-white transition-all font-semibold"
                  >
                    <option value="Pemula">Pemula (Beginner)</option>
                    <option value="Menengah">Menengah (Intermediate)</option>
                    <option value="Mahir">Mahir (Advanced)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-neutral-500 uppercase tracking-wider mb-1.5">Status Keanggotaan <span className="text-red-500">*</span></label>
                  <select
                    id="form-member-status"
                    value={statusMember}
                    onChange={(e) => setStatusMember(e.target.value as any)}
                    className="w-full bg-neutral-50 text-neutral-800 p-3 rounded-xl border border-neutral-200 text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-400 focus:bg-white transition-all font-semibold"
                  >
                    <option value="Aktif">Aktif</option>
                    <option value="Nonaktif">Nonaktif</option>
                    <option value="Trial">Trial</option>
                  </select>
                </div>
              </div>
            </motion.div>
          )}

          {/* Form Action Bar (Next / Prev / Save) */}
          <div className="flex justify-between items-center pt-4 border-t border-neutral-100 mt-6 select-none">
            {step > 1 ? (
              <button
                id="form-prev-step-btn"
                type="button"
                onClick={handlePrevStep}
                className="flex items-center space-x-1 px-4 py-2.5 border border-neutral-200 hover:bg-neutral-50 text-neutral-700 text-sm font-semibold rounded-xl cursor-pointer transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Kembali</span>
              </button>
            ) : (
              <div />
            )}

            {step < 3 ? (
              <button
                id="form-next-step-btn"
                type="button"
                onClick={handleNextStep}
                className="flex items-center space-x-1.5 bg-neutral-900 hover:bg-neutral-850 text-white text-sm font-bold px-5 py-2.5 rounded-xl cursor-pointer transition-colors"
              >
                <span>Lanjut</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                id="form-save-member-btn"
                type="submit"
                className="flex items-center space-x-1.5 bg-emerald-500 hover:bg-emerald-600 text-neutral-950 text-sm font-extrabold px-6 py-2.5 rounded-xl cursor-pointer transition-all shadow-xs active:scale-98"
              >
                <Save className="w-4 h-4 stroke-[2.5]" />
                <span>Simpan Member</span>
              </button>
            )}
          </div>

        </form>
      </div>

    </div>
  );
}
