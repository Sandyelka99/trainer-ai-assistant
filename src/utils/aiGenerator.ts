import { Member, AssessmentAwal, AIProfilingResult, Session, DetailedAISummary, AIProgressAnalysis } from '../types';

export function calculateBMI(weight: number, height: number): { bmi: number; category: string } {
  const heightM = height / 100;
  const bmi = weight / (heightM * heightM);
  let category = 'Normal';
  if (bmi < 18.5) category = 'Kurang (Underweight)';
  else if (bmi < 24.9) category = 'Normal';
  else if (bmi < 29.9) category = 'Berlebih (Overweight)';
  else category = 'Obesitas';
  return { bmi: parseFloat(bmi.toFixed(1)), category };
}

export function generateMockAIProfiling(member: Member, assessment: AssessmentAwal): AIProfilingResult {
  const { bmi, category } = calculateBMI(assessment.beratSaatIni || member.beratBadan, member.tinggiBadan);
  const goal = assessment.tujuanUtama.toLowerCase() || member.goalUtama.toLowerCase();
  
  // Set risk flag based on injury, pain and age
  let riskFlag: 'Low' | 'Medium' | 'High' = 'Low';
  let riskDescription = 'Kondisi fisik prima tanpa hambatan struktural yang signifikan.';
  
  const hasInjuries = assessment.riwayatCedera.trim().length > 3 && !/tidak|non|none|n\/a|-/i.test(assessment.riwayatCedera);
  const hasMedical = assessment.catatanKesehatan.trim().length > 3 && !/tidak|non|none|n\/a|-/i.test(assessment.catatanKesehatan);
  const hasLimitations = assessment.batasanGerakan.trim().length > 3 && !/tidak|non|none|n\/a|-/i.test(assessment.batasanGerakan);
  const hasBackPain = assessment.keluhanPunggung.trim().length > 3 && !/tidak|non|none|n\/a|-/i.test(assessment.keluhanPunggung);
  const hasKneePain = assessment.keluhanLutut.trim().length > 3 && !/tidak|non|none|n\/a|-/i.test(assessment.keluhanLutut);
  const hasJointPain = assessment.keluhanSendi.trim().length > 3 && !/tidak|non|none|n\/a|-/i.test(assessment.keluhanSendi);
  
  if (hasInjuries || hasMedical || hasLimitations || hasBackPain || hasKneePain || hasJointPain) {
    riskFlag = 'Medium';
    riskDescription = `Terdeteksi potensi risiko fungsional. Keluhan lutut/punggung: "${[assessment.keluhanLutut, assessment.keluhanPunggung].filter(Boolean).join(', ')}". Keluhan gerak: "${assessment.batasanGerakan || 'Tidak ada'}". Wajib pemanasan sendi aktif.`;
  }
  
  if ((member.usia > 45 && riskFlag === 'Medium') || (hasInjuries && (hasBackPain || hasKneePain))) {
    riskFlag = 'High';
    riskDescription = `Tingkat resiko tinggi karena kombinasi cedera masa lampau dan keluhan sendi aktif saat ini pada usia ${member.usia} tahun. Diperlukan deload & stabilisasi intensif sebelum latihan berat.`;
  }

  // Tailor focus and routines
  let fokusLatihanUtama = 'Hipertrofi otot umum, koordinasi kinetik, dan stabilitas sendi.';
  let rekomendasiProgram4Minggu: string[] = [];
  let latihanDihindari = 'Tidak ada.';
  let parameterProgress = 'Berat badan harian dan peningkatan kekuatan dasar.';

  // Fat Loss / Cutting Target
  if (goal.includes('loss') || goal.includes('fat') || goal.includes('diet') || goal.includes('turun')) {
    fokusLatihanUtama = `Fat Loss & Rekomposisi Tubuh. Target: ${assessment.targetSpesifik} jangka waktu ${assessment.deadlineTarget || '12 Minggu'}. Fokus mempertahankan massa otot sambil menargetkan reduksi lingkar perut (${assessment.lingkarPerut} cm) and lingkar pinggang (${assessment.lingkarPinggang} cm).`;
    rekomendasiProgram4Minggu = [
      'Minggu 1: Kalibrasi form gerakan compound fungsional (RPE 6), aktivasi otot core mendalam, dan pembiasaan kardio low-intensity (LISS) 30 menit.',
      'Minggu 2: Peningkatan densitas latihan (istirahat 60-90 detik), stimulus hipertrofi sedang (3-4 set, 10-12 reps, RPE 7).',
      'Minggu 3: Integrasi superset fungsional (Upper/Lower split) untuk mengontrol denyut jantung di zona pembakaran lemak optimal.',
      'Minggu 4: Deloading fungsional (kurangi beban 25%), diselingi evaluasi mobilitas sendi bawah/atas dan ukur ulang lingkar tubuh.'
    ];
    latihanDihindari = (hasKneePain || hasBackPain) 
      ? `Hindari gerakan dengan beban aksial berat vertikal (misal Heavy Back Squats atau overhead press berdiri) karena keluhan: "${[assessment.keluhanLutut, assessment.keluhanPunggung].filter(Boolean).join(', ')}".`
      : 'Hindari latihan kardio intensitas ekstrem di awal sesi sebelum sesi beban utama karena menguras glikogen.';
    
    parameterProgress = `Penurunan lingkar perut (target <${assessment.lingkarPerut - 3} cm), pengecilan lingkar pinggang (${assessment.lingkarPinggang - 3} cm), dan kestabilan performa angkatan harian.`;
  } 
  // Muscle Gain / Bulking / Strength Target
  else if (goal.includes('gain') || goal.includes('muscle') || goal.includes('otot') || goal.includes('strength') || goal.includes('kuat')) {
    fokusLatihanUtama = `Hipertrofi Miofibrilar & Strength Conditioning. Mengoptimalkan stimulasi neuromuscular untuk memicu peningkatan massa paha (awal: ${assessment.lingkarPaha} cm) dan lengan (awal: ${assessment.lingkarLengan} cm).`;
    rekomendasiProgram4Minggu = [
      'Minggu 1: Pemetaan esitimasi 12RM (Repetition Maximum) pada rute squat/push/pull, fokus pada rentang gerak penuh (ROM).',
      'Minggu 2: Overload volume mekanis (minimal 4 set fungsional, rentang 8-10 reps, intensitas RPE 7.5-8).',
      'Minggu 3: Pengenalan teknik intensifikasi terkendali (eccentric slow tempo 3 detik pada set terakhir).',
      'Minggu 4: Reduksi volume set (setengah volume) untuk memulihkan sistem saraf pusat dan adaptasi jaringan tendon.'
    ];
    latihanDihindari = 'Jangan melakukan latihan isolasi berlebih tanpa gerakan compound utama. Batasi sirkuit kardio melelahkan berpasangan berdurasi >45 menit.';
    parameterProgress = `Kenaikan berat badan bertahap secara bersih (+0.3-0.5 kg/minggu), akumulasi total volume angkatan utama (Squat/Bench/Deadlift), dan peningkatan lingkar lengan.`;
  } 
  // Mobility / Rehab / Endurance Target
  else {
    fokusLatihanUtama = `Postural Correction & Athletic Mobility. Memperbaiki disfungsi gerak/keluhan sendi. Prioritas adaptasi koordinasi gerak bilateral dan unilateral.`;
    rekomendasiProgram4Minggu = [
      'Minggu 1: Restorasi rentang gerak (ROM) bahu/pinggul dengan dynamic stretching, foam roll, serta core stabilization.',
      'Minggu 2: Latihan resistensi unilateral (misal Single-leg DB deadlift, 1-Arm Row) untuk mengoreksi ketidakseimbangan tubuh.',
      'Minggu 3: Peningkatan beban fungsional dengan alat kabel (Cable pull-throughs, anti-rotation presses) untuk stimulasi postural.',
      'Minggu 4: Evaluasi peningkatan stabilitas sendi, sirkuit ketahanan fungsional dengan beban ringan (RPE 6).'
    ];
    latihanDihindari = 'Hindari beban aksial vertikal berat (bila ada linu pinggang/bahu) sebelum stabilitas core dan mobilisasi sendi terbentuk sempurna.';
    parameterProgress = 'Fleksibilitas sendi (skor ROM fungsional), hilangnya rasa kaku/pegal kronis, dan kemajuan teknik gerak unilateral.';
  }

  // Generate extra trainer comments based on lifestyle details
  let catatanTrainerText = `Komitmen Latihan: ${assessment.frekuensiLatihanMinggu}x seminggu. Latihan yang disukai: "${assessment.latihanDisukai || '-'}". Hindari: "${assessment.latihanTidakDisukai || '-'}". `;
  if (assessment.catatanTrainer && assessment.catatanTrainer !== '-') {
    catatanTrainerText += `Catatan tambahan trainer: "${assessment.catatanTrainer}". `;
  }
  if (assessment.alatTersedia && assessment.alatTersedia !== '-') {
    catatanTrainerText += `Alat yang tersedia: "${assessment.alatTersedia}". `;
  }
  if (assessment.catatanKesehatan && assessment.catatanKesehatan !== '-') {
    catatanTrainerText += `Waspadai catatan klinis klien: "${assessment.catatanKesehatan}". `;
  }

  return {
    ringkasanKondisi: `Sistem saraf & struktur: Member berusia ${member.usia} tahun, BMI: ${bmi} (${category}). Komposisi tubuh awal (assessment): Berat: ${assessment.beratSaatIni} kg, Lemak: ${assessment.bodyFat || 'N/A'}%, Otot: ${assessment.muscleMass || 'N/A'} kg.`,
    riskFlag,
    riskDescription,
    fokusLatihanUtama,
    rekomendasiProgram4Minggu,
    latihanDihindari,
    parameterProgress,
    catatanTrainer: catatanTrainerText.trim()
  };
}

