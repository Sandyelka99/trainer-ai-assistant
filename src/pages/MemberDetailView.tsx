import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ArrowLeft, 
  Phone, 
  Edit, 
  Sparkles, 
  ClipboardCheck, 
  Calendar, 
  Activity, 
  Plus, 
  ChevronRight, 
  TriangleAlert, 
  Info,
  Scale,
  Award,
  ShieldAlert,
  Goal,
  CheckCircle2,
  Printer,
  Share2,
  LineChart,
  BookOpen,
  Eye,
  Heart,
  Moon,
  Clock,
  ExternalLink,
  Flame,
  Check,
  Dumbbell,
  Trash2,
  Camera,
  TrendingDown,
  TrendingUp,
  UserCheck,
  Image as ImageIcon
} from 'lucide-react';
import { LineChart as ReLineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Member, Session, AIProfilingResult, AssessmentAwal, ProgressRecord, AIProgressAnalysis } from '../types';
import { calculateBMI, generateMockAIProgressAnalysis } from '../utils/aiGenerator';

interface MemberDetailViewProps {
  member: Member;
  sessions: Session[];
  onNavigate: (view: string, params?: any) => void;
  onGenerateAI: (memberId: string) => void;
  onUpdateAI: (aiProfiling: AIProfilingResult) => void;
  onAddSessionForMember: (memberId: string) => void;
  onSaveProgress?: (record: ProgressRecord) => void;
  onDeleteProgress?: (recordId: string) => void;
  onSaveAIProgress?: (analysis: AIProgressAnalysis) => void;
}

type TabType = 'overview' | 'assessment' | 'ai' | 'sesi' | 'progress' | 'laporan';

