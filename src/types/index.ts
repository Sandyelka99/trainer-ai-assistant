export interface WorkoutLog {
  id: string;
  namaLatihan: string;
  kategori: string;
  sets: number;
  reps: number;
  beban: number; // kg or pounds or bodyweight
  satuanBeban?: 'kg' | 'bodyweight' | 'assisted';
  durasi?: number; // menit / detik / dll
  rpe: number; // 1-10
  catatanTeknik?: string;
}

export interface AssessmentAwal {
  // A. DATA TUBUH
  beratSaatIni: number;
  lingkarPerut: number;
  lingkarPinggang: number;
  lingkarLengan: number;
  lingkarPaha: number;
  bodyFat?: number;
  muscleMass?: number;

  // B. GOAL
  tujuanUtama: string;
  targetSpesifik: string;
  deadlineTarget: string;
  frekuensiLatihanMinggu: number;

  // C. AKTIVITAS DAN RIWAYAT LATIHAN
  aktivitasHarian: string;
  pengalamanGym: string;
  riwayatPT: string;
  levelLatihan: string;

  // D. KESEHATAN DAN BATASAN
  riwayatCedera: string;
  keluhanPunggung: string;
  keluhanLutut: string;
  keluhanSendi: string;
  catatanKesehatan: string;
  batasanGerakan: string;

  // E. PREFERENSI LATIHAN
  latihanDisukai: string;
  latihanTidakDisukai: string;
  alatTersedia: string;
  catatanTrainer: string;
}

export interface AIProfilingResult {
  ringkasanKondisi: string;
  riskFlag: 'Low' | 'Medium' | 'High';
  riskDescription: string;
  fokusLatihanUtama: string;
  rekomendasiProgram4Minggu: string[]; // Length 4 for each week
  latihanDihindari: string;
  parameterProgress: string;
  catatanTrainer: string;
}

export interface ProgressRecord {
  id: string;
  tanggalProgress: string;
  beratBadan: number;
  lingkarPerut: number;
  lingkarPinggang: number;
  lingkarLengan: number;
  lingkarPaha: number;
  lingkarDada: number;
  fotoDepan?: string;
  fotoSamping?: string;
  fotoBelakang?: string;
  catatanTrainer: string;
}

export interface AIProgressAnalysis {
  ringkasanPerkembangan: string;
  perubahanMetrik: string;
  perubahanPerforma: string;
  konsistensiSesi: string;
  halMembaik: string;
  halStagnan: string;
  kemungkinanStagnasi?: string;
  rekomendasiFokus: string;
  rekomendasiMonitoring?: string;
  catatanTrainer: string;
  status: 'Improving' | 'Stable' | 'Needs Attention';
  lastUpdated?: string;
}

export interface Member {
  id: string;
  nama: string;
  whatsapp: string;
  usia: number;
  gender: 'Laki-laki' | 'Perempuan';
  tinggiBadan: number; // cm
  beratBadan: number; // kg
  goalUtama: string;
  targetSpesifik: string;
  levelLatihan: 'Pemula' | 'Menengah' | 'Mahir';
  statusMember: 'Aktif' | 'Nonaktif' | 'Trial';
  tanggalMulai: string;
  assessment?: AssessmentAwal;
  aiProfiling?: AIProfilingResult;
  progressRecords?: ProgressRecord[];
  aiProgressAnalysis?: AIProgressAnalysis;
}

export interface DetailedAISummary {
  ringkasanSesi: string;
  evaluasiPerforma: string;
  catatanTeknik: string;
  catatanPerhatian: string;
  rekomendasiSesi: string;
  homework: string;
  catatanTrainer: string;
}

export interface Session {
  id: string;
  memberId: string;
  tanggalSesi: string;
  sesiKe: number;
  durasi: number; // menit
  fokusSesi: string;
  status: 'Planned' | 'Completed' | 'Cancelled' | 'No Show';
  energiMember: number; // 1-5
  performa: number; // 1-5
  keluhanNyeri: string; // 'Tidak ada' | 'Ringan' | 'Sedang' | 'Berat' or generic notes
  areaNyeri?: string;
  catatanTrainer: string;
  workoutLogs: WorkoutLog[];
  aiSessionSummary?: string;
  aiSummaryDetailed?: DetailedAISummary;
  reportStatus?: 'Draft' | 'Ready' | 'Sent';
}