export function generateMockSessionSummary(session: Session, member: Member): DetailedAISummary {
  const activeExercises = session.workoutLogs.map(l => l.namaLatihan);
  const exerciseListStr = activeExercises.length > 0 ? activeExercises.join(', ') : 'Latihan fungsional';
  const containsSquat = activeExercises.some(name => name.toLowerCase().includes('squat'));
  const containsCore = activeExercises.some(name => name.toLowerCase().includes('plank') || name.toLowerCase().includes('dead bug') || name.toLowerCase().includes('bird-dog'));
  const painArea = session.areaNyeri ? ` di area ${session.areaNyeri}` : '';
  const hasPain = session.keluhanNyeri && session.keluhanNyeri !== 'Tidak ada';

  // Customized bullet outputs
  const ringkasanSesi = `Member ${member.nama} menyelesaikan latihan dengan baik. Fokus sesi hari ini adalah ${session.fokusSesi || 'lower body fungsional'}, core stability, dan endurance.`;
  
  const evaluasiPerforma = `Energi member tercatat cukup stabil (Level ${session.energiMember}/5) dengan performa teknis ${session.performa}/5. Teknik ${containsSquat ? 'Goblet Squat' : 'pola gerak utama'} mulai membaik, tetapi kontrol core ${containsCore ? 'sudah dipertahankan dengan baik' : 'masih perlu diperkuat pada set terakhir'}.`;

  const catatanTeknik = `Pastikan pelvic tilt posterior dipertahankan pada gerakan inti. Selama ${activeExercises[0] || 'gerakan utama'}, hindari rotasi spinal berlebih dan pertahankan pernapasan diafragma yang kontinu.`;

  const catatanPerhatian = hasPain 
    ? `Terdeteksi keluhan nyeri ${session.keluhanNyeri}${painArea}. Segera kurangi beban kerja 20-30% atau modifikasi range of motion.`
    : `Tidak ada keluhan nyeri berat harian. Tetap hindari kenaikan beban terlalu cepat (progressive overload linear harus diimbangi form gerak).`;

  const rekomendasiSesi = `Fokus pada glute activation, core stability tingkat lanjut, dan kontrol gerakan eccentric pada lower body di sesi mendatang.`;

  const homework = `Jalan kaki ringan 20–30 menit, stretching aktif area pinggul dan hamstring, tidur cukup minimal 7-8 jam, dan hidrasi konstan 3 Liter per hari.`;

  const catatanTrainer = session.catatanTrainer 
    ? `Catatan Tambahan Coach: "${session.catatanTrainer}"`
    : `Trainer note: Awasi ketat alignment lutut-pergelangan kaki klien saat latihan fungsional berikutnya.`;

  return {
    ringkasanSesi,
    evaluasiPerforma,
    catatanTeknik,
    catatanPerhatian,
    rekomendasiSesi,
    homework,
    catatanTrainer,
  };
}

