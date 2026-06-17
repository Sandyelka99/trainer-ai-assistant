import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ArrowLeft, 
  Printer, 
  Share2, 
  FileText, 
  Award, 
  ShieldCheck, 
  AlertCircle,
  HelpCircle,
  Dumbbell,
  Sparkles,
  User,
  Clock,
  Check,
  Smartphone
} from 'lucide-react';
import { Member, Session, WorkoutLog } from '../types';
import { downloadSessionReportPdf } from '../services/sessionReportService';

interface ReportPreviewViewProps {
  session: Session;
  member: Member;
  trainer: { name: string; gymName: string; bio?: string };
  onBack: () => void;
  onUpdateSession?: (updatedSession: Session) => void;
}

export default function ReportPreviewView({ 
  session, 
  member, 
  trainer, 
  onBack,
  onUpdateSession
}: ReportPreviewViewProps) {
  
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleShareWhatsApp = () => {
    if (onUpdateSession) {
      onUpdateSession({
        ...session,
        reportStatus: 'Sent'
      });
    }
    triggerToast("Link laporan berhasil dibagikan ke WhatsApp Member!");
  };

  const handleDownloadPDF = () => {
    triggerToast("Laporan PDF berhasil diunduh ke penyimpanan perangkat.");
  };

  const getWhatsAppMessage = () => {
    return `Halo ${member.nama},\n\nBerikut adalah *Laporan Sesi Latihan #${session.sesiKe}* - Fokus: *${session.fokusSesi}* bersamaku Coach ${trainer.name} di ${trainer.gymName}.\n\n*Ringkasan Sesi:* ${session.aiSummaryDetailed?.ringkasanSesi || session.aiSessionSummary || 'Sesi selesai dengan baik.'}\n*Homework:* ${session.aiSummaryDetailed?.homework || 'Pertahankan mobilitas fisik harian.'}\n\nUlas preview lengkap PDF kamu di sini:\n👉 https://trainer-ai.studio/report-download/${session.id}`;
  };

    async function handleBackendPdfDownload() {
    try {
      const memberId = session.memberId;
      const sessionId = session.id;

      if (!memberId || !sessionId) {
        alert('Member ID atau Session ID tidak ditemukan.');
        return;
      }

      const { blob, filename } = await downloadSessionReportPdf(memberId, sessionId);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');

      link.href = url;
      link.download = filename || `session-report-${sessionId}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();

      window.setTimeout(() => {
        window.URL.revokeObjectURL(url);
      }, 1000);

      alert('PDF berhasil diunduh.');
    } catch (error: any) {
      console.error('Download PDF gagal:', error);
      alert(error?.message || 'Download PDF gagal.');
    }
  }

return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6 max-w-6xl mx-auto pb-12"
    >
      
      {/* Toast Alert panel for dummy actions */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="fixed top-5 left-1/2 -translate-x-1/2 z-50 bg-neutral-900 border border-neutral-800 text-white rounded-2xl px-5 py-3 shadow-2xl flex items-center gap-2.5 max-w-md w-11/12 text-xs font-semibold"
          >
            <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top action header (Hidden on print) */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-white p-3 md:p-4 rounded-3xl border border-neutral-200 shadow-3xs print:hidden">
        <button
          id="report-back-btn"
          onClick={onBack}
          className="flex items-center space-x-1.5 px-3.5 py-2 border border-neutral-200 bg-white hover:bg-neutral-50 rounded-xl transition-all cursor-pointer text-xs font-bold text-neutral-600 self-start"
        >
          <ArrowLeft className="w-4 h-4 text-neutral-400" />
          <span>Kembali ke Detail Sesi</span>
        </button>

        <div className="flex items-center gap-2">
          <span className="text-[10px] font-mono font-bold bg-neutral-100 text-neutral-550 border px-2.5 py-1.5 rounded-lg">
            STATUS LAPORAN: {session.reportStatus || 'Draft'}
          </span>
          <button
            id="report-print-btn"
            onClick={() => window.print()}
            className="flex items-center space-x-1 px-4 py-2 bg-neutral-150 hover:bg-neutral-200 text-neutral-800 text-xs font-extrabold rounded-xl transition-all cursor-pointer shadow-3xs"
          >
            <Printer className="w-4 h-4 text-neutral-600" />
            <span className="hidden sm:inline">Cetak PDF</span>
          </button>
        </div>
      </div>

      {/* PRINTABLE REPORT PREVIEW CARD WITH OPTIMIZED DUAL COLUMN GRID DESKTOP */}
      <div className="bg-white rounded-3xl border border-neutral-200 p-5 md:p-10 shadow-sm space-y-6 print:p-0 print:border-none print:shadow-none print:space-y-4 font-sans">
        
        {/* Letterhead Mockup header */}
        <div className="flex flex-col sm:flex-row justify-between items-start gap-4 pb-5 border-b-2 border-neutral-900">
          <div>
            <div className="flex items-center space-x-2 text-neutral-900 mb-1">
              <div className="bg-neutral-950 text-emerald-400 p-1.5 rounded-xl">
                <Dumbbell className="w-6 h-6 stroke-[2.5]" />
              </div>
              <span className="font-extrabold text-lg md:text-xl tracking-tight leading-none">TRAINER AI INSIGHTS</span>
            </div>
            <p className="text-[10px] text-emerald-600 tracking-wider font-mono font-bold uppercase">Gold Standard Biomechanics Report</p>
          </div>
          
          <div className="text-left sm:text-right text-xs">
            <h4 className="font-extrabold text-neutral-900 text-xs">Gimnasium Utama & Partner:</h4>
            <p className="text-neutral-700 font-semibold">{trainer.gymName}</p>
            <p className="text-neutral-450 font-mono text-[10px] mt-0.5">Trainer: Coach {trainer.name}</p>
          </div>
        </div>

        {/* Title and Badge */}
        <div className="text-center py-2 space-y-1.5">
          <h2 className="text-lg md:text-xl font-black text-neutral-900 tracking-tight">LAPORAN RINGKASAN SESI WORKOUT</h2>
          <span className="inline-flex bg-neutral-950 text-emerald-400 font-mono font-bold text-[10px] uppercase px-3 py-1 rounded-full tracking-wider">
            SESI KE-{session.sesiKe} / {session.status}
          </span>
        </div>

        {/* Outer Grid: 2 Columns on Desktop, 1 Column on Mobile */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:space-y-0 print:grid-cols-1 print:gap-4">
          
          {/* LEFT COLUMN: IDENTITAS MEMBER & WORKOUT LOG TABLE (7 Columns on desktop) */}
          <div className="lg:col-span-7 space-y-6 print:space-y-4">
            
            {/* 1. Identity panel */}
            <div className="bg-neutral-50/50 p-4 border border-neutral-150 rounded-2xl">
              <h4 className="text-[10px] font-black uppercase tracking-widest text-neutral-400 border-b border-neutral-150 pb-1 mb-3">1. IDENTITAS MEMBER & FISIK</h4>
              
              <div className="grid grid-cols-2 gap-y-3 gap-x-2 text-xs">
                <div>
                  <span className="text-neutral-400 font-bold block text-[10px]">Nama Lengkap</span>
                  <strong className="text-neutral-800 text-sm">{member.nama}</strong>
                </div>
                <div>
                  <span className="text-neutral-400 font-bold block text-[10px]">Kontak WhatsApp</span>
                  <span className="font-mono text-neutral-700">{member.whatsapp}</span>
                </div>
                <div>
                  <span className="text-neutral-400 font-bold block text-[10px]">Usia / Gender</span>
                  <span className="font-semibold text-neutral-700">{member.usia} Thn / {member.gender}</span>
                </div>
                <div>
                  <span className="text-neutral-400 font-bold block text-[10px]">Tinggi / Berat Awal</span>
                  <span className="font-mono text-neutral-700">{member.tinggiBadan} cm / {member.beratBadan} kg</span>
                </div>
              </div>

              <div className="mt-3 pt-2.5 border-t border-dashed border-neutral-200 text-xs">
                <span className="text-neutral-450 font-bold block text-[10px]">Goal Utama Klien</span>
                <p className="font-extrabold text-emerald-800 text-xs mt-0.5">{member.goalUtama}</p>
              </div>
            </div>

            {/* 2. Workout Logs list */}
            <div>
              <h4 className="text-[10px] font-black uppercase tracking-widest text-neutral-400 border-b border-neutral-200 pb-1 mb-3">2. RINCIAN GERAKAN WORKOUT LOG</h4>
              
              {session.workoutLogs.length === 0 ? (
                <p className="text-xs text-neutral-400 italic py-4">Tidak ada gerakan latihan alternatif yang tercatat.</p>
              ) : (
                <>
                  {/* Desktop Workout logs table (shown on lg/print, hidden on mobile) */}
                  <div className="hidden lg:block border border-neutral-200 rounded-xl overflow-hidden print:block">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="bg-neutral-50 border-b border-neutral-150 text-neutral-450 font-mono font-bold text-[10px]">
                          <th className="py-2.5 px-3">Nama Latihan</th>
                          <th className="py-2.5 px-3">Kategori</th>
                          <th className="py-2.5 px-3 text-center">Set x Reps</th>
                          <th className="py-2.5 px-3 text-center">Beban</th>
                          <th className="py-2.5 px-3 text-center">RPE</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-100 font-bold text-neutral-700">
                        {session.workoutLogs.map((log) => (
                          <tr key={log.id} className="hover:bg-neutral-50/20">
                            <td className="py-3 px-3">
                              <span className="font-extrabold text-neutral-900 block">{log.namaLatihan}</span>
                              {log.catatanTeknik && (
                                <span className="text-[10px] text-neutral-400 font-medium italic block mt-0.5 font-serif">&ldquo;{log.catatanTeknik}&rdquo;</span>
                              )}
                            </td>
                            <td className="py-3 px-3 font-medium text-neutral-500 uppercase text-[9px] font-mono">{log.kategori}</td>
                            <td className="py-3 px-3 text-center text-emerald-850 font-mono">{log.sets} x {log.reps}</td>
                            <td className="py-3 px-3 text-center font-mono text-neutral-600">{log.beban > 0 ? `${log.beban} ${log.satuanBeban || 'kg'}` : 'Bodyweight'}</td>
                            <td className="py-3 px-3 text-center"><span className="bg-sky-50 text-sky-800 px-1.5 py-0.5 rounded text-[10px] font-mono font-bold">RPE {log.rpe}</span></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Mobile Workout list cards (hidden on desktop/print, shown on mobile) */}
                  <div className="block lg:hidden print:hidden space-y-3">
                    {session.workoutLogs.map((log) => (
                      <div key={log.id} className="p-3.5 bg-neutral-50 border border-neutral-200 rounded-xl space-y-2 text-xs">
                        <div className="flex items-center justify-between">
                          <strong className="text-neutral-900 font-extrabold">{log.namaLatihan}</strong>
                          <span className="text-[9px] bg-neutral-200 font-mono font-bold text-neutral-600 px-1.5 py-0.5 rounded uppercase">{log.kategori}</span>
                        </div>
                        <div className="grid grid-cols-3 gap-2 text-center text-[11px] font-bold">
                          <div className="bg-white border rounded shadow-3xs p-1">
                            <span className="text-[8px] text-neutral-400 block font-normal leading-none mb-0.5">SET/REPS</span>
                            <span className="font-mono font-bold text-emerald-700">{log.sets}x{log.reps}</span>
                          </div>
                          <div className="bg-white border rounded shadow-3xs p-1">
                            <span className="text-[8px] text-neutral-400 block font-normal leading-none mb-0.5">BEBAN</span>
                            <span className="font-mono font-bold text-neutral-700">{log.beban > 0 ? `${log.beban} ${log.satuanBeban || 'kg'}` : 'BW'}</span>
                          </div>
                          <div className="bg-white border rounded shadow-3xs p-1">
                            <span className="text-[8px] text-neutral-400 block font-normal leading-none mb-0.5">TINGKAT RPE</span>
                            <span className="font-mono font-bold text-sky-700">RPE {log.rpe}</span>
                          </div>
                        </div>
                        {log.catatanTeknik && (
                          <p className="text-[10px] text-neutral-500 italic mt-1 font-serif bg-white p-2 rounded-lg border-neutral-150">&ldquo;{log.catatanTeknik}&rdquo;</p>
                        )}
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Core Metrics strip */}
            <div className="bg-neutral-50/55 p-4 border border-neutral-200 rounded-2xl grid grid-cols-3 gap-2 text-center">
              <div>
                <span className="text-[9px] text-neutral-400 uppercase tracking-wider block font-bold leading-none mb-1">Kesiapan Energi</span>
                <span className="font-bold text-neutral-800 text-sm font-mono">{session.energiMember} / 5</span>
              </div>
              <div>
                <span className="text-[9px] text-neutral-400 uppercase tracking-wider block font-bold leading-none mb-1">Performa Sesi</span>
                <span className="font-bold text-neutral-800 text-sm font-mono">{session.performa} / 5</span>
              </div>
              <div>
                <span className="text-[9px] text-neutral-400 uppercase tracking-wider block font-bold leading-none mb-1">Keluhan Fisik</span>
                <span className="font-bold text-neutral-800 text-xs font-mono">{session.keluhanNyeri || 'Aman / Tidak ada'}</span>
              </div>
            </div>

          </div>

          {/* RIGHT COLUMN: AI ANALYSIS DETAILS, PRESTASI, HOMEWORK & SIGN-OFF (5 Columns on desktop) */}
          <div className="lg:col-span-5 space-y-6 print:space-y-4">
            
            {/* 3. AI Diagnostics Block */}
            <div className="bg-neutral-900 text-white rounded-2xl p-4.5 space-y-4 shadow-sm relative overflow-hidden">
              <div className="absolute right-0 bottom-0 opacity-5 pointer-events-none transform translate-y-3">
                <Sparkles className="w-20 h-20" />
              </div>
              <h4 className="text-[9px] uppercase font-mono font-black tracking-widest text-emerald-400 flex items-center gap-1.5 header border-b border-neutral-800 pb-2">
                <Sparkles className="w-3.5 h-3.5 text-emerald-400 stroke-[2.3]" />
                <span>3. INTEGRASI LOGIKA BIOMEKANIK AI</span>
              </h4>

              {session.aiSummaryDetailed ? (
                /* Layout structured card categories */
                <div className="space-y-3 text-xs leading-relaxed">
                  <div>
                    <span className="text-[9px] uppercase font-mono font-black text-emerald-300 block tracking-wider">🌟 Ringkasan Sesi</span>
                    <p className="text-neutral-200 font-semibold mt-0.5">{session.aiSummaryDetailed.ringkasanSesi}</p>
                  </div>
                  <div className="pt-2 border-t border-neutral-800">
                    <span className="text-[9px] uppercase font-mono font-black text-sky-300 block tracking-wider">⚡ Evaluasi Performa Klien</span>
                    <p className="text-neutral-200 font-semibold mt-0.5">{session.aiSummaryDetailed.evaluasiPerforma}</p>
                  </div>
                  <div className="pt-2 border-t border-neutral-800">
                    <span className="text-[9px] uppercase font-mono font-black text-purple-300 block tracking-wider">💪 Catatan Teknik</span>
                    <p className="text-neutral-200 font-semibold mt-0.5">{session.aiSummaryDetailed.catatanTeknik}</p>
                  </div>
                  <div className="pt-2 border-t border-neutral-800">
                    <span className="text-[9px] uppercase font-mono font-black text-rose-300 block tracking-wider">🚨 Area Risiko & Cedera</span>
                    <p className="text-neutral-200 font-semibold mt-0.5">{session.aiSummaryDetailed.catatanPerhatian}</p>
                  </div>
                </div>
              ) : (
                /* Fallback simple summary text */
                <div className="text-xs leading-relaxed text-neutral-200 font-semibold italic">
                  {session.aiSessionSummary || 'Sesi selesai dicatat oleh personal trainer. Tidak ada anjuran ulasan AI yang tersimpan.'}
                </div>
              )}
            </div>

            {/* 4 & 5. Target / Prestasi / Homework */}
            <div className="space-y-4">
              {/* Target bento cards */}
              <div className="p-4.5 bg-neutral-50 border border-neutral-150 rounded-2xl">
                <span className="text-[9px] uppercase font-mono font-black text-neutral-400 block tracking-wider border-b border-neutral-150 pb-1.5 mb-2.5">4. TARGET & REKOMENDASI SESI</span>
                <p className="text-xs text-neutral-850 font-semibold leading-relaxed bg-white p-3 rounded-xl border border-neutral-200">
                  {session.aiSummaryDetailed?.rekomendasiSesi || 'Melanjutkan metode beban linear periodization berdasarkan sisa kapasitas stamina dan pemulihan stamina pasca-latihan.'}
                </p>
              </div>

              {/* Homework bento cards */}
              <div className="p-4.5 bg-neutral-50 border border-neutral-150 rounded-2xl">
                <span className="text-[9px] uppercase font-mono font-black text-neutral-400 block tracking-wider border-b border-neutral-150 pb-1.5 mb-2.5">5. PEKERJAAN RUMAH / HOMEWORK</span>
                <p className="text-xs text-neutral-850 font-semibold leading-relaxed bg-white p-3 rounded-xl border border-neutral-200">
                  {session.aiSummaryDetailed?.homework || 'Lakukan mobilitas dan peregangan fungsional harian.'}
                </p>
              </div>
            </div>

            {/* Trainer Signature sign-off */}
            <div className="pt-4 flex justify-between items-center text-xs border-t border-neutral-200 text-neutral-600">
              <div>
                <p className="font-extrabold text-neutral-900 leading-tight">Coach Adrian Wijaya, CSCS</p>
                <p className="text-[10px] text-neutral-400">Personal Trainer Penanggungjawab</p>
              </div>
              <div className="text-center font-bold text-neutral-900 border-t border-neutral-900 pt-2 w-32 shrink-0">
                Tanda Tangan Trainer
              </div>
            </div>

          </div>

        </div>

        {/* REQUIRED INDONESIAN MANDATORY DISCLAIMER PANEL */}
        <div className="pt-6 border-t border-neutral-250 text-[10px] text-neutral-410 leading-relaxed font-mono space-y-1">
          <p>
            <strong>Catatan Disclaimer / Legal Note:</strong> Laporan latihan dan data biomekanik disusun secara fungsional berdasarkan parameter yang diamati oleh Personal Trainer dibantu analisis AI hibrida. Laporan ini merupakan instrumen edukasi, bukan pengganti diagnosa medis resmi.
          </p>
          <p className="text-neutral-400 mt-1">
            Certified Trainer AI Platform • Gold Standard Laboratory System. Data aman (HIPAA confidentiality principles).
          </p>
        </div>

      </div>

      {/* INTERACTIVE WHATSAPP MESSAGE PREVIEW SECTION (Hidden on print) */}
      <div className="bg-neutral-50 rounded-3xl border border-neutral-200 p-5 md:p-6 shadow-xs space-y-4 print:hidden">
        <div className="flex items-center space-x-2 pb-1 border-b">
          <Smartphone className="w-5 h-5 text-emerald-600" />
          <h4 className="font-extrabold text-neutral-900 text-sm">Preview Clipboard & Pesan WhatsApp</h4>
        </div>
        <p className="text-xs text-neutral-500">
          Sistem menyusun draft teks siap kirim ke nomor WhatsApp klien. Ketuk &ldquo;Bagikan WA&rdquo; untuk mengubah status laporan sesi menjadi **Sent (Terkirim)** dan menyalin draf.
        </p>

        {/* WhatsApp bubbles emulator */}
        <div className="bg-emerald-100/40 p-4.5 rounded-2xl border border-emerald-200/50 space-y-3 max-w-xl">
          <div className="flex gap-2">
            <span className="w-7 h-7 rounded-full bg-emerald-600 text-white flex items-center justify-center font-black text-xs shrink-0 mt-1">WA</span>
            <div className="bg-white p-3 rounded-2xl rounded-tl-none border shadow-3xs text-xs space-y-1 relative max-w-md text-neutral-850">
              <span className="absolute left-[-6px] top-0 border-white border-8 border-t-white border-r-white border-b-transparent border-l-transparent"></span>
              <p className="text-[10px] text-emerald-600 font-extrabold uppercase font-mono leading-none mb-1">DRAFT PESAN COACH</p>
              <pre className="font-sans whitespace-pre-wrap leading-relaxed text-neutral-750 font-medium">
                {getWhatsAppMessage()}
              </pre>
              <div className="text-right text-[9px] text-neutral-400 font-mono mt-1 pt-1 border-t">
                {new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})} ✓✓
              </div>
            </div>
          </div>
        </div>

        {/* Sharing dummy buttons */}
        <div className="flex flex-col sm:flex-row gap-2 pt-1">
          <button
            onClick={handleShareWhatsApp}
            className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-neutral-950 font-black text-xs px-5 py-3 rounded-xl transition-all inline-flex items-center justify-center space-x-1.5 cursor-pointer shadow-sm active:scale-98"
          >
            <Share2 className="w-4 h-4 text-neutral-950 stroke-[2.3]" />
            <span>Kirim & Bagikan WA</span>
          </button>
          
          <button
            onClick={handleBackendPdfDownload}
            className="flex-1 bg-neutral-900 hover:bg-neutral-850 text-white font-black text-xs px-5 py-3 rounded-xl transition-all inline-flex items-center justify-center space-x-1.5 cursor-pointer shadow-sm active:scale-98"
          >
            <Printer className="w-4 h-4 text-emerald-400 stroke-[2.3]" />
            <span>Simpan & Download PDF</span>
          </button>
        </div>
      </div>

    </motion.div>
  );
}
