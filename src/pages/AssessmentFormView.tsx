import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  ArrowLeft, 
  ClipboardCheck, 
  Scale, 
  Goal, 
  History, 
  Heart, 
  Dumbbell,
  Sparkles,
  AlertCircle,
  Activity,
  CheckCircle2
} from 'lucide-react';
import { Member, AssessmentAwal } from '../types';

interface AssessmentFormViewProps {
  member: Member;
  onSave: (assessment: AssessmentAwal) => void;
  onBack: () => void;
}

export default function AssessmentFormView({ member, onSave, onBack }: AssessmentFormViewProps) {
  const [activeSection, setActiveSection] = useState<number>(1);
  const [errorMsg, setErrorMsg] = useState('');

  // SECTION A: DATA TUBUH
  const [beratSaatIni, setBeratSaatIni] = useState<number | ''>('');
  const [lingkarPerut, setLingkarPerut] = useState<number | ''>('');
  const [lingkarPinggang, setLingkarPinggang] = useState<number | ''>('');
  const [lingkarLengan, setLingkarLengan] = useState<number | ''>('');
  const [lingkarPaha, setLingkarPaha] = useState<number | ''>('');
  const [bodyFat, setBodyFat] = useState<number | ''>('');
  const [muscleMass, setMuscleMass] = useState<number | ''>('');

  // SECTION B: GOAL
  const [tujuanUtama, setTujuanUtama] = useState('Fat Loss & Rekomposisi');
  const [targetSpesifik, setTargetSpesifik] = useState('');
  const [deadlineTarget, setDeadlineTarget] = useState('12 Minggu');
  const [frekuensiLatihanMinggu, setFrekuensiLatihanMinggu] = useState<number>(3);

  // SECTION C: AKTIVITAS DAN RIWAYAT LATIHAN
  const [aktivitasHarian, setAktivitasHarian] = useState('');
  const [pengalamanGym, setPengalamanGym] = useState('');
  const [riwayatPT, setRiwayatPT] = useState('');
  const [levelLatihan, setLevelLatihan] = useState('Pemula');

  // SECTION D: KESEHATAN DAN BATASAN
  const [riwayatCedera, setRiwayatCedera] = useState('');
  const [keluhanPunggung, setKeluhanPunggung] = useState('');
  const [keluhanLutut, setKeluhanLutut] = useState('');
  const [keluhanSendi, setKeluhanSendi] = useState('');
  const [catatanKesehatan, setCatatanKesehatan] = useState('');
  const [batasanGerakan, setBatasanGerakan] = useState('');

  // SECTION E: PREFERENSI LATIHAN
  const [latihanDisukai, setLatihanDisukai] = useState('');
  const [latihanTidakDisukai, setLatihanTidakDisukai] = useState('');
  const [alatTersedia, setAlatTersedia] = useState('Gym Komplit / Club House');
  const [catatanTrainer, setCatatanTrainer] = useState('');

  // Load existing assessment if available
  useEffect(() => {
    if (member.assessment) {
      setBeratSaatIni(member.assessment.beratSaatIni || member.beratBadan);
      setLingkarPerut(member.assessment.lingkarPerut || '');
      setLingkarPinggang(member.assessment.lingkarPinggang || '');
      setLingkarLengan(member.assessment.lingkarLengan || '');
      setLingkarPaha(member.assessment.lingkarPaha || '');
      setBodyFat(member.assessment.bodyFat ?? '');
      setMuscleMass(member.assessment.muscleMass ?? '');

      setTujuanUtama(member.assessment.tujuanUtama || member.goalUtama);
      setTargetSpesifik(member.assessment.targetSpesifik || member.targetSpesifik);
      setDeadlineTarget(member.assessment.deadlineTarget || '12 Minggu');
      setFrekuensiLatihanMinggu(member.assessment.frekuensiLatihanMinggu || 3);

      setAktivitasHarian(member.assessment.aktivitasHarian || '');
      setPengalamanGym(member.assessment.pengalamanGym || '');
      setRiwayatPT(member.assessment.riwayatPT || '');
      setLevelLatihan(member.assessment.levelLatihan || member.levelLatihan);

      setRiwayatCedera(member.assessment.riwayatCedera || '');
      setKeluhanPunggung(member.assessment.keluhanPunggung || '');
      setKeluhanLutut(member.assessment.keluhanLutut || '');
      setKeluhanSendi(member.assessment.keluhanSendi || '');
      setCatatanKesehatan(member.assessment.catatanKesehatan || '');
      setBatasanGerakan(member.assessment.batasanGerakan || '');

      setLatihanDisukai(member.assessment.latihanDisukai || '');
      setLatihanTidakDisukai(member.assessment.latihanTidakDisukai || '');
      setAlatTersedia(member.assessment.alatTersedia || '');
      setCatatanTrainer(member.assessment.catatanTrainer || '');
    } else {
      // Set presets from Member profile
      setBeratSaatIni(member.beratBadan);
      setTujuanUtama(member.goalUtama || 'Fat Loss & Conditioning');
      setTargetSpesifik(member.targetSpesifik || 'Ingin meningkatkan massa otot dan merampingkan perut.');
      setAktivitasHarian('Bekerja kantoran porsi duduk sekitar 8 jam sehari.');
      setPengalamanGym('Pernah coba gym mandiri beberapa kali tapi inkonsisten.');
      setRiwayatPT('Belum pernah memakai Personal Trainer sebelumnya.');
      setLevelLatihan(member.levelLatihan || 'Pemula');
      setAlatTersedia('Gym Komplit / Studio Club House');
    }
  }, [member]);

  const validateAndNext = (targetSec: number) => {
    setErrorMsg('');

    if (targetSec > activeSection) {
      if (activeSection === 1) {
        if (!beratSaatIni || Number(beratSaatIni) <= 10) {
          setErrorMsg('Harap isi Berat Saat Ini dengan angka yang benar.');
          return;
        }
        if (!lingkarPerut || Number(lingkarPerut) <= 10) {
          setErrorMsg('Harap isi Lingkar Perut dengan angka yang benar.');
          return;
        }
        if (!lingkarPinggang || Number(lingkarPinggang) <= 10) {
          setErrorMsg('Harap isi Lingkar Pinggang dengan angka yang benar.');
          return;
        }
        if (!lingkarLengan || Number(lingkarLengan) <= 5) {
          setErrorMsg('Harap isi Lingkar Lengan dengan angka yang benar.');
          return;
        }
        if (!lingkarPaha || Number(lingkarPaha) <= 10) {
          setErrorMsg('Harap isi Lingkar Paha dengan angka yang benar.');
          return;
        }
      }

      if (activeSection === 2) {
        if (!targetSpesifik.trim()) {
          setErrorMsg('Komitmen Target Spesifik wajib diisi.');
          return;
        }
      }
    }

    setActiveSection(targetSec);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!beratSaatIni || !lingkarPerut || !lingkarPinggang || !lingkarLengan || !lingkarPaha) {
      setErrorMsg('Harap lengkapi porsi Data Tubuh (Section A) dengan benar.');
      setActiveSection(1);
      return;
    }
    if (!targetSpesifik.trim()) {
      setErrorMsg('Target Spesifik (Section B) wajib diisi.');
      setActiveSection(2);
      return;
    }

    onSave({
      beratSaatIni: Number(beratSaatIni),
      lingkarPerut: Number(lingkarPerut),
      lingkarPinggang: Number(lingkarPinggang),
      lingkarLengan: Number(lingkarLengan),
      lingkarPaha: Number(lingkarPaha),
      bodyFat: bodyFat !== '' ? Number(bodyFat) : undefined,
      muscleMass: muscleMass !== '' ? Number(muscleMass) : undefined,

      tujuanUtama,
      targetSpesifik,
      deadlineTarget,
      frekuensiLatihanMinggu: Number(frekuensiLatihanMinggu),

      aktivitasHarian: aktivitasHarian || 'Bekerja normal.',
      pengalamanGym: pengalamanGym || 'Minim pengalaman.',
      riwayatPT: riwayatPT || 'Belum pernah.',
      levelLatihan,

      riwayatCedera: riwayatCedera || 'Tidak ada',
      keluhanPunggung: keluhanPunggung || 'Tidak ada',
      keluhanLutut: keluhanLutut || 'Tidak ada',
      keluhanSendi: keluhanSendi || 'Tidak ada',
      catatanKesehatan: catatanKesehatan || 'Sehat',
      batasanGerakan: batasanGerakan || 'Tidak ada',

      latihanDisukai: latihanDisukai || 'Tidak ada spesifik',
      latihanTidakDisukai: latihanTidakDisukai || 'Tidak ada',
      alatTersedia: alatTersedia || 'Alat standar gym',
      catatanTrainer: catatanTrainer || 'Klien kooperatif'
    });
  };

  const sections = [
    { num: 1, letter: 'A', title: 'Data Tubuh', desc: 'Antropometri & Ukuran', icon: Scale },
    { num: 2, letter: 'B', title: 'Goal Member', desc: 'Target & Komitmen', icon: Goal },
    { num: 3, letter: 'C', title: 'Aktivitas & Riwayat', desc: 'Latar Belakang Olahraga', icon: History },
    { num: 4, letter: 'D', title: 'Kesehatan & Batasan', desc: 'Cedera & Keluhan Sendi', icon: Heart },
    { num: 5, letter: 'E', title: 'Preferensi Latihan', desc: 'Saran & Ketertarikan', icon: Dumbbell }
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-20">
      
      {/* Top Navbar */}
      <div className="flex items-center space-x-3 bg-white border border-neutral-200 p-4 rounded-3xl shadow-xs">
        <button
          id="back-from-assessment-btn"
          onClick={onBack}
          className="p-2 border border-neutral-200 hover:bg-neutral-100 rounded-xl transition-all cursor-pointer text-neutral-600 active:scale-95"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h2 className="text-xl font-extrabold text-neutral-900 tracking-tight">Form Assessment Awal</h2>
          <span className="text-xs text-neutral-500">
            Daftarkan fisik biomekanik klien: <strong className="text-neutral-800 font-semibold">{member.nama}</strong>
          </span>
        </div>
      </div>

      {errorMsg && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-800 text-xs sm:text-sm font-bold rounded-2xl flex items-start space-x-3">
          <AlertCircle className="w-5 h-5 shrink-0 text-red-650 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Main Container: Sidebar + Active Form */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Navigation Sidebar (For Desktop & Iframe viewport consistency) */}
        <div className="lg:col-span-1 space-y-3">
          <div className="bg-white border border-neutral-200 rounded-3xl p-4 shadow-xs space-y-1">
            <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest block px-2.5 mb-2 font-mono">Bagian Penilaian</span>
            
            {sections.map((sec) => {
              const Icon = sec.icon;
              const isActive = activeSection === sec.num;
              const isPast = activeSection > sec.num || !!member.assessment;

              return (
                <button
                  key={sec.num}
                  id={`sec-nav-btn-${sec.num}`}
                  type="button"
                  onClick={() => validateAndNext(sec.num)}
                  className={`w-full text-left p-3 rounded-xl transition-all flex items-center space-x-3 cursor-pointer ${
                    isActive 
                      ? 'bg-neutral-900 text-white font-extrabold' 
                      : 'hover:bg-neutral-50 text-neutral-600'
                  }`}
                >
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 font-mono ${
                    isActive 
                      ? 'bg-emerald-500 text-neutral-950 font-black' 
                      : isPast 
                        ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' 
                        : 'bg-neutral-100 text-neutral-400'
                  }`}>
                    {sec.letter}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs truncate font-bold">{sec.title}</p>
                    <p className="text-[9px] opacity-75 truncate">{sec.desc}</p>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="p-4 bg-emerald-50/70 border border-emerald-100 text-[11px] text-emerald-800 rounded-2xl space-y-1 shadow-2xs leading-relaxed font-sans">
            <span className="font-extrabold flex items-center text-emerald-950">
              <Sparkles className="w-3.5 h-3.5 mr-1 text-emerald-500 shrink-0" />
              Formula Biomekanika AI
            </span>
            <span className="block text-neutral-600 font-medium">
              Data yang Anda inputkan di sini akan diproses langsung oleh mesin kecerdasan buatan untuk mengalkulasikan risk flag cedera, repetisi RPE, gerakan larangan, serta program adaptasi 4 minggu.
            </span>
          </div>
        </div>

        {/* Dynamic active section inputs */}
        <div className="lg:col-span-3">
          <div className="bg-white border border-neutral-200 rounded-3xl p-6 md:p-8 shadow-xs min-h-[460px] flex flex-col justify-between">
            <form onSubmit={handleSubmit} className="space-y-6">
              
              {/* SECTION A: DATA TUBUH */}
              {activeSection === 1 && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
                  <div>
                    <h3 className="text-lg font-black text-neutral-900">Seksi A: Data Tubuh & Antropometri</h3>
                    <p className="text-neutral-400 text-xs mt-0.5">Catat berat saat ini beserta ukuran lingkar sendi klien secara berkala.</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                    <div>
                      <label className="block text-xs font-bold text-neutral-600 mb-1">Berat Badan Saat Ini (kg) <span className="text-red-500">*</span></label>
                      <input
                        id="assess-weight"
                        type="number"
                        placeholder="e.g. 74.5"
                        required
                        value={beratSaatIni}
                        onChange={(e) => setBeratSaatIni(e.target.value === '' ? '' : Number(e.target.value))}
                        className="w-full bg-neutral-50 border border-neutral-200 p-3 rounded-xl focus:ring-2 focus:ring-emerald-400 text-sm font-semibold focus:bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-neutral-600 mb-1">Lingkar Perut (cm) <span className="text-red-500">*</span></label>
                      <input
                        id="assess-waist"
                        type="number"
                        placeholder="e.g. 88"
                        required
                        value={lingkarPerut}
                        onChange={(e) => setLingkarPerut(e.target.value === '' ? '' : Number(e.target.value))}
                        className="w-full bg-neutral-50 border border-neutral-200 p-3 rounded-xl focus:ring-2 focus:ring-emerald-400 text-sm font-semibold focus:bg-white"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-neutral-600 mb-1">Lingkar Pinggang (cm) <span className="text-red-500">*</span></label>
                      <input
                        id="assess-pant-waist"
                        type="number"
                        placeholder="e.g. 82"
                        required
                        value={lingkarPinggang}
                        onChange={(e) => setLingkarPinggang(e.target.value === '' ? '' : Number(e.target.value))}
                        className="w-full bg-neutral-50 border border-neutral-200 p-3 rounded-xl focus:ring-2 focus:ring-emerald-400 text-sm font-semibold focus:bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-neutral-600 mb-1">Lingkar Lengan (cm) <span className="text-red-500">*</span></label>
                      <input
                        id="assess-arm"
                        type="number"
                        placeholder="e.g. 32"
                        required
                        value={lingkarLengan}
                        onChange={(e) => setLingkarLengan(e.target.value === '' ? '' : Number(e.target.value))}
                        className="w-full bg-neutral-50 border border-neutral-200 p-3 rounded-xl focus:ring-2 focus:ring-emerald-400 text-sm font-semibold focus:bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-neutral-600 mb-1">Lingkar Paha (cm) <span className="text-red-500">*</span></label>
                      <input
                        id="assess-thigh"
                        type="number"
                        placeholder="e.g. 58"
                        required
                        value={lingkarPaha}
                        onChange={(e) => setLingkarPaha(e.target.value === '' ? '' : Number(e.target.value))}
                        className="w-full bg-neutral-50 border border-neutral-200 p-3 rounded-xl focus:ring-2 focus:ring-emerald-400 text-sm font-semibold focus:bg-white"
                      />
                    </div>
                  </div>

                  <hr className="border-neutral-150 my-2" />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-neutral-650 mb-1">Kadar Lemak / Body Fat (%) <span className="text-neutral-400 font-normal">(Opsional)</span></label>
                      <input
                        id="assess-bodyfat"
                        type="number"
                        placeholder="e.g. 21.5"
                        value={bodyFat}
                        onChange={(e) => setBodyFat(e.target.value === '' ? '' : Number(e.target.value))}
                        className="w-full bg-neutral-50 border border-neutral-200 p-3 rounded-xl focus:ring-2 focus:ring-emerald-400 text-sm font-semibold focus:bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-neutral-655 mb-1">Massa Otot / Muscle Mass (kg) <span className="text-neutral-400 font-normal">(Opsional)</span></label>
                      <input
                        id="assess-musclemass"
                        type="number"
                        placeholder="e.g. 49.3"
                        value={muscleMass}
                        onChange={(e) => setMuscleMass(e.target.value === '' ? '' : Number(e.target.value))}
                        className="w-full bg-neutral-50 border border-neutral-200 p-3 rounded-xl focus:ring-2 focus:ring-emerald-400 text-sm font-semibold focus:bg-white"
                      />
                    </div>
                  </div>
                </motion.div>
              )}

              {/* SECTION B: GOAL */}
              {activeSection === 2 && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
                  <div>
                    <h3 className="text-lg font-black text-neutral-900">Seksi B: Sasaran Utama & Komitmen</h3>
                    <p className="text-neutral-400 text-xs mt-0.5 font-sans">Ketahui target keanggotaan dan porsi harian latihan klien.</p>
                  </div>

                  <div className="space-y-4 pt-2">
                    <div>
                      <label className="block text-xs font-bold text-neutral-600 mb-1">Tujuan / Tujuan Utama Latihan</label>
                      <select
                        id="assess-goal-category"
                        value={tujuanUtama}
                        onChange={(e) => setTujuanUtama(e.target.value)}
                        className="w-full bg-neutral-50 border border-neutral-200 p-3 rounded-xl text-sm font-semibold focus:ring-2 focus:ring-emerald-400"
                      >
                        <option value="Fat Loss & Rekomposisi">Fat Loss & Rekomposisi</option>
                        <option value="Muscle Gain & Bulking">Muscle Gain & Bulking</option>
                        <option value="Hypertrophy & Strength">Hypertrophy & Strength</option>
                        <option value="Postural Rehabilitation & Core Mobility">Postural Rehabilitation & Core Mobility</option>
                        <option value="Endurance & Cardiovascular Health">Endurance & Cardiovascular Health</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-neutral-600 mb-1">Target Spesifik Member <span className="text-red-500">*</span></label>
                      <textarea
                        id="assess-goal-spesifik"
                        rows={3}
                        required
                        placeholder="Contoh: Menurunkan berat 5 kg, merampingkan perut (di usahakan lingkar < 82), dan memperkuat otot bisep."
                        value={targetSpesifik}
                        onChange={(e) => setTargetSpesifik(e.target.value)}
                        className="w-full bg-neutral-50 border border-neutral-200 p-3 rounded-xl text-sm font-medium focus:ring-2 focus:ring-emerald-400 focus:bg-white"
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-neutral-600 mb-1">Lama Waktu Target (Deadline Target)</label>
                        <select
                          id="assess-goal-deadline"
                          value={deadlineTarget}
                          onChange={(e) => setDeadlineTarget(e.target.value)}
                          className="w-full bg-neutral-50 border border-neutral-200 p-3 rounded-xl text-sm font-semibold focus:ring-2 focus:ring-emerald-400 focus:bg-white"
                        >
                          <option value="4 Minggu">4 Minggu (Target Singkat)</option>
                          <option value="8 Minggu">8 Minggu (Transformasi Kilat)</option>
                          <option value="12 Minggu">12 Minggu (Siklus Standar Emas)</option>
                          <option value="24 Minggu">24 Minggu (Kebugaran Bertahap)</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-neutral-600 mb-1">Frekuensi Latihan per Minggu (Komitmen Sesi)</label>
                        <select
                          id="assess-freq"
                          value={frekuensiLatihanMinggu}
                          onChange={(e) => setFrekuensiLatihanMinggu(Number(e.target.value))}
                          className="w-full bg-neutral-50 border border-neutral-200 p-3 rounded-xl text-sm font-semibold focus:ring-2 focus:ring-emerald-400 focus:bg-white"
                        >
                          <option value="1">1x Latihan per Minggu</option>
                          <option value="2">2x Latihan per Minggu</option>
                          <option value="3">3x Latihan per Minggu (Direkomendasikan)</option>
                          <option value="4">4x Latihan per Minggu</option>
                          <option value="5">5x Latihan per Minggu</option>
                          <option value="6">6x Latihan per Minggu</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* SECTION C: AKTIVITAS DAN RIWAYAT LATIHAN */}
              {activeSection === 3 && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
                  <div>
                    <h3 className="text-lg font-black text-neutral-900">Seksi C: Keseharian & Pengalaman Olahraga</h3>
                    <p className="text-neutral-400 text-xs mt-0.5">Analisis kesibukan member di luar gym untuk memperhitungkan porsi kardio penyeimbang.</p>
                  </div>

                  <div className="space-y-4 pt-2">
                    <div>
                      <label className="block text-xs font-bold text-neutral-600 mb-1">Aktivitas Harian & Pola Kerja (Duduk, Berdiri, Aktif, Lapangan)</label>
                      <input
                        id="assess-daily-activity"
                        type="text"
                        placeholder="Contoh: Pekerja IT, duduk di depan laptop 8-10 jam/hari, mobilitas rendah harian."
                        value={aktivitasHarian}
                        onChange={(e) => setAktivitasHarian(e.target.value)}
                        className="w-full bg-neutral-50 border border-neutral-200 p-3 rounded-xl text-sm font-medium focus:ring-2 focus:ring-emerald-400 focus:bg-white"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-neutral-600 mb-1">Pengalaman Gym & Latihan Beban Sebelumnya</label>
                      <textarea
                        id="assess-gym-experience"
                        rows={2}
                        placeholder="Contoh: Pernah aktif zumba setahun lalu, belum pernah menyentuh angkatan squat halter/barbell di gym."
                        value={pengalamanGym}
                        onChange={(e) => setPengalamanGym(e.target.value)}
                        className="w-full bg-neutral-50 border border-neutral-200 p-3 rounded-xl text-sm font-medium focus:ring-2 focus:ring-emerald-400 focus:bg-white"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-neutral-600 mb-1">Riwayat Memakai Personal Trainer</label>
                      <input
                        id="assess-pt-history"
                        type="text"
                        placeholder="Contoh: Belum pernah pakai PT, ini pengalaman pendampingan pertama kali."
                        value={riwayatPT}
                        onChange={(e) => setRiwayatPT(e.target.value)}
                        className="w-full bg-neutral-50 border border-neutral-200 p-3 rounded-xl text-sm font-medium focus:ring-2 focus:ring-emerald-400 focus:bg-white"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-neutral-600 mb-1">Level Latihan yang Dirasakan Saat Ini</label>
                      <select
                        id="assess-level"
                        value={levelLatihan}
                        onChange={(e) => setLevelLatihan(e.target.value)}
                        className="w-full bg-neutral-50 border border-neutral-200 p-3 rounded-xl text-sm font-bold focus:ring-2 focus:ring-emerald-400"
                      >
                        <option value="Pemula">Pemula (Sedentary / Newcomer)</option>
                        <option value="Menengah">Menengah (Cukup Paham Form Dasar)</option>
                        <option value="Mahir">Mahir (Kekuatan Angkatan Tinggi)</option>
                      </select>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* SECTION D: KESEHATAN DAN BATASAN */}
              {activeSection === 4 && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
                  <div>
                    <h3 className="text-lg font-black text-red-600">Seksi D: Kondisi Kesehatan & Riwayat Cedera</h3>
                    <p className="text-neutral-400 text-xs mt-0.5">Aspek vital demi keselamatan latihan (safety). Bagian ini memperingatkan AI dalam melarang gerakan berisiko tinggi.</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                    <div>
                      <label className="block text-xs font-bold text-neutral-600 mb-1">Riwayat Cedera (Otot/Sendi/ACL/Dislokasi)</label>
                      <input
                        id="assess-injury"
                        type="text"
                        placeholder="Contoh: Sprain ankle lari setahun lalu, jika tidak ada tulis 'Tidak ada'"
                        value={riwayatCedera}
                        onChange={(e) => setRiwayatCedera(e.target.value)}
                        className="w-full bg-neutral-50 border border-neutral-200 p-3 rounded-xl text-sm font-medium focus:ring-2 focus:ring-emerald-400 focus:bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-neutral-600 mb-1">Catatan Riwayat Medis / Jantung / Tensi</label>
                      <input
                        id="assess-medical"
                        type="text"
                        placeholder="Contoh: Asam urat kumat musiman, jika tidak ada tulis 'Tidak ada'"
                        value={catatanKesehatan}
                        onChange={(e) => setCatatanKesehatan(e.target.value)}
                        className="w-full bg-neutral-50 border border-neutral-200 p-3 rounded-xl text-sm font-medium focus:ring-2 focus:ring-emerald-400 focus:bg-white"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-neutral-600 mb-1">Keluhan Punggung (LBP/Kaku)</label>
                      <input
                        id="assess-back-pain"
                        type="text"
                        placeholder="e.g. Pegal lumbar kanan bawah"
                        value={keluhanPunggung}
                        onChange={(e) => setKeluhanPunggung(e.target.value)}
                        className="w-full bg-neutral-50 border border-neutral-200 p-3 rounded-xl text-sm font-medium focus:ring-2 focus:ring-emerald-400 focus:bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-neutral-600 mb-1">Keluhan Lutut (Bunyi/Sakit)</label>
                      <input
                        id="assess-knee-pain"
                        type="text"
                        placeholder="e.g. Lutut berbunyi saat squat penuh"
                        value={keluhanLutut}
                        onChange={(e) => setKeluhanLutut(e.target.value)}
                        className="w-full bg-neutral-50 border border-neutral-200 p-3 rounded-xl text-sm font-medium focus:ring-2 focus:ring-emerald-400 focus:bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-neutral-600 mb-1">Keluhan Sendi Lain (Bahu/Wrist)</label>
                      <input
                        id="assess-joint-pain"
                        type="text"
                        placeholder="e.g. Bahu kanan berbunyi rotasi"
                        value={keluhanSendi}
                        onChange={(e) => setKeluhanSendi(e.target.value)}
                        className="w-full bg-neutral-50 border border-neutral-200 p-3 rounded-xl text-sm font-medium focus:ring-2 focus:ring-emerald-400 focus:bg-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-neutral-600 mb-1">Batasan Gerakan Mekanikal (Kaku Fleksibilitas / Sendi)</label>
                    <textarea
                      id="assess-limiting-movement"
                      rows={2}
                      placeholder="Contoh: Hamstring sangat ketat (kaku rdl), fleksi pergelangan kaki terbatas (ankle mobility rendah)."
                      value={batasanGerakan}
                      onChange={(e) => setBatasanGerakan(e.target.value)}
                      className="w-full bg-neutral-50 border border-neutral-200 p-3 rounded-xl text-sm font-medium focus:ring-2 focus:ring-emerald-400 focus:bg-white"
                    />
                  </div>
                </motion.div>
              )}

              {/* SECTION E: PREFERENSI LATIHAN */}
              {activeSection === 5 && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
                  <div>
                    <h3 className="text-lg font-black text-neutral-900">Seksi E: Minat & Preferensi Latihan</h3>
                    <p className="text-neutral-400 text-xs mt-0.5 font-sans">Kalkulasikan porsi gerakan gym favorit untuk menanamkan motivasi menyenangkan klien harian.</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                    <div>
                      <label className="block text-xs font-bold text-neutral-600 mb-1">Latihan yang Paling Disukai</label>
                      <input
                        id="assess-fav-movement"
                        type="text"
                        placeholder="Contoh: Cable chest press, latihan paha luar, sirkuit HIIT"
                        value={latihanDisukai}
                        onChange={(e) => setLatihanDisukai(e.target.value)}
                        className="w-full bg-neutral-50 border border-neutral-200 p-3 rounded-xl text-sm font-medium focus:ring-2 focus:ring-emerald-400 focus:bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-neutral-600 mb-1">Latihan yang Tidak Disukai / Dihindari</label>
                      <input
                        id="assess-disliked-movement"
                        type="text"
                        placeholder="Contoh: Burpees melelahkan, lunges karena sakit sendi paha"
                        value={latihanTidakDisukai}
                        onChange={(e) => setLatihanTidakDisukai(e.target.value)}
                        className="w-full bg-neutral-50 border border-neutral-200 p-3 rounded-xl text-sm font-medium focus:ring-2 focus:ring-emerald-400 focus:bg-white"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-neutral-600 mb-1">Alat Gym yang Tersedia di Fasilitas Klien</label>
                      <input
                        id="assess-available-gears"
                        type="text"
                        placeholder="Contoh: Dumbbell rumahan (maks 10kg), gym komersial Mega Gym, kabel machine lengkap"
                        value={alatTersedia}
                        onChange={(e) => setAlatTersedia(e.target.value)}
                        className="w-full bg-neutral-50 border border-neutral-200 p-3 rounded-xl text-sm font-semibold focus:ring-2 focus:ring-emerald-400 focus:bg-white"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-neutral-600 mb-1">Catatan Tambahan & Arahan Trainer Selaku Coach</label>
                      <textarea
                        id="assess-trainer-feedback"
                        rows={2}
                        placeholder="Contoh: Klien bersikeras berfokus pada repetisi ketat di awal. Fokus bimbingan pada teknik pernapasan perut."
                        value={catatanTrainer}
                        onChange={(e) => setCatatanTrainer(e.target.value)}
                        className="w-full bg-neutral-50 border border-neutral-200 p-3 rounded-xl text-sm font-semibold focus:ring-2 focus:ring-emerald-400 focus:bg-white"
                      />
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Form Navigation Action Board */}
              <div className="flex justify-between items-center pt-6 border-t border-neutral-100 mt-6 font-semibold select-none">
                {activeSection > 1 ? (
                  <button
                    id="back-step-btn"
                    type="button"
                    onClick={() => validateAndNext(activeSection - 1)}
                    className="px-5 py-3 border border-neutral-200 hover:bg-neutral-50 text-neutral-600 text-xs font-bold rounded-xl cursor-pointer dynamic-active active:scale-95 transition-all"
                  >
                    Sebelumnya
                  </button>
                ) : (
                  <button
                    id="back-list-btn"
                    type="button"
                    onClick={onBack}
                    className="px-5 py-3 border border-neutral-200 hover:bg-neutral-50 text-neutral-500 text-xs font-bold rounded-xl cursor-pointer dynamic-active active:scale-95 transition-all"
                  >
                    Batal
                  </button>
                )}

                {activeSection < 5 ? (
                  <button
                    id="next-step-btn"
                    type="button"
                    onClick={() => validateAndNext(activeSection + 1)}
                    className="bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-extrabold px-6 py-3 rounded-xl cursor-pointer dynamic-active active:scale-95 transition-all flex items-center space-x-1"
                  >
                    <span>Lanjut Bagian</span>
                    <span className="font-mono bg-neutral-800 text-emerald-400 px-1.5 py-0.5 rounded text-[10px] ml-1">{activeSection + 1}/5</span>
                  </button>
                ) : (
                  <button
                    id="assess-save-btn"
                    type="submit"
                    className="bg-emerald-500 hover:bg-emerald-600 text-neutral-950 text-xs font-black px-7 py-3 rounded-xl cursor-pointer hover:shadow-md transition-all active:scale-95 flex items-center space-x-2"
                  >
                    <ClipboardCheck className="w-4 h-4 text-neutral-950 stroke-[2.5]" />
                    <span>SIMPAN ASSESSMENT AWAL</span>
                  </button>
                )}
              </div>

            </form>
          </div>
        </div>

      </div>

    </div>
  );
}
