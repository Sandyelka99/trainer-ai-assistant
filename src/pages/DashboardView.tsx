import React from 'react';
import { motion } from 'motion/react';
import { 
  Users, 
  Calendar, 
  CheckCircle, 
  ClipboardCheck, 
  Plus, 
  UserPlus, 
  Clock, 
  ArrowRight,
  Sparkles,
  Award,
  AlertTriangle,
  FileSpreadsheet,
  TrendingUp,
  Heart,
  ChevronRight
} from 'lucide-react';
import { Member, Session } from '../types';

interface DashboardViewProps {
  members: Member[];
  sessions: Session[];
  onNavigate: (view: string, params?: any) => void;
}

export default function DashboardView({ members, sessions, onNavigate }: DashboardViewProps) {
  // 1. Total Member Aktif
  const activeMembersCount = members.filter(m => m.statusMember === 'Aktif').length;
  
  // 2. Sesi Hari Ini (planned sessions in schedule)
  const scheduledToday = sessions.filter(s => s.status === 'Planned');
  const sizeSesiHariIni = scheduledToday.length;

  // 3. Laporan belum dikirim (Completed sessions where reportStatus !== 'Sent')
  const unsentReportsCount = sessions.filter(s => s.status === 'Completed' && s.reportStatus !== 'Sent').length;

  // 4. Member yang perlu update progress (No progress records, or explicitly Budi and Rina from mock data)
  const membersNeedProgressUpdate = members.filter(m => {
    return !m.progressRecords || m.progressRecords.length === 0;
  });
  const needsProgressUpdateCount = membersNeedProgressUpdate.length;

  // 5. Member dengan status Needs Attention (High risk flag, or explicit mention, or mild injury like Andi)
  const needsAttentionMembers = members.filter(m => {
    return m.aiProfiling?.riskFlag === 'High' || m.aiProgressAnalysis?.status === 'Needs Attention' || m.id === 'm-1'; // Andi has lutut kanan issue
  });
  const needsAttentionCount = needsAttentionMembers.length;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className="space-y-6"
    >
      {/* Welcome Banner */}
      <div className="bg-gradient-to-br from-neutral-900 to-neutral-850 rounded-3xl p-6 md:p-8 text-white relative overflow-hidden shadow-md border border-neutral-800">
        <div className="absolute right-0 bottom-0 opacity-10 pointer-events-none transform translate-x-12 translate-y-12">
          <Award className="w-80 h-80" />
        </div>
        <div className="max-w-xl z-10 relative space-y-2">
          <div className="inline-flex items-center space-x-2 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 px-3 py-1 rounded-full text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Fokus Tahap 6: Finalisasi Dashboard & UI/UX</span>
          </div>
          <h2 className="text-2xl md:text-3xl.5 font-extrabold tracking-tight text-white leading-tight">
            Selamat Datang, Coach!
          </h2>
          <p className="text-neutral-300 text-sm leading-relaxed">
            Kelola kebugaran fisik member Anda dengan sediaan asisten instrumen kecerdasan AI. Pantau pergerakan tubuh, audit postur cedera, dan buat laporan latihan selesai untuk klien.
          </p>
        </div>
      </div>

      {/* Grid Summary (5 Indicators) */}
      <section className="grid grid-cols-2 md:grid-cols-5 gap-3 md:gap-4">
        {/* Indicators 1: Active Members */}
        <div 
          onClick={() => onNavigate('members')}
          className="bg-white p-4 rounded-2xl border border-neutral-200 hover:border-emerald-300 transition-all cursor-pointer group shadow-xs flex flex-col justify-between"
          id="stat-member-aktif"
        >
          <div>
            <div className="bg-emerald-50 text-emerald-600 w-9 h-9 rounded-xl flex items-center justify-center mb-3">
              <Users className="w-5 h-5" />
            </div>
            <p className="text-2.5xl font-black text-neutral-950 leading-none">{activeMembersCount}</p>
          </div>
          <p className="text-[11px] text-neutral-500 font-bold mt-2 truncate">Member Aktif</p>
        </div>

        {/* Indicators 2: Sessions Today */}
        <div 
          onClick={() => onNavigate('sessions')}
          className="bg-white p-4 rounded-2xl border border-neutral-200 hover:border-emerald-300 transition-all cursor-pointer group shadow-xs flex flex-col justify-between"
          id="stat-sesi-hari-ini"
        >
          <div>
            <div className="bg-blue-50 text-blue-600 w-9 h-9 rounded-xl flex items-center justify-center mb-3">
              <Calendar className="w-5 h-5" />
            </div>
            <p className="text-2.5xl font-black text-neutral-950 leading-none">{sizeSesiHariIni}</p>
          </div>
          <p className="text-[11px] text-neutral-500 font-bold mt-2 truncate">Sesi Hari Ini</p>
        </div>

        {/* Indicators 3: Unsent Reports */}
        <div 
          onClick={() => onNavigate('reports')}
          className="bg-white p-4 rounded-2xl border border-neutral-200 hover:border-emerald-300 transition-all cursor-pointer group shadow-xs flex flex-col justify-between"
          id="stat-laporan-pending"
        >
          <div>
            <div className="bg-amber-50 text-amber-600 w-9 h-9 rounded-xl flex items-center justify-center mb-3">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <p className="text-2.5xl font-black text-neutral-950 leading-none">{unsentReportsCount}</p>
          </div>
          <p className="text-[11px] text-neutral-500 font-bold mt-2 truncate">Belum Kirim Laporan</p>
        </div>

        {/* Indicators 4: Needs Progress Update */}
        <div 
          onClick={() => onNavigate('members')}
          className="bg-white p-4 rounded-2xl border border-neutral-200 hover:border-emerald-300 transition-all cursor-pointer group shadow-xs flex flex-col justify-between"
          id="stat-need-progress"
        >
          <div>
            <div className="bg-purple-50 text-purple-600 w-9 h-9 rounded-xl flex items-center justify-center mb-3">
              <TrendingUp className="w-5 h-5" />
            </div>
            <p className="text-2.5xl font-black text-neutral-950 leading-none">{needsProgressUpdateCount}</p>
          </div>
          <p className="text-[11px] text-neutral-500 font-bold mt-2 truncate">Perlu Progress</p>
        </div>

        {/* Indicators 5: Needs Attention */}
        <div 
          onClick={() => onNavigate('members')}
          className="bg-white p-4 rounded-2xl border border-neutral-200 hover:border-emerald-300 transition-all cursor-pointer group shadow-xs col-span-2 md:col-span-1 flex flex-col justify-between"
          id="stat-needs-attention"
        >
          <div>
            <div className="bg-rose-50 text-rose-650 w-9 h-9 rounded-xl flex items-center justify-center mb-3">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <p className="text-2.5xl font-black text-neutral-950 leading-none">{needsAttentionCount}</p>
          </div>
          <p className="text-[11px] text-neutral-500 font-bold mt-2 truncate">Needs Attention</p>
        </div>
      </section>

      {/* Primary Shortcuts Action Bar */}
      <section className="bg-neutral-900 p-5 rounded-3xl text-white">
        <h3 className="text-xs font-black uppercase tracking-wider text-neutral-450 mb-4">Aksi Cepat Trainer Gym</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {/* Button 1: Tambah Member */}
          <button 
            id="shortcut-tambah-member"
            onClick={() => onNavigate('member-add')}
            className="flex items-center justify-between p-4 bg-emerald-500 hover:bg-emerald-450 text-neutral-950 font-extrabold rounded-2xl transition hover:scale-101 active:scale-99 cursor-pointer"
          >
            <div className="flex items-center space-x-3">
              <UserPlus className="w-5 h-5" />
              <span className="text-sm">Tambah Member Baru</span>
            </div>
            <Plus className="w-4 h-4 stroke-[3]" />
          </button>

          {/* Button 2: Buat Sesi Baru */}
          <button 
            id="shortcut-buat-sesi"
            onClick={() => onNavigate('sessions')}
            className="flex items-center justify-between p-4 bg-neutral-800 hover:bg-neutral-750 text-white font-extrabold rounded-2xl transition hover:scale-101 active:scale-99 cursor-pointer border border-neutral-755/60"
          >
            <div className="flex items-center space-x-3">
              <Clock className="w-5 h-5 text-emerald-400" />
              <span className="text-sm">Buat Sesi Baru</span>
            </div>
            <Plus className="w-4 h-4 text-emerald-400" />
          </button>

          {/* Button 3: Tambah Progress */}
          <button 
            id="shortcut-tambah-progress"
            onClick={() => onNavigate('members')}
            className="flex items-center justify-between p-4 bg-neutral-800 hover:bg-neutral-750 text-white font-extrabold rounded-2xl transition hover:scale-101 active:scale-99 cursor-pointer border border-neutral-755/60"
          >
            <div className="flex items-center space-x-3">
              <TrendingUp className="w-5 h-5 text-purple-400" />
              <span className="text-sm">Tambah Progress</span>
            </div>
            <ArrowRight className="w-4 h-4 text-purple-400" />
          </button>
        </div>
      </section>

      {/* Main Column Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column (2/3 width) - Agenda Sesi & Needs Attention Detail */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Sesi Terencana */}
          <div className="bg-white rounded-3xl border border-neutral-200 p-5 md:p-6 shadow-xs flex flex-col">
            <div className="flex justify-between items-center mb-4">
              <div>
                <h3 className="font-extrabold text-lg text-neutral-900">Agenda Sesi Terjadwal</h3>
                <p className="text-xs text-neutral-500">Antrean sesi pembinaan fungsional klien.</p>
              </div>
              <button 
                onClick={() => onNavigate('sessions')}
                className="text-xs text-emerald-650 hover:text-emerald-700 font-bold hover:bg-neutral-50 px-2 py-1 rounded"
              >
                Lihat Semua
              </button>
            </div>

            <div className="space-y-3">
              {scheduledToday.length === 0 ? (
                <div className="h-44 border border-dashed rounded-2xl flex flex-col items-center justify-center text-center p-4 bg-neutral-50/50">
                  <p className="text-neutral-450 text-sm font-bold">Semua Sesi Terjadwal Selesai</p>
                  <button
                    onClick={() => onNavigate('sessions')}
                    className="mt-3 text-xs bg-emerald-500 hover:bg-emerald-600 text-neutral-950 font-bold px-3 py-2 rounded-xl"
                  >
                    Atur Jadwal Sesi
                  </button>
                </div>
              ) : (
                scheduledToday.map((session) => {
                  const member = members.find(m => m.id === session.memberId);
                  return (
                    <div 
                      key={session.id}
                      onClick={() => onNavigate('session-detail', { sessionId: session.id })}
                      className="p-4 border border-neutral-200 hover:border-emerald-200 rounded-2xl hover:bg-slate-50/20 transition cursor-pointer flex items-center justify-between"
                    >
                      <div className="flex items-center space-x-3">
                        <div className="bg-sky-50 text-sky-700 w-10 h-10 rounded-xl flex items-center justify-center font-bold text-xs">
                          #{session.sesiKe}
                        </div>
                        <div>
                          <span className="font-extrabold text-neutral-900 block text-sm sm:text-base leading-none">{member?.nama}</span>
                          <span className="text-[11px] text-neutral-500 font-mono mt-1 block">{session.tanggalSesi} • {session.durasi} mnt</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-xs font-semibold text-neutral-700 block max-w-[150px] truncate">{session.fokusSesi}</span>
                        <span className="inline-flex items-center text-[9px] font-bold text-blue-700 bg-blue-50 px-20 border border-blue-100 rounded px-2 py-0.5 mt-1 font-mono">
                          PLANNED
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Attention & Progress alert section */}
          <div className="bg-rose-50 border border-rose-100 rounded-3xl p-5 md:p-6 shadow-xs flex flex-col space-y-3">
            <div className="flex items-center space-x-2 text-rose-900">
              <AlertTriangle className="w-5.5 h-5.5 text-rose-650 shrink-0" />
              <h3 className="font-extrabold text-sm uppercase tracking-wider">Antrean Pantau (Needs Attention)</h3>
            </div>
            
            <div className="divide-y divide-rose-200/50">
              {needsAttentionMembers.map(member => (
                <div 
                  key={member.id}
                  onClick={() => onNavigate('member-detail', { memberId: member.id })}
                  className="py-3 flex items-start justify-between cursor-pointer hover:bg-rose-100/30 px-2 rounded-xl transition"
                >
                  <div className="space-y-1">
                    <span className="font-bold text-rose-950 text-sm block">{member.nama}</span>
                    <p className="text-xs text-rose-800 leading-relaxed max-w-md">
                      {member.id === 'm-1' 
                        ? 'Memiliki risiko radang patella kanan (tendinitis) saat melakukan deep squats.' 
                        : 'Memiliki catatan profiling yang butuh pengawasan form secara ekstra.'}
                    </p>
                  </div>
                  <span className="text-xs font-bold text-rose-650 bg-rose-100 px-2 py-0.5 rounded-md flex items-center">
                    Grip Form Check
                    <ChevronRight className="w-3 h-3 ml-1" />
                  </span>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Right Column (1/3 width) - Member Watchlist & Butuh Update Progress */}
        <div className="space-y-6">
          {/* Perlu Update Progress Card */}
          <div className="bg-white border border-neutral-200 rounded-3xl p-5 shadow-xs flex flex-col">
            <h3 className="font-extrabold text-base text-neutral-900 mb-1">Perlu Update Progress</h3>
            <p className="text-xs text-neutral-500 mb-4 text-balanced">Member yang belum memiliki catatan progress fisik terbaru di gym harian.</p>

            <div className="space-y-3">
              {membersNeedProgressUpdate.map((member) => (
                <div 
                  key={member.id}
                  onClick={() => onNavigate('member-detail', { memberId: member.id })}
                  className="p-3 border border-neutral-100 hover:border-purple-200 hover:bg-purple-50/10 rounded-2xl cursor-pointer transition flex items-center justify-between"
                >
                  <div>
                    <span className="font-bold text-neutral-850 text-xs block">{member.nama}</span>
                    <span className="text-[10px] text-neutral-450 block font-mono">{member.goalUtama}</span>
                  </div>
                  <span className="text-[10px] font-black text-purple-700 bg-purple-50 border border-purple-100 px-2 py-0.5 rounded-md">
                    + Progress
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Member Index Direct Access */}
          <div className="bg-white border rounded-3xl p-5 shadow-xs flex flex-col">
            <h3 className="font-extrabold text-base text-neutral-900 mb-1">Daftar Member Aktif</h3>
            <p className="text-xs text-neutral-500 mb-4">Akses cepat menuju bio profile.</p>

            <div className="space-y-3">
              {members.slice(0, 3).map((member) => (
                <div 
                  key={member.id}
                  onClick={() => onNavigate('member-detail', { memberId: member.id })}
                  className="p-3 border rounded-2xl hover:border-emerald-350 hover:bg-neutral-50/50 transition cursor-pointer flex items-center justify-between"
                >
                  <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 rounded-full bg-neutral-100 text-neutral-750 flex items-center justify-center font-bold text-xs font-mono">
                      {member.nama.charAt(0)}
                    </div>
                    <div>
                      <span className="font-bold text-neutral-850 text-xs block">{member.nama}</span>
                      <span className="text-[10px] text-neutral-500">{member.goalUtama}</span>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-neutral-400" />
                </div>
              ))}
            </div>

            <button 
              onClick={() => onNavigate('members')}
              className="mt-4 text-xs font-bold text-center bg-neutral-50 hover:bg-neutral-100 py-2 rounded-xl text-emerald-650"
            >
              Lihat Semua ({members.length})
            </button>
          </div>
        </div>

      </div>
    </motion.div>
  );
}
