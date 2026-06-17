import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ArrowLeft, 
  Trash2, 
  Plus, 
  Sparkles, 
  Save, 
  FileText, 
  Clock, 
  Info, 
  Dumbbell, 
  AlertTriangle,
  Smile,
  Activity,
  Award,
  ChevronRight,
  Edit2,
  CheckCircle,
  HelpCircle,
  TrendingUp,
  X,
  Play,
  Share2,
  PlusCircle
} from 'lucide-react';
import { Member, Session, WorkoutLog, DetailedAISummary } from '../types';
import { sampleExercises } from '../data/exercisePresets';

interface SessionDetailViewProps {
  session: Session;
  member: Member;
  onNavigate: (view: string, params?: any) => void;
  onUpdateSession: (updatedSession: Session) => void;
}

export default function SessionDetailView({ 
  session, 
  member, 
  onNavigate, 
  onUpdateSession 
}: SessionDetailViewProps) {
  
  // Session details local states (synchronized on save/updates)
  const [status, setStatus] = useState<Session['status']>(session.status);
  const [durasi, setDurasi] = useState<number>(session.durasi);
  const [fokusSesi, setFokusSesi] = useState<string>(session.fokusSesi);
  const [energiMember, setEnergiMember] = useState<number>(session.energiMember || 4);
  const [performa, setPerforma] = useState<number>(session.performa || 4);
  const [keluhanNyeri, setKeluhanNyeri] = useState<string>(session.keluhanNyeri || 'Tidak ada');
  const [areaNyeri, setAreaNyeri] = useState<string>(session.areaNyeri || '');
  const [catatanTrainer, setCatatanTrainer] = useState<string>(session.catatanTrainer || '');

  // Modals / Overlays Visibility State
  const [showEditSessionModal, setShowEditSessionModal] = useState(false);
  const [showAddLog, setShowAddLog] = useState(false);
  const [showAISummaryAlert, setShowAISummaryAlert] = useState(false);
  
  // Workout edit mode states
  const [editingLogId, setEditingLogId] = useState<string | null>(null);

  // Form States for creating/editing a workout log
  const [selectedPresetName, setSelectedPresetName] = useState('');
  const [customExerciseName, setCustomExerciseName] = useState('');
  const [kategori, setKategori] = useState('Strength');
  const [sets, setSets] = useState<number>(3);
  const [reps, setReps] = useState<number>(10);
  const [beban, setBeban] = useState<number>(10);
  const [satuanBeban, setSatuanBeban] = useState<'kg' | 'bodyweight' | 'assisted'>('kg');
  const [durasiLatihan, setDurasiLatihan] = useState<number>(5);
  const [rpe, setRpe] = useState<number>(7);
  const [catatanTeknik, setCatatanTeknik] = useState('');

  const [isGeneratingSummary, setIsGeneratingSummary] = useState(false);
  const [isEditingSummary, setIsEditingSummary] = useState(false);
  const [summaryEditForm, setSummaryEditForm] = useState<DetailedAISummary | null>(null);

  // Auto-fill category when preset is selected
  const handlePresetChange = (name: string) => {
    setSelectedPresetName(name);
    if (name) {
      const found = sampleExercises.find((ex) => ex.nama === name);
      if (found) {
        setKategori(found.kategori);
      }
    }
  };

  const handleSaveSessionProps = () => {
    onUpdateSession({
      ...session,
      status,
      durasi,
      fokusSesi,
      energiMember,
      performa,
      keluhanNyeri,
      areaNyeri,
      catatanTrainer
    });
    setShowEditSessionModal(false);
  };

  // Instant Mark Session Completed
  const handleMarkAsCompleted = () => {
    onUpdateSession({
      ...session,
      status: 'Completed',
      energiMember: energiMember || 4,
      performa: performa || 4,
      keluhanNyeri: keluhanNyeri || 'Tidak ada',
      areaNyeri: areaNyeri || ''
    });
    setStatus('Completed');
  };

  // Quick prepopulated presets for quick appending in one-tap
  const handleQuickAdd = (exerciseName: string) => {
    // Generate sensible defaults depending on target exercise
    let cat = 'Strength';
    let setsVal = 3;
    let repsVal = 10;
    let weightVal = 10;
    let unit: 'kg' | 'bodyweight' | 'assisted' = 'kg';
    let durLimit = 5;
    let rpeScore = 7;
    let note = 'Koreksi posture harian di bawah pantauan.';

    if (exerciseName === 'Treadmill Walk') {
      cat = 'Cardio';
      setsVal = 1;
      repsVal = 1;
      weightVal = 0;
      unit = 'bodyweight';
      durLimit = 15;
      rpeScore = 5;
      note = 'Pemanasan ringan untuk adaptasi kardio.';
    } else if (exerciseName === 'Bike') {
      cat = 'Cardio';
      setsVal = 1;
      repsVal = 1;
      weightVal = 0;
      unit = 'bodyweight';
      durLimit = 10;
      rpeScore = 5;
      note = 'Cardio recovery.';
    } else if (exerciseName === 'Glute Bridge') {
      cat = 'Mobility';
      setsVal = 3;
      repsVal = 15;
      weightVal = 0;
      unit = 'bodyweight';
      durLimit = 4;
      rpeScore = 6;
      note = 'Remas glutes pada puncak konstraksi.';
    } else if (exerciseName === 'Dead Bug') {
      cat = 'Core';
      setsVal = 3;
      repsVal = 10;
      weightVal = 0;
      unit = 'bodyweight';
      durLimit = 4;
      rpeScore = 6;
      note = 'Jaga punggung bawah tetap menempel ke lantai.';
    } else if (exerciseName === 'Plank') {
      cat = 'Core';
      setsVal = 3;
      repsVal = 1;
      weightVal = 0;
      unit = 'bodyweight';
      durLimit = 45; // seconds
      rpeScore = 7;
      note = 'Fokus pelvic tilt posterior.';
    } else if (exerciseName === 'Goblet Squat') {
      cat = 'Strength';
      weightVal = 12;
    } else if (exerciseName === 'Lat Pulldown') {
      cat = 'Strength';
      weightVal = 35;
    } else if (exerciseName === 'Dumbbell Row') {
      cat = 'Strength';
      weightVal = 12;
    }

    const newQuickLog: WorkoutLog = {
      id: `w-log-${Date.now()}`,
      namaLatihan: exerciseName,
      kategori: cat,
      sets: setsVal,
      reps: repsVal,
      beban: weightVal,
      satuanBeban: unit,
      durasi: durLimit,
      rpe: rpeScore,
      catatanTeknik: note
    };

    onUpdateSession({
      ...session,
      workoutLogs: [...session.workoutLogs, newQuickLog]
    });
  };

  const handleAddWorkoutLog = (e: React.FormEvent) => {
    e.preventDefault();
    const finalName = selectedPresetName || customExerciseName;
    if (!finalName.trim()) return;

    const newLog: WorkoutLog = {
      id: `w-log-${Date.now()}`,
      namaLatihan: finalName,
      kategori,
      sets,
      reps,
      beban,
      satuanBeban,
      durasi: durasiLatihan,
      rpe,
      catatanTeknik
    };

    onUpdateSession({
      ...session,
      workoutLogs: [...session.workoutLogs, newLog]
    });

    // Reset Form fields
    setSelectedPresetName('');
    setCustomExerciseName('');
    setSets(3);
    setReps(10);
    setBeban(10);
    setSatuanBeban('kg');
    setDurasiLatihan(5);
    setRpe(7);
    setCatatanTeknik('');
    setShowAddLog(false);
  };

  // Launch Exercise Log editor dialog
  const handleOpenEditLog = (log: WorkoutLog) => {
    setEditingLogId(log.id);
    setSelectedPresetName(log.namaLatihan);
    setKategori(log.kategori);
    setSets(log.sets);
    setReps(log.reps);
    setBeban(log.beban);
    setSatuanBeban(log.satuanBeban || 'kg');
    setDurasiLatihan(log.durasi || 5);
    setRpe(log.rpe);
    setCatatanTeknik(log.catatanTeknik || '');
    setShowAddLog(true);
  };

  const handleUpdateWorkoutLog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingLogId) return;

    const finalName = selectedPresetName || customExerciseName;

    const updatedLogs = session.workoutLogs.map((log) => {
      if (log.id === editingLogId) {
        return {
          ...log,
          namaLatihan: finalName,
          kategori,
          sets,
          reps,
          beban,
          satuanBeban,
          durasi: durasiLatihan,
          rpe,
          catatanTeknik
        };
      }
      return log;
    });

    onUpdateSession({
      ...session,
      workoutLogs: updatedLogs
    });

    // Reset editor fields
    setEditingLogId(null);
    setSelectedPresetName('');
    setCustomExerciseName('');
    setSets(3);
    setReps(10);
    setBeban(10);
    setSatuanBeban('kg');
    setDurasiLatihan(5);
    setRpe(7);
    setCatatanTeknik('');
    setShowAddLog(false);
  };

  const handleDeleteWorkoutLog = (logId: string) => {
    if (confirm('Ubah atau hapus gerakan ini dari log latihan harian?')) {
      onUpdateSession({
        ...session,
        workoutLogs: session.workoutLogs.filter((log) => log.id !== logId)
      });
    }
  };

  // Reusable tactile stepper component logic
  const renderStepper = (
    value: number, 
    onChange: (val: number) => void, 
    min = 0, 
    step = 1, 
    unitLabel = ""
  ) => {
    return (
      <div className="flex items-center space-x-1.5 justify-between bg-neutral-800 border border-neutral-700 h-11 px-1.5 rounded-xl">
        <button
          type="button"
          onClick={() => onChange(Math.max(min, value - step))}
          className="w-8 h-8 rounded-lg flex items-center justify-center font-extrabold text-neutral-300 hover:bg-neutral-700 hover:text-white transition-colors cursor-pointer select-none border border-neutral-600/30 shadow-xs"
        >
          -
        </button>
        <div className="text-center flex-1 font-mono font-black text-white text-xs">
          {value} <span className="text-[9px] text-neutral-400 font-sans block leading-none mt-0.5">{unitLabel}</span>
        </div>
        <button
          type="button"
          onClick={() => onChange(value + step)}
          className="w-8 h-8 rounded-lg flex items-center justify-center font-extrabold text-neutral-300 hover:bg-neutral-700 hover:text-white transition-colors cursor-pointer select-none border border-neutral-600/30 shadow-xs"
        >
          +
        </button>
      </div>
    );
  };

  const isCompletedState = status === 'Completed' || (session.status as any) === 'Selesai';
  const isPlannedState = status === 'Planned' || (session.status as any) === 'Terjadwal';

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      
      {/* Header Back bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-neutral-100">
        <button
          id="session-detail-back"
          onClick={() => onNavigate('member-detail', { memberId: session.memberId })}
          className="flex items-center space-x-1 px-3 py-2 border border-neutral-200 bg-white hover:bg-neutral-50 rounded-xl transition-all cursor-pointer text-xs font-bold text-neutral-600 self-start"
        >
          <ArrowLeft className="w-4 h-4 text-neutral-400" />
          <span>Kembali ke Detail Klien</span>
        </button>

        <div className="flex flex-wrap gap-2">
          {/* TANDAI SELESAI ACTIONS BAR FOR PLANNED STATES */}
          {isPlannedState && (
            <button
              id="mark-completed-quick"
              onClick={handleMarkAsCompleted}
              className="flex items-center space-x-1.5 px-4 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-neutral-950 text-xs font-black rounded-xl transition-all cursor-pointer shadow-sm active:scale-98"
            >
              <CheckCircle className="w-4 h-4 stroke-[2.5]" />
              <span>Tandai Selesai Latihan</span>
            </button>
          )}

          <button
            id="edit-session-properties-btn"
            onClick={() => setShowEditSessionModal(true)}
            className="flex items-center space-x-1.5 px-4 py-2.5 bg-white border border-neutral-350 hover:bg-neutral-50 text-neutral-700 text-xs font-bold rounded-xl transition-all cursor-pointer shadow-xs"
          >
            <Edit2 className="w-3.5 h-3.5 text-neutral-400" />
            <span>Edit Data Sesi</span>
          </button>

          {session.workoutLogs.length > 0 && (
            <button
              id="view-report-preview-btn"
              onClick={() => onNavigate('report-preview', { sessionId: session.id })}
              className="flex items-center space-x-1.5 px-4 py-2.5 bg-neutral-900 hover:bg-neutral-850 text-white text-xs font-black rounded-xl transition-all cursor-pointer shadow-xs"
            >
              <FileText className="w-4 h-4 text-emerald-400 stroke-[2.2]" />
              <span>Preview PDF Sesi</span>
            </button>
          )}
        </div>
      </div>

      {/* CORE INFO BAR (CARD HEADER) */}
      <div className="bg-gradient-to-br from-neutral-900 to-neutral-800 text-white p-5 md:p-6 rounded-3xl border border-neutral-850 shadow-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center space-x-2.5">
              <span className="text-[10px] font-mono font-bold uppercase tracking-widest bg-white/10 dark:bg-black/20 text-emerald-400 px-2 py-0.5 rounded-md">
                Klien: {member?.nama}
              </span>
              <span className={`text-[9px] font-bold tracking-wider px-2 py-0.5 rounded-full border uppercase ${
                isCompletedState 
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                  : 'bg-blue-500/10 border-blue-500/30 text-blue-300'
              }`}>
                {session.status}
              </span>
            </div>
            <h3 className="text-xl md:text-2xl font-extrabold tracking-tight">Sesi Ke-{session.sesiKe}: {session.fokusSesi}</h3>
            
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-neutral-300 pt-0.5 font-medium">
              <span className="flex items-center"><Clock className="w-3.5 h-3.5 text-emerald-400 mr-1.5 shrink-0" /> {session.tanggalSesi}</span>
              <span>•</span>
              <span>⌛ {session.durasi} Menit Latihan</span>
              <span>•</span>
              <span>💪 {session.workoutLogs.length} Gerakan</span>
            </div>
          </div>

          <div className="flex gap-2 shrink-0 border-t md:border-t-0 border-neutral-700/50 pt-3 md:pt-0">
            {isCompletedState && (
              <div className="flex gap-2">
                <span className="bg-white/5 border border-white/10 p-2 px-3 rounded-xl text-center">
                  <span className="text-[10px] text-neutral-400 block font-bold leading-none mb-1">ENERG</span>
                  <span className="font-mono font-black text-emerald-400 text-sm leading-none">{session.energiMember || '-'}/5</span>
                </span>
                <span className="bg-white/5 border border-white/10 p-2 px-3 rounded-xl text-center">
                  <span className="text-[10px] text-neutral-400 block font-bold leading-none mb-1">PERF</span>
                  <span className="font-mono font-black text-sky-400 text-sm leading-none">{session.performa || '-'}/5</span>
                </span>
                <span className="bg-white/5 border border-white/10 p-2 px-3 rounded-xl text-center">
                  <span className="text-[10px] text-neutral-400 block font-bold leading-none mb-1">NYERI</span>
                  <span className="font-mono font-black text-rose-400 text-xs leading-none">{session.keluhanNyeri || 'Aman'}</span>
                </span>
              </div>
            )}
          </div>
        </div>
        
        {session.catatanTrainer && (
          <div className="bg-white/5 border border-white/10 p-3 rounded-2xl mt-4 text-xs text-neutral-200 leading-relaxed font-serif">
            <strong className="text-emerald-400 font-sans font-bold text-[10px] uppercase block tracking-wider mb-1">Catatan Evaluasi Trainer:</strong>
            &ldquo;{session.catatanTrainer}&rdquo;
          </div>
        )}
      </div>

      {/* QUICK ADD EXERCISE PANEL (CONVENIENT TAP CONTROLLERS FOR COMMON EXERCISES AT GYM) */}
      <div className="bg-white rounded-3xl border border-neutral-250 p-5 md:p-6 shadow-xs space-y-3">
        <div className="flex items-center space-x-2 pb-1 border-b border-neutral-100">
          <TrendingUp className="w-5 h-5 text-emerald-600" />
          <h4 className="font-extrabold text-neutral-900 text-sm">Instant Quick Add (Satu Tap di Gym Floor)</h4>
        </div>
        <p className="text-[11px] text-neutral-400">Ketuk gerakan di bawah untuk menambahkan langsung ke workout log dengan setelan standar:</p>
        
        <div className="flex flex-wrap gap-2 pt-1">
          {['Treadmill Walk', 'Goblet Squat', 'Lat Pulldown', 'Dumbbell Row', 'Glute Bridge', 'Dead Bug', 'Plank', 'Bike'].map((quickEx) => {
            return (
              <button
                key={quickEx}
                type="button"
                onClick={() => {
                  handleQuickAdd(quickEx);
                }}
                className="bg-neutral-50 hover:bg-emerald-50 text-neutral-700 hover:text-emerald-800 border border-neutral-200 hover:border-emerald-300 text-xs font-semibold p-2.5 px-3.5 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 active:scale-95 shadow-2xs"
              >
                <Plus className="w-3.5 h-3.5 text-emerald-600 stroke-[2.5]" />
                <span>{quickEx}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* THREE COLUMN GRID : Sesi Properties & Workout Loggers */}
      <div className="space-y-5">
        
        {/* WORKOUT LIST LOGS (ADD CORE EXERCISES) */}
        <div className="space-y-4">
          
          {/* Workout Logs Header */}
          <div className="flex justify-between items-center bg-white p-3 md:p-4 rounded-2xl border border-neutral-200 shadow-3xs">
            <div>
              <h4 className="font-extrabold text-neutral-900 text-base flex items-center gap-1.5">
                <Dumbbell className="w-5 h-5 text-emerald-600" />
                <span>Rincian Gerakan Workout ({session.workoutLogs.length})</span>
              </h4>
            </div>

            {!showAddLog && (
              <button
                id="open-add-workout"
                onClick={() => {
                  setEditingLogId(null);
                  setSelectedPresetName('');
                  setCustomExerciseName('');
                  setSets(3);
                  setReps(10);
                  setBeban(10);
                  setSatuanBeban('kg');
                  setDurasiLatihan(5);
                  setRpe(7);
                  setCatatanTeknik('');
                  setShowAddLog(true);
                }}
                className="flex items-center space-x-1.5 bg-emerald-500 hover:bg-emerald-600 text-neutral-950 font-black text-xs px-4 py-3 rounded-xl transition-all cursor-pointer shadow-xs active:scale-98"
              >
                <Plus className="w-4 h-4 stroke-[2.5]" />
                <span>Tambah Latihan Manual</span>
              </button>
            )}
          </div>

          {/* WORKOUT ADD / EDIT LOG FORM DIALOG OVERLAY */}
          {showAddLog && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-neutral-900 text-white p-5 md:p-6 rounded-3xl shadow-xl space-y-4 border-2 border-emerald-400"
            >
              <div className="flex justify-between items-center border-b border-neutral-800 pb-2.5">
                <span className="font-extrabold text-sm text-emerald-400 uppercase tracking-wider flex items-center gap-2">
                  <PlusCircle className="w-5 h-5 stroke-[2]" />
                  <span>{editingLogId ? 'Edit Gerakan Latihan' : 'Tambah Gerakan Latihan'}</span>
                </span>
                <button 
                  id="close-add-workout"
                  type="button" 
                  onClick={() => setShowAddLog(false)} 
                  className="p-1 text-neutral-400 hover:text-white hover:bg-neutral-800 rounded-lg transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={editingLogId ? handleUpdateWorkoutLog : handleAddWorkoutLog} className="space-y-4.5">
                
                {/* Exercise selection row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  
                  {/* Preset Autocomplete Select */}
                  <div>
                    <label className="block text-[10px] font-mono font-bold text-neutral-400 uppercase mb-1.5">Autocomplete Populer</label>
                    <select
                      id="preset-exercise-select"
                      value={selectedPresetName}
                      onChange={(e) => handlePresetChange(e.target.value)}
                      className="w-full bg-neutral-800 border border-neutral-700 text-white text-xs h-11 px-3 rounded-xl focus:ring-2 focus:ring-emerald-400 focus:outline-hidden font-semibold"
                    >
                      <option value="">-- Ketik Bebas / Kustom --</option>
                      {sampleExercises.map(ex => (
                        <option key={ex.nama} value={ex.nama}>{ex.nama} ({ex.kategori})</option>
                      ))}
                    </select>
                  </div>

                  {/* Free Text Input (if selectedPresetName is blank) */}
                  {!selectedPresetName && (
                    <div>
                      <label className="block text-[10px] font-mono font-bold text-neutral-400 uppercase mb-1.5">Nama Gerakan Kustom</label>
                      <input
                        id="custom-exercise-input"
                        type="text"
                        required
                        placeholder="Contoh: Barbell Row / Cable Lateral Raise"
                        value={customExerciseName}
                        onChange={(e) => setCustomExerciseName(e.target.value)}
                        className="w-full bg-neutral-800 border border-neutral-700 text-white text-xs h-11 px-3 rounded-xl focus:ring-2 focus:ring-emerald-400"
                      />
                    </div>
                  )}

                  {selectedPresetName && (
                    <div>
                      <label className="block text-[10px] font-mono font-bold text-neutral-400 uppercase mb-1.5">Kategori Gerakan</label>
                      <input
                        id="exercise-category"
                        type="text"
                        disabled
                        value={kategori}
                        className="w-full bg-neutral-800/60 border border-neutral-750 text-neutral-400 text-xs h-11 px-3 rounded-xl cursor-not-allowed font-medium"
                      />
                    </div>
                  )}
                </div>

                {/* Sub Row : Kategori (Custom edit) & Satuan Beban */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {!selectedPresetName && (
                    <div>
                      <label className="block text-[10px] font-mono font-bold text-neutral-400 uppercase mb-1.5">Kategori Latihan</label>
                      <select
                        value={kategori}
                        onChange={(e) => setKategori(e.target.value)}
                        className="w-full bg-neutral-800 border border-neutral-700 text-white text-xs h-11 px-3 rounded-xl focus:ring-2 focus:ring-emerald-400 focus:outline-hidden font-semibold"
                      >
                        <option value="Warm Up">Warm Up</option>
                        <option value="Strength">Strength</option>
                        <option value="Cardio">Cardio</option>
                        <option value="Core">Core</option>
                        <option value="Mobility">Mobility</option>
                        <option value="Cooldown">Cooldown</option>
                      </select>
                    </div>
                  )}

                  <div>
                    <label className="block text-[10px] font-mono font-bold text-neutral-400 uppercase mb-1.5">Satuan Beban</label>
                    <div className="grid grid-cols-3 gap-1.5 bg-neutral-800 p-1 rounded-xl border border-neutral-700 h-11">
                      {(['kg', 'bodyweight', 'assisted'] as const).map((unit) => {
                        const isSelected = satuanBeban === unit;
                        return (
                          <button
                            key={unit}
                            type="button"
                            onClick={() => setSatuanBeban(unit)}
                            className={`text-[9px] font-mono font-black uppercase rounded-lg transition-colors cursor-pointer leading-none text-center ${
                              isSelected ? 'bg-emerald-500 text-neutral-950 font-black' : 'text-neutral-400 hover:text-white hover:bg-neutral-750'
                            }`}
                          >
                            {unit}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Gym tactile steppers : sets, reps, beban, durasi */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-[10px] font-mono font-bold text-neutral-400 uppercase mb-1.5">Set Count</label>
                    {renderStepper(sets, setSets, 1, 1, "Sets")}
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono font-bold text-neutral-400 uppercase mb-1.5">Reps per set</label>
                    {renderStepper(reps, setReps, 1, 1, "Reps")}
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono font-bold text-neutral-400 uppercase mb-1.5">Beban ({satuanBeban})</label>
                    {renderStepper(beban, setBeban, 0, satuanBeban === 'kg' ? 2.5 : 1, satuanBeban)}
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono font-bold text-neutral-400 uppercase mb-1.5">Durasi (Menit)</label>
                    {renderStepper(durasiLatihan, setDurasiLatihan, 0, 1, "Menit")}
                  </div>
                </div>

                {/* RPE & Technique comments */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {/* RPE Selector slider */}
                  <div className="sm:col-span-1">
                    <div className="flex justify-between items-center text-[10px] font-mono text-neutral-400 uppercase mb-1.5">
                      <span>RPE (Intensitas 1-10)</span>
                      <span className="text-emerald-400 font-black text-xs">RPE {rpe} / 10</span>
                    </div>
                    <input
                      id="slider-rpe"
                      type="range"
                      min="1"
                      max="10"
                      value={rpe}
                      onChange={(e) => setRpe(Number(e.target.value))}
                      className="w-full accent-emerald-500 cursor-pointer h-2 bg-neutral-700 rounded-lg appearance-none"
                    />
                    <div className="flex justify-between text-[8px] font-bold text-neutral-500 select-none mt-1">
                      <span>Ringan (5)</span>
                      <span>Hampir Gagal (10)</span>
                    </div>
                  </div>

                  {/* Technique instruction notes */}
                  <div className="sm:col-span-2">
                    <label className="block text-[10px] font-mono font-bold text-neutral-400 uppercase mb-1.5">Instruksi Form / Catatan Teknik</label>
                    <input
                      id="workout-technique"
                      type="text"
                      placeholder="e.g. Dada tegap dibusungkan, kontraksikan scapula di set akhir"
                      value={catatanTeknik}
                      onChange={(e) => setCatatanTeknik(e.target.value)}
                      className="w-full bg-neutral-800 border border-neutral-700 text-white text-xs h-11 px-3 rounded-xl focus:ring-2 focus:ring-emerald-400 font-medium"
                    />
                  </div>
                </div>

                {/* Buttons submissions */}
                <div className="flex justify-end pt-3 border-t border-neutral-800 gap-2">
                  <button
                    id="cancel-add-workout-btn"
                    type="button"
                    onClick={() => setShowAddLog(false)}
                    className="px-4 py-2.5 text-xs font-bold text-neutral-400 hover:text-white transition-colors bg-neutral-800 rounded-xl cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    id="confirm-add-workout-btn"
                    type="submit"
                    className="bg-emerald-500 hover:bg-emerald-400 text-neutral-950 font-black text-xs px-5 py-2.5 rounded-xl transition-all cursor-pointer shadow-md"
                  >
                    {editingLogId ? 'Perbarui Catatan Log' : 'Simpan ke Hari Ini'}
                  </button>
                </div>

              </form>
            </motion.div>
          )}

          {/* EXERCISES DISPLAY CONTAINER (RESPONSIVE REDIRECTS) */}
          <div className="space-y-3">
            {session.workoutLogs.length === 0 ? (
              <div className="bg-white border border-dashed border-neutral-250 rounded-3xl p-12 text-center shadow-xs">
                <div className="w-12 h-12 bg-neutral-50 rounded-xl flex items-center justify-center text-neutral-400 mx-auto mb-3">
                  <Dumbbell className="w-6 h-6" />
                </div>
                <h5 className="font-bold text-neutral-800 text-sm">Latihan Sesi Masih Kosong</h5>
                <p className="text-neutral-410 text-xs mt-1 max-w-xs mx-auto leading-relaxed">
                  Gunakan bagian **Instant Quick Add** di atas untuk mendaftarkan gerakan latihan lazim dengan satu sentuhan jari. Atau ketuk **Tambah Latihan Manual**.
                </p>
              </div>
            ) : (
              <>
                {/* 1) MOBILE COMPACT CARD DISPLAY (block md:hidden) */}
                <div className="block md:hidden space-y-3">
                  {session.workoutLogs.map((log) => {
                    const exerciseUnit = log.satuanBeban || 'kg';
                    return (
                      <div 
                        key={log.id}
                        className="bg-white p-4.5 rounded-2xl border border-neutral-200 shadow-3xs hover:border-emerald-400 transition-all space-y-3.5 relative overflow-hidden group"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[9px] uppercase font-mono font-black text-neutral-500 bg-neutral-100 px-2 py-0.5 rounded">
                            {log.kategori}
                          </span>
                          <div className="flex space-x-1 shrink-0">
                            <button
                              onClick={() => handleOpenEditLog(log)}
                              className="p-1.5 rounded-lg text-neutral-400 hover:text-emerald-600 hover:bg-emerald-50 transition-colors"
                              title="Edit Latihan"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeleteWorkoutLog(log.id)}
                              className="p-1.5 rounded-lg text-neutral-400 hover:text-rose-650 hover:bg-rose-50 transition-colors"
                              title="Hapus Latihan"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <div>
                          <h5 className="font-extrabold text-neutral-900 text-base leading-tight">
                            {log.namaLatihan}
                          </h5>
                          
                          <div className="flex flex-wrap gap-2 mt-2">
                            <span className="font-mono font-black text-[11px] text-emerald-800 bg-emerald-50 rounded-lg px-2 py-1 border border-emerald-100/50">
                              {log.sets} Set x {log.reps} Reps
                            </span>
                            {log.beban > 0 && (
                              <span className="font-mono text-[11px] text-neutral-600 bg-neutral-100 rounded-lg px-2 py-1">
                                Beban: {log.beban} {exerciseUnit}
                              </span>
                            )}
                            {log.durasi !== undefined && log.durasi > 0 && (
                              <span className="font-mono text-[11px] text-neutral-600 bg-neutral-100 rounded-lg px-2 py-1">
                                Durasi: {log.durasi} menit
                              </span>
                            )}
                            <span className="font-mono text-[11px] text-sky-850 bg-sky-50 rounded-lg px-2 py-1">
                              RPE {log.rpe} / 10
                            </span>
                          </div>
                        </div>

                        {log.catatanTeknik && (
                          <div className="text-[11px] text-neutral-600 bg-neutral-50 p-2.5 rounded-xl border border-neutral-150 relative">
                            <span className="font-extrabold text-neutral-500 uppercase tracking-widest font-sans text-[8px] block mb-1">Teknik & Form Feedback:</span>
                            &ldquo;{log.catatanTeknik}&rdquo;
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* 2) DESKTOP PROFESSIONAL HTML TABLE (hidden md:block) */}
                <div className="hidden md:block bg-white rounded-2xl border border-neutral-200 overflow-hidden shadow-xs">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-neutral-50 border-b border-neutral-150 text-[10px] font-mono font-bold uppercase tracking-wider text-neutral-400 select-none">
                        <th className="py-3 px-4">Nama Gerakan Klien</th>
                        <th className="py-3 px-4">Kategori</th>
                        <th className="py-3 px-4">Sirkuit Log (Set x Reps)</th>
                        <th className="py-3 px-4">Beban Kerja</th>
                        <th className="py-3 px-4">RPE</th>
                        <th className="py-3 px-4">Durasi Sesi</th>
                        <th className="py-3 px-4">Catatan Teknik</th>
                        <th className="py-3 px-4 text-right">Tindakan</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-100 text-xs font-semibold text-neutral-700">
                      {session.workoutLogs.map((log) => {
                        const exerciseUnit = log.satuanBeban || 'kg';
                        return (
                          <tr key={log.id} className="hover:bg-neutral-50/50 transition-colors">
                            <td className="py-3.5 px-4 font-extrabold text-neutral-900">{log.namaLatihan}</td>
                            <td className="py-3.5 px-4">
                              <span className="text-[9px] font-mono tracking-wider font-bold bg-neutral-100 text-neutral-600 px-2 py-0.5 rounded-md uppercase">
                                {log.kategori}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 font-mono">
                              <strong className="text-emerald-700">{log.sets}</strong> Set x <strong className="text-emerald-700">{log.reps}</strong> Reps
                            </td>
                            <td className="py-3.5 px-4 font-mono">{log.beban > 0 ? `${log.beban} ${exerciseUnit}` : 'Bodyweight'}</td>
                            <td className="py-3.5 px-4 font-mono">
                              <span className="text-sky-700 bg-sky-50 px-1.5 py-0.5 rounded font-bold">RPE {log.rpe}</span>
                            </td>
                            <td className="py-3.5 px-4 font-mono">{log.durasi || '-'} menit</td>
                            <td className="py-3.5 px-4 max-w-xs text-neutral-505 truncate font-serif italic" title={log.catatanTeknik}>
                              {log.catatanTeknik || '-'}
                            </td>
                            <td className="py-3.5 px-4 text-right">
                              <div className="inline-flex space-x-1.5">
                                <button
                                  onClick={() => handleOpenEditLog(log)}
                                  className="p-1 rounded-lg text-neutral-400 hover:text-emerald-600 hover:bg-emerald-50 transition-colors"
                                  title="Edit Latihan"
                                >
                                  <Edit2 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => handleDeleteWorkoutLog(log.id)}
                                  className="p-1 rounded-lg text-neutral-400 hover:text-rose-500 hover:bg-rose-50 transition-colors"
                                  title="Hapus Latihan"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </>
            )}
                   {/* AI Session Summary section */}
          <div className="bg-white rounded-3xl border border-emerald-300 p-5 mt-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-100">
              <div className="flex items-center space-x-2">
                <Sparkles className="w-5 h-5 text-emerald-600 animate-pulse" />
                <h4 className="font-extrabold text-neutral-900 text-sm">Rangkuman Sesi Latihan AI Backend</h4>
              </div>
              {session.aiSummaryDetailed && !isEditingSummary && (
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setSummaryEditForm(session.aiSummaryDetailed || null);
                      setIsEditingSummary(true);
                    }}
                    className="text-xs bg-white border border-neutral-300 hover:bg-neutral-50 font-bold px-3 py-1.5 rounded-lg text-neutral-700 cursor-pointer flex items-center gap-1 shadow-2xs"
                  >
                    <Edit2 className="w-3 h-3 text-neutral-500" />
                    <span>Edit Summary</span>
                  </button>
                  <button
                    onClick={() => {
                      if (confirm('Reset ulang data ulasan summary kembali ke draf AI bawaan?')) {
                        const backup = {
      ringkasanSesi: 'AI Session Summary final dibuat dari backend. Gunakan panel AI Session Summary pada tab Sesi atau tombol Lihat Preview Laporan.',
      evaluasiPerforma: '',
      catatanTeknik: '',
      catatanPerhatian: '',
      rekomendasiSesi: '',
      homework: '',
      catatanTrainer: '',
    };
                        onUpdateSession({
                          ...session,
                          aiSummaryDetailed: backup,
                          aiSessionSummary: backup.ringkasanSesi,
                          reportStatus: 'Ready'
                        });
                        setSummaryEditForm(backup);
                      }
                    }}
                    className="text-xs bg-neutral-100 hover:bg-neutral-200 text-neutral-600 font-bold px-3 py-1.5 rounded-lg cursor-pointer"
                  >
                    Reset Simulasi AI
                  </button>
                </div>
              )}
            </div>

            {/* If Sesi is not Completed yet, show information reminder */}
            {!isCompletedState ? (
              <div className="p-4 bg-orange-50/50 border border-orange-100 text-orange-850 rounded-2xl flex items-start gap-2.5">
                <Info className="w-5 h-5 text-orange-600 shrink-0 mt-0.5" />
                <div>
                  <h5 className="font-extrabold text-xs">Selesaikan sesi terlebih dahulu untuk membuat ringkasan AI.</h5>
                  <p className="text-[11px] text-orange-700/90 mt-0.5 leading-relaxed">
                    Sistem asisten AI memerlukan parameter energi member dan data reps fungsional sesudah porsi olahraga ditandai **Selesai (Completed)** untuk menghitung ulasan anatomis. Ketuk tombol &ldquo;Tandai Selesai Latihan&rdquo; di paling atas halaman detail sebelum mengakses ringkasan.
                  </p>
                </div>
              </div>
            ) : isGeneratingSummary ? (
              <div className="p-10 text-center space-y-4">
                <p className="text-xs text-neutral-500 font-mono animate-pulse">Menghitung statistik biomekanik & progres harian...</p>
              </div>
            ) : !session.aiSummaryDetailed ? (
              <div className="p-6 bg-neutral-900 rounded-2xl text-white text-center space-y-3 relative overflow-hidden">
                <div className="absolute right-0 bottom-0 opacity-10 pointer-events-none transform translate-y-4">
                  <Sparkles className="w-24 h-24" />
                </div>
                <h5 className="font-bold text-xs">Ulasan AI Siap Di-Generate</h5>
                <p className="text-[10px] text-neutral-300 max-w-sm mx-auto leading-relaxed">
                  Data biomekanis, intensitas RPE, and kebugaran fisik member terdeteksi lengkap harian. Ketuk perintah di bawah untuk memulai instrumen draf laporan.
                </p>
                
                <button
                  onClick={() => {
                    setIsGeneratingSummary(true);
                    setTimeout(() => {
                      const generated = {
      ringkasanSesi: 'AI Session Summary final dibuat dari backend. Gunakan panel AI Session Summary pada tab Sesi atau tombol Lihat Preview Laporan.',
      evaluasiPerforma: '',
      catatanTeknik: '',
      catatanPerhatian: '',
      rekomendasiSesi: '',
      homework: '',
      catatanTrainer: '',
    };
                      onUpdateSession({
                        ...session,
                        aiSummaryDetailed: generated,
                        aiSessionSummary: generated.ringkasanSesi,
                        reportStatus: 'Ready'
                      });
                      setSummaryEditForm(generated);
                      setIsGeneratingSummary(false);
                    }, 500);
                  }}
                  className="bg-emerald-500 hover:bg-emerald-400 text-neutral-950 font-black text-xs px-5 py-3 rounded-xl transition-all inline-flex items-center space-x-1.5 shadow-md active:scale-98 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 stroke-[2.5]" />
                  <span>Gunakan AI Summary Backend</span>
                </button>
              </div>
            ) : isEditingSummary && summaryEditForm ? (
              /* Inline Summary Editor Panel */
              <div className="space-y-4 p-4.5 bg-neutral-50 rounded-2xl border border-neutral-200">
                <h5 className="font-extrabold text-xs text-neutral-800 uppercase tracking-wider border-b pb-2 mb-2">Edit Ringkasan AI & Parameter Sesi</h5>
                
                <div className="space-y-3 text-xs text-neutral-805">
                  <div>
                    <label className="block font-bold text-neutral-600 mb-1">Ringkasan Sesi</label>
                    <textarea
                      rows={2}
                      value={summaryEditForm.ringkasanSesi}
                      onChange={(e) => setSummaryEditForm({ ...summaryEditForm, ringkasanSesi: e.target.value })}
                      className="w-full bg-white border border-neutral-320 p-2.5 rounded-xl font-medium"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-neutral-600 mb-1">Evaluasi Performa Member</label>
                    <textarea
                      rows={2}
                      value={summaryEditForm.evaluasiPerforma}
                      onChange={(e) => setSummaryEditForm({ ...summaryEditForm, evaluasiPerforma: e.target.value })}
                      className="w-full bg-white border border-neutral-320 p-2.5 rounded-xl font-medium"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-neutral-600 mb-1">Catatan Teknik</label>
                    <textarea
                      rows={2}
                      value={summaryEditForm.catatanTeknik}
                      onChange={(e) => setSummaryEditForm({ ...summaryEditForm, catatanTeknik: e.target.value })}
                      className="w-full bg-white border border-neutral-320 p-2.5 rounded-xl font-medium"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-neutral-600 mb-1">Catatan Perhatian / Risk Note</label>
                    <textarea
                      rows={2}
                      value={summaryEditForm.catatanPerhatian}
                      onChange={(e) => setSummaryEditForm({ ...summaryEditForm, catatanPerhatian: e.target.value })}
                      className="w-full bg-white border border-neutral-320 p-2.5 rounded-xl font-medium"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-neutral-600 mb-1">Rekomendasi Sesi Berikutnya</label>
                    <textarea
                      rows={2}
                      value={summaryEditForm.rekomendasiSesi}
                      onChange={(e) => setSummaryEditForm({ ...summaryEditForm, rekomendasiSesi: e.target.value })}
                      className="w-full bg-white border border-neutral-320 p-2.5 rounded-xl font-medium"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-neutral-600 mb-1">Homework Ringan untuk Member</label>
                    <textarea
                      rows={2}
                      value={summaryEditForm.homework}
                      onChange={(e) => setSummaryEditForm({ ...summaryEditForm, homework: e.target.value })}
                      className="w-full bg-white border border-neutral-320 p-2.5 rounded-xl font-medium"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-neutral-600 mb-1">Catatan untuk Trainer Private</label>
                    <textarea
                      rows={2}
                      value={summaryEditForm.catatanTrainer}
                      onChange={(e) => setSummaryEditForm({ ...summaryEditForm, catatanTrainer: e.target.value })}
                      className="w-full bg-white border border-neutral-320 p-2.5 rounded-xl font-medium"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t border-neutral-200">
                  <button
                    onClick={() => setIsEditingSummary(false)}
                    className="px-4 py-2 text-xs font-bold text-neutral-500 hover:text-neutral-700 rounded-xl cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    onClick={() => {
                      onUpdateSession({
                        ...session,
                        aiSummaryDetailed: summaryEditForm,
                        aiSessionSummary: summaryEditForm.ringkasanSesi,
                        reportStatus: 'Ready'
                      });
                      setIsEditingSummary(false);
                    }}
                    className="px-5 py-2 bg-emerald-500 hover:bg-emerald-600 text-neutral-950 font-black text-xs rounded-xl cursor-pointer shadow-sm"
                  >
                    Simpan Summary
                  </button>
                </div>
              </div>
            ) : (
              /* CARD VIEW LAYOUT GIVING DISTINCT DECENT TIERS */
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-4">
                  {/* Card 1 */}
                  <div className="p-4 bg-emerald-50/50 border border-emerald-100 rounded-2xl relative overflow-hidden">
                    <span className="text-[10px] uppercase font-mono font-black text-emerald-700 tracking-wider">🌟 Ringkasan Sesi</span>
                    <p className="text-xs text-neutral-800 leading-relaxed font-semibold mt-1">
                      {session.aiSummaryDetailed.ringkasanSesi}
                    </p>
                  </div>

                  {/* Card 2 */}
                  <div className="p-4 bg-sky-50/50 border border-sky-100 rounded-2xl relative overflow-hidden">
                    <span className="text-[10px] uppercase font-mono font-black text-sky-700 tracking-wider">⚡ Evaluasi Performa Klien</span>
                    <p className="text-xs text-neutral-800 leading-relaxed font-semibold mt-1">
                      {session.aiSummaryDetailed.evaluasiPerforma}
                    </p>
                  </div>

                  {/* Card 3 */}
                  <div className="p-4 bg-purple-50/50 border border-purple-100 rounded-2xl relative overflow-hidden">
                    <span className="text-[10px] uppercase font-mono font-black text-purple-700 tracking-wider">💪 Catatan Teknik</span>
                    <p className="text-xs text-neutral-800 leading-relaxed font-semibold mt-1">
                      {session.aiSummaryDetailed.catatanTeknik}
                    </p>
                  </div>

                  {/* Card 4 */}
                  <div className="p-4 bg-rose-50/50 border border-rose-100 rounded-2xl relative overflow-hidden">
                    <span className="text-[10px] uppercase font-mono font-black text-rose-700 tracking-wider">🚨 Catatan Perhatian / Risk Note</span>
                    <p className="text-xs text-neutral-800 leading-relaxed font-semibold mt-1">
                      {session.aiSummaryDetailed.catatanPerhatian}
                    </p>
                  </div>

                  {/* Card 5 */}
                  <div className="p-4 bg-amber-50/50 border border-amber-100 rounded-2xl relative overflow-hidden">
                    <span className="text-[10px] uppercase font-mono font-black text-amber-700 tracking-wider">🎯 Rekomendasi Sesi Berikutnya</span>
                    <p className="text-xs text-neutral-800 leading-relaxed font-semibold mt-1">
                      {session.aiSummaryDetailed.rekomendasiSesi}
                    </p>
                  </div>

                  {/* Card 6 */}
                  <div className="p-4 bg-blue-50/50 border border-blue-100 rounded-2xl relative overflow-hidden">
                    <span className="text-[10px] uppercase font-mono font-black text-blue-700 tracking-wider">🏡 Homework Ringan Member</span>
                    <p className="text-xs text-neutral-800 leading-relaxed font-semibold mt-1">
                      {session.aiSummaryDetailed.homework}
                    </p>
                  </div>
                </div>

                {/* Trainer note banner */}
                <div className="p-4 bg-neutral-50 border border-neutral-150 rounded-2xl">
                  <span className="text-[10px] uppercase font-mono font-black text-neutral-500 tracking-wider">🧠 Catatan Trainer (Coach Note)</span>
                  <p className="text-xs text-neutral-700 font-serif italic mt-1 leading-relaxed">
                    {session.aiSummaryDetailed.catatanTrainer}
                  </p>
                </div>

                {/* Navigation and state info */}
                <div className="pt-3 border-t border-neutral-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <p className="text-neutral-410 font-bold">Laporan tersimpan: Status &ldquo;{session.reportStatus || 'Draft'}&rdquo;</p>
                  <button 
                    onClick={() => onNavigate('report-preview', { sessionId: session.id })}
                    className="flex items-center space-x-1.5 bg-neutral-900 hover:bg-neutral-850 text-white font-extrabold text-xs px-5 py-2.5 rounded-xl cursor-pointer shadow-xs"
                  >
                    <span>🎯 Lihat Preview Laporan</span>
                    <ChevronRight className="w-4 h-4 text-emerald-400 stroke-[2.5]" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>

      {/* EDIT SESSION MODAL OVERLAY (GORGEOUS ACCURATE DIALOG PANEL WITH BIG HOVER PREFERENCES) */}
      <AnimatePresence>
        {showEditSessionModal && (
          <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
            {/* Background Backdrop */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowEditSessionModal(false)}
              className="fixed inset-0 bg-neutral-950/75 backdrop-blur-xs"
            />

            {/* Modal Box */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-3xl border border-neutral-200 w-full max-w-2xl overflow-hidden shadow-2xl relative z-10 p-5 md:p-6 text-neutral-900 space-y-5"
            >
              <div className="flex items-center justify-between border-b border-rose-100 pb-3">
                <div className="flex items-center space-x-2.5">
                  <Dumbbell className="w-5.5 h-5.5 text-emerald-600" />
                  <h3 className="font-extrabold text-neutral-950 text-base md:text-lg">Ubah Data & Parameter Sesi</h3>
                </div>
                <button 
                  onClick={() => setShowEditSessionModal(false)}
                  className="p-1 text-neutral-400 hover:text-neutral-600 hover:bg-neutral-100 rounded-xl"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Status Sesi selection */}
                <div>
                  <label className="block text-xs font-bold text-neutral-500 uppercase tracking-wider mb-1.5">Status Sesi</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as any)}
                    className="w-full bg-neutral-50 border border-neutral-250 text-neutral-800 text-sm h-11 px-3 rounded-xl focus:ring-2 focus:ring-emerald-400 font-extrabold"
                  >
                    <option value="Planned">📅 Planned (Terjadwal)</option>
                    <option value="Completed">✅ Completed (Selesai)</option>
                    <option value="Cancelled">❌ Cancelled (Batal)</option>
                    <option value="No Show">⚪ No Show (Tidak Hadir)</option>
                  </select>
                </div>

                {/* Durasi Latihan */}
                <div>
                  <label className="block text-xs font-bold text-neutral-500 uppercase tracking-wider mb-1.5">Durasi total (Menit)</label>
                  <input
                    type="number"
                    value={durasi}
                    onChange={(e) => setDurasi(Number(e.target.value))}
                    className="w-full bg-neutral-50 border border-neutral-250 text-neutral-800 text-sm h-11 px-3 rounded-xl focus:ring-2 focus:ring-emerald-400 font-extrabold font-mono"
                  />
                </div>
              </div>

              {/* Fokus Sesi */}
              <div>
                <label className="block text-xs font-bold text-neutral-500 uppercase tracking-wider mb-1.5">Fokus Sesi Latihan</label>
                <input
                  type="text"
                  required
                  value={fokusSesi}
                  onChange={(e) => setFokusSesi(e.target.value)}
                  className="w-full bg-neutral-50 border border-neutral-250 text-neutral-850 text-sm h-11 px-3 rounded-xl focus:ring-2 focus:ring-emerald-400 font-semibold"
                />
              </div>

              {/* SLIDERS FOR Selesai states inside Edit form too! */}
              {status === 'Completed' && (
                <div className="space-y-4 p-4 bg-neutral-50 border border-neutral-150 rounded-2xl">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Energi SLider */}
                    <div>
                      <div className="flex justify-between items-center text-xs mb-1">
                        <span className="font-bold text-neutral-600">Energi Member (1-5)</span>
                        <span className="font-mono font-black text-emerald-600 bg-white border border-neutral-250/50 px-2 rounded-md leading-none text-[10px] py-0.5">{energiMember} / 5</span>
                      </div>
                      <input
                        type="range"
                        min="1"
                        max="5"
                        value={energiMember}
                        onChange={(e) => setEnergiMember(Number(e.target.value))}
                        className="w-full accent-emerald-500 cursor-pointer h-1.5"
                      />
                    </div>

                    {/* Performa slider */}
                    <div>
                      <div className="flex justify-between items-center text-xs mb-1">
                        <span className="font-bold text-neutral-600">Performa Latihan (1-5)</span>
                        <span className="font-mono font-black text-sky-600 bg-white border border-neutral-250/50 px-2 rounded-md leading-none text-[10px] py-0.5">{performa} / 5</span>
                      </div>
                      <input
                        type="range"
                        min="1"
                        max="5"
                        value={performa}
                        onChange={(e) => setPerforma(Number(e.target.value))}
                        className="w-full accent-sky-500 cursor-pointer h-1.5"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Keluhan Nyeri option */}
                    <div>
                      <label className="block text-xs font-bold text-neutral-500 uppercase tracking-wider mb-1">Keluhan Nyeri</label>
                      <select
                        value={keluhanNyeri}
                        onChange={(e) => setKeluhanNyeri(e.target.value)}
                        className="w-full bg-white border border-neutral-250 text-neutral-800 text-xs h-10 px-2.5 rounded-xl"
                      >
                        <option value="Tidak ada">🟢 Tidak ada (Aman)</option>
                        <option value="Ringan">🟡 Ringan (Dapat ditoleransi)</option>
                        <option value="Sedang">🟠 Sedang (Butuh modifikasi)</option>
                        <option value="Berat">🔴 Berat (Stop gerak)</option>
                      </select>
                    </div>

                    {/* Area keluhan nyeri */}
                    <div>
                      <label className="block text-xs font-bold text-neutral-500 uppercase tracking-wider mb-1.5">Area Keluhan Nyeri</label>
                      <input
                        type="text"
                        placeholder="Contoh: Lutut Kanan / Bahu Kiri"
                        value={areaNyeri}
                        onChange={(e) => setAreaNyeri(e.target.value)}
                        className="w-full bg-white border border-neutral-250 text-neutral-850 text-xs h-10 px-3 rounded-xl font-semibold"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Trainer subjective comments */}
              <div>
                <label className="block text-xs font-bold text-neutral-500 uppercase tracking-wider mb-1.5">Catatan Evaluasi Trainer (Evaluasi & Teknik)</label>
                <textarea
                  rows={3}
                  placeholder="Tulis asupan nutrisi, koreksi sendi, dsb."
                  value={catatanTrainer}
                  onChange={(e) => setCatatanTrainer(e.target.value)}
                  className="w-full bg-neutral-50 border border-neutral-250 text-neutral-850 text-sm p-3 rounded-xl leading-relaxed focus:bg-white focus:ring-2 focus:ring-emerald-400 font-medium"
                />
              </div>

              {/* Footer action buttons */}
              <div className="flex justify-end pt-3 border-t border-neutral-150 gap-2">
                <button
                  type="button"
                  onClick={() => setShowEditSessionModal(false)}
                  className="px-4.5 py-2.5 text-xs font-bold text-neutral-500 hover:text-neutral-800 bg-neutral-100 rounded-xl transition-colors"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleSaveSessionProps}
                  className="bg-emerald-500 hover:bg-emerald-600 text-neutral-950 font-black text-xs px-5 py-2.5 rounded-xl transition-all cursor-pointer shadow-xs active:scale-98"
                >
                  Simpan Perubahan
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* AI SESSION SUMMARY ALERT MODAL OVERLAY */}
      <AnimatePresence>
        {showAISummaryAlert && (
          <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
            {/* Background Backdrop */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAISummaryAlert(false)}
              className="fixed inset-0 bg-neutral-950/70 backdrop-blur-xs"
            />

            {/* Modal Body */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-neutral-900 border border-neutral-800 text-white rounded-3xl w-full max-w-md overflow-hidden shadow-2xl relative z-10 p-6 text-center space-y-4"
            >
              <div className="w-14 h-14 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded-2xl flex items-center justify-center mx-auto mb-1">
                <Sparkles className="w-7 h-7" />
              </div>
              
              <h4 className="font-extrabold text-white text-lg tracking-tight">AI Session Summary</h4>
              
              <div className="bg-white/5 border border-white/5 p-4 rounded-2xl">
                {/* EXACT REQUIRED TEXT */}
                <p className="text-sm text-neutral-250 leading-relaxed font-semibold italic">
                  &ldquo;AI Session Summary final tersedia melalui backend pada tab Sesi dan halaman Preview Laporan.&rdquo;
                </p>
              </div>

              <p className="text-xs text-neutral-400 leading-relaxed">
                Fitur generator ulasan kecerdasan buatan akan dihubungkan secara real-time dengan model bahasa besar Gemini pada phase pengembangan berikutnya.
              </p>

              <button
                type="button"
                onClick={() => {
                  setShowAISummaryAlert(false);
                  // Optionally trigger a fallback summary text just to keep the UI alive and gorgeous!
                  const activeLats = session.workoutLogs.map(l => l.namaLatihan).join(', ');
                  const summaryText = `Evaluasi Sesi ke-${session.sesiKe}: Member telah merampungkan porsi latihan ${activeLats} dengan biomekanika joint yang ${performa >= 4 ? 'terpantau aman dan terkontrol' : 'membutuh modifikasi form pada panggul'}. RPE rata-rata ${rpe} menandakan rangsangan optimal. Catatan keluhan: "${keluhanNyeri}".`;
                  onUpdateSession({
                    ...session,
                    aiSessionSummary: summaryText
                  });
                }}
                className="w-full bg-emerald-500 hover:bg-emerald-400 text-neutral-950 font-black text-xs py-3 rounded-xl transition-all cursor-pointer shadow-sm active:scale-98 block"
              >
                Mengerti & Oke
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </motion.div>
  );
}
