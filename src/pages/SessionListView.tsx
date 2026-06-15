import React, { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import { 
  Plus, 
  Search, 
  Calendar, 
  CheckCircle, 
  Clock, 
  ChevronRight, 
  User, 
  Sparkles,
  Award,
  ListFilter,
  X,
  PlusCircle,
  AlertTriangle,
  Flame,
  Activity
} from 'lucide-react';
import { Member, Session } from '../types';

interface SessionListViewProps {
  sessions: Session[];
  members: Member[];
  onNavigate: (view: string, params?: any) => void;
  onAddSession: (sessionData: Omit<Session, 'id' | 'workoutLogs'>) => void;
  navParams?: any;
}

export default function SessionListView({ 
  sessions, 
  members, 
  onNavigate, 
  onAddSession,
  navParams
}: SessionListViewProps) {
  
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'semua' | 'Planned' | 'Completed' | 'Cancelled' | 'No Show'>('semua');
  const [showAddForm, setShowAddForm] = useState(false);

  // Form States for creating a session
  const [selectedMemberId, setSelectedMemberId] = useState('');
  const [tanggalSesi, setTanggalSesi] = useState(new Date().toISOString().split('T')[0]);
  const [sesiKe, setSesiKe] = useState<number | ''>('');
  const [durasi, setDurasi] = useState<number>(60);
  const [fokusSesi, setFokusSesi] = useState('');
  const [statusSesi, setStatusSesi] = useState<'Planned' | 'Completed' | 'Cancelled' | 'No Show'>('Planned');
  const [energiMember, setEnergiMember] = useState<number>(4);
  const [performa, setPerforma] = useState<number>(4);
  const [keluhanNyeri, setKeluhanNyeri] = useState('Tidak ada');
  const [areaNyeri, setAreaNyeri] = useState('');
  const [catatanTrainer, setCatatanTrainer] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Auto pre-fill when navigated with params (e.g. from Member Detail "Buat Sesi Baru")
  React.useEffect(() => {
    if (navParams?.selectMemberId) {
      const id = navParams.selectMemberId;
      setSelectedMemberId(id);
      setShowAddForm(true);
      const memberSessions = sessions.filter(s => s.memberId === id);
      setSesiKe(memberSessions.length + 1);
    }
  }, [navParams, sessions]);

  // Auto calculate Sesi Ke- when member is selected
  const handleMemberChange = (id: string) => {
    setSelectedMemberId(id);
    if (id) {
      const memberSessions = sessions.filter(s => s.memberId === id);
      setSesiKe(memberSessions.length + 1);
    } else {
      setSesiKe('');
    }
  };

  const handleCreateSession = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!selectedMemberId) {
      setErrorMsg('Silakan pilih member terlebih dahulu.');
      return;
    }
    if (!sesiKe || Number(sesiKe) <= 0) {
      setErrorMsg('Masukkan nomor urut sesi yang valid.');
      return;
    }
    if (!fokusSesi.trim()) {
      setErrorMsg('Sebutkan fokus latihan untuk sesi ini (e.g. Sesi 3: Upper Body Control).');
      return;
    }

    onAddSession({
      memberId: selectedMemberId,
      tanggalSesi,
      sesiKe: Number(sesiKe),
      durasi: Number(durasi),
      fokusSesi,
      status: statusSesi,
      energiMember: statusSesi === 'Completed' ? Number(energiMember) : 0,
      performa: statusSesi === 'Completed' ? Number(performa) : 0,
      keluhanNyeri,
      areaNyeri: statusSesi === 'Completed' ? areaNyeri : '',
      catatanTrainer
    });

    // Reset Form
    setSelectedMemberId('');
    setSesiKe('');
    setFokusSesi('');
    setStatusSesi('Planned');
    setEnergiMember(4);
    setPerforma(4);
    setKeluhanNyeri('Tidak ada');
    setAreaNyeri('');
    setCatatanTrainer('');
    setShowAddForm(false);
  };

  // Filter sessions
  const filteredSessions = useMemo(() => {
    return sessions
      .filter((s) => {
        const member = members.find((m) => m.id === s.memberId);
        const nameMatch = member ? member.nama.toLowerCase().includes(searchTerm.toLowerCase()) : false;
        
        let statusMatch = false;
        if (statusFilter === 'semua') {
          statusMatch = true;
        } else {
          // Keep backwards compatibility with Indonesian mock status strings
          const sessionStatus = s.status;
          if (statusFilter === 'Completed') {
            statusMatch = sessionStatus === 'Completed' || (sessionStatus as any) === 'Selesai';
          } else if (statusFilter === 'Planned') {
            statusMatch = sessionStatus === 'Planned' || (sessionStatus as any) === 'Terjadwal';
          } else if (statusFilter === 'Cancelled') {
            statusMatch = sessionStatus === 'Cancelled' || (sessionStatus as any) === 'Batal';
          } else if (statusFilter === 'No Show') {
            statusMatch = sessionStatus === 'No Show';
          }
        }
        return nameMatch && statusMatch;
      })
      .sort((a, b) => b.tanggalSesi.localeCompare(a.tanggalSesi)); // latest first
  }, [sessions, members, searchTerm, statusFilter]);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2.5xl font-extrabold tracking-tight text-neutral-900">Histori & Log Sesi</h2>
          <p className="text-xs text-neutral-500">Agendakan latihan baru, catat beban🏋️, RPE, serta bagikan ringkasan PDF harian.</p>
        </div>
        
        {!showAddForm && (
          <button
            id="open-add-session-btn"
            onClick={() => {
              setShowAddForm(true);
              // reset prefill if opened manually
              setSelectedMemberId('');
              setSesiKe('');
              setFokusSesi('');
            }}
            className="flex items-center justify-center space-x-2 bg-emerald-500 hover:bg-emerald-600 text-neutral-950 font-black px-5 py-3 rounded-xl transition-all cursor-pointer shadow-xs md:w-auto active:scale-98"
          >
            <Plus className="w-5 h-5 stroke-[2.5]" />
            <span>Buat Sesi Latihan</span>
          </button>
        )}
      </div>

      {/* CREATE SESSION CONTAINER (COLLAPSED FORM) */}
      {showAddForm && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl border-2 border-emerald-400 p-5 md:p-6 shadow-md"
        >
          <div className="flex justify-between items-center mb-5 pb-2 border-b border-neutral-100">
            <div className="flex items-center space-x-2">
              <Calendar className="w-5.5 h-5.5 text-emerald-600" />
              <h3 className="font-extrabold text-neutral-900 text-base md:text-lg">Buat Sesi Latihan Baru</h3>
            </div>
            <button 
              id="close-add-session-btn"
              onClick={() => setShowAddForm(false)}
              className="p-1.5 text-neutral-400 hover:text-neutral-600 hover:bg-neutral-100 rounded-xl"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleCreateSession} className="space-y-5">
            
            {errorMsg && (
              <p className="text-xs font-bold text-red-600 bg-red-50 p-3 rounded-xl border border-red-100">{errorMsg}</p>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Member Selector input */}
              <div className="md:col-span-1">
                <label className="block text-xs font-bold text-neutral-500 uppercase tracking-wider mb-1.5">Klien / Member</label>
                <select
                  id="session-form-member"
                  required
                  value={selectedMemberId}
                  onChange={(e) => handleMemberChange(e.target.value)}
                  className="w-full bg-neutral-50 border border-neutral-250 text-neutral-800 text-sm h-11 px-3 rounded-xl focus:ring-2 focus:ring-emerald-400 focus:bg-white font-medium"
                >
                  <option value="">-- Pilih Member --</option>
                  {members.map(m => (
                    <option key={m.id} value={m.id}>{m.nama} ({m.goalUtama})</option>
                  ))}
                </select>
              </div>

              {/* Sesi Ke- input */}
              <div>
                <label className="block text-xs font-bold text-neutral-500 uppercase tracking-wider mb-1.5">Nomor Sesi (Sesi Ke-)</label>
                <input
                  id="session-form-sesike"
                  type="number"
                  required
                  placeholder="Contoh: 1"
                  value={sesiKe}
                  onChange={(e) => setSesiKe(e.target.value === '' ? '' : Number(e.target.value))}
                  className="w-full bg-neutral-50 border border-neutral-250 text-neutral-800 text-sm h-11 px-3 rounded-xl focus:ring-2 focus:ring-emerald-400 focus:bg-white font-extrabold"
                />
              </div>

              {/* Durasi Sesi */}
              <div>
                <label className="block text-xs font-bold text-neutral-500 uppercase tracking-wider mb-1.5">Durasi (Menit)</label>
                <input
                  id="session-form-duration"
                  type="number"
                  required
                  placeholder="60"
                  value={durasi}
                  onChange={(e) => setDurasi(Number(e.target.value))}
                  className="w-full bg-neutral-50 border border-neutral-250 text-neutral-800 text-sm h-11 px-3 rounded-xl focus:ring-2 focus:ring-emerald-400 focus:bg-white font-extrabold"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Tanggal Sesi input */}
              <div>
                <label className="block text-xs font-bold text-neutral-500 uppercase tracking-wider mb-1.5">Tanggal Sesi</label>
                <input
                  id="session-form-date"
                  type="date"
                  required
                  value={tanggalSesi}
                  onChange={(e) => setTanggalSesi(e.target.value)}
                  className="w-full bg-neutral-50 border border-neutral-250 text-neutral-800 text-sm h-11 px-3 rounded-xl focus:ring-2 focus:ring-emerald-400 focus:bg-white"
                />
              </div>

              {/* Fokus latihan input */}
              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-neutral-500 uppercase tracking-wider mb-1.5">Fokus Sesi Latihan</label>
                <input
                  id="session-form-focus"
                  type="text"
                  required
                  placeholder="Contoh: Sesi 1: Full Body Adaptation"
                  value={fokusSesi}
                  onChange={(e) => setFokusSesi(e.target.value)}
                  className="w-full bg-neutral-50 border border-neutral-250 text-neutral-850 text-sm h-11 px-3 rounded-xl focus:ring-2 focus:ring-emerald-400 focus:bg-white font-semibold"
                />
              </div>
            </div>

            {/* Status Sesi selection */}
            <div>
              <label className="block text-xs font-bold text-neutral-500 uppercase tracking-wider mb-2">Status Sesi</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {(['Planned', 'Completed', 'Cancelled', 'No Show'] as const).map((statusVal) => {
                  let colorClass = 'border-neutral-250 hover:bg-neutral-50';
                  let activeClass = '';
                  
                  if (statusVal === 'Planned') {
                    activeClass = 'bg-blue-50 border-blue-400 text-blue-800 ring-1 ring-blue-400';
                  } else if (statusVal === 'Completed') {
                    activeClass = 'bg-emerald-50 border-emerald-400 text-emerald-800 ring-1 ring-emerald-400';
                  } else if (statusVal === 'Cancelled') {
                    activeClass = 'bg-rose-50 border-rose-400 text-rose-800 ring-1 ring-rose-400';
                  } else if (statusVal === 'No Show') {
                    activeClass = 'bg-amber-50 border-amber-400 text-amber-800 ring-1 ring-amber-400';
                  }

                  const isChecked = statusSesi === statusVal;

                  return (
                    <label 
                      key={statusVal}
                      className={`flex items-center space-x-2.5 p-3 border-2 rounded-xl cursor-pointer transition-all ${
                        isChecked ? activeClass : colorClass
                      }`}
                    >
                      <input
                        type="radio"
                        name="statusSesi"
                        value={statusVal}
                        checked={isChecked}
                        onChange={() => setStatusSesi(statusVal)}
                        className="accent-neutral-900 w-4 h-4"
                      />
                      <span className="font-mono font-black text-xs tracking-wider uppercase">{statusVal}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* EXPANDED FIELDS (Sliders + Pain index) when Completed status is active */}
            {statusSesi === 'Completed' && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className="space-y-4 p-4.5 bg-neutral-50 border border-neutral-150 rounded-2xl"
              >
                <div className="flex items-center space-x-2 text-neutral-850 border-b border-neutral-200 pb-2 mb-2">
                  <Activity className="w-4 h-4 text-emerald-600" />
                  <span className="font-extrabold text-xs uppercase tracking-wider">Parameter Selesai Latihan (Completed Metrics)</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {/* Energi Member Slider */}
                  <div>
                    <div className="flex justify-between items-center text-xs mb-1.5">
                      <span className="font-bold text-neutral-600">Energi Member (1-5)</span>
                      <span className="font-mono font-black text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-md leading-none text-[10px]">{energiMember} / 5</span>
                    </div>
                    <input
                      type="range"
                      min="1"
                      max="5"
                      value={energiMember}
                      onChange={(e) => setEnergiMember(Number(e.target.value))}
                      className="w-full accent-emerald-500 cursor-pointer h-2 bg-neutral-250 rounded-lg appearance-none"
                    />
                    <div className="flex justify-between text-[10px] font-bold text-neutral-400 px-0.5 mt-1">
                      <span>Lemas</span>
                      <span>Sangat Bertenaga</span>
                    </div>
                  </div>

                  {/* Performa Slider */}
                  <div>
                    <div className="flex justify-between items-center text-xs mb-1.5">
                      <span className="font-bold text-neutral-600">Performa Latihan (1-5)</span>
                      <span className="font-mono font-black text-sky-700 bg-sky-100 px-2 py-0.5 rounded-md leading-none text-[10px]">{performa} / 5</span>
                    </div>
                    <input
                      type="range"
                      min="1"
                      max="5"
                      value={performa}
                      onChange={(e) => setPerforma(Number(e.target.value))}
                      className="w-full accent-sky-500 cursor-pointer h-2 bg-neutral-250 rounded-lg appearance-none"
                    />
                    <div className="flex justify-between text-[10px] font-bold text-neutral-400 px-0.5 mt-1">
                      <span>Kurang</span>
                      <span>Luar Biasa</span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                  {/* Keluhan Nyeri Dropdown */}
                  <div>
                    <label className="block text-xs font-bold text-neutral-500 uppercase tracking-wider mb-1.5">Keluhan Nyeri / Sendi</label>
                    <select
                      value={keluhanNyeri}
                      onChange={(e) => setKeluhanNyeri(e.target.value)}
                      className="w-full bg-white border border-neutral-250 text-neutral-800 text-xs h-10 px-2.5 rounded-xl focus:ring-1 focus:ring-emerald-400"
                    >
                      <option value="Tidak ada">🟢 Tidak ada (Aman)</option>
                      <option value="Ringan">🟡 Ringan (Dapat ditoleransi)</option>
                      <option value="Sedang">🟠 Sedang (Butuh modifikasi)</option>
                      <option value="Berat">🔴 Berat (Stop gerak)</option>
                    </select>
                  </div>

                  {/* Area Keluhan Nyeri */}
                  <div>
                    <label className="block text-xs font-bold text-neutral-500 uppercase tracking-wider mb-1.5">Area Keluhan Nyeri</label>
                    <input
                      type="text"
                      placeholder="Contoh: Lutut kanan / Bahu kiri depan"
                      value={areaNyeri}
                      onChange={(e) => setAreaNyeri(e.target.value)}
                      className="w-full bg-white border border-neutral-250 text-neutral-850 text-xs h-10 px-3 rounded-xl focus:ring-1 focus:ring-emerald-400 font-semibold"
                    />
                  </div>
                </div>
              </motion.div>
            )}

            {/* Trainer Notes */}
            <div>
              <label className="block text-xs font-bold text-neutral-500 uppercase tracking-wider mb-1.5">Catatan Evaluasi Trainer (Trainer Notes)</label>
              <textarea
                id="session-form-notes"
                rows={3}
                placeholder="Tulis asupan teknik, evaluasi RPE, nutrisi klien, dsb."
                value={catatanTrainer}
                onChange={(e) => setCatatanTrainer(e.target.value)}
                className="w-full bg-neutral-55 border border-neutral-250 text-neutral-850 text-sm p-3 rounded-xl focus:ring-2 focus:ring-emerald-400 focus:bg-white font-medium leading-relaxed"
              />
            </div>

            {/* Form actions */}
            <div className="flex justify-end pt-3 border-t border-neutral-100 gap-2">
              <button
                id="cancel-create-session-btn"
                type="button"
                onClick={() => setShowAddForm(false)}
                className="px-4.5 py-2.5 text-xs font-bold text-neutral-500 hover:text-neutral-800 bg-neutral-100 rounded-xl transition-colors cursor-pointer"
              >
                Batal
              </button>
              <button
                id="submit-create-session-btn"
                type="submit"
                className="bg-emerald-500 hover:bg-emerald-600 text-neutral-950 px-5 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer shadow-sm shadow-emerald-500/10 active:scale-98"
              >
                Simpan & Daftarkan Sesi Latihan
              </button>
            </div>

          </form>
        </motion.div>
      )}

      {/* FILTER BUTTONS & TEXT SEARCH */}
      <div className="bg-white rounded-2xl border border-neutral-200 p-4 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          
          {/* Status buttons filter */}
          <div className="flex overflow-x-auto gap-1 pb-1 md:pb-0 select-none">
            {(['semua', 'Planned', 'Completed', 'Cancelled', 'No Show'] as const).map((st) => {
              const isActive = statusFilter === st;
              return (
                <button
                  key={st}
                  id={`session-filter-${st}`}
                  onClick={() => setStatusFilter(st)}
                  className={`px-3.5 py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer shrink-0 border ${
                    isActive
                      ? 'bg-neutral-900 border-neutral-950 text-white font-extrabold shadow-xs'
                      : 'bg-neutral-50 border-neutral-200 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-850'
                  }`}
                >
                  {st === 'semua' ? 'Semua Sesi' : st}
                </button>
              );
            })}
          </div>

          {/* Member Name Search bar */}
          <div className="relative w-full md:w-80">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-neutral-400">
              <Search className="w-4 h-4" />
            </span>
            <input
              id="session-search-input"
              type="text"
              placeholder="Cari nama member..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-neutral-50 text-neutral-800 placeholder-neutral-400 pl-10 pr-4 py-2 rounded-xl border border-neutral-200 text-xs focus:outline-hidden focus:ring-2 focus:ring-emerald-400 focus:bg-white font-semibold"
            />
          </div>

        </div>
      </div>

      {/* SESSIONS DISPLAY GRID (MOBILE FRIENDLY CARDS) */}
      {sessions.length === 0 ? (
        <div className="bg-white border border-dashed border-neutral-300 rounded-3xl p-10 md:p-16 text-center max-w-xl mx-auto my-6 shadow-xs flex flex-col items-center animate-pulse">
          <div className="w-16 h-16 bg-emerald-50 border border-emerald-100 rounded-2xl flex items-center justify-center text-emerald-600 mx-auto mb-5">
            <Calendar className="w-8 h-8 stroke-[2]" />
          </div>
          <h3 className="text-xl font-bold text-neutral-900">Belum Ada Sesi Latihan</h3>
          <p className="text-neutral-500 text-sm mt-2 max-w-sm mx-auto leading-relaxed">
            Belum ada histori sesi latihan gym yang tercatat. Untuk memulai, ketuk tombol di atas untuk menjadwalkan atau mencatat log latihan perdana klien Anda.
          </p>
          <button
            id="create-first-session-btn"
            onClick={() => setShowAddForm(true)}
            className="mt-6 bg-emerald-500 hover:bg-emerald-600 text-neutral-950 font-black px-6 py-3.5 rounded-xl text-sm transition-all cursor-pointer shadow-sm flex items-center space-x-2 active:scale-98"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Jadwalkan Sesi Pertama</span>
          </button>
        </div>
      ) : filteredSessions.length === 0 ? (
        <div className="bg-white border border-dashed border-neutral-200 rounded-3xl p-12 text-center max-w-xl mx-auto my-4 shadow-xs">
          <div className="w-16 h-16 bg-neutral-50 border border-neutral-100 rounded-2xl flex items-center justify-center text-neutral-400 mx-auto mb-4">
            <Calendar className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-neutral-800">Sesi Latihan Kosong</h3>
          <p className="text-neutral-405 text-sm mt-1 max-w-xs mx-auto">
            Belum ada log/jadwal sesi latihan gym yang cocok dengan kriteria filter saat ini.
          </p>
          {(searchTerm || statusFilter !== 'semua') && (
            <button
              id="clear-session-filters-btn"
              onClick={() => { setSearchTerm(''); setStatusFilter('semua'); }}
              className="mt-4 bg-neutral-900 hover:bg-neutral-850 text-white font-bold px-4.5 py-2.5 rounded-xl text-xs cursor-pointer transition-all active:scale-98"
            >
              Setel Ulang Filter
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredSessions.map((session) => {
            const member = members.find((m) => m.id === session.memberId);
            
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
                className="bg-white rounded-2.5xl border border-neutral-200/90 hover:border-emerald-400 shadow-xs hover:shadow-md transition-all cursor-pointer overflow-hidden flex flex-col h-full group"
              >
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[10px] uppercase font-mono font-bold text-neutral-400 bg-neutral-100 px-2 py-0.5 rounded-md">
                        Sesi ke-{session.sesiKe}
                      </span>
                      <h4 className="font-extrabold text-neutral-900 text-base md:text-lg tracking-tight group-hover:text-emerald-700 transition-colors mt-2 leading-snug">
                        {member?.nama || 'Unknown'}
                      </h4>
                    </div>
                    
                    <span className={`text-[9px] font-bold font-mono tracking-wider px-2 py-0.5 rounded-full border shrink-0 ${bgClass}`}>
                      {statusLabel}
                    </span>
                  </div>

                  {/* Sesi details */}
                  <div className="space-y-2 text-xs text-neutral-600">
                    <p className="flex items-center text-neutral-500 font-medium">
                      <Clock className="w-3.5 h-3.5 mr-2 shrink-0" />
                      <span>{session.tanggalSesi} • ⏱️ {session.durasi} Menit</span>
                    </p>
                    <p className="flex items-start bg-neutral-50 p-2.5 rounded-xl border border-neutral-150">
                      <Flame className="w-3.5 h-3.5 text-neutral-400 mr-2 shrink-0 mt-0.5" />
                      <span className="font-medium">Fokus: <strong className="text-neutral-900 font-bold">{session.fokusSesi}</strong></span>
                    </p>
                    {session.catatanTrainer && (
                      <p className="text-xs text-neutral-500 line-clamp-2 leading-relaxed bg-amber-50/20 border border-dashed border-amber-200 p-2.5 rounded-xl">
                        {session.catatanTrainer}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-neutral-400 pt-2 border-t border-neutral-100">
                    <span>🏋️ {session.workoutLogs ? session.workoutLogs.length : 0} Gerak Latihan</span>
                    {session.keluhanNyeri && session.keluhanNyeri !== 'Tidak ada' && (
                      <span className="text-[10px] text-rose-600 bg-rose-50 border border-rose-100 px-1.5 py-0.5 rounded-md font-bold">
                        ⚠️ Nyeri: {session.keluhanNyeri}
                      </span>
                    )}
                  </div>
                </div>

                {/* Card footer details */}
                <div className="bg-neutral-50 px-5 py-3.5 border-t border-neutral-100 flex items-center justify-between text-xs font-semibold text-neutral-500 group-hover:bg-neutral-100/40 transition-colors">
                  <div className="flex space-x-1">
                    {session.energiMember > 0 && (
                      <span className="bg-emerald-50 border border-emerald-100 text-emerald-700 px-1.5 py-0.5 rounded text-[9px] font-bold font-mono">
                        Energy: {session.energiMember}/5
                      </span>
                    )}
                    {session.performa > 0 && (
                      <span className="bg-sky-50 border border-sky-100 text-sky-700 px-1.5 py-0.5 rounded text-[9px] font-bold font-mono">
                        Perf: {session.performa}/5
                      </span>
                    )}
                  </div>
                  <span className="text-emerald-600 group-hover:translate-x-1 transition-transform flex items-center font-bold">
                    <span>Buka Log</span>
                    <ChevronRight className="w-4 h-4 ml-0.5 stroke-[2]" />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

    </motion.div>
  );
}