export function generateMockAIProgressAnalysis(member: Member, memberSessions: Session[]): AIProgressAnalysis {
  const records = member.progressRecords || [];
  
  // Weights and waist line
  let initialWeight = member.assessment?.beratSaatIni || member.beratBadan;
  let latestWeight = initialWeight;
  let initialWaist = member.assessment?.lingkarPerut || 0;
  let latestWaist = initialWaist;
  
  if (records.length > 0) {
    // Sort chronological from earliest to latest
    const sorted = [...records].sort((a,b) => a.tanggalProgress.localeCompare(b.tanggalProgress));
    latestWeight = sorted[sorted.length - 1].beratBadan;
    latestWaist = sorted[sorted.length - 1].lingkarPerut;
  }
  
  const weightDiff = parseFloat((latestWeight - initialWeight).toFixed(1));
  const waistDiff = latestWaist && initialWaist ? parseFloat((latestWaist - initialWaist).toFixed(1)) : 0;
  const isLoss = (member.goalUtama || '').toLowerCase().includes('loss') || 
                 (member.goalUtama || '').toLowerCase().includes('fat') || 
                 (member.goalUtama || '').toLowerCase().includes('turun');
                 
  const isGain = (member.goalUtama || '').toLowerCase().includes('gain') || 
                 (member.goalUtama || '').toLowerCase().includes('muscle') || 
                 (member.goalUtama || '').toLowerCase().includes('otot');

  // Calculate status
  let status: 'Improving' | 'Stable' | 'Needs Attention' = 'Stable';
  if (isLoss) {
    if (weightDiff < -1.0 && waistDiff < -1.0) {
      status = 'Improving';
    } else if (weightDiff > 0.5 || waistDiff > 0.5) {
      status = 'Needs Attention';
    } else {
      status = 'Stable';
    }
  } else if (isGain) {
    if (weightDiff > 0.5) {
      status = 'Improving';
    } else if (weightDiff < -0.5) {
      status = 'Needs Attention';
    } else {
      status = 'Stable';
    }
  } else {
    // general health
    if (Math.abs(weightDiff) < 1.0) {
      status = 'Improving'; // Stable is good for general
    }
  }

  // Dynamic content based on member status and goals
  let ringkasanPerkembangan = '';
  let perubahanMetrik = '';
  let perubahanPerforma = '';
  let konsistensiSesi = '';
  let halMembaik = '';
  let halStagnan = '';
  let kemungkinanStagnasi = '';
  let rekomendasiFokus = '';
  let rekomendasiMonitoring = '';
  let catatanTrainer = '';

  if (isLoss) {
    ringkasanPerkembangan = `Member menunjukkan perkembangan positif fungsional ke arah defisit kalori dan pengurangan massa lemak tubuh. Berat badan mengalami penyusutan dari ${initialWeight} kg menjadi ${latestWeight} kg (${weightDiff < 0 ? '' : '+'}${weightDiff} kg) dengan pengurangan lingkar perut yang menonjol. Kontrol metabolisme tampak bekerja optimal secara bertahap.`;
    perubahanMetrik = `Penurunan berat badan seimbang dengan reduksi lingkar lingkar tubuh. Terutama lingkar perut berkurang sebesar ${Math.abs(waistDiff)} cm (dari ${initialWaist} cm menjadi ${latestWaist} cm), yang menandakan penyusutan lemak viseral yang prima. Lingkar paha dan lengan terarah kencang tanpa penurunan massa otot berlebih.`;
    perubahanPerforma = `Kekuatan (strength) member tetap terjaga bahkan meningkat pada gerakan fungsional utama seperti Romanian Deadlift dan Goblet Box Squat. Meskipun berada dalam kalori defisit, ketiadaan tanda drop stamina / letargi menunjukkan metabolisme beradaptasi baik.`;
    konsistensiSesi = `Sangat solid. Menyelesaikan ${memberSessions.filter(s => s.status === 'Completed').length} sesi latihan dengan trainer dalam rentang waktu terprogram dengan rasio kehadiran 100%. Tingkat kepatuhan latihan di rumah (homework) dinilai tinggi.`;
    halMembaik = `Konsistensi latihan yang kokoh, form pinggul/lower-body pada RDL bebas keluhan linu, serta penurunan lingkar perut nyata. Kehadiran tanpa absen dan peningkatan RPE toleransi beban adalah modal berharga.`;
    halStagnan = `Kecepatan penyusutan berat badan agak melambat pada minggu kedua (normal karena adaptasi cairan air dalam tubuh/glycogen).`;
    kemungkinanStagnasi = `Kenaikan massa otot bersih yang menyamarkan kehilangan lemak di timbangan (body recomposition), atau retensi air dari sedikit stres kerja harian.`;
    rekomendasiFokus = `Mempertahankan beban strength training di gym untuk proteksi otot, tingkatkan durasi kardio low-impact (LISS) seperti jalan kaki di luar jam latihan menjadi 40 menit, dan menjaga ketat defisit nutrisi harian.`;
    rekomendasiMonitoring = `Lakukan pengukuran berat badan setiap pagi saat perut kosong setelah bangun tidur sebanyak 3x seminggu lalu ambil rata-ratanya, serta rekam visual/foto before-after konsisten setiap 2 minggu dengan pencahayaan sejenis.`;
    catatanTrainer = `Terus berikan afirmasi positif pada komitmen member. Pertahankan fokus leg-day tanpa impact berlebih pada lutut yang bermasalah. Klien sangat responsif terhadap masukan verbal.`;
  } else if (isGain) {
    ringkasanPerkembangan = `Member menunjukkan perkembangan ke arah peningkatan fungsional massa otot (hypertrophy) dan peningkatan berat badan bersih yang terkontrol. Berat naik dari ${initialWeight} kg menjadi ${latestWeight} kg (${weightDiff >= 0 ? '+' : ''}${weightDiff} kg) dibarengi stabilnya lingkar perut, yang mengindikasikan surplus kalori bersih berhasil menjadi otot fungsional secara proporsional.`;
    perubahanMetrik = `Lingkar perut cukup stabil pada kisaran ${latestWaist} cm (kemajuan awal yang bagus karena surplus terfokus), sedangkan lingkar lengan membaik naik dari ${member.assessment?.lingkarLengan || 22} cm ke arah pengencangan volumetrik fungsional. Lingkar paha bertumbuh mantap seiring adaptasi beban.`;
    perubahanPerforma = `Peningkatan daya dorong dan tarikan (Push-Pull exercises). Kemampuan mempertahankan form stabil dengan RPE 8-9 meningkat signifikan pada DB Chest Press dan Cable Row.`;
    konsistensiSesi = `Member menunjukkan dedikasi tinggi. Total menyelesaikan ${memberSessions.filter(s => s.status === 'Completed').length} Sesi workout dengan tingkat antusiasme dan fokus visual yang sangat baik.`;
    halMembaik = `Koneksi pikiran-otot (Mind-Muscle Connection) terutama pada area punggung dan otot glutes semakin terasah, terbebas dari keluhan pegal spinal lumbar. Stamina sesi membaik.`;
    halStagnan = `Kenaikan berat badan sedikit melandai karena tingginya pengeluaran kalori aktivitas harian non-latihan (NEAT) member sebagai pelaku dinamis sehari-hari.`;
    kemungkinanStagnasi = `Surplus kalori harian yang kurang akurat dari makanan akibat porsi makan berat yang belum terbiasa konsisten tinggi protein.`;
    rekomendasiFokus = `Tingkatkan porsi asupan protein berkualitas tinggi (misal dada ayam, telur, tempe fungsional), tambahkan porsi karbohidrat kompleks sebelum jam latihan, dan naikkan target progresif beban (Progressive Overload) terkendali pada set-set terakhir.`;
    rekomendasiMonitoring = `Ukur lingkar lengan, paha, dan perut setiap 2 minggu sekali di hari yang sama sebelum sarapan. Pantau catatan angkatan beban terkini via jurnal harian fungsional.`;
    catatanTrainer = `Optimalkan pemanasan sendi lumbar dan dada secara sabar. Libatkan gerakan eccentric lambat 3-4 detik untuk memicu stimulasi mekanis optimal pada serat otot klien.`;
  } else {
    ringkasanPerkembangan = `Member menunjukkan peningkatan dramatis pada level kebugaran jasmani, mobilitas sendi dada/bahu, serta koordinasi unilateral. Berat relatif stabil yang mana merupakan indikasi re-inkorporasi fungsional postur tubuh yang berimbang.`;
    perubahanMetrik = `Semua metrik tubuh stabil dalam zona sehat fungsional yang diinginkan. Lingkar perut terkelola dengan baik pada ${latestWaist} cm, menunjukkan keseimbangan metabolisme nutrisi dan aktivitas harian.`;
    perubahanPerforma = `Mobilitas fungsional rotator cuff dan thoracic extension meningkat drastis. Sudut abduksi bahu membaik nyata, sehingga member mampu melakoni pola gerak dorong sudut luas tanpa terhambat kaku sendi.`;
    konsistensiSesi = `Sangat konsisten mematuhi sesi rehabilitasi gerak dan latihan kardiodas fungsional sebanyak ${memberSessions.filter(s => s.status === 'Completed').length} kali pertemuan dengan kesiapan mental optimal.`;
    halMembaik = `Postur berdiri tampak lebih tegap, rasa pegal kronis sendi bahu/punggung tersubstitusi oleh peningkatan range of motion (ROM) bebas hambatan, serta respon kardiovaskular stabil.`;
    halStagnan = `Keseimbangan kekuatan lateral kiri-kanan tubuh masih terdeteksi ketimpangan minor (umum pada fungsional awal rehabilitation).`;
    kemungkinanStagnasi = `Sisa dislokasi lama atau frozen shoulder yang membutuhkan fase adaptasi jaringan tendon yang lebih panjang dibanding pemulihan otot rangka biasa.`;
    rekomendasiFokus = `Pertahankan dynamic stretching rutin sebelum workout, teruskan latihan unilateral (satu sisi bergantian) dengan resistance bands, serta tingkatkan durasi latihan kardio harian untuk peredaran darah sendi yang optimal.`;
    rekomendasiMonitoring = `Lakukan rotasi uji mandiri mobilitas lengan-bahu secara mandiri sebulan sekali, catat intensitas nyeri/pegal kronis sisa latihan menggunakan skala ordinal sederhana 1-10.`;
    catatanTrainer = `Berikan pijatan/foam rolling ringan pra-sesi untuk memicu peredaran darah area torso. Pertahankan tempo gerakan terkendali demi integritas fungsional sendi.`;
  }

  return {
    ringkasanPerkembangan,
    perubahanMetrik,
    perubahanPerforma,
    konsistensiSesi,
    halMembaik,
    halStagnan,
    kemungkinanStagnasi,
    rekomendasiFokus,
    rekomendasiMonitoring,
    catatanTrainer,
    status,
    lastUpdated: new Date().toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' })
  };
}
