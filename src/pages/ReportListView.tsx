import React, { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import { 
  Search, 
  FileText, 
  SlidersHorizontal, 
  X, 
  ChevronRight, 
  Calendar, 
  User, 
  Send, 
  Eye, 
  CheckCircle2, 
  Sparkles,
  Phone,
  Printer
} from 'lucide-react';
import { Session, Member } from '../types';

interface ReportListViewProps {
  sessions: Session[];
  members: Member[];
  onNavigate: (view: string, params?: any) => void;
}

export default function ReportListView({ sessions, members, onNavigate }: ReportListViewProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('semua');
  const [showFilters, setShowFilters] = useState(false);

  // Filter completed sessions that have reports (or can have them)
  const completedSessions = useMemo(() => {
    return sessions.filter(s => s.status === 'Completed');
  }, [sessions]);

  // Combined search & filter
  const filteredReports = useMemo(() => {
    return completedSessions.filter((session) => {
      const member = members.find(m => m.id === session.memberId);
      const memberName = member ? member.nama.toLowerCase() : '';
      const focusText = session.fokusSesi.toLowerCase();
      const matchSearch = memberName.includes(searchTerm.toLowerCase()) || focusText.includes(searchTerm.toLowerCase());
      
      const rStatus = session.reportStatus || 'Draft';
      const matchStatus = statusFilter === 'semua' || rStatus.toLowerCase() === statusFilter.toLowerCase();
      
      return matchSearch && matchStatus;
    });
  }, [completedSessions, members, searchTerm, statusFilter]);

  const resetFilters = () => {
    setSearchTerm('');
    setStatusFilter('semua');
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className="space-y-6"
    >
      {/* Header */}
      <div>
        <h2 className="text-2.5xl font-extrabold tracking-tight text-neutral-900">Arsip & Laporan Latihan</h2>
        <p className="text-xs text-neutral-500">
          Ulasan biomekanika AI, draf ringkasan latihan, dan preview PDF digital siap kirim WhatsApp ke member.
        </p>
      </div>

      {/* Control Panel */}
      <div className="bg-white rounded-2xl border border-neutral-200 p-4 shadow-xs">
        <div className="flex flex-col md:flex-row gap-3">
          {/* Search bar */}
          <div className="relative flex-1">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-neutral-400">
              <Search className="w-5 h-5" />
            </span>
            <input
              type="text"
              placeholder="Cari nama member atau fokus sesi latihan..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-neutral-50 text-neutral-800 placeholder-neutral-450 pl-10 pr-4 py-2.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-450 focus:bg-white transition-all font-medium animate-none"
            />
          </div>

          {/* Action buttons */}
          <div className="flex gap-2 shrink-0">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl border text-sm font-semibold transition-all cursor-pointer ${
                showFilters || statusFilter !== 'semua'
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-700 font-bold'
                  : 'border-neutral-200 hover:bg-neutral-50 text-neutral-700'
              }`}
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>Status</span>
            </button>
            
            {(searchTerm || statusFilter !== 'semua') && (
              <button
                onClick={resetFilters}
                className="flex items-center space-x-1.5 px-3 py-2.5 text-neutral-500 hover:text-neutral-900 text-xs font-bold cursor-pointer hover:bg-neutral-100 rounded-xl transition-all"
              >
                <X className="w-4 h-4" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>

        {/* Filters panel */}
        {showFilters && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="pt-4 mt-4 border-t border-neutral-100"
          >
            <div>
              <span className="block text-xs font-bold text-neutral-500 uppercase tracking-wider mb-2">Filter Keadaan Laporan</span>
              <div className="flex flex-wrap gap-2">
                {['semua', 'Draft', 'Ready', 'Sent'].map((st) => (
                  <button
                    key={st}
                    onClick={() => setStatusFilter(st)}
                    className={`text-xs font-bold px-4 py-2 rounded-xl border transition ${
                      statusFilter === st
                        ? 'bg-emerald-650 border-emerald-700 text-white shadow-xs'
                        : 'bg-neutral-50 border-neutral-200 hover:bg-neutral-100 text-neutral-700'
                    }`}
                  >
                    {st === 'semua' ? 'Semua Status' : st === 'Draft' ? '📝 Draft' : st === 'Ready' ? '✨ Ready' : '✅ Sent (Terkirim)'}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </div>

      {/* Reports List */}
      {completedSessions.length === 0 ? (
        <div className="bg-white border rounded-3xl p-10 md:p-16 text-center max-w-xl mx-auto my-6 shadow-xs flex flex-col items-center">
          <div className="w-16 h-16 bg-emerald-50 border border-emerald-100 rounded-2xl flex items-center justify-center text-emerald-600 mb-4 animate-pulse">
            <FileText className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-bold text-neutral-950">Belum Ada Sesi Latihan Selesai</h3>
          <p className="text-neutral-500 text-sm mt-2 max-w-sm mx-auto leading-relaxed">
            Halaman laporan ini melacak ringkasan dari setiap sesi yang sudah diselesaikan. Selesaikan sesi latihan pertama di menu Sesi Latihan untuk menyusun berkas PDF klien di sini.
          </p>
          <button
            onClick={() => onNavigate('sessions')}
            className="mt-6 bg-emerald-600 hover:bg-emerald-700 text-white font-black px-5 py-2.5 rounded-xl text-sm transition shadow-sm"
          >
            Ke Menu Sesi Latihan
          </button>
        </div>
      ) : filteredReports.length === 0 ? (
        <div className="bg-white border border-dashed rounded-3xl p-12 text-center max-w-xl mx-auto">
          <FileText className="w-12 h-12 text-neutral-350 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-neutral-800">Laporan Tidak Ditemukan</h3>
          <p className="text-neutral-450 text-xs mt-1 max-w-xs mx-auto">
            Tidak ada laporan sesi selesai yang cocok dengan kriteria filter pencarian Anda.
          </p>
          <button
            onClick={resetFilters}
            className="mt-4 bg-neutral-900 text-white font-bold px-4 py-2 rounded-xl text-xs"
          >
            Bersihkan Pencarian
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Desktop Table View & Mobile Cards */}
          <div className="hidden lg:block bg-white border border-neutral-200 rounded-3xl overflow-hidden shadow-xs">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="bg-neutral-50 border-b border-neutral-200 text-neutral-500 font-extrabold text-xs">
                  <th className="px-6 py-4">Klien Member</th>
                  <th className="px-6 py-4">Sesi & Tanggal</th>
                  <th className="px-6 py-4">Fokus Latihan</th>
                  <th className="px-6 py-4">Status Laporan</th>
                  <th className="px-6 py-4">Status AI</th>
                  <th className="px-6 py-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {filteredReports.map((session) => {
                  const member = members.find(m => m.id === session.memberId);
                  const reportStatus = session.reportStatus || 'Draft';
                  const hasAI = !!(session.aiSummaryDetailed || session.aiSessionSummary);

                  return (
                    <tr key={session.id} className="hover:bg-neutral-50/50 transition">
                      <td className="px-6 py-4">
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold text-xs">
                            {member?.nama.charAt(0) || 'M'}
                          </div>
                          <div>
                            <span className="font-extrabold text-neutral-850 block">{member?.nama || 'Unknown Member'}</span>
                            <span className="text-[10px] text-neutral-400 font-mono">{member?.whatsapp}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                          <span className="font-bold text-neutral-800">Sesi #{session.sesiKe}</span>
                          <span className="text-[11px] text-neutral-500 font-mono">{session.tanggalSesi}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 max-w-[200px] truncate">
                        <span className="font-medium text-neutral-700">{session.fokusSesi}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-bold border ${
                          reportStatus === 'Sent'
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                            : reportStatus === 'Ready'
                              ? 'bg-sky-50 border-sky-200 text-sky-700'
                              : 'bg-amber-50 border-amber-200 text-amber-700'
                        }`}>
                          {reportStatus === 'Draft' ? '📝 Draft' : reportStatus === 'Ready' ? '✨ Ready' : '✅ Terkirim'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        {hasAI ? (
                          <span className="text-xs text-emerald-650 font-bold flex items-center">
                            <Sparkles className="w-3.5 h-3.5 mr-1" />
                            Generated
                          </span>
                        ) : (
                          <span className="text-xs text-neutral-400">Belum ada AI Summary</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end space-x-1.5">
                          <button
                            onClick={() => onNavigate('report-preview', { sessionId: session.id })}
                            className="bg-neutral-900 text-white hover:bg-neutral-800 text-xs font-bold px-3 py-1.5 rounded-lg inline-flex items-center space-x-1"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Preview</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards (Strict Responsive UI) */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:hidden gap-4">
            {filteredReports.map((session) => {
              const member = members.find(m => m.id === session.memberId);
              const reportStatus = session.reportStatus || 'Draft';
              const hasAI = !!(session.aiSummaryDetailed || session.aiSessionSummary);

              return (
                <div 
                  key={session.id} 
                  onClick={() => onNavigate('report-preview', { sessionId: session.id })}
                  className="bg-white border rounded-2xl p-4 shadow-xs space-y-3 hover:border-emerald-300 transition-colors cursor-pointer"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center space-x-2">
                      <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center font-extrabold text-xs">
                        {member?.nama ? member.nama.charAt(0) : 'U'}
                      </div>
                      <div>
                        <h4 className="font-bold text-neutral-900 text-sm leading-tight">{member?.nama}</h4>
                        <span className="text-[11px] text-neutral-450">Sesi #{session.sesiKe} • {session.tanggalSesi}</span>
                      </div>
                    </div>
                    
                    <span className={`text-[9px] font-black px-2 py-0.5 rounded-md border ${
                      reportStatus === 'Sent'
                        ? 'bg-emerald-50 border-emerald-100 text-emerald-800'
                        : reportStatus === 'Ready'
                          ? 'bg-sky-50 border-sky-100 text-sky-800'
                          : 'bg-amber-50 border-amber-100 text-amber-800'
                    }`}>
                      {reportStatus}
                    </span>
                  </div>

                  <div className="text-xs text-neutral-700 bg-neutral-50 p-2.5 rounded-xl font-medium border border-neutral-100">
                    <span className="text-[10px] text-neutral-450 block uppercase font-bold mb-0.5">Latihan</span>
                    {session.fokusSesi}
                  </div>

                  <div className="flex items-center justify-between text-xs pt-2 border-t">
                    <span className="flex items-center text-[10px] text-neutral-400">
                      {hasAI ? (
                        <>
                          <Sparkles className="w-3 h-3 text-emerald-600 mr-1" />
                          Premium AI Ready
                        </>
                      ) : (
                        "No AI summary yet"
                      )}
                    </span>
                    <span className="text-emerald-700 font-bold flex items-center text-[11px]">
                      Buka Preview
                      <ChevronRight className="w-3.5 h-3.5 ml-0.5" />
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </motion.div>
  );
}