export default function MemberDetailView({ 
  member, 
  sessions, 
  onNavigate, 
  onGenerateAI,
  onUpdateAI,
  onAddSessionForMember,
  onSaveProgress,
  onDeleteProgress,
  onSaveAIProgress
}: MemberDetailViewProps) {
  
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [isSimulatingAI, setIsSimulatingAI] = useState(false);
  const [isEditingAI, setIsEditingAI] = useState(false);

  // States for visual AI editing form
  const [ringkasanKondisi, setRingkasanKondisi] = useState('');
  const [riskFlag, setRiskFlag] = useState<'Low' | 'Medium' | 'High'>('Low');
  const [riskDescription, setRiskDescription] = useState('');
  const [fokusLatihanUtama, setFokusLatihanUtama] = useState('');
  const [m1, setM1] = useState('');
  const [m2, setM2] = useState('');
  const [m3, setM3] = useState('');
  const [m4, setM4] = useState('');
  const [latihanDihindari, setLatihanDihindari] = useState('');
  const [parameterProgress, setParameterProgress] = useState('');
  const [catatanTrainer, setCatatanTrainer] = useState('');

  // Copy success indicator
  const [copiedLink, setCopiedLink] = useState(false);

  // ==================== PROGRESS STATES ====================
  const [isAddingProgress, setIsAddingProgress] = useState(false);
  const [editingProgressRecord, setEditingProgressRecord] = useState<ProgressRecord | null>(null);

  // Form states for ProgressRecord input
  const [inputTanggalProgress, setInputTanggalProgress] = useState(new Date().toISOString().substring(0, 10));
  const [inputBeratBadan, setInputBeratBadan] = useState<number>(member.assessment?.beratSaatIni || member.beratBadan);
  const [inputLingkarPerut, setInputLingkarPerut] = useState<number>(member.assessment?.lingkarPerut || 0);
  const [inputLingkarPinggang, setInputLingkarPinggang] = useState<number>(member.assessment?.lingkarPinggang || 0);
  const [inputLingkarLengan, setInputLingkarLengan] = useState<number>(member.assessment?.lingkarLengan || 0);
  const [inputLingkarPaha, setInputLingkarPaha] = useState<number>(member.assessment?.lingkarPaha || 0);
  const [inputLingkarDada, setInputLingkarDada] = useState<number>(0);
  const [inputProgressCatatan, setInputProgressCatatan] = useState('');
  
  // Dummy images faked fungsionally
  const [inputFotoDepan, setInputFotoDepan] = useState('');
  const [inputFotoSamping, setInputFotoSamping] = useState('');
  const [inputFotoBelakang, setInputFotoBelakang] = useState('');

  // AI Progress Analysis generation states
  const [isGeneratingAIProgress, setIsGeneratingAIProgress] = useState(false);
  const [isEditingAIProgress, setIsEditingAIProgress] = useState(false);
  const [editedAIProgress, setEditedAIProgress] = useState<AIProgressAnalysis | null>(null);

  // Calculate BMI metrics
  const { bmi, category: bmiCategory } = calculateBMI(member.beratBadan, member.tinggiBadan);

  // Filter sessions for this member
  const memberSessions = sessions
    .filter((s) => s.memberId === member.id)
    .sort((a, b) => b.tanggalSesi.localeCompare(a.tanggalSesi)); // latest first

  const startEditAI = () => {
    if (member.aiProfiling) {
      setRingkasanKondisi(member.aiProfiling.ringkasanKondisi);
      setRiskFlag(member.aiProfiling.riskFlag);
      setRiskDescription(member.aiProfiling.riskDescription);
      setFokusLatihanUtama(member.aiProfiling.fokusLatihanUtama);
      setM1(member.aiProfiling.rekomendasiProgram4Minggu[0] || '');
      setM2(member.aiProfiling.rekomendasiProgram4Minggu[1] || '');
      setM3(member.aiProfiling.rekomendasiProgram4Minggu[2] || '');
      setM4(member.aiProfiling.rekomendasiProgram4Minggu[3] || '');
      setLatihanDihindari(member.aiProfiling.latihanDihindari);
      setParameterProgress(member.aiProfiling.parameterProgress);
      setCatatanTrainer(member.aiProfiling.catatanTrainer);
      setIsEditingAI(true);
    }
  };

  const handleSaveEditedAI = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateAI({
      ringkasanKondisi,
      riskFlag,
      riskDescription,
      fokusLatihanUtama,
      rekomendasiProgram4Minggu: [m1, m2, m3, m4].filter(m => m.trim().length > 0),
      latihanDihindari,
      parameterProgress,
      catatanTrainer
    });
    setIsEditingAI(false);
  };

  const handleSimulateAI = () => {
    setIsSimulatingAI(true);
    setTimeout(() => {
      onGenerateAI(member.id);
      setIsSimulatingAI(false);
      // Automatically scroll to the dashboard to let them see it
    }, 1300); // 1.3s premium loading effect
  };

  const handleShareReport = () => {
    setCopiedLink(true);
    navigator.clipboard.writeText(`https://ais-pre-u4l4yugjsbvhc6frxeagke-467665868513.asia-southeast1.run.app/report/${member.id}`);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  // ==================== PROGRESS HANDLERS ====================
  const handleOpenAddProgress = () => {
    const latestRec = member.progressRecords && member.progressRecords.length > 0
      ? member.progressRecords[0]
      : null;
      
    setInputTanggalProgress(new Date().toISOString().substring(0, 10));
    setInputBeratBadan(latestRec ? latestRec.beratBadan : (member.assessment?.beratSaatIni || member.beratBadan));
    setInputLingkarPerut(latestRec ? latestRec.lingkarPerut : (member.assessment?.lingkarPerut || 0));
    setInputLingkarPinggang(latestRec ? latestRec.lingkarPinggang : (member.assessment?.lingkarPinggang || 0));
    setInputLingkarLengan(latestRec ? latestRec.lingkarLengan : (member.assessment?.lingkarLengan || 0));
    setInputLingkarPaha(latestRec ? latestRec.lingkarPaha : (member.assessment?.lingkarPaha || 0));
    setInputInputDada(latestRec ? (latestRec.lingkarDada || 0) : 0);
    setInputProgressCatatan('');
    setInputFotoDepan(latestRec?.fotoDepan || 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?q=80&w=120&auto=format&fit=crop');
    setInputFotoSamping(latestRec?.fotoSamping || 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?q=80&w=120&auto=format&fit=crop');
    setInputFotoBelakang(latestRec?.fotoBelakang || 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?q=80&w=120&auto=format&fit=crop');
    
    setEditingProgressRecord(null);
    setIsAddingProgress(true);
  };

  const handleOpenEditProgress = (record: ProgressRecord) => {
    setInputTanggalProgress(record.tanggalProgress);
    setInputBeratBadan(record.beratBadan);
    setInputLingkarPerut(record.lingkarPerut);
    setInputLingkarPinggang(record.lingkarPinggang);
    setInputLingkarLengan(record.lingkarLengan);
    setInputLingkarPaha(record.lingkarPaha);
    setInputInputDada(record.lingkarDada || 0);
    setInputProgressCatatan(record.catatanTrainer);
    setInputFotoDepan(record.fotoDepan || '');
    setInputFotoSamping(record.fotoSamping || '');
    setInputFotoBelakang(record.fotoBelakang || '');
    
    setEditingProgressRecord(record);
    setIsAddingProgress(true);
  };

  // Helper inside because setInputLingkarDada name can match inputLingkarDada state
  const setInputInputDada = (val: number) => {
    setInputLingkarDada(val);
  };

  const handleFormProgressSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!onSaveProgress) return;

    // Use default premium placeholders if no photo paths are set
    const fDepan = inputFotoDepan || 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?q=80&w=120&auto=format&fit=crop';
    const fSamping = inputFotoSamping || 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?q=80&w=120&auto=format&fit=crop';
    const fBelakang = inputFotoBelakang || 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?q=80&w=120&auto=format&fit=crop';

    const newRecord: ProgressRecord = {
      id: editingProgressRecord ? editingProgressRecord.id : `p-${Date.now()}`,
      tanggalProgress: inputTanggalProgress,
      beratBadan: Number(inputBeratBadan),
      lingkarPerut: Number(inputLingkarPerut),
      lingkarPinggang: Number(inputLingkarPinggang),
      lingkarLengan: Number(inputLingkarLengan),
      lingkarPaha: Number(inputLingkarPaha),
      lingkarDada: Number(inputLingkarDada),
      catatanTrainer: inputProgressCatatan,
      fotoDepan: fDepan,
      fotoSamping: fSamping,
      fotoBelakang: fBelakang,
    };

    onSaveProgress(newRecord);
    setIsAddingProgress(false);
    setEditingProgressRecord(null);
  };

  const handleProgressDelete = (recordId: string) => {
    if (confirm('Apakah Anda yakin ingin menghapus catatan progres ini?') && onDeleteProgress) {
      onDeleteProgress(recordId);
    }
  };

  const handleGenerateAIProgress = () => {
    setIsGeneratingAIProgress(true);
    setTimeout(() => {
      const generated = generateMockAIProgressAnalysis(member, memberSessions);
      if (onSaveAIProgress) {
        onSaveAIProgress(generated);
      }
      setEditedAIProgress(generated);
      setIsGeneratingAIProgress(false);
    }, 1500); // 1.5s visual premium AI synthesis feeling
  };

  const handleStartEditAIProgress = () => {
    const analysis = member.aiProgressAnalysis || editedAIProgress;
    if (analysis) {
      setEditedAIProgress({ ...analysis });
      setIsEditingAIProgress(true);
    }
  };

  const handleSaveAIProgressEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editedAIProgress && onSaveAIProgress) {
      onSaveAIProgress(editedAIProgress);
      setIsEditingAIProgress(false);
    }
  };

  const handleResetAIProgressToMock = () => {
    if (confirm('Kembalikan analisis progres ke pengaturan bawaan AI (Mock)?')) {
      const generated = generateMockAIProgressAnalysis(member, memberSessions);
      if (onSaveAIProgress) {
        onSaveAIProgress(generated);
      }
      setEditedAIProgress(generated);
      setIsEditingAIProgress(false);
    }
  };

  // Compile Progress Data for Recharts
  const progressData = (() => {
    const dataPoints: { name: string; 'Berat Badan (kg)': number; 'Lingkar Perut (cm)': number }[] = [];
    
    // Initial assessment point
    const initialWeight = member.assessment?.beratSaatIni || member.beratBadan;
    const initialWaist = member.assessment?.lingkarPerut || 85;

    dataPoints.push({
      name: 'Awal',
      'Berat Badan (kg)': initialWeight,
      'Lingkar Perut (cm)': initialWaist
    });

    const records = member.progressRecords || [];
    if (records.length > 0) {
      // Sort chronological (oldest to newest)
      const sortedRecords = [...records].sort((a, b) => a.tanggalProgress.localeCompare(b.tanggalProgress));
      sortedRecords.forEach((r) => {
        dataPoints.push({
          name: new Date(r.tanggalProgress).toLocaleDateString('id-ID', { day: '2-digit', month: 'short' }),
          'Berat Badan (kg)': r.beratBadan,
          'Lingkar Perut (cm)': r.lingkarPerut
        });
      });
    } else {
      // Graceful session-based fallback simulation
      let currentWeight = initialWeight;
      let currentWaist = initialWaist;
      const sortedSessions = [...memberSessions].reverse();
      sortedSessions.forEach((s) => {
        const isWeightLoss = (member.goalUtama || '').toLowerCase().includes('loss') || 
                             (member.goalUtama || '').toLowerCase().includes('fat') || 
                             (member.goalUtama || '').toLowerCase().includes('turun');

        const isWeightGain = (member.goalUtama || '').toLowerCase().includes('gain') || 
                             (member.goalUtama || '').toLowerCase().includes('muscle') || 
                             (member.goalUtama || '').toLowerCase().includes('otot');

        if (isWeightLoss) {
          currentWeight -= 0.3;
          currentWaist -= 0.2;
        } else if (isWeightGain) {
          currentWeight += 0.2;
        }
        dataPoints.push({
          name: `Sesi #${s.sesiKe}`,
          'Berat Badan (kg)': parseFloat(currentWeight.toFixed(1)),
          'Lingkar Perut (cm)': parseFloat(currentWaist.toFixed(1))
        });
      });
    }

    return dataPoints;
  })();

  const tabItems = [
    { id: 'overview', label: 'Overview', icon: BookOpen },
    { id: 'assessment', label: 'Assessment', icon: ClipboardCheck },
    { id: 'ai', label: 'AI Profiling', icon: Sparkles },
    { id: 'sesi', label: 'Sesi Latihan', icon: Calendar },
    { id: 'progress', label: 'Progress', icon: LineChart },
    { id: 'laporan', label: 'Laporan', icon: Award },
  ] as const;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      
      {/* Top action header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white border border-neutral-200 p-4 rounded-3xl shadow-xs">
        <div className="flex items-center space-x-3">
          <button
            id="detail-back-btn"
            onClick={() => onNavigate('members')}
            className="p-2 border border-neutral-200 hover:bg-neutral-100 rounded-xl transition-all cursor-pointer text-neutral-600"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h2 className="text-xl font-extrabold text-neutral-900 tracking-tight flex items-center">
              <span>{member.nama}</span>
              <span className={`ml-2 text-[10px] uppercase tracking-wider font-mono px-2 py-0.5 rounded-md ${
                member.statusMember === 'Aktif' ? 'bg-emerald-150 text-emerald-800' : 'bg-neutral-100 text-neutral-500'
              }`}>
                {member.statusMember}
              </span>
            </h2>
            <p className="text-xs text-neutral-500 font-mono">ID Klien: {member.id} • Terdaftar: {member.tanggalMulai}</p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <button
            id="detail-edit-member-btn"
            onClick={() => onNavigate('member-edit', { memberId: member.id })}
            className="flex items-center space-x-1.5 px-4 py-2.5 border border-neutral-200 hover:bg-neutral-100 text-neutral-700 text-xs font-bold rounded-xl transition-all cursor-pointer"
          >
            <Edit className="w-4 h-4" />
            <span>Edit Profil</span>
          </button>
          <button
            id="detail-whatsapp-btn"
            onClick={() => window.open(`https://wa.me/${member.whatsapp.replace(/\D/g, '')}`, '_blank')}
            className="flex items-center space-x-1.5 px-4 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-neutral-950 text-xs font-extrabold rounded-xl transition-all cursor-pointer shadow-sm active:scale-98"
          >
            <Phone className="w-4 h-4 stroke-[2.5]" />
            <span>WhatsApp</span>
          </button>
        </div>
      </div>

      {/* Segmented Horizontal Pill Navigation (Comfortable on mobile scrolling) */}
      <div className="bg-white rounded-2xl border border-neutral-200 p-1.5 shadow-xs flex overflow-x-auto no-scrollbar scroll-smooth snap-x">
        {tabItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              id={`detail-tab-${item.id}`}
              onClick={() => {
                setActiveTab(item.id);
                setIsEditingAI(false);
              }}
              className={`flex items-center justify-center space-x-2 py-3 px-4 text-xs font-extrabold rounded-xl transition-all shrink-0 cursor-pointer snap-center ${
                isActive
                  ? 'bg-emerald-500 text-neutral-950 shadow-xs'
                  : 'text-neutral-500 hover:text-neutral-800 hover:bg-neutral-50'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* CORE ACTIVE VIEW RENDERING */}
      <div className="transition-all duration-300">
        
        {/* TAB 1: OVERVIEW */}
        {activeTab === 'overview' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Visual Core Demographic Card */}
            <div className="lg:col-span-1 space-y-5">
              <div className="bg-white border border-neutral-200 rounded-3xl p-6 shadow-xs relative overflow-hidden">
                <div className={`absolute top-0 right-0 w-32 h-32 opacity-10 pointer-events-none rounded-full transform translate-x-10 -translate-y-10 ${
                  member.gender === 'Laki-laki' ? 'bg-sky-500' : 'bg-pink-500'
                }`} />

                <div className="flex flex-col items-center text-center pb-5 border-b border-neutral-100">
                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-xs font-black mb-3 ${
                    member.gender === 'Laki-laki' ? 'bg-sky-50 text-sky-600' : 'bg-pink-50 text-pink-600'
                  }`}>
                    {member.gender === 'Laki-laki' ? 'PRIA' : 'WANITA'}
                  </div>
                  <h3 className="font-extrabold text-lg text-neutral-900">{member.nama}</h3>
                  <p className="text-xs text-neutral-400 mt-1 font-mono">Whatsapp: +{member.whatsapp}</p>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-5 text-center">
                  <div>
                    <span className="text-[10px] text-neutral-400 font-bold uppercase block">Usia</span>
                    <strong className="text-sm font-extrabold text-neutral-850 font-mono mt-1 block">{member.usia} thn</strong>
                  </div>
                  <div className="border-x border-neutral-100">
                    <span className="text-[10px] text-neutral-400 font-bold uppercase block">Tinggi</span>
                    <strong className="text-sm font-extrabold text-neutral-850 font-mono mt-1 block">{member.tinggiBadan} cm</strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-neutral-400 font-bold uppercase block">Berat</span>
                    <strong className="text-sm font-extrabold text-neutral-850 font-mono mt-1 block">{member.beratBadan} kg</strong>
                  </div>
                </div>
              </div>

              {/* BMI metrics */}
              <div className="bg-white border border-neutral-200 rounded-3xl p-5 shadow-xs">
                <span className="text-[10px] text-neutral-400 font-bold uppercase tracking-wider block mb-1">Status Gizi</span>
                <div className="flex items-center justify-between">
                  <div>
                    <strong className="text-2xl font-black font-mono text-neutral-900">{bmi}</strong>
                    <span className="text-[10px] text-neutral-500 block">Indeks Massa Tubuh (BMI)</span>
                  </div>
                  <span className={`px-2.5 py-1 text-xs font-bold rounded-lg ${
                    bmiCategory === 'Normal' 
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' 
                      : 'bg-amber-50 text-amber-700 border border-amber-100'
                  }`}>
                    {bmiCategory}
                  </span>
                </div>
              </div>

              {/* Private coach quick actions */}
              <div className="bg-neutral-900 text-white rounded-3xl p-6 shadow-xs relative overflow-hidden">
                <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest mb-1.5">Goal Utama Klien</p>
                <h4 className="text-base font-extrabold text-emerald-400 leading-snug">{member.goalUtama}</h4>
                <p className="text-xs text-neutral-300 mt-2 leading-relaxed italic">
                  &ldquo;{member.targetSpesifik}&rdquo;
                </p>
                <div className="mt-4 pt-4 border-t border-neutral-800 flex items-center justify-between text-xs">
                  <span className="text-neutral-400">Tingkat Kemampuan:</span>
                  <span className="bg-emerald-500 text-neutral-950 font-bold px-2 py-0.5 rounded text-[10px] font-sans uppercase">{member.levelLatihan}</span>
                </div>
              </div>
            </div>

            {/* Comprehensive Overview Metrics & Statuses */}
            <div className="lg:col-span-2 space-y-6">
              
              {/* SECTION: TOMBOL AKSI CEPAT */}
              <div className="bg-white border border-neutral-200 rounded-3xl p-5 shadow-xs">
                <h4 className="font-extrabold text-sm uppercase tracking-wider text-neutral-450 mb-3.5">Tombol Aksi Cepat</h4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {/* Action 1: Isi/Edit Assessment */}
                  <button
                    onClick={() => onNavigate('assessment-add', { memberId: member.id })}
                    className="flex flex-col items-center justify-center p-3 rounded-2xl bg-neutral-50 hover:bg-neutral-100 border border-neutral-200 transition text-center cursor-pointer h-24"
                  >
                    <ClipboardCheck className="w-5 h-5 text-emerald-600 mb-2" />
                    <span className="text-[11px] font-bold text-neutral-800 leading-tight">Assessment</span>
                  </button>

                  {/* Action 2: Generate AI Profiling */}
                  <button
                    onClick={() => {
                      if (!member.assessment) {
                        alert('Silakan isi Assessment Awal terlebih dahulu sebelum melakukan profiling AI.');
                      } else {
                        setActiveTab('ai');
                        if (!member.aiProfiling) {
                          handleSimulateAI();
                        }
                      }
                    }}
                    className="flex flex-col items-center justify-center p-3 rounded-2xl bg-neutral-50 hover:bg-neutral-100 border border-neutral-200 transition text-center cursor-pointer h-24"
                  >
                    <Sparkles className="w-5 h-5 text-purple-650 mb-2" />
                    <span className="text-[11px] font-bold text-neutral-800 leading-tight">Generate AI</span>
                  </button>

                  {/* Action 3: Buat Sesi Baru */}
                  <button
                    onClick={() => onAddSessionForMember(member.id)}
                    className="flex flex-col items-center justify-center p-3 rounded-2xl bg-neutral-50 hover:bg-neutral-100 border border-neutral-200 transition text-center cursor-pointer h-24"
                  >
                    <Calendar className="w-5 h-5 text-blue-600 mb-2" />
                    <span className="text-[11px] font-bold text-neutral-800 leading-tight">Buat Sesi</span>
                  </button>

                  {/* Action 4: Tambah Progress */}
                  <button
                    onClick={() => {
                      setActiveTab('progress');
                      setIsAddingProgress(true);
                    }}
                    className="flex flex-col items-center justify-center p-3 rounded-2xl bg-neutral-50 hover:bg-neutral-100 border border-neutral-200 transition text-center cursor-pointer h-24"
                  >
                    <LineChart className="w-5 h-5 text-orange-650 mb-2" />
                    <span className="text-[11px] font-bold text-neutral-800 leading-tight">Prog. Tubuh</span>
                  </button>
                </div>
              </div>

              {/* SECTION: PROGRESS TERBARU */}
              <div className="bg-white border border-neutral-200 rounded-3xl p-5 shadow-xs space-y-4">
                <div className="flex justify-between items-center pb-2 border-b">
                  <h4 className="font-extrabold text-base text-neutral-900 flex items-center">
                    <LineChart className="w-5 h-5 text-purple-500 mr-2" />
                    Metrik & Progress Terbaru
                  </h4>
                  <span className="text-[10px] text-neutral-400 font-mono">
                    {member.progressRecords && member.progressRecords.length > 0 
                      ? `Terakhir diukur: ${member.progressRecords[0].tanggalProgress}` 
                      : 'Data antropometri awal'}
                  </span>
                </div>

                {(() => {
                  const hasRecords = member.progressRecords && member.progressRecords.length > 0;
                  const initWeight = member.assessment?.beratSaatIni || member.beratBadan;
                  const curWeight = hasRecords ? member.progressRecords![0].beratBadan : member.beratBadan;
                  const deltaWeight = curWeight - initWeight;

                  const initWaist = member.assessment?.lingkarPerut || 0;
                  const curWaist = hasRecords ? member.progressRecords![0].lingkarPerut : initWaist;
                  const deltaWaist = curWaist - initWaist;

                  return (
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        {/* Weight comparison Card */}
                        <div className="p-4 rounded-2xl bg-neutral-50 border border-neutral-150 flex flex-col justify-between">
                          <span className="text-[10px] text-neutral-400 font-bold uppercase tracking-wider block">Berat Badan</span>
                          <div className="mt-2 flex items-baseline justify-between">
                            <span className="text-xl font-black text-neutral-950 font-mono">{curWeight} <span className="text-xs">kg</span></span>
                            {deltaWeight !== 0 ? (
                              <span className={`text-xs font-bold font-mono px-1.5 py-0.5 rounded ${
                                deltaWeight < 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
                              }`}>
                                {deltaWeight > 0 ? `+${deltaWeight.toFixed(1)}` : deltaWeight.toFixed(1)} kg
                              </span>
                            ) : (
                              <span className="text-xs text-neutral-400 font-mono">Tetap</span>
                            )}
                          </div>
                          <p className="text-[9px] text-neutral-400 mt-1">Awal: {initWeight} kg</p>
                        </div>

                        {/* Waist comparison Card */}
                        <div className="p-4 rounded-2xl bg-neutral-50 border border-neutral-150 flex flex-col justify-between">
                          <span className="text-[10px] text-neutral-400 font-bold uppercase tracking-wider block">Lingkar Perut</span>
                          <div className="mt-2 flex items-baseline justify-between">
                            <span className="text-xl font-black text-neutral-950 font-mono">{curWaist} <span className="text-xs">cm</span></span>
                            {deltaWaist !== 0 && initWaist > 0 ? (
                              <span className={`text-xs font-bold font-mono px-1.5 py-0.5 rounded ${
                                deltaWaist < 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
                              }`}>
                                {deltaWaist > 0 ? `+${deltaWaist.toFixed(1)}` : deltaWaist.toFixed(1)} cm
                              </span>
                            ) : (
                              <span className="text-xs text-neutral-400 font-mono">Tetap</span>
                            )}
                          </div>
                          <p className="text-[9px] text-neutral-400 mt-1">Awal: {initWaist} cm</p>
                        </div>
                      </div>

                      {hasRecords && (
                        <div className="grid grid-cols-3 gap-2 text-center text-xs p-3.5 bg-neutral-50/65 rounded-xl border">
                          <div>
                            <span className="text-[9px] text-neutral-400 block font-bold leading-none">LINGKAR PAHA</span>
                            <span className="font-extrabold text-neutral-850 block mt-1 font-mono">{member.progressRecords![0].lingkarPaha} cm</span>
                          </div>
                          <div className="border-x">
                            <span className="text-[9px] text-neutral-400 block font-bold leading-none">LINGKAR LENGAN</span>
                            <span className="font-extrabold text-neutral-850 block mt-1 font-mono">{member.progressRecords![0].lingkarLengan} cm</span>
                          </div>
                          <div>
                            <span className="text-[9px] text-neutral-400 block font-bold leading-none">LINGKAR DADA</span>
                            <span className="font-extrabold text-neutral-850 block mt-1 font-mono">{member.progressRecords![0].lingkarDada || '-'} cm</span>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })()}
              </div>

              {/* Dynamic Welcome Check-list widget */}
              <div className="bg-white border border-neutral-200 rounded-3xl p-6 shadow-xs space-y-4">
                <h4 className="font-extrabold text-base text-neutral-900 flex items-center">
                  <ClipboardCheck className="w-5 h-5 text-emerald-500 mr-2" />
                  Alur Klien Personal Trainer
                </h4>

                <div className="space-y-3">
                  {/* Step 1: Data dasar */}
                  <div className="flex items-center space-x-3 text-xs">
                    <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                    <span className="text-neutral-400 line-through">Memasukkan Data Profil Dasar Member</span>
                  </div>

                  {/* Step 2: Assessment fisik */}
                  <div className="flex items-center justify-between text-xs p-3.5 rounded-2xl border border-neutral-100 bg-neutral-50/50">
                    <div className="flex items-center space-x-3">
                      {member.assessment ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                      ) : (
                        <span className="w-5 h-5 rounded-full border-2 border-neutral-300 shrink-0 flex items-center justify-center text-[10px] font-bold text-neutral-400">2</span>
                      )}
                      <span className={member.assessment ? 'text-neutral-400 line-through' : 'font-bold text-neutral-700'}>
                        Mengisi Assessment Biomekanik Awal ({member.assessment ? 'Lengkap' : 'Belum Lengkap'})
                      </span>
                    </div>
                    {!member.assessment && (
                      <button
                        onClick={() => onNavigate('assessment-add', { memberId: member.id })}
                        className="bg-neutral-900 hover:bg-neutral-800 text-white text-[10px] font-bold px-2.5 py-1.5 rounded-lg shrink-0 cursor-pointer"
                      >
                        Mulai
                      </button>
                    )}
                  </div>

                  {/* Step 3: AI Profiling */}
                  <div className="flex items-center justify-between text-xs p-3.5 rounded-2xl border border-neutral-100 bg-neutral-50/50">
                    <div className="flex items-center space-x-3">
                      {member.aiProfiling ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                      ) : (
                        <span className="w-5 h-5 rounded-full border-2 border-neutral-300 shrink-0 flex items-center justify-center text-[10px] font-bold text-neutral-400">3</span>
                      )}
                      <span className={member.aiProfiling ? 'text-neutral-400 line-through' : 'font-bold text-neutral-700'}>
                        Generate AI Profiling & Program Latihan ({member.aiProfiling ? 'Siap' : 'Belum Ada'})
                      </span>
                    </div>
                    {member.assessment && !member.aiProfiling && (
                      <button
                        onClick={() => {
                          setActiveTab('ai');
                          handleSimulateAI();
                        }}
                        className="bg-emerald-500 hover:bg-emerald-600 text-neutral-950 text-[10px] font-extrabold px-3 py-1.5 rounded-lg shrink-0 cursor-pointer"
                      >
                        Generate AI
                      </button>
                    )}
                  </div>

                  {/* Step 4: Sesi latihan */}
                  <div className="flex items-center space-x-3 text-xs">
                    {memberSessions.length > 0 ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                    ) : (
                      <span className="w-5 h-5 rounded-full border-2 border-neutral-300 shrink-0 flex items-center justify-center text-[10px] font-bold text-neutral-400">4</span>
                    )}
                    <span className={memberSessions.length > 0 ? 'text-neutral-400' : 'text-neutral-500'}>
                      Catat Sesi Latihan & Log Workout Gym ({memberSessions.length} Sesi Terlaksana)
                    </span>
                  </div>

                </div>
              </div>

              {/* Quick Summary of last active session */}
              <div className="bg-white border border-neutral-200 rounded-3xl p-6 shadow-xs space-y-4">
                <div className="flex justify-between items-center pb-2 border-b border-neutral-100 p-0.5">
                  <h4 className="font-extrabold text-base text-neutral-900">Aktivitas Latihan Terakhir</h4>
                  <button 
                    onClick={() => onAddSessionForMember(member.id)} 
                    className="text-emerald-600 hover:text-emerald-700 text-xs font-bold flex items-center gap-1 bg-emerald-50 hover:bg-emerald-100 px-3 py-1.5 rounded-lg transition-colors border border-emerald-200"
                  >
                    <Plus className="w-3.5 h-3.5 stroke-[2.5]" /> <span>Buat Sesi Baru</span>
                  </button>
                </div>

                {memberSessions.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-xs text-neutral-500 leading-relaxed max-w-xs mx-auto mb-4">Belum ada rincian sesi latihan yang dicatatkan untuk member ini.</p>
                    <button
                      onClick={() => onAddSessionForMember(member.id)}
                      className="inline-flex items-center space-x-1.5 px-4 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-neutral-950 text-xs font-black rounded-xl transition-all cursor-pointer shadow-sm active:scale-98"
                    >
                      <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                      <span>Buat Sesi Baru</span>
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-3.5 bg-neutral-50 rounded-2xl border border-neutral-150">
                      <div>
                        <span className="text-[9px] font-bold text-neutral-400 font-mono uppercase bg-neutral-200 px-1.5 py-0.5 rounded">SESI KE-{memberSessions[0].sesiKe}</span>
                        <h5 className="font-extrabold text-sm text-neutral-950 mt-1.5">{memberSessions[0].tanggalSesi}</h5>
                        <p className="text-xs text-neutral-600 font-medium mt-0.5 line-clamp-1">{memberSessions[0].fokusSesi}</p>
                      </div>
                      <button
                        onClick={() => onNavigate('session-detail', { sessionId: memberSessions[0].id })}
                        className="bg-neutral-900 hover:bg-neutral-850 text-white text-xs font-extrabold px-3.5 py-2.5 rounded-xl transition-all cursor-pointer flex items-center gap-1"
                      >
                        <span>Buka Log</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <button
                      onClick={() => onAddSessionForMember(member.id)}
                      className="w-full bg-emerald-500 hover:bg-emerald-600 text-neutral-950 font-black text-xs py-3.5 rounded-xl transition-all cursor-pointer shadow-sm flex items-center justify-center space-x-1.5 active:scale-95"
                    >
                      <Plus className="w-4 h-4 stroke-[2.5]" />
                      <span>Buat Sesi Baru</span>
                    </button>
                  </div>
                )}
              </div>

            </div>

          </motion.div>
        )}

        {/* TAB 2: PHYSICAL ASSESSMENT DATA DISPLAY */}
        {activeTab === 'assessment' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
            {!member.assessment ? (
              <div className="bg-white border border-dashed border-neutral-250 rounded-3xl p-12 text-center max-w-xl mx-auto flex flex-col items-center shadow-xs">
                <div className="w-16 h-16 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center mb-5 border border-amber-100">
                  <ClipboardCheck className="w-8 h-8 stroke-[2]" />
                </div>
                <h3 className="text-xl font-bold text-neutral-900">Assessment Awal Belum Diisi</h3>
                <p className="text-neutral-500 text-sm mt-2 max-w-sm leading-relaxed">
                  Trainer belum mendaftarkan audit antropometri & biomekanik dari {member.nama}. Hubungi klien untuk mengisi data berikut guna melahirkan program latihan fungsional AI yang terkalkulasi.
                </p>
                <button
                  id="tab-start-assessment-btn"
                  onClick={() => onNavigate('assessment-add', { memberId: member.id })}
                  className="mt-6 bg-emerald-500 hover:bg-emerald-600 text-neutral-950 font-extrabold px-6 py-3 rounded-xl text-xs transition-colors cursor-pointer shadow-xs"
                >
                  Isi Assessment Biomekanik Sekarang
                </button>
              </div>
            ) : (
              <div className="bg-white border border-neutral-200 rounded-3xl p-6 md:p-8 shadow-xs space-y-6">
                <div className="flex justify-between items-center pb-4 border-b border-neutral-100">
                  <div>
                    <h3 className="text-lg font-black text-neutral-900">Rangkunan Hasil Penilaian (Assessment)</h3>
                    <p className="text-xs text-neutral-400">Data ini digunakan untuk analisis modifikasi risiko cedera sendi dan progres overload berkelanjutan.</p>
                  </div>
                  <button
                    onClick={() => onNavigate('assessment-add', { memberId: member.id })}
                    className="bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-bold px-4 py-2 rounded-xl cursor-pointer"
                  >
                    Edit Data Assessment
                  </button>
                </div>                {/* 5 Section Display Blocks Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 shadow-2xs">
                  
                  {/* SEKSI A: DATA TUBUH */}
                  <div className="p-4 rounded-3xl bg-neutral-50/60 border border-neutral-150 space-y-3">
                    <span className="text-xs uppercase font-black tracking-wide text-neutral-500 flex items-center">
                      <Scale className="w-4 h-4 mr-1.5 text-emerald-600" /> Seksi A: Data Tubuh
                    </span>
                    <div className="grid grid-cols-2 gap-2 text-center">
                      <div className="bg-white p-2 rounded-xl border border-neutral-100">
                        <span className="text-[9px] text-neutral-400 block font-bold leading-none">BERAT SAAT INI</span>
                        <strong className="text-xs font-black text-neutral-800 font-mono mt-1 block">{member.assessment.beratSaatIni} kg</strong>
                      </div>
                      <div className="bg-white p-2 rounded-xl border border-neutral-100">
                        <span className="text-[9px] text-neutral-400 block font-bold leading-none">LINGKAR PERUT</span>
                        <strong className="text-xs font-black text-neutral-800 font-mono mt-1 block">{member.assessment.lingkarPerut} cm</strong>
                      </div>
                      <div className="bg-white p-2 rounded-xl border border-neutral-100">
                        <span className="text-[9px] text-neutral-400 block font-bold leading-none">LINGKAR PINGGANG</span>
                        <strong className="text-xs font-black text-neutral-800 font-mono mt-1 block">{member.assessment.lingkarPinggang} cm</strong>
                      </div>
                      <div className="bg-white p-2 rounded-xl border border-neutral-100">
                        <span className="text-[9px] text-neutral-400 block font-bold leading-none">LINGKAR LENGAN</span>
                        <strong className="text-xs font-black text-neutral-800 font-mono mt-1 block">{member.assessment.lingkarLengan} cm</strong>
                      </div>
                      <div className="bg-white p-2 rounded-xl border border-neutral-100">
                        <span className="text-[9px] text-neutral-400 block font-bold leading-none">LINGKAR PAHA</span>
                        <strong className="text-xs font-black text-neutral-800 font-mono mt-1 block">{member.assessment.lingkarPaha} cm</strong>
                      </div>
                      <div className="bg-white p-2 rounded-xl border border-neutral-100 flex flex-col justify-center">
                        <span className="text-[9px] text-neutral-400 block font-bold leading-none">EST. FAT / MUSCLE</span>
                        <strong className="text-[10px] font-black text-neutral-700 font-mono mt-1 block">
                          {member.assessment.bodyFat || '-'}% / {member.assessment.muscleMass || '-'}kg
                        </strong>
                      </div>
                    </div>
                  </div>

                  {/* SEKSI B: GOAL MEMBER */}
                  <div className="p-4 rounded-3xl bg-neutral-50/60 border border-neutral-150 space-y-3">
                    <span className="text-xs uppercase font-black tracking-wide text-neutral-500 flex items-center">
                      <Goal className="w-4 h-4 mr-1.5 text-emerald-600" /> Seksi B: Goal Member
                    </span>
                    <div className="space-y-2 text-xs">
                      <p className="text-neutral-600">
                        <span className="font-bold text-neutral-400 block uppercase text-[10px]">Tujuan Utama:</span>
                        <strong className="text-neutral-850 font-bold text-xs">{member.assessment.tujuanUtama}</strong>
                      </p>
                      <p className="text-neutral-600 leading-relaxed">
                        <span className="font-bold text-neutral-400 block uppercase text-[10px]">Target Spesifik:</span>
                        <strong className="text-neutral-850 font-bold">&ldquo;{member.assessment.targetSpesifik}&rdquo;</strong>
                      </p>
                      <div className="grid grid-cols-2 gap-2 pt-1 border-t border-neutral-100">
                        <p className="text-neutral-600 text-[11px]">
                          <span className="font-bold text-neutral-400">Deadline:</span> {member.assessment.deadlineTarget}
                        </p>
                        <p className="text-neutral-600 text-[11px]">
                          <span className="font-bold text-neutral-400">Frekuensi:</span> {member.assessment.frekuensiLatihanMinggu}x / Minggu
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* SEKSI C: AKTIVITAS DAN RIWAYAT LATIHAN */}
                  <div className="p-4 rounded-3xl bg-neutral-50/60 border border-neutral-150 space-y-3">
                    <span className="text-xs uppercase font-black tracking-wide text-neutral-500 flex items-center">
                      <Activity className="w-4 h-4 mr-1.5 text-emerald-600" /> Seksi C: Aktivitas & Riwayat Latihan
                    </span>
                    <div className="space-y-2 text-xs text-neutral-750">
                      <p className="leading-relaxed bg-white p-2 border border-neutral-100 rounded-xl">
                        <strong className="text-[10px] text-neutral-400 uppercase font-bold block mb-0.5">Aktivitas Harian:</strong>
                        {member.assessment.aktivitasHarian}
                      </p>
                      <p className="leading-relaxed bg-white p-2 border border-neutral-100 rounded-xl">
                        <strong className="text-[10px] text-neutral-400 uppercase font-bold block mb-0.5">Pengalaman Gym:</strong>
                        {member.assessment.pengalamanGym}
                      </p>
                      <div className="grid grid-cols-2 gap-2 text-[10.5px]">
                        <p><strong>Riwayat PT:</strong> {member.assessment.riwayatPT}</p>
                        <p><strong>Level Fisik:</strong> {member.assessment.levelLatihan}</p>
                      </div>
                    </div>
                  </div>

                  {/* SEKSI D: KESEHATAN DAN BATASAN */}
                  <div className="p-4 rounded-3xl bg-red-50/30 border border-red-150 space-y-3">
                    <span className="text-xs uppercase font-black tracking-wide text-red-650 flex items-center">
                      <ShieldAlert className="w-4 h-4 mr-1.5 text-red-600 animate-pulse" /> Seksi D: Kesehatan & Batasan
                    </span>
                    <div className="space-y-2 text-xs">
                      <div className="grid grid-cols-2 gap-2 text-[11px] font-medium">
                        <p className="bg-white/80 p-1.5 rounded-lg border border-red-100/50">
                          <strong className="text-neutral-400 block text-[9px] uppercase font-bold">Cedera:</strong> {member.assessment.riwayatCedera || '-'}
                        </p>
                        <p className="bg-white/80 p-1.5 rounded-lg border border-red-100/50">
                          <strong className="text-neutral-400 block text-[9px] uppercase font-bold">Medis:</strong> {member.assessment.catatanKesehatan || '-'}
                        </p>
                      </div>
                      <div className="grid grid-cols-3 gap-1.5 text-[10.5px] font-medium">
                        <p className="bg-white/50 p-1 rounded-md text-neutral-700">Lutut: {member.assessment.keluhanLutut || '-'}</p>
                        <p className="bg-white/50 p-1 rounded-md text-neutral-700">Punggung: {member.assessment.keluhanPunggung || '-'}</p>
                        <p className="bg-white/50 p-1 rounded-md text-neutral-700">Sendi: {member.assessment.keluhanSendi || '-'}</p>
                      </div>
                      <p className="leading-relaxed bg-white/90 p-2.5 border border-red-100 rounded-xl font-bold text-neutral-850">
                        <strong className="text-[10px] text-red-650 uppercase font-black block mb-0.5">Batasan Gerakan Biomekanik:</strong>
                        {member.assessment.batasanGerakan || 'Tidak ada batasan gerak fungsional.'}
                      </p>
                    </div>
                  </div>

                  {/* SEKSI E: PREFERENSI LATIHAN */}
                  <div className="p-4 rounded-3xl bg-neutral-50/60 border border-neutral-150 md:col-span-2 space-y-3 animate-fadeIn">
                    <span className="text-xs uppercase font-black tracking-wide text-neutral-500 flex items-center">
                      <Dumbbell className="w-4 h-4 mr-1.5 text-emerald-600" /> Seksi E: Preferensi Latihan
                    </span>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                      <div className="space-y-1.5">
                        <div className="bg-white p-2.5 border border-neutral-100 rounded-xl leading-relaxed">
                          <strong className="text-[10px] text-neutral-400 uppercase font-bold block mb-0.5">Latihan Disukai:</strong>
                          <span className="font-bold text-neutral-800">{member.assessment.latihanDisukai || 'Tidak ada'}</span>
                        </div>
                        <div className="bg-white p-2.5 border border-neutral-100 rounded-xl leading-relaxed">
                          <strong className="text-[10px] text-neutral-400 uppercase font-bold block mb-0.5">Latihan Dihindari:</strong>
                          <span className="font-bold text-neutral-800">{member.assessment.latihanTidakDisukai || 'Tidak ada'}</span>
                        </div>
                      </div>
                      <div className="space-y-1.5">
                        <div className="bg-white p-2.5 border border-neutral-100 rounded-xl leading-relaxed">
                          <strong className="text-[10px] text-neutral-400 uppercase font-bold block mb-0.5">Gears / Alat Tersedia:</strong>
                          <span className="font-bold text-neutral-800">{member.assessment.alatTersedia || 'Alat standar'}</span>
                        </div>
                        <div className="bg-white p-2.5 border border-neutral-100 rounded-xl leading-relaxed">
                          <strong className="text-[10px] text-neutral-400 uppercase font-bold block mb-0.5">Rencana Khusus & Trainer Advice:</strong>
                          <span className="font-bold text-neutral-800">{member.assessment.catatanTrainer || 'Klien siap latihan'}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                </div>
              </div>
            )}
          </motion.div>
        )}

        {/* TAB 3: AI PROFILING */}
        {activeTab === 'ai' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
            {!member.assessment ? (
              <div className="bg-white border border-neutral-200 p-8 rounded-3xl text-center shadow-xs flex flex-col items-center max-w-lg mx-auto">
                <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-xl flex items-center justify-center mb-4 border border-amber-100">
                  <ClipboardCheck className="w-5 h-5" />
                </div>
                <h4 className="font-bold text-neutral-800">Lengkapi Assessment Terlebih Dahulu</h4>
                <p className="text-neutral-400 text-xs mt-1.5 max-w-sm">
                  Proses kalkulasi program latihan AI membutuhkan data awal biomekanik fungsional. Silakan isi form assessment dan catat antropometri member ini.
                </p>
                <button
                  onClick={() => setActiveTab('assessment')}
                  className="mt-5 bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition-colors cursor-pointer"
                >
                  Mulai Assessment Klien
                </button>
              </div>
            ) : !member.aiProfiling ? (
              <div className="bg-gradient-to-tr from-neutral-900 to-neutral-850 p-8 md:p-12 rounded-3xl text-white shadow-xs text-center relative overflow-hidden flex flex-col items-center">
                <div className="absolute right-0 bottom-0 opacity-5 pointer-events-none transform translate-y-6">
                  <Sparkles className="w-48 h-48 animate-pulse" />
                </div>

                <div className="bg-emerald-500/10 text-emerald-400 p-4 border border-emerald-500/25 rounded-2xl mb-4">
                  <Sparkles className="w-8 h-8 animate-pulse" />
                </div>

                <h4 className="font-black text-white text-lg md:text-xl tracking-tight">Generate AI Profiling & Program Latihan</h4>
                <p className="text-neutral-300 text-xs mt-2 max-w-md leading-relaxed">
                  Formula cerdas ini mengolah BMI, kebiasaan hidup, tingkat keparahan stres kortisol, riwayat sendi, serta cedera masa lampau menjadi kurasi modul program 4 minggu yang paten & aman harian.
                </p>

                <button
                  id="tab-generate-ai-btn"
                  disabled={isSimulatingAI}
                  onClick={handleSimulateAI}
                  className="mt-6 bg-emerald-500 hover:bg-emerald-400 text-neutral-950 font-black text-xs px-6 py-3.5 rounded-xl transition-all flex items-center space-x-2 shadow-md cursor-pointer disabled:opacity-50"
                >
                  {isSimulatingAI ? (
                    <>
                      <span className="w-4 h-4 border-2 border-neutral-950 border-t-transparent rounded-full animate-spin shrink-0" />
                      <span>Menganalisis Biomekanika...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 stroke-[2.5]" />
                      <span>Luncurkan Profiling AI</span>
                    </>
                  )}
                </button>
              </div>
            ) : isEditingAI ? (
              
              /* INTERACTIVE TRAINER AI EDITING FORM (CONVERT TO BIOMECHANICAL COMPILER) */
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-white border border-neutral-300 rounded-3xl p-6 md:p-8 shadow-md">
                <form onSubmit={handleSaveEditedAI} className="space-y-5">
                  <div className="flex justify-between items-center pb-3 border-b border-neutral-100">
                    <div>
                      <h4 className="font-black text-neutral-900 text-base">Modifikasi Formulasi AI (Edit Visual)</h4>
                      <p className="text-xs text-neutral-400">Selaku trainer bersertifikasi, Anda memiliki wewenang penuh untuk menyesuaikan parameter fungsional diagnosis ini secara presisi.</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsEditingAI(false)}
                      className="text-xs font-bold text-neutral-400 hover:text-neutral-600"
                    >
                      Batal
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-neutral-700 mb-1">Risk Flag Level</label>
                      <select
                        value={riskFlag}
                        onChange={(e) => setRiskFlag(e.target.value as any)}
                        className="w-full bg-neutral-50 text-neutral-800 p-3 rounded-xl border border-neutral-250 font-bold"
                      >
                        <option value="Low">Low Risk (Fisik Sehat & Siap)</option>
                        <option value="Medium">Medium Risk (Perlu Modifikasi Gerak)</option>
                        <option value="High">High Risk (Pengawasan Ketat Sendi)</option>
                      </select>
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-xs font-bold text-neutral-700 mb-1">Deskripsi Peringatan Biomekanik</label>
                      <input
                        type="text"
                        value={riskDescription}
                        onChange={(e) => setRiskDescription(e.target.value)}
                        className="w-full bg-neutral-50 text-neutral-850 p-3 rounded-xl border border-neutral-250 font-semibold text-xs"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-neutral-700 mb-1">Kompilasi Ringkasan Kondisi Awal</label>
                    <textarea
                      rows={2}
                      value={ringkasanKondisi}
                      onChange={(e) => setRingkasanKondisi(e.target.value)}
                      className="w-full bg-neutral-50 text-neutral-850 p-3 rounded-xl border border-neutral-250 font-medium text-xs leading-relaxed"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-neutral-700 mb-1">Fokus Utama Program Latihan</label>
                    <input
                      type="text"
                      value={fokusLatihanUtama}
                      onChange={(e) => setFokusLatihanUtama(e.target.value)}
                      className="w-full bg-neutral-50 text-neutral-850 p-3 rounded-xl border border-neutral-250 font-bold text-xs"
                    />
                  </div>

                  {/* 4 separate weekly inputs */}
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-neutral-700">Rincian Program 4 Minggu</label>
                    <div className="grid grid-cols-1 gap-2">
                      <div>
                        <span className="text-[10px] text-neutral-400 font-bold font-mono">MINGGU 1</span>
                        <input
                          type="text"
                          value={m1}
                          onChange={(e) => setM1(e.target.value)}
                          className="w-full bg-neutral-50 text-neutral-850 p-2.5 rounded-lg border border-neutral-250 text-xs font-medium"
                        />
                      </div>
                      <div>
                        <span className="text-[10px] text-neutral-400 font-bold font-mono">MINGGU 2</span>
                        <input
                          type="text"
                          value={m2}
                          onChange={(e) => setM2(e.target.value)}
                          className="w-full bg-neutral-50 text-neutral-850 p-2.5 rounded-lg border border-neutral-250 text-xs font-medium"
                        />
                      </div>
                      <div>
                        <span className="text-[10px] text-neutral-400 font-bold font-mono">MINGGU 3</span>
                        <input
                          type="text"
                          value={m3}
                          onChange={(e) => setM3(e.target.value)}
                          className="w-full bg-neutral-50 text-neutral-850 p-2.5 rounded-lg border border-neutral-250 text-xs font-medium"
                        />
                      </div>
                      <div>
                        <span className="text-[10px] text-neutral-400 font-bold font-mono">MINGGU 4</span>
                        <input
                          type="text"
                          value={m4}
                          onChange={(e) => setM4(e.target.value)}
                          className="w-full bg-neutral-50 text-neutral-850 p-2.5 rounded-lg border border-neutral-250 text-xs font-medium"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-neutral-700 mb-1">Latihan yang Harus Dihindari Dulu</label>
                      <textarea
                        rows={2}
                        value={latihanDihindari}
                        onChange={(e) => setLatihanDihindari(e.target.value)}
                        className="w-full bg-neutral-50 text-neutral-850 p-3 rounded-xl border border-neutral-250 text-xs font-semibold leading-relaxed"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-neutral-700 mb-1">Parameter Progres Dipantau</label>
                      <textarea
                        rows={2}
                        value={parameterProgress}
                        onChange={(e) => setParameterProgress(e.target.value)}
                        className="w-full bg-neutral-50 text-neutral-850 p-3 rounded-xl border border-neutral-250 text-xs font-semibold leading-relaxed"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-neutral-700 mb-1">Arahan Private Khusus untuk Personal Trainer</label>
                    <textarea
                      rows={2}
                      value={catatanTrainer}
                      onChange={(e) => setCatatanTrainer(e.target.value)}
                      className="w-full bg-neutral-50 text-neutral-850 p-3 rounded-xl border border-neutral-250 text-xs font-semibold leading-relaxed text-emerald-850"
                    />
                  </div>

                  <div className="flex justify-end space-x-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setIsEditingAI(false)}
                      className="px-4 py-2 border border-neutral-250 bg-white hover:bg-neutral-50 text-neutral-700 text-xs font-bold rounded-lg cursor-pointer"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-neutral-950 text-xs font-extrabold rounded-lg cursor-pointer flex items-center space-x-1"
                    >
                      <Check className="w-4 h-4 text-neutral-950" />
                      <span>Simpan Ubahan Formula</span>
                    </button>
                  </div>
                </form>
              </motion.div>
            ) : (
              
              /* AI REPORT DISPLAY BLOCKS (Fully compliant visually) */
              <div className="bg-white rounded-3xl border border-emerald-300 relative overflow-hidden shadow-xs">
                {/* Visual Head */}
                <div className="bg-neutral-900 text-white p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center space-x-2.5">
                    <Sparkles className="w-5 h-5 text-emerald-400 animate-pulse shrink-0" />
                    <div>
                      <span className="text-[9px] text-neutral-400 block font-mono">PROFILING GENERATOR v2.2</span>
                      <span className="font-extrabold text-sm tracking-tight text-white block">Audit & Rekomendasi Biomekanikal AI</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <span className={`text-[10px] uppercase font-bold font-mono tracking-wider px-2 py-0.5 rounded-md ${
                      member.aiProfiling.riskFlag === 'High' 
                        ? 'bg-red-500/20 text-red-300 border border-red-500/30' 
                        : member.aiProfiling.riskFlag === 'Medium'
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                          : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                    }`}>
                      Resiko Cedera: {member.aiProfiling.riskFlag}
                    </span>
                    <button
                      onClick={startEditAI}
                      className="bg-neutral-800 hover:bg-neutral-700 text-emerald-400 border border-neutral-700 text-[10px] font-bold px-2 px-2.5 py-1 rounded transition-colors"
                    >
                      Edit visual
                    </button>
                  </div>
                </div>

                <div className="p-5 md:p-6 space-y-5 text-neutral-800 text-sm">
                  
                  {/* Alert banner in case risk level is medium/high */}
                  {member.aiProfiling.riskFlag !== 'Low' && (
                    <div className={`p-4 rounded-xl border flex items-start space-x-3 text-xs leading-relaxed ${
                      member.aiProfiling.riskFlag === 'High'
                        ? 'bg-red-50 border-red-200 text-red-800'
                        : 'bg-amber-50 border-amber-200 text-amber-800'
                    }`}>
                      <TriangleAlert className="w-5 h-5 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-bold text-neutral-900">Perhatian Biomekanik Khusus ({member.aiProfiling.riskFlag} Risk)</p>
                        <p className="mt-0.5 text-neutral-700">{member.aiProfiling.riskDescription}</p>
                      </div>
                    </div>
                  )}

                  {/* Ringkasan */}
                  <div className="space-y-1.5">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-neutral-400 block">Kondisi Tubuh & Komposisi Kimia</span>
                    <p className="text-neutral-750 bg-neutral-50 border border-neutral-100 p-3 rounded-xl leading-relaxed font-medium text-xs font-sans">
                      {member.aiProfiling.ringkasanKondisi}
                    </p>
                  </div>

                  {/* Fokus utama */}
                  <div className="space-y-1">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-neutral-400 block">Fokus Program Fungsional</span>
                    <p className="text-neutral-900 font-extrabold text-sm leading-snug">{member.aiProfiling.fokusLatihanUtama}</p>
                  </div>

                  {/* 4-week split chart */}
                  <div className="space-y-2">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-neutral-400 block">Rekomendasi Program 4 Minggu</span>
                    <div className="grid grid-cols-1 gap-2.5">
                      {member.aiProfiling.rekomendasiProgram4Minggu.map((mLine, i) => (
                        <div key={i} className="flex items-start space-x-3 p-3 bg-neutral-50 border border-neutral-100 rounded-xl leading-relaxed">
                          <span className="w-6 h-6 rounded-lg bg-emerald-50 text-emerald-800 text-xs font-black font-mono flex items-center justify-center shrink-0 mt-0.5 border border-emerald-100">
                            W{i + 1}
                          </span>
                          <span className="text-xs text-neutral-700">{mLine}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Exercise Avoided & progress indexes */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-neutral-100">
                    <div className="p-3 bg-red-50/40 border border-red-100 rounded-xl">
                      <span className="text-[10px] font-black text-red-700 uppercase tracking-wider block mb-1">🚫 HINDARI LATIHAN INI DULU</span>
                      <p className="text-xs text-neutral-700 mt-1 leading-relaxed font-semibold">{member.aiProfiling.latihanDihindari}</p>
                    </div>
                    <div className="p-3 bg-sky-50/40 border border-sky-100 rounded-xl">
                      <span className="text-[10px] font-black text-sky-700 uppercase tracking-wider block mb-1">📈 PARAMETER PROGRES DIPANTAU</span>
                      <p className="text-xs text-neutral-700 mt-1 leading-relaxed font-semibold">{member.aiProfiling.parameterProgress}</p>
                    </div>
                  </div>

                  {/* Private directive notes for trainer folder */}
                  <div className="bg-amber-50/30 p-3.5 rounded-xl border border-amber-200/60 text-xs flex items-start space-x-2.5 leading-relaxed">
                    <Info className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" />
                    <p className="text-neutral-700 font-medium">
                      <strong className="text-neutral-900">Catatan Khusus untuk Trainer:</strong> {member.aiProfiling.catatanTrainer}
                    </p>
                  </div>

                  <div className="flex flex-col sm:flex-row justify-between items-center gap-3 pt-4 border-t border-neutral-100 mt-4">
                    <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                      <button
                        onClick={startEditAI}
                        className="bg-neutral-900 hover:bg-neutral-800 text-white font-extrabold text-xs px-4 py-2.5 rounded-xl cursor-pointer transition-all flex items-center space-x-1 active:scale-95"
                      >
                        <Edit className="w-4 h-4" />
                        <span>Edit Hasil AI</span>
                      </button>
                      <button
                        onClick={() => {
                          onUpdateAI(member.aiProfiling);
                          alert("Hasil AI Profiling telah tersimpan secara aman di database profil member.");
                        }}
                        className="bg-emerald-500 hover:bg-emerald-600 text-neutral-950 font-black text-xs px-4 py-2.5 rounded-xl cursor-pointer transition-all flex items-center space-x-1 active:scale-95"
                      >
                        <ClipboardCheck className="w-4 h-4" />
                        <span>Simpan Profiling</span>
                      </button>
                    </div>

                    <button
                      onClick={() => onAddSessionForMember(member.id)}
                      className="w-full sm:w-auto bg-neutral-900 hover:bg-neutral-800 text-white font-extrabold text-xs px-5 py-2.5 rounded-xl transition-all cursor-pointer flex items-center justify-center space-x-1.5 active:scale-95 shadow-sm"
                    >
                      <Plus className="w-4 h-4 stroke-[2.5]" />
                      <span>Buat Sesi Pertama</span>
                    </button>
                  </div>

                  <div className="flex justify-end pt-3 border-t border-neutral-100 mt-2">
                    <button
                      disabled={isSimulatingAI}
                      onClick={handleSimulateAI}
                      className="text-xs font-bold text-neutral-400 hover:text-emerald-600 flex items-center space-x-1 cursor-pointer disabled:opacity-40"
                    >
                      {isSimulatingAI ? (
                        <span>Menghitung ulang program...</span>
                      ) : (
                        <>
                          <Sparkles className="w-4 h-4 text-emerald-500 animate-pulse" />
                          <span>Mulai Ulang (Reset & Regenerate)</span>
                        </>
                      )}
                    </button>
                  </div>

                </div>
              </div>
            )}
          </motion.div>
        )}

        {/* TAB 4: SESSION HISTORY LIST */}
        {activeTab === 'sesi' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-neutral-100">
              <div>
                <h4 className="font-extrabold text-base text-neutral-900">Riwayat Sesi Latihan member ({memberSessions.length})</h4>
                <p className="text-xs text-neutral-400">Daftar presensi, penilaian energi, keluhan nyeri, dan program workout log di gym.</p>
              </div>
              <button
                id="tab-add-session-btn"
                onClick={() => onAddSessionForMember(member.id)}
                className="bg-emerald-500 hover:bg-emerald-600 text-neutral-950 font-black text-xs px-4.5 py-3 rounded-xl transition-all cursor-pointer shadow-xs active:scale-98 flex items-center space-x-1.5"
              >
                <Plus className="w-4 h-4 stroke-[2.5]" />
                <span>Buat Sesi Baru</span>
              </button>
            </div>

            {memberSessions.length === 0 ? (
              <div className="bg-white border border-dashed border-neutral-250 rounded-3xl p-12 text-center max-w-xl mx-auto flex flex-col items-center">
                <div className="w-14 h-14 bg-neutral-50 rounded-2xl border border-neutral-100 flex items-center justify-center text-neutral-400 mb-4">
                  <Calendar className="w-6 h-6" />
                </div>
                <h5 className="font-bold text-neutral-850">Belum Ada Presensi Latihan</h5>
                <p className="text-neutral-500 text-xs mt-1.5 max-w-xs mx-auto leading-relaxed">
                  Member ini baru terdaftar dan belum mencatatkan porsi sesi workout di gym. Mulai rancang log latihan perdana!
                </p>
                <button
                  onClick={() => onAddSessionForMember(member.id)}
                  className="mt-5 bg-neutral-900 text-white font-bold text-xs px-4.5 py-2.5 rounded-xl hover:bg-neutral-800 transition-colors cursor-pointer"
                >
                  Buat Sesi Latihan #1
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {memberSessions.map((session) => {
                  // Setup clean variables for status mapping
                  let statusLabel = session.status;
                  let bgClass = 'bg-blue-50 text-blue-700 border-blue-105';
                  if (session.status === 'Completed' || (session.status as any) === 'Selesai') {
                    statusLabel = 'Completed';
                    bgClass = 'bg-emerald-50 text-emerald-700 border-emerald-100';
                  } else if (session.status === 'Planned' || (session.status as any) === 'Terjadwal') {
                    statusLabel = 'Planned';
                    bgClass = 'bg-blue-50 text-blue-700 border-blue-100';
                  } else if (session.status === 'Cancelled' || (session.status as any) === 'Batal') {
                    statusLabel = 'Cancelled';
                    bgClass = 'bg-rose-50 text-rose-700 border-rose-100';
                  } else if (session.status === 'No Show') {
                    statusLabel = 'No Show';
                    bgClass = 'bg-amber-50 text-amber-700 border-amber-100';
                  }

                  return (
                    <div
                      key={session.id}
                      onClick={() => onNavigate('session-detail', { sessionId: session.id })}
                      className="bg-white p-5 rounded-2.5xl border border-neutral-200 hover:border-emerald-400 hover:shadow-md transition-all cursor-pointer flex flex-col justify-between gap-4 group relative"
                    >
                      {/* Top Row : Sesi and Badge */}
                      <div className="flex items-start justify-between">
                        <div>
                          <span className="text-[10px] font-mono font-bold text-neutral-400 uppercase tracking-widest bg-neutral-100 px-2 py-0.5 rounded-md">
                            Sesi Ke-{session.sesiKe}
                          </span>
                          <span className="text-xs text-neutral-400 block font-mono mt-1">
                            {session.tanggalSesi}
                          </span>
                        </div>
                        <span className={`text-[10px] font-bold font-mono tracking-wider px-2.5 py-0.5 rounded-full border ${bgClass}`}>
                          {statusLabel}
                        </span>
                      </div>

                      {/* Main Center Topic name and properties */}
                      <div className="flex-1">
                        <h5 className="font-extrabold text-neutral-900 text-base group-hover:text-emerald-700 transition-colors line-clamp-2">
                          {session.fokusSesi}
                        </h5>
                        
                        <div className="flex flex-wrap items-center gap-2 mt-2">
                          <span className="text-[11px] font-medium text-neutral-600 bg-neutral-100 px-2 py-1 rounded-lg">
                            ⏱️ {session.durasi} Menit
                          </span>
                          <span className="text-[11px] font-medium text-neutral-600 bg-neutral-100 px-2 py-1 rounded-lg">
                            🏋️ {session.workoutLogs ? session.workoutLogs.length : 0} Latihan
                          </span>
                        </div>

                        {session.catatanTrainer ? (
                          <p className="text-xs text-neutral-500 bg-neutral-50/80 p-2.5 rounded-xl border border-neutral-150 mt-3 line-clamp-2 leading-relaxed">
                            {session.catatanTrainer}
                          </p>
                        ) : (
                          <p className="text-xs text-neutral-400 italic mt-3">Tidak ada catatan sesi dari trainer.</p>
                        )}
                      </div>

                      {/* Action trigger button */}
                      <div className="flex items-center justify-between pt-3 border-t border-neutral-100 mt-2">
                        <div className="flex items-center space-x-1">
                          {session.energiMember > 0 && (
                            <span className="text-[10px] bg-emerald-50 text-emerald-700 px-1.5 py-0.5 rounded font-bold font-mono">
                              Energy: {session.energiMember}/5
                            </span>
                          )}
                          {session.performa > 0 && (
                            <span className="text-[10px] bg-sky-50 text-sky-700 px-1.5 py-0.5 rounded font-bold font-mono">
                              Perf: {session.performa}/5
                            </span>
                          )}
                        </div>
                        <span className="text-emerald-600 hover:text-emerald-700 font-extrabold text-xs inline-flex items-center transition-colors group-hover:translate-x-0.5 duration-200">
                          <span>Lihat Detail</span>
                          <ChevronRight className="w-4 h-4 ml-0.5" />
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </motion.div>
        )}

        {/* TAB 5: PROGRESSION GRAPH FOR ANTHROPOMETRIC METRICS */}
        {activeTab === 'progress' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
            
            {/* 1. PROGRESS FORM MODAL/VIEW */}
            {isAddingProgress ? (
              <div className="bg-white border border-neutral-200 rounded-3xl p-5 md:p-6 shadow-xs space-y-6">
                <div className="flex items-center justify-between pb-4 border-b border-neutral-100">
                  <div>
                    <h4 className="font-black text-neutral-900 text-lg">
                      {editingProgressRecord ? 'Edit Catatan Progres' : 'Tambah Catatan Progres Baru'}
                    </h4>
                    <p className="text-xs text-neutral-450">
                      Masukkan metrik tubuh terukur terkini untuk melacak perkembangan fisik fungsional klien.
                    </p>
                  </div>
                  <button 
                    onClick={() => { setIsAddingProgress(false); setEditingProgressRecord(null); }}
                    className="text-xs font-bold bg-neutral-100 hover:bg-neutral-200 text-neutral-700 px-3 py-1.5 rounded-xl transition"
                    id="btn-cancel-progress"
                  >
                    Batal
                  </button>
                </div>

                <form onSubmit={handleFormProgressSubmit} className="space-y-5" id="form-progress">
                  {/* Grid fields */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-neutral-700 mb-1">Tanggal Pengukuran</label>
                      <input 
                        type="date"
                        required
                        value={inputTanggalProgress}
                        onChange={(e) => setInputTanggalProgress(e.target.value)}
                        className="w-full text-xs border border-neutral-200 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                        id="input-tanggal-progress"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-neutral-700 mb-1">Berat Badan (kg)</label>
                      <input 
                        type="number"
                        step="0.1"
                        required
                        placeholder="Contoh: 75.5"
                        value={inputBeratBadan || ''}
                        onChange={(e) => setInputBeratBadan(Number(e.target.value))}
                        className="w-full text-xs border border-neutral-200 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-mono font-bold"
                        id="input-berat-progress"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-neutral-700 mb-1">Lingkar Perut (cm)</label>
                      <input 
                        type="number"
                        step="0.1"
                        required
                        placeholder="Contoh: 88"
                        value={inputLingkarPerut || ''}
                        onChange={(e) => setInputLingkarPerut(Number(e.target.value))}
                        className="w-full text-xs border border-neutral-200 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-mono"
                        id="input-perut-progress"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-neutral-700 mb-1">Lingkar Pinggang (cm)</label>
                      <input 
                        type="number"
                        step="0.1"
                        required
                        placeholder="Contoh: 84"
                        value={inputLingkarPinggang || ''}
                        onChange={(e) => setInputLingkarPinggang(Number(e.target.value))}
                        className="w-full text-xs border border-neutral-200 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-mono"
                        id="input-pinggang-progress"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-neutral-700 mb-1">Lingkar Lengan (cm)</label>
                      <input 
                        type="number"
                        step="0.1"
                        required
                        placeholder="Contoh: 32"
                        value={inputLingkarLengan || ''}
                        onChange={(e) => setInputLingkarLengan(Number(e.target.value))}
                        className="w-full text-xs border border-neutral-200 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-mono"
                        id="input-lengan-progress"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-neutral-700 mb-1">Lingkar Paha (cm)</label>
                      <input 
                        type="number"
                        step="0.1"
                        required
                        placeholder="Contoh: 58"
                        value={inputLingkarPaha || ''}
                        onChange={(e) => setInputLingkarPaha(Number(e.target.value))}
                        className="w-full text-xs border border-neutral-200 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-mono"
                        id="input-paha-progress"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-neutral-700 mb-1">Lingkar Dada (cm) <span className="text-neutral-400 font-normal">(opsional)</span></label>
                      <input 
                        type="number"
                        step="0.1"
                        placeholder="Contoh: 98"
                        value={inputLingkarDada || ''}
                        onChange={(e) => setInputLingkarDada(Number(e.target.value))}
                        className="w-full text-xs border border-neutral-200 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-mono"
                        id="input-dada-progress"
                      />
                    </div>
                  </div>

                  {/* Mock Image Upload Block */}
                  <div className="bg-neutral-55 border border-dashed border-neutral-200 p-4 rounded-2xl">
                    <h5 className="text-xs font-bold text-neutral-800 mb-3 flex items-center space-x-1">
                      <Camera className="w-4 h-4 text-emerald-650" />
                      <span>Dokumentasi Foto Fisik (Depan, Samping, Belakang)</span>
                    </h5>
                    <p className="text-[11px] text-neutral-400 mb-3 leading-relaxed">
                      Layanan local fungsional. Karena batasan browser offline, Anda dapat memilih mock foto representatif untuk memotivasi member secara instan.
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="p-3 bg-white border rounded-xl flex flex-col items-center justify-center text-center">
                        <ImageIcon className="w-5 h-5 text-neutral-350 mb-1" />
                        <span className="text-[10px] font-extrabold text-neutral-700">Foto Tampak Depan</span>
                        <span className="text-[9px] text-emerald-600 font-mono mt-1 font-semibold">{inputFotoDepan ? '✓ Mock Loaded' : 'Dummy Auto-Set'}</span>
                      </div>
                      <div className="p-3 bg-white border rounded-xl flex flex-col items-center justify-center text-center">
                        <ImageIcon className="w-5 h-5 text-neutral-350 mb-1" />
                        <span className="text-[10px] font-extrabold text-neutral-700">Foto Tampak Samping</span>
                        <span className="text-[9px] text-emerald-600 font-mono mt-1 font-semibold">{inputFotoSamping ? '✓ Mock Loaded' : 'Dummy Auto-Set'}</span>
                      </div>
                      <div className="p-3 bg-white border rounded-xl flex flex-col items-center justify-center text-center">
                        <ImageIcon className="w-5 h-5 text-neutral-350 mb-1" />
                        <span className="text-[10px] font-extrabold text-neutral-700">Foto Tampak Belakang</span>
                        <span className="text-[9px] text-emerald-600 font-mono mt-1 font-semibold">{inputFotoBelakang ? '✓ Mock Loaded' : 'Dummy Auto-Set'}</span>
                      </div>
                    </div>

                    <div className="mt-3 flex justify-end">
                      <button 
                        type="button"
                        onClick={() => {
                          setInputFotoDepan('https://images.unsplash.com/photo-1517838277536-f5f99be501cd?q=80&w=120&auto=format&fit=crop');
                          setInputFotoSamping('https://images.unsplash.com/photo-1517838277536-f5f99be501cd?q=80&w=120&auto=format&fit=crop');
                          setInputFotoBelakang('https://images.unsplash.com/photo-1517838277536-f5f99be501cd?q=80&w=120&auto=format&fit=crop');
                          alert('Mock foto berhasil diisi dummy premium silhouette!');
                        }}
                        className="text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-100 hover:bg-emerald-100 px-3 py-1 rounded-lg transition"
                      >
                        Pasang Foto Kebugaran Dummy
                      </button>
                    </div>
                  </div>

                  {/* Trainer feedback notes */}
                  <div>
                    <label className="block text-xs font-bold text-neutral-700 mb-1">Catatan Diagnosa & Ulasan Trainer</label>
                    <textarea
                      required
                      placeholder="Masukkan evaluasi taktis, misal: Klien patuh, otot paha tegap, lemak perut terserap baik..."
                      rows={3}
                      value={inputProgressCatatan}
                      onChange={(e) => setInputProgressCatatan(e.target.value)}
                      className="w-full text-xs border border-neutral-200 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                      id="input-catatan-progress"
                    />
                  </div>

                  {/* Buttons */}
                  <div className="pt-2 flex justify-end space-x-2">
                    <button 
                      type="button" 
                      onClick={() => { setIsAddingProgress(false); setEditingProgressRecord(null); }}
                      className="text-xs font-bold text-neutral-500 hover:bg-neutral-50 px-4 py-2.5 rounded-xl transition"
                    >
                      Batal
                    </button>
                    <button 
                      type="submit" 
                      className="text-xs font-black bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-xl flex items-center space-x-1 shadow-xs"
                      id="btn-save-progress"
                    >
                      <Check className="w-4 h-4" />
                      <span>{editingProgressRecord ? 'Simpan Perubahan' : 'Simpan progress'}</span>
                    </button>
                  </div>
                </form>
              </div>
            ) : (
              /* MAIN VIEW WHEN NOT FORM-MODE */
              <div className="space-y-6">

                {/* A. PROGRESS SUMMARY CARD */}
                <div className="bg-white border border-neutral-200 rounded-3xl p-5 md:p-6 shadow-xs relative overflow-hidden">
                  <div className="absolute top-0 right-0 h-24 w-24 bg-emerald-50/40 rounded-full blur-xl pointer-events-none -mr-4 -mt-4"></div>
                  
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-4 mb-4 border-b border-neutral-100">
                    <div>
                      <span className="text-[10px] text-neutral-400 font-extrabold uppercase tracking-wider block">Dashboard Progres</span>
                      <h4 className="font-black text-neutral-900 text-lg flex items-center space-x-2">
                        <span>Ringkasan Perkembangan Fisik</span>
                      </h4>
                    </div>
                    {/* Progress Status Badge */}
                    <div className="mt-2 sm:mt-0">
                      {(() => {
                        const status = member.aiProgressAnalysis?.status || 'Stable';
                        let colorClass = 'bg-neutral-50 text-neutral-600 border-neutral-200';
                        if (status === 'Improving') colorClass = 'bg-emerald-50 text-emerald-700 border-emerald-100';
                        if (status === 'Needs Attention') colorClass = 'bg-amber-50 text-amber-700 border-amber-100';
                        
                        return (
                          <span className={`text-xs font-bold px-3 py-1 rounded-full border ${colorClass} inline-flex items-center space-x-1`}>
                            <Activity className="w-3.5 h-3.5" />
                            <span>Progres: {status}</span>
                          </span>
                        );
                      })()}
                    </div>
                  </div>

                  {/* Summary grid values */}
                  {(() => {
                    const initialWeight = member.assessment?.beratSaatIni || member.beratBadan;
                    const records = member.progressRecords || [];
                    const latestWeight = records.length > 0 ? records[0].beratBadan : initialWeight;
                    const weightDiff = parseFloat((latestWeight - initialWeight).toFixed(1));

                    const initialWaist = member.assessment?.lingkarPerut || 0;
                    const latestWaist = records.length > 0 ? records[0].lingkarPerut : initialWaist;
                    const waistDiff = latestWaist && initialWaist ? parseFloat((latestWaist - initialWaist).toFixed(1)) : 0;

                    const weightSign = weightDiff > 0 ? '+' : '';
                    const waistSign = waistDiff > 0 ? '+' : '';

                    return (
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="p-3 bg-neutral-50 border rounded-2xl">
                          <span className="text-[10px] text-neutral-450 block font-bold">BERAT BADAN</span>
                          <strong className="text-base font-black text-neutral-800 font-mono block mt-0.5">
                            {initialWeight} kg → <span className="text-emerald-650">{latestWeight} kg</span>
                          </strong>
                          <span className={`text-[10px] font-bold font-mono ${weightDiff < 0 ? 'text-emerald-600' : weightDiff > 0 ? 'text-rose-600' : 'text-neutral-400'}`}>
                            Selisih: {weightSign}{weightDiff} kg
                          </span>
                        </div>

                        <div className="p-3 bg-neutral-50 border rounded-2xl">
                          <span className="text-[10px] text-neutral-450 block font-bold">LINGKAR PERUT</span>
                          <strong className="text-base font-black text-neutral-800 font-mono block mt-0.5">
                            {initialWaist ? `${initialWaist} cm` : '-'} → <span className="text-emerald-650">{latestWaist ? `${latestWaist} cm` : '-'}</span>
                          </strong>
                          {initialWaist > 0 ? (
                            <span className={`text-[10px] font-bold font-mono ${waistDiff < 0 ? 'text-emerald-600' : waistDiff > 0 ? 'text-rose-600' : 'text-neutral-400'}`}>
                              Selisih: {waistSign}{waistDiff} cm
                            </span>
                          ) : (
                            <span className="text-[10px] text-neutral-400 font-mono">Belum ada target</span>
                          )}
                        </div>

                        <div className="p-3 bg-neutral-50 border rounded-2xl">
                          <span className="text-[10px] text-neutral-450 block font-bold">SESI SELESAI</span>
                          <strong className="text-base font-black text-neutral-850 block mt-0.5">
                            {memberSessions.filter(s => s.status === 'Completed').length} Sesi Selesai
                          </strong>
                          <span className="text-[10px] text-neutral-400 font-semibold">Total: {memberSessions.length} sesi terinput</span>
                        </div>

                        <div className="p-3 bg-neutral-50 border rounded-2xl col-span-2 md:col-span-1">
                          <span className="text-[10px] text-neutral-450 block font-bold">UPDATE TERAKHIR</span>
                          <strong className="text-sm font-extrabold text-neutral-850 mt-1 block">
                            {records.length > 0 ? new Date(records[0].tanggalProgress).toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' }) : 'Belum update'}
                          </strong>
                          <span className="text-[10px] text-neutral-400">Total {records.length} logs tersimpan</span>
                        </div>
                      </div>
                    );
                  })()}
                </div>

                {/* B. ACTION TRIGGER BAR */}
                <div className="flex flex-col sm:flex-row justify-between gap-3 p-4 bg-emerald-50/40 border border-emerald-100 rounded-2xl">
                  <div className="flex items-center space-x-2">
                    <Info className="w-4 h-4 text-emerald-750 shrink-0" />
                    <span className="text-xs text-emerald-800 font-medium">
                      Trainer disarankan mengisi formulir berat & lingkar sekurangnya seminggu sekali.
                    </span>
                  </div>
                  
                  <div className="flex items-center space-x-2 w-full sm:w-auto shrink-0 justify-end">
                    <button 
                      onClick={handleOpenAddProgress}
                      className="text-xs font-black bg-neutral-900 border border-neutral-950 hover:bg-neutral-800 text-white px-4 py-2 rounded-xl flex items-center justify-center space-x-1 transition shadow-xs w-full sm:w-auto"
                      id="btn-tambah-progress"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Tambah Progress</span>
                    </button>
                    
                    <button 
                      onClick={handleGenerateAIProgress}
                      disabled={isGeneratingAIProgress}
                      className="text-xs font-black bg-emerald-650 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl flex items-center justify-center space-x-1.5 transition shadow-xs w-full sm:w-auto disabled:opacity-50"
                      id="btn-generate-ai-progress"
                    >
                      {isGeneratingAIProgress ? (
                        <>
                          <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                          <span>Mensintesis...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>Generate AI Progress Analysis</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* C. EMPTY STATE INDICATOR FOR WHOLE PROGRESS SECTION */}
                {!member.progressRecords || member.progressRecords.length === 0 ? (
                  <div className="bg-white border rounded-3xl p-8 text-center space-y-4">
                    <Scale className="w-12 h-12 text-neutral-300 mx-auto animate-bounce" />
                    <div>
                      <h5 className="font-extrabold text-neutral-800 text-sm">Belum Ada Data Catatan Progres</h5>
                      <p className="text-xs text-neutral-450 max-w-md mx-auto mt-1 leading-relaxed">
                        Tambahkan progres pertama untuk mulai memantau perkembangan visual, grafik fluktuasi berat badan, serta analisis cerdas medis kebugaran AI member ini.
                      </p>
                    </div>
                    <button 
                      onClick={handleOpenAddProgress}
                      className="text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl transition inline-flex items-center space-x-1"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Tambah Progress Pertama</span>
                    </button>
                  </div>
                ) : (
                  <>
                    {/* D. AI PROGRESS ANALYSIS SECTION */}
                    <div className="bg-emerald-950/5 border border-emerald-900/10 rounded-3xl p-5 md:p-6 space-y-4 relative">
                      <div className="flex items-center justify-between pb-3 border-b border-emerald-900/10">
                        <div className="flex items-center space-x-2">
                          <Sparkles className="w-5 h-5 text-emerald-700 animate-pulse" />
                          <div>
                            <h4 className="font-black text-neutral-900 text-sm md:text-base">AI Progress Analysis & Medis Evaluasi</h4>
                            <p className="text-[10px] text-neutral-500">Menganalisis status kebugaran harian, rasio kencang metrik tubuh, dan evaluasi performance latihan meluncur.</p>
                          </div>
                        </div>

                        {/* Top action block */}
                        {member.aiProgressAnalysis && (
                          <div className="flex items-center space-x-1">
                            {!isEditingAIProgress ? (
                              <>
                                <button 
                                  onClick={handleStartEditAIProgress}
                                  className="text-[10px] font-bold bg-white text-neutral-700 border hover:bg-neutral-50 px-2 py-1 rounded-lg transition"
                                >
                                  Edit Analysis
                                </button>
                                <button 
                                  onClick={handleResetAIProgressToMock}
                                  className="text-[10px] font-bold bg-white text-rose-700 border border-rose-100 hover:bg-rose-50 px-2 py-1 rounded-lg transition"
                                >
                                  Reset ke Mock AI
                                </button>
                              </>
                            ) : null}
                          </div>
                        )}
                      </div>

                      {/* LOADING SPINNER AI */}
                      {isGeneratingAIProgress && (
                        <div className="p-12 text-center space-y-3">
                          <div className="w-10 h-10 border-4 border-emerald-250 border-t-emerald-700 rounded-full animate-spin mx-auto"></div>
                          <p className="text-xs font-bold text-neural-700 font-mono">
                            [AI CO-PILOT] Mensintesis data antropometri harian dan evaluasi {memberSessions.length} sesi latihan...
                          </p>
                        </div>
                      )}

                      {/* IF EXISTS AND NOT LOADING */}
                      {!isGeneratingAIProgress && member.aiProgressAnalysis && (
                        <>
                          {isEditingAIProgress && editedAIProgress ? (
                            /* EDIT MODE FOR AI REPORT */
                            <form onSubmit={handleSaveAIProgressEdit} className="space-y-4 pt-1" id="form-edit-ai-progress">
                              <div>
                                <label className="block text-[11px] font-bold text-neutral-700 mb-1">1. Ringkasan Perkembangan Member</label>
                                <textarea
                                  required
                                  rows={2}
                                  value={editedAIProgress.ringkasanPerkembangan}
                                  onChange={(e) => setEditedAIProgress({ ...editedAIProgress, ringkasanPerkembangan: e.target.value })}
                                  className="w-full text-xs border rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                                />
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                <div>
                                  <label className="block text-[11px] font-bold text-neutral-700 mb-1">2. Hal Yang Membaik</label>
                                  <textarea
                                    required
                                    rows={2}
                                    value={editedAIProgress.halMembaik}
                                    onChange={(e) => setEditedAIProgress({ ...editedAIProgress, halMembaik: e.target.value })}
                                    className="w-full text-xs border rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                                  />
                                </div>
                                <div>
                                  <label className="block text-[11px] font-bold text-neutral-700 mb-1">3. Hal Yang Stagnan</label>
                                  <textarea
                                    required
                                    rows={2}
                                    value={editedAIProgress.halStagnan}
                                    onChange={(e) => setEditedAIProgress({ ...editedAIProgress, halStagnan: e.target.value })}
                                    className="w-full text-xs border rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                                  />
                                </div>
                              </div>

                              <div>
                                <label className="block text-[11px] font-bold text-neutral-700 mb-1">4. Rekomendasi Fase Berikutnya</label>
                                <textarea
                                  required
                                  rows={2}
                                  value={editedAIProgress.rekomendasiFokus}
                                  onChange={(e) => setEditedAIProgress({ ...editedAIProgress, rekomendasiFokus: e.target.value })}
                                  className="w-full text-xs border rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                                />
                              </div>

                              <div>
                                <label className="block text-[11px] font-bold text-neutral-700 mb-1">5. Catatan Tambahan Trainer</label>
                                <textarea
                                  required
                                  rows={2}
                                  value={editedAIProgress.catatanTrainer}
                                  onChange={(e) => setEditedAIProgress({ ...editedAIProgress, catatanTrainer: e.target.value })}
                                  className="w-full text-xs border rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                                />
                              </div>

                              <div className="flex justify-end space-x-2 pt-2 border-t text-xs">
                                <button 
                                  type="button" 
                                  onClick={() => setIsEditingAIProgress(false)}
                                  className="px-3 py-1.5 bg-neutral-100 hover:bg-neutral-200 text-neutral-700 rounded-lg transition font-bold"
                                >
                                  Batal
                                </button>
                                <button 
                                  type="submit" 
                                  className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition font-bold flex items-center space-x-1"
                                  id="btn-save-edited-ai-progress"
                                >
                                  <Check className="w-3.5 h-3.5" />
                                  <span>Simpan Analysis</span>
                                </button>
                              </div>
                            </form>
                          ) : (
                            /* DISPLAY MODE FOR AI REPORT */
                            <div className="space-y-4 pt-1">
                              <div className="bg-white/80 p-4 rounded-2xl border border-emerald-900/5">
                                <span className="text-[10px] font-extrabold text-emerald-850 uppercase block">Ringkasan Perkembangan</span>
                                <p className="text-xs text-neutral-700 font-medium leading-relaxed mt-1">
                                  {member.aiProgressAnalysis.ringkasanPerkembangan}
                                </p>
                              </div>

                              {/* Colum grid */}
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="bg-white/60 p-4 rounded-2xl border">
                                  <span className="text-[10px] font-extrabold text-emerald-850 uppercase block">Perubahan Metrik Tubuh</span>
                                  <p className="text-xs text-neutral-700 leading-relaxed mt-1">{member.aiProgressAnalysis.perubahanMetrik}</p>
                                </div>
                                <div className="bg-white/60 p-4 rounded-2xl border">
                                  <span className="text-[10px] font-extrabold text-emerald-850 uppercase block">Perubahan Performa Latihan</span>
                                  <p className="text-xs text-neutral-700 leading-relaxed mt-1">{member.aiProgressAnalysis.perubahanPerforma}</p>
                                </div>
                                <div className="bg-white/60 p-4 rounded-2xl border">
                                  <span className="text-[10px] font-extrabold text-emerald-850 uppercase block">Konsistensi Sesi Latihan</span>
                                  <p className="text-xs text-neutral-700 leading-relaxed mt-1">{member.aiProgressAnalysis.konsistensiSesi}</p>
                                </div>
                                <div className="bg-white/60 p-4 rounded-2xl border">
                                  <span className="text-[10px] font-bold text-emerald-800 uppercase block">Hal Yang Membaik (Success Points)</span>
                                  <p className="text-xs text-neutral-700 leading-relaxed mt-1">{member.aiProgressAnalysis.halMembaik}</p>
                                </div>
                                <div className="bg-white/60 p-4 rounded-2xl border">
                                  <span className="text-[10px] font-extrabold text-amber-850 uppercase block">Hal Yang Stagnan</span>
                                  <p className="text-xs text-neutral-700 leading-relaxed mt-1">{member.aiProgressAnalysis.halStagnan || '-'}</p>
                                </div>
                                <div className="bg-white/60 p-4 rounded-2xl border">
                                  <span className="text-[10px] font-extrabold text-neutral-500 uppercase block">Kemungkinan Penyebab Stagnasi</span>
                                  <p className="text-xs text-neutral-700 leading-relaxed mt-1">{member.aiProgressAnalysis.kemungkinanStagnasi || '-'}</p>
                                </div>
                              </div>

                              {/* Highlighted Next-Phase Recommendation */}
                              <div className="bg-emerald-900/10 p-4 rounded-2xl border border-emerald-900/20 text-emerald-950">
                                <span className="text-[10px] font-black uppercase text-emerald-900 block flex items-center space-x-1">
                                  <Goal className="w-3.5 h-3.5 animate-pulse" />
                                  <span>Rekomendasi Fokus Fase & Latihan Berikutnya</span>
                                </span>
                                <p className="text-xs font-semibold leading-relaxed mt-1">{member.aiProgressAnalysis.rekomendasiFokus}</p>
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="bg-white/40 p-4 rounded-2xl">
                                  <span className="text-[10px] font-extrabold text-neutral-450 uppercase block">Rekomendasi Monitoring Progress</span>
                                  <p className="text-xs text-neutral-700 mt-1">{member.aiProgressAnalysis.rekomendasiMonitoring}</p>
                                </div>
                                <div className="bg-white/40 p-4 rounded-2xl">
                                  <span className="text-[10px] font-extrabold text-neutral-450 uppercase block">Catatan Tambahan Trainer</span>
                                  <p className="text-xs text-neutral-750 mt-1 italic">"{member.aiProgressAnalysis.catatanTrainer}"</p>
                                </div>
                              </div>

                              <div className="pt-2 text-[10px] text-neutral-400 font-bold border-t flex justify-between items-center">
                                <span>Status Teranalisis: OK ✓</span>
                                <span>Terakhir diperbarui: {member.aiProgressAnalysis.lastUpdated || 'Baru Saja'}</span>
                              </div>
                            </div>
                          )}
                        </>
                      )}

                      {/* AI EMPTY STATE SUMMARY BUTTON */}
                      {!isGeneratingAIProgress && !member.aiProgressAnalysis && (
                        <div className="bg-white border rounded-2xl p-6 text-center space-y-3">
                          <Activity className="w-8 h-8 text-emerald-600/30 mx-auto" />
                          <div>
                            <h5 className="font-extrabold text-neutral-800 text-xs">Analisis Perkembangan AI Belum Dibuat</h5>
                            <p className="text-[11px] text-neutral-450 max-w-sm mx-auto leading-relaxed mt-0.5">
                              Pindai fluktuasi grafik dan database fisik member untuk memformulasikan saran fase latihan cerdas berikutnya.
                            </p>
                          </div>
                          <button 
                            onClick={handleGenerateAIProgress}
                            className="text-[11px] font-black bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl transition inline-flex items-center space-x-1 shadow-xs"
                          >
                            <Sparkles className="w-3.5 h-3.5" />
                            <span>Generate Analisis AI Sekarang</span>
                          </button>
                        </div>
                      )}
                    </div>

                    {/* E. BEFORE VS LATEST COMPARISON PHOTO SECTION */}
                    {member.progressRecords && member.progressRecords.length >= 1 && (
                      <div className="bg-white border border-neutral-200 rounded-3xl p-5 md:p-6 shadow-xs space-y-4">
                        <div>
                          <h4 className="font-black text-neutral-900 text-base">Visualisasi Komparasi "Before vs Latest"</h4>
                          <p className="text-xs text-neutral-400">
                            Menjajarkan potret adaptasi postur dan ukuran lingkar tubuh member dari awal program hingga update terkini.
                          </p>
                        </div>

                        {/* Pictures grid (desktop table side-by-side, mobile stacked cards) */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
                          {/* 1. FRONT PHOTO COMPARISON */}
                          <div className="border border-neutral-150 rounded-2xl p-3 bg-neutral-50/50">
                            <h5 className="text-xs font-black text-neutral-850 text-center uppercase tracking-wide mb-3">Tampak Depan</h5>
                            
                            <div className="grid grid-cols-2 gap-2">
                              {/* Before */}
                              <div className="space-y-1 text-center">
                                <div className="h-28 rounded-xl bg-neutral-200 overflow-hidden relative">
                                  <img 
                                    src="https://images.unsplash.com/photo-1517838277536-f5f99be501cd?q=80&w=120&auto=format&fit=crop" 
                                    className="w-full h-full object-cover grayscale opacity-90" 
                                    alt="Before front"
                                    referrerPolicy="no-referrer"
                                  />
                                  <span className="absolute bottom-1 left-1 bg-black/70 text-white text-[8px] font-bold px-1.5 py-0.5 rounded">Before</span>
                                </div>
                                <span className="text-[9px] text-neutral-400 font-bold block">Awal Sesi</span>
                              </div>

                              {/* Latest */}
                              <div className="space-y-1 text-center">
                                <div className="h-28 rounded-xl bg-emerald-50 overflow-hidden relative border-2 border-emerald-500">
                                  <img 
                                    src={member.progressRecords[0].fotoDepan || 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?q=80&w=120&auto=format&fit=crop'} 
                                    className="w-full h-full object-cover" 
                                    alt="Latest front"
                                    referrerPolicy="no-referrer"
                                  />
                                  <span className="absolute bottom-1 left-1 bg-emerald-600 text-white text-[8px] font-bold px-1.5 py-0.5 rounded">Latest</span>
                                </div>
                                <span className="text-[9px] text-emerald-750 font-bold block">Terbaru</span>
                              </div>
                            </div>
                          </div>

                          {/* 2. SIDE PHOTO COMPARISON */}
                          <div className="border border-neutral-150 rounded-2xl p-3 bg-neutral-50/50">
                            <h5 className="text-xs font-black text-neutral-850 text-center uppercase tracking-wide mb-3">Tampak Samping</h5>
                            
                            <div className="grid grid-cols-2 gap-2">
                              {/* Before */}
                              <div className="space-y-1 text-center">
                                <div className="h-28 rounded-xl bg-neutral-200 overflow-hidden relative">
                                  <img 
                                    src="https://images.unsplash.com/photo-1517838277536-f5f99be501cd?q=80&w=120&auto=format&fit=crop" 
                                    className="w-full h-full object-cover grayscale opacity-90" 
                                    alt="Before side"
                                    referrerPolicy="no-referrer"
                                  />
                                  <span className="absolute bottom-1 left-1 bg-black/70 text-white text-[8px] font-bold px-1.5 py-0.5 rounded">Before</span>
                                </div>
                                <span className="text-[9px] text-neutral-400 font-bold block">Awal Sesi</span>
                              </div>

                              {/* Latest */}
                              <div className="space-y-1 text-center">
                                <div className="h-28 rounded-xl bg-emerald-50 overflow-hidden relative border-2 border-emerald-500">
                                  <img 
                                    src={member.progressRecords[0].fotoSamping || 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?q=80&w=120&auto=format&fit=crop'} 
                                    className="w-full h-full object-cover" 
                                    alt="Latest side"
                                    referrerPolicy="no-referrer"
                                  />
                                  <span className="absolute bottom-1 left-1 bg-emerald-600 text-white text-[8px] font-bold px-1.5 py-0.5 rounded">Latest</span>
                                </div>
                                <span className="text-[9px] text-emerald-750 font-bold block">Terbaru</span>
                              </div>
                            </div>
                          </div>

                          {/* 3. BACK PHOTO COMPARISON */}
                          <div className="border border-neutral-150 rounded-2xl p-3 bg-neutral-50/50">
                            <h5 className="text-xs font-black text-neutral-850 text-center uppercase tracking-wide mb-3">Tampak Belakang</h5>
                            
                            <div className="grid grid-cols-2 gap-2">
                              {/* Before */}
                              <div className="space-y-1 text-center">
                                <div className="h-28 rounded-xl bg-neutral-200 overflow-hidden relative">
                                  <img 
                                    src="https://images.unsplash.com/photo-1517838277536-f5f99be501cd?q=80&w=120&auto=format&fit=crop" 
                                    className="w-full h-full object-cover grayscale opacity-90" 
                                    alt="Before back"
                                    referrerPolicy="no-referrer"
                                  />
                                  <span className="absolute bottom-1 left-1 bg-black/70 text-white text-[8px] font-bold px-1.5 py-0.5 rounded">Before</span>
                                </div>
                                <span className="text-[9px] text-neutral-400 font-bold block">Awal Sesi</span>
                              </div>

                              {/* Latest */}
                              <div className="space-y-1 text-center">
                                <div className="h-28 rounded-xl bg-emerald-50 overflow-hidden relative border-2 border-emerald-500">
                                  <img 
                                    src={member.progressRecords[0].fotoBelakang || 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?q=80&w=120&auto=format&fit=crop'} 
                                    className="w-full h-full object-cover" 
                                    alt="Latest back"
                                    referrerPolicy="no-referrer"
                                  />
                                  <span className="absolute bottom-1 left-1 bg-emerald-600 text-white text-[8px] font-bold px-1.5 py-0.5 rounded">Latest</span>
                                </div>
                                <span className="text-[9px] text-emerald-750 font-bold block">Terbaru</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* F. CHARTS & METRICS PANEL */}
                    <div className="bg-white border border-neutral-200 rounded-3xl p-5 md:p-6 shadow-xs">
                      <div className="mb-4">
                        <h4 className="font-black text-neutral-900 text-base">Grafik Perkembangan Metrik Tubuh</h4>
                        <p className="text-xs text-neutral-400">Memetakan rasio fluktuasi berat badan klien (kg) dan reduksi lingkar perut perut (cm).</p>
                      </div>

                      {/* Recharts Component */}
                      <div className="h-72 w-full pt-2">
                        <ResponsiveContainer width="100%" height="100%">
                          <ReLineChart data={progressData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                            <XAxis dataKey="name" stroke="#a3a3a3" fontSize={10} tickLine={false} />
                            <YAxis stroke="#a3a3a3" fontSize={10} tickLine={false} />
                            <Tooltip contentStyle={{ fontSize: 11, borderRadius: 12, border: '1px solid #e5e5e5' }} />
                            <Legend wrapperStyle={{ fontSize: 10, pt: 10 }} />
                            <Line name="Berat Badan (kg)" type="monotone" dataKey="Berat Badan (kg)" stroke="#10b981" strokeWidth={3} activeDot={{ r: 8 }} />
                            <Line name="Lingkar Perut (cm)" type="monotone" dataKey="Lingkar Perut (cm)" stroke="#f59e0b" strokeWidth={2} />
                          </ReLineChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    {/* G. PROGRESS TIMELINE / HISTORY LIST */}
                    <div className="bg-white border border-neutral-200 rounded-3xl p-5 md:p-6 shadow-xs space-y-4">
                      <div>
                        <h4 className="font-black text-neutral-900 text-base">Riwayat Catatan Progres Fisik</h4>
                        <p className="text-xs text-neutral-400">Peta riwayat pengukuran antropometri harian klien yang tersimpan di program.</p>
                      </div>

                      {/* Timeline Card Stack */}
                      <div className="space-y-3.5">
                        {member.progressRecords.map((rec) => (
                          <div 
                            key={rec.id} 
                            style={{ contentVisibility: 'auto' }}
                            className="p-4 bg-neutral-50/70 hover:bg-neutral-50 border hover:border-neutral-250 rounded-2xl transition duration-200 group relative"
                          >
                            <div className="flex flex-col sm:flex-row justify-between sm:items-center pb-2 mb-2 border-b border-neutral-200/50 gap-2">
                              <div className="flex items-center space-x-2">
                                <Calendar className="w-4 h-4 text-emerald-650" />
                                <strong className="text-xs font-extrabold text-neutral-800">
                                  {new Date(rec.tanggalProgress).toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                                </strong>
                              </div>
                              
                              {/* Row action button */}
                              <div className="flex items-center space-x-1.5">
                                <button 
                                  onClick={() => handleOpenEditProgress(rec)}
                                  className="text-[10px] bg-white hover:bg-neutral-100 text-neutral-700 font-extrabold border px-2.5 py-1 rounded-lg transition"
                                  id={`btn-edit-rec-${rec.id}`}
                                >
                                  Edit Record
                                </button>
                                <button 
                                  onClick={() => handleProgressDelete(rec.id)}
                                  className="text-[10px] bg-white text-rose-600 hover:bg-rose-50 border border-rose-100 font-extrabold px-2.5 py-1 rounded-lg transition flex items-center space-x-0.5"
                                  id={`btn-delete-rec-${rec.id}`}
                                >
                                  <Trash2 className="w-3 h-3" />
                                  <span>Hapus</span>
                                </button>
                              </div>
                            </div>

                            {/* Metrik list badges */}
                            <div className="grid grid-cols-2 sm:grid-cols-6 gap-2">
                              <div className="bg-white px-2.5 py-1.5 rounded-xl border border-neutral-100">
                                <span className="text-[9px] text-neutral-450 block font-bold leading-none">BERAT BADAN</span>
                                <span className="text-xs font-mono font-bold text-neutral-800 mt-1 block">{rec.beratBadan} kg</span>
                              </div>
                              <div className="bg-white px-2.5 py-1.5 rounded-xl border border-neutral-100">
                                <span className="text-[9px] text-neutral-450 block font-bold leading-none">LINGKAR PERUT</span>
                                <span className="text-xs font-mono font-bold text-neutral-800 mt-1 block">{rec.lingkarPerut} cm</span>
                              </div>
                              <div className="bg-white px-2.5 py-1.5 rounded-xl border border-neutral-100">
                                <span className="text-[9px] text-neutral-450 block font-bold leading-none font-mono">PIGGANG</span>
                                <span className="text-xs font-mono font-bold text-neutral-800 mt-1 block">{rec.lingkarPinggang} cm</span>
                              </div>
                              <div className="bg-white px-2.5 py-1.5 rounded-xl border border-neutral-100">
                                <span className="text-[9px] text-neutral-450 block font-bold leading-none">LENGAN KBG</span>
                                <span className="text-xs font-mono font-bold text-neutral-800 mt-1 block">{rec.lingkarLengan} cm</span>
                              </div>
                              <div className="bg-white px-2.5 py-1.5 rounded-xl border border-neutral-100">
                                <span className="text-[9px] text-neutral-450 block font-bold leading-none">PAHA KANAN</span>
                                <span className="text-xs font-mono font-bold text-neutral-800 mt-1 block">{rec.lingkarPaha} cm</span>
                              </div>
                              <div className="bg-white px-2.5 py-1.5 rounded-xl border border-neutral-100 col-span-2 sm:col-span-1">
                                <span className="text-[9px] text-neutral-450 block font-bold leading-none">DADA ATAS</span>
                                <span className="text-xs font-mono font-bold text-neutral-800 mt-1 block">{rec.lingkarDada || '-'} cm</span>
                              </div>
                            </div>

                            {/* Catatan trainer */}
                            {rec.catatanTrainer ? (
                              <div className="bg-white/90 p-2.5 rounded-xl border border-neutral-150 mt-2">
                                <span className="text-[9px] font-bold text-emerald-800 block">CATATAN EVALUASI TRAINER:</span>
                                <p className="text-[11px] text-neutral-700 mt-0.5 font-medium leading-relaxed">
                                  {rec.catatanTrainer}
                                </p>
                              </div>
                            ) : null}
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                )}
                
              </div>
            )}

          </motion.div>
        )}

        {/* TAB 6: PRINT-READY REPORT GENERATOR CARD */}
        {activeTab === 'laporan' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
            
            {/* Header info */}
            <div className="bg-white p-5 rounded-3xl border border-neutral-200 shadow-3xs space-y-2">
              <div className="flex items-center space-x-2">
                <Award className="w-5 h-5 text-emerald-650 animate-pulse" />
                <h4 className="font-extrabold text-neutral-900 text-base">Riwayat Laporan Biomekanika AI Klien</h4>
              </div>
              <p className="text-xs text-neutral-500 leading-relaxed font-semibold">
                Riwayat berkas digital dan ulasan laporan selesai untuk klien fungsional **{member.nama}**. Seluruh laporan yang sudah dibuat ulasan AI-nya siap didereskan, dicetak sebagai PDF, atau dibagikan ke WhatsApp member.
              </p>
            </div>

            {/* List of session reports */}
            <div className="space-y-3">
              {memberSessions.length === 0 ? (
                <div className="bg-white border border-dashed border-neutral-250 p-12 text-center rounded-3xl">
                  <Award className="w-10 h-10 text-neutral-300 mx-auto mb-3" />
                  <h5 className="font-extrabold text-neutral-800 text-sm">Belum Ada Sesi Terdaftar</h5>
                  <p className="text-neutral-450 text-xs mt-1 max-w-xs mx-auto leading-relaxed font-semibold">
                    Mulai petualangan latihan member hibrida dengan memencet **Buat Sesi Baru** pada tab Overview atau Sesi.
                  </p>
                </div>
              ) : (
                memberSessions.map((s) => {
                  const isCompleted = s.status === 'Completed' || (s.status as any) === 'Selesai';
                  const rStatus = s.reportStatus || 'Draft';
                  
                  return (
                    <div 
                      key={s.id} 
                      className="bg-white p-5 rounded-2xl border border-neutral-200 hover:border-emerald-350 transition-all shadow-3xs flex flex-col md:flex-row md:items-center md:justify-between gap-4"
                    >
                      {/* Left Block: Sesi Meta & Focus Description */}
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[9px] uppercase font-mono font-black bg-neutral-950 text-emerald-450 px-2 py-0.5 rounded-md tracking-wider">
                            Sesi Ke-{s.sesiKe}
                          </span>
                          <span className="text-xs font-mono font-bold text-neutral-400 flex items-center">
                            <Clock className="w-3.5 h-3.5 mr-1 text-neutral-300 shrink-0" />
                            {s.tanggalSesi}
                          </span>
                        </div>
                        
                        <div>
                          <h5 className="font-extrabold text-neutral-900 text-base leading-tight">
                            {s.fokusSesi}
                          </h5>
                          <p className="text-[11px] text-neutral-550 mt-1 font-semibold flex items-center gap-1.5">
                            <span>⌛ Durasi: <strong>{s.durasi} menit</strong></span>
                            <span>•</span>
                            <span>💪 <strong>{s.workoutLogs.length} gerakan</strong> terekam</span>
                          </p>
                        </div>
                      </div>

                      {/* Right Block: Status Status and Trigger Buttons */}
                      <div className="flex flex-wrap items-center gap-3 md:justify-end pt-3 md:pt-0 border-t md:border-t-0 border-neutral-100 self-stretch md:self-auto">
                        
                        {/* Status tag badges */}
                        <div className="shrink-0">
                          {!isCompleted ? (
                            <span className="text-[9px] font-mono font-bold uppercase tracking-wider bg-neutral-100 text-neutral-400 p-2 border border-neutral-200 rounded-lg">
                              Belum Selesai (Draft)
                            </span>
                          ) : rStatus === 'Sent' ? (
                            <span className="text-[9px] font-mono font-bold uppercase tracking-widest bg-emerald-50 text-emerald-800 p-2 border border-emerald-250 rounded-lg font-bold">
                              🚀 Sent (Terkirim WA)
                            </span>
                          ) : rStatus === 'Ready' ? (
                            <span className="text-[9px] font-mono font-bold uppercase tracking-widest bg-sky-50 text-sky-800 p-2 border border-sky-150 rounded-lg font-bold">
                              ⚡ Ready (Ulasan AI Siap)
                            </span>
                          ) : (
                            <span className="text-[9px] font-mono font-bold uppercase tracking-widest bg-neutral-50 text-neutral-550 p-2 border border-neutral-200 rounded-lg font-bold">
                              📝 Draft laporan
                            </span>
                          )}
                        </div>

                        {/* Liha Preview / Lengkapi redirect branch button */}
                        {isCompleted ? (
                          <button
                            onClick={() => onNavigate('report-preview', { sessionId: s.id })}
                            className="bg-neutral-950 hover:bg-neutral-900 text-emerald-400 hover:text-white font-extrabold text-xs px-4.5 py-2.5 rounded-xl transition-all cursor-pointer inline-flex items-center gap-1 shadow-3xs"
                          >
                            <span>Lihat Preview</span>
                            <ChevronRight className="w-4 h-4 text-emerald-400 stroke-[2.5]" />
                          </button>
                        ) : (
                          <button
                            onClick={() => onNavigate('session-detail', { sessionId: s.id })}
                            className="bg-neutral-100 hover:bg-neutral-200 text-neutral-600 font-extrabold text-xs px-4.5 py-2.5 rounded-xl transition-all cursor-pointer"
                          >
                            Lengkapi Sesi
                          </button>
                        )}

                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Legacy disable conditional wrapper */}
            {false && (
              <div className="bg-white border-2 border-neutral-250 p-6 sm:p-10 rounded-3xl shadow-sm space-y-8 select-none print:border-0 print:p-0">
              
              {/* Header Letterhead mockup */}
              <div className="flex flex-col sm:flex-row justify-between items-start gap-4 pb-6 border-b-2 border-neutral-900">
                <div>
                  <h1 className="font-extrabold text-neutral-950 text-2xl tracking-tight leading-none">TRAINER AI INSIGHTS</h1>
                  <p className="text-[10px] text-emerald-600 uppercase font-mono tracking-widest mt-1 font-semibold">Gold Standard Biomechanics Lab</p>
                  <p className="text-xs text-neutral-500 mt-1.5">Laporan Rekomposisi Tubuh & Porsi Latihan Fungsional berkala.</p>
                </div>
                <div className="text-left sm:text-right text-xs text-neutral-600 font-medium">
                  <p><strong>Tanggal Cetak:</strong> {new Date().toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                  <p><strong>Personal Trainer:</strong> Coach Adrian Wijaya, CSCS</p>
                </div>
              </div>

              {/* Patient core info strip */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-neutral-50 p-4 border border-neutral-200 rounded-xl text-xs text-neutral-800">
                <div>
                  <span className="text-neutral-400 font-bold block">NAMA KLIEN</span>
                  <strong className="text-neutral-900 font-semibold">{member.nama}</strong>
                </div>
                <div>
                  <span className="text-neutral-400 font-bold block">USIA / JK</span>
                  <span className="font-mono font-bold text-neutral-900">{member.usia} Thn / {member.gender}</span>
                </div>
                <div>
                  <span className="text-neutral-400 font-bold block">BERAT / TINGGI</span>
                  <span className="font-mono font-bold text-neutral-900">{member.beratBadan} kg / {member.tinggiBadan} cm</span>
                </div>
                <div>
                  <span className="text-neutral-400 font-bold block">INDEKS BMI</span>
                  <span className="font-mono font-bold text-neutral-900">{bmi} ({bmiCategory})</span>
                </div>
              </div>

              {/* Assessment summary if available */}
              {member.assessment ? (
                <div className="space-y-4">
                  <h3 className="text-xs uppercase tracking-wider font-extrabold text-neutral-900 border-b border-neutral-100 pb-1 flex items-center">
                    <ClipboardCheck className="w-4 h-4 text-emerald-500 mr-2" />
                    I. SUMMARY PHYSICAL ASSESSMENT
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-center text-xs">
                    <div className="p-3 bg-neutral-50/50 rounded-xl border border-neutral-100">
                      <span className="text-[10px] text-neutral-400 font-bold">Lingkar Perut</span>
                      <p className="font-mono font-black text-sm mt-0.5">{member.assessment.lingkarPerut} cm</p>
                    </div>
                    <div className="p-3 bg-neutral-50/50 rounded-xl border border-neutral-100">
                      <span className="text-[10px] text-neutral-400 font-bold">Lingkar Lengan</span>
                      <p className="font-mono font-black text-sm mt-0.5">{member.assessment.lingkarLengan} cm</p>
                    </div>
                    <div className="p-3 bg-neutral-50/50 rounded-xl border border-neutral-100">
                      <span className="text-[10px] text-neutral-400 font-bold">Lingkar Paha</span>
                      <p className="font-mono font-black text-sm mt-0.5">{member.assessment.lingkarPaha} cm</p>
                    </div>
                  </div>

                  <div className="bg-neutral-50 p-4 border border-neutral-100 rounded-xl text-xs text-neutral-700 leading-relaxed space-y-2">
                    <p><strong>Target Spesifik:</strong> {member.assessment.targetSpesifik} (Target timeline: {member.assessment.deadlineTarget || '12 Minggu'})</p>
                    <p><strong>Aktivitas & Gaya Hidup:</strong> {member.assessment.aktivitasHarian || '-'}</p>
                    <p><strong>Batasan Gerak Biomekanik:</strong> <span className="font-bold text-neutral-900">{member.assessment.batasanGerakan || 'Tidak ada kaku atau cedera fungsional.'}</span></p>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-neutral-400 text-center py-4 bg-neutral-50 border rounded-xl">Sedang menunggu Trainer mendaftarkan initial assessment di system.</p>
              )}

              {/* AI Diagnosis block if generated */}
              {member.aiProfiling ? (
                <div className="space-y-4">
                  <h3 className="text-xs uppercase tracking-wider font-extrabold text-neutral-900 border-b border-neutral-100 pb-1 flex items-center">
                    <Sparkles className="w-4 h-4 text-emerald-500 mr-2" />
                    II. CORE AI DIAGNOSIS & REKOMENDASI PROGRAM
                  </h3>
                  <div className="text-xs space-y-3">
                    <div className="flex items-center justify-between bg-neutral-50 p-3 rounded-lg border border-neutral-150">
                      <span className="font-bold">Risk Flag Security Rating:</span>
                      <span className="font-bold text-neutral-900 font-mono tracking-wider">{member.aiProfiling.riskFlag} Risk Limit ({member.aiProfiling.riskDescription})</span>
                    </div>

                    <div>
                      <p className="text-neutral-500 font-bold uppercase text-[9px]">Fokus Latihan Terapi:</p>
                      <p className="font-bold text-neutral-900 text-xs mt-0.5">{member.aiProfiling.fokusLatihanUtama}</p>
                    </div>

                    {/* Program splits */}
                    <div className="space-y-2">
                      <p className="text-neutral-500 font-bold uppercase text-[9px]">Timeline Struktur Progres Seminggu (4 Minggu):</p>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                        {member.aiProfiling.rekomendasiProgram4Minggu.map((mLine, i) => (
                          <div key={i} className="p-3 bg-neutral-50 rounded-xl border border-neutral-100 flex items-start space-x-2">
                            <span className="bg-neutral-900 text-emerald-400 w-4 h-4 rounded flex items-center justify-center font-mono font-black text-[9px] shrink-0 mt-0.5">W{i+1}</span>
                            <span className="text-neutral-700 leading-snug">{mLine}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                      <div className="p-3 bg-red-50/40 border border-red-100 rounded-lg">
                        <strong className="text-red-700 block text-[9px] uppercase font-bold mb-1">❌ Latihan Yang Dilarang Dulu:</strong>
                        <span className="text-neutral-850 font-semibold">{member.aiProfiling.latihanDihindari}</span>
                      </div>
                      <div className="p-3 bg-sky-50/40 border border-sky-100 rounded-lg">
                        <strong className="text-sky-700 block text-[9px] uppercase font-bold mb-1">📈 Parameter Pantauan Khusus:</strong>
                        <span className="text-neutral-850 font-semibold">{member.aiProfiling.parameterProgress}</span>
                      </div>
                    </div>

                    <p className="text-xs bg-amber-50/30 p-3.5 border border-amber-100 rounded-xl italic font-medium leading-relaxed">
                      <strong>Petunjuk Coach:</strong> {member.aiProfiling.catatanTrainer}
                    </p>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-neutral-400 text-center py-4 bg-neutral-50 border rounded-xl">Diagnosis biomekanik AI belum didereskan.</p>
              )}

              {/* Footer signatures */}
              <div className="pt-8 border-t border-dashed border-neutral-200 flex justify-between items-center text-xs text-neutral-600">
                <div className="text-left font-medium">
                  <p><strong>Gym Center:</strong> {member.assessment?.latihanDisukai?.toLowerCase().includes('gym') ? 'Arena Gold Standard Gym' : 'Home Private PT Studio'}</p>
                  <p>Certified Trainer AI Platform.</p>
                </div>
                <div className="text-center font-bold text-neutral-900 border-t border-neutral-900 pt-3 w-40">
                  Coach Adrian Wijaya
                </div>
              </div>

            </div>
          )}

          </motion.div>
        )}

      </div>

    </motion.div>
  );
}
