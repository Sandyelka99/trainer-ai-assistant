import React, { useState, useMemo, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Plus, 
  Search, 
  Phone, 
  ChevronRight, 
  UserRound, 
  Sparkles,
  SlidersHorizontal,
  X,
  Target
} from 'lucide-react';
import { Member } from '../types';
import * as memberService from '../services/memberService';

interface MemberListViewProps {
  members: Member[];
  onNavigate: (view: string, params?: any) => void;
  onDeleteMember?: (id: string) => void;
}

export default function MemberListView({ members, onNavigate }: MemberListViewProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('semua');
  const [levelFilter, setLevelFilter] = useState<string>('semua');
  const [genderFilter, setGenderFilter] = useState<string>('semua');
  const [showFilters, setShowFilters] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [remoteMembers, setRemoteMembers] = useState<Member[]>([]);

  // Normalize backend member to UI shape (legacy keys)
  const normalize = (m: any): Member => {
    return {
      id: m.id,
      nama: m.name || m.nama || '',
      whatsapp: m.phone || m.whatsapp || '',
      usia: m.age || m.usia || 0,
      gender: m.gender || m.gender || 'Laki-laki',
      tinggiBadan: m.heightCm || m.tinggiBadan || 0,
      beratBadan: m.startingWeightKg || m.beratBadan || 0,
      goalUtama: m.mainGoal || m.goalUtama || '',
      targetSpesifik: m.specificTarget || m.targetSpesifik || '',
      levelLatihan: m.trainingLevel || m.levelLatihan || 'Pemula',
      statusMember: m.status === 'active' || m.status === 'Aktif' ? 'Aktif' : (m.status === 'trial' ? 'Trial' : (m.status === 'inactive' || m.status === 'Nonaktif' ? 'Nonaktif' : m.status || 'Aktif')),
      tanggalMulai: m.startDate || m.tanggalMulai || '',
      assessment: m.assessment,
      aiProfiling: m.aiProfiling,
      progressRecords: m.progressRecords,
      aiProgressAnalysis: m.aiProgressAnalysis,
    } as Member;
  };

  const loadMembers = async () => {
    setLoading(true); setError(null);
    try {
      const filters: any = {};
      if (searchTerm) filters.search = searchTerm;
      if (statusFilter && statusFilter !== 'semua') filters.status = statusFilter;
      const list = await memberService.fetchMembers(filters);
      setRemoteMembers(list.map(normalize));
    } catch (err: any) {
      setError(err?.message || 'Gagal memuat data member.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMembers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Clear all filters
  const resetFilters = () => {
    setSearchTerm('');
    setStatusFilter('semua');
    setLevelFilter('semua');
    setGenderFilter('semua');
  };

  // Filtered members list based on remoteMembers
  const filteredMembers = useMemo(() => {
    return remoteMembers.filter((member) => {
      const matchesSearch = member.nama.toLowerCase().includes(searchTerm.toLowerCase()) || 
                            member.whatsapp.includes(searchTerm);

      const normalizedStatus = ((): string => {
        const s = String(member.statusMember || '').toLowerCase();
        if (s === 'aktif' || s === 'active') return 'active';
        if (s === 'nonaktif' || s === 'inactive') return 'inactive';
        if (s === 'trial' || s === 'trial') return 'trial';
        return s;
      })();

      const matchesStatus = statusFilter === 'semua' || normalizedStatus === statusFilter;
      const matchesLevel = levelFilter === 'semua' || member.levelLatihan === levelFilter;
      const matchesGender = genderFilter === 'semua' || member.gender === genderFilter;

      return matchesSearch && matchesStatus && matchesLevel && matchesGender;
    });
  }, [remoteMembers, searchTerm, statusFilter, levelFilter, genderFilter]);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className="space-y-6"
    >
      {/* Header and Add Action */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2.5xl font-extrabold tracking-tight text-neutral-900">Kelola Member Gym</h2>
          <p className="text-xs text-neutral-500">Pendaftaran, data fisik, assessment awal, dan diagnosis AI.</p>
        </div>
        <button
          id="add-member-top-btn"
          onClick={() => onNavigate('member-add')}
          className="flex items-center justify-center space-x-2 bg-emerald-500 hover:bg-emerald-600 text-neutral-950 font-bold px-4 py-3 rounded-xl transition-all cursor-pointer shadow-sm md:w-auto active:scale-98"
        >
          <Plus className="w-5 h-5 stroke-[2.5]" />
          <span>Tambah Member</span>
        </button>
      </div>

      {/* Control Bars: Search & Filter Toggles */}
      <div className="bg-white rounded-2xl border border-neutral-200/80 p-4 shadow-xs">
        <div className="flex flex-col md:flex-row gap-3">
          {/* Search Inputs */}
          <div className="relative flex-1">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-neutral-400">
              <Search className="w-5 h-5" />
            </span>
            <input
              id="member-search-input"
              type="text"
              placeholder="Cari nama member atau nomor WhatsApp..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-neutral-50 text-neutral-800 placeholder-neutral-400 pl-10 pr-4 py-2.5 rounded-xl border border-neutral-200 text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-400 focus:bg-white transition-all font-medium"
            />
          </div>

          {/* Buttons and Filter togglers */}
          <div className="flex gap-2">
            <button
              id="toggle-filters-btn"
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl border text-sm font-semibold transition-all cursor-pointer ${
                showFilters || statusFilter !== 'semua' || levelFilter !== 'semua' || genderFilter !== 'semua'
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
                  : 'border-neutral-200 hover:bg-neutral-50 text-neutral-700'
              }`}
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>Filter</span>
            </button>
            
            {(searchTerm || statusFilter !== 'semua' || levelFilter !== 'semua' || genderFilter !== 'semua') && (
              <button
                id="reset-filters-btn"
                onClick={resetFilters}
                className="flex items-center space-x-1.5 px-3 py-2.5 text-neutral-500 hover:text-neutral-950 text-xs font-bold cursor-pointer hover:bg-neutral-100 rounded-xl transition-all"
              >
                <X className="w-4 h-4" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>

        {/* Extended Filter Drawers/Fields */}
        {showFilters && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 mt-4 border-t border-neutral-100"
          >
            {/* Status Filter */}
            <div>
              <label className="block text-xs font-bold text-neutral-500 uppercase tracking-wider mb-1.5">Status Keanggotaan</label>
              <select
                id="filter-status-select"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full bg-neutral-50 border border-neutral-200 text-neutral-800 text-sm py-2 px-3 rounded-xl focus:ring-2 focus:ring-emerald-400 focus:outline-hidden font-medium"
              >
                <option value="semua">Semua Status</option>
                <option value="Aktif">Hanya Aktif</option>
                <option value="Nonaktif">Hanya Nonaktif</option>
                <option value="Trial">Hanya Trial</option>
              </select>
            </div>

            {/* Level Filter */}
            <div>
              <label className="block text-xs font-bold text-neutral-500 uppercase tracking-wider mb-1.5">Tingkat Kemahiran</label>
              <select
                id="filter-level-select"
                value={levelFilter}
                onChange={(e) => setLevelFilter(e.target.value)}
                className="w-full bg-neutral-50 border border-neutral-200 text-neutral-800 text-sm py-2 px-3 rounded-xl focus:ring-2 focus:ring-emerald-400 focus:outline-hidden font-medium"
              >
                <option value="semua">Semua Level</option>
                <option value="Pemula">Pemula (Beginner)</option>
                <option value="Menengah">Menengah (Intermediate)</option>
                <option value="Mahir">Mahir (Advanced)</option>
              </select>
            </div>

            {/* Gender Filter */}
            <div>
              <label className="block text-xs font-bold text-neutral-500 uppercase tracking-wider mb-1.5">Gender</label>
              <select
                id="filter-gender-select"
                value={genderFilter}
                onChange={(e) => setGenderFilter(e.target.value)}
                className="w-full bg-neutral-50 border border-neutral-200 text-neutral-800 text-sm py-2 px-3 rounded-xl focus:ring-2 focus:ring-emerald-400 focus:outline-hidden font-medium"
              >
                <option value="semua">Semua Gender</option>
                <option value="Laki-laki">Laki-laki</option>
                <option value="Perempuan">Perempuan</option>
              </select>
            </div>
          </motion.div>
        )}
      </div>

      {/* Grid of Members Cards */}
      {loading ? (
        <div className="text-center py-12">
          <div className="inline-flex items-center space-x-3">
            <div className="w-4 h-4 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
            <span className="text-sm text-neutral-500">Memuat member...</span>
          </div>
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-center text-red-600">
          <div className="font-bold">Gagal memuat member</div>
          <div className="text-sm mt-2">{error}</div>
        </div>
      ) : remoteMembers.length === 0 ? (
        <div className="bg-white border border-dashed border-neutral-200 rounded-3xl p-10 md:p-16 text-center max-w-xl mx-auto my-6 shadow-xs flex flex-col items-center">
          <div className="w-16 h-16 bg-emerald-50 border border-emerald-100 rounded-2xl flex items-center justify-center text-emerald-600 mx-auto mb-5">
            <UserRound className="w-8 h-8 stroke-[2]" />
          </div>
          <h3 className="text-xl font-bold text-neutral-900">Belum Ada Member Terdaftar</h3>
          <p className="text-neutral-500 text-sm mt-2 max-w-sm mx-auto leading-relaxed">
            Database member kosong. Daftarkan klien / member personal training pertama Anda untuk mengisi jadwal latihan dan assessment biomekanik AI harian.
          </p>
          <button
            id="register-first-member-btn"
            onClick={() => onNavigate('member-add')}
            className="mt-6 bg-emerald-500 hover:bg-emerald-600 text-neutral-950 font-extrabold px-6 py-3 rounded-xl text-sm transition-all cursor-pointer shadow-sm flex items-center space-x-2 active:scale-98"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Tambah Member Pertama</span>
          </button>
        </div>
      ) : filteredMembers.length === 0 ? (
        <div className="bg-white border border-dashed border-neutral-200 rounded-3xl p-12 text-center max-w-xl mx-auto my-4 shadow-xs">
          <div className="w-16 h-16 bg-neutral-50 border border-neutral-100 rounded-2xl flex items-center justify-center text-neutral-400 mx-auto mb-4">
            <UserRound className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-neutral-800">Tidak Ada Member Ditemukan</h3>
          <p className="text-neutral-400 text-sm mt-1 max-w-xs mx-auto">
            Gunakan kata kunci pencarian berbeda atau bersihkan saringan filter aktif.
          </p>
          <button
            id="empty-reset-filters-btn"
            onClick={resetFilters}
            className="mt-4 bg-neutral-900 hover:bg-neutral-850 text-white font-bold px-4 py-2.5 rounded-xl text-xs cursor-pointer transition-all active:scale-98"
          >
            Bersihkan Filter & Cari Ulang
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredMembers.map((member) => (
            <div
              key={member.id}
              onClick={() => onNavigate('member-detail', { memberId: member.id })}
              className="bg-white rounded-2xl border border-neutral-200/85 hover:border-emerald-300 shadow-xs hover:shadow-md transition-all cursor-pointer overflow-hidden group flex flex-col h-full"
            >
              {/* Header card info */}
              <div className="p-5 flex-1 space-y-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xs font-extrabold ${
                      member.gender === 'Laki-laki' ? 'bg-sky-50 text-sky-600' : 'bg-pink-50 text-pink-600'
                    }`}>
                      {member.gender === 'Laki-laki' ? 'L' : 'P'}
                    </div>
                    <div>
                      <h4 className="font-bold text-neutral-900 group-hover:text-emerald-700 transition-colors text-base md:text-lg">
                        {member.nama}
                      </h4>
                      <div className="flex items-center space-x-1.5 text-xs text-neutral-400 mt-0.5">
                        <span>{member.usia} thn</span>
                        <span>•</span>
                        <span>{member.tinggiBadan}cm / {member.beratBadan}kg</span>
                      </div>
                    </div>
                  </div>
                  <span className={`text-[10px] uppercase font-mono tracking-wider font-extrabold px-2.5 py-1 rounded-full ${
                    member.statusMember === 'Aktif' 
                      ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' 
                      : member.statusMember === 'Trial'
                        ? 'bg-amber-50 text-amber-600 border border-amber-100'
                        : 'bg-neutral-100 text-neutral-400 border border-neutral-100'
                  }`}>
                    {member.statusMember}
                  </span>
                </div>

                {/* Training metrics quick display */}
                <div className="space-y-2 pt-2 border-t border-neutral-100/60">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-neutral-500 font-medium">Goal Utama:</span>
                    <span className="font-semibold text-neutral-800 flex items-center space-x-1 select-none">
                      <Target className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                      <span>{member.goalUtama}</span>
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-neutral-500 font-medium">Level:</span>
                    <span className="font-mono px-2 py-0.5 rounded bg-neutral-100 text-neutral-700 font-bold">{member.levelLatihan}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-neutral-500 font-medium">Di-audit AI:</span>
                    {member.assessment ? (
                      <span className="text-emerald-600 font-bold flex items-center text-[11px] bg-emerald-50 px-2 py-0.5 rounded-md">
                        <Sparkles className="w-3 h-3 mr-1 shrink-0" />
                        Ready
                      </span>
                    ) : (
                      <span className="text-amber-600 font-bold flex items-center text-[10px] bg-amber-50 px-2 py-0.5 rounded-md">
                        Butuh Data
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Bottom utility banner inside member card */}
              <div className="bg-neutral-50 px-5 py-3 border-t border-neutral-100 flex items-center justify-between text-xs font-semibold text-neutral-500 group-hover:bg-neutral-100/40 transition-colors">
                <span className="flex items-center text-[11px] text-neutral-600 font-mono tracking-tight">
                  <Phone className="w-3.5 h-3.5 text-emerald-500 mr-1.5" />
                  {member.whatsapp}
                </span>

                <span className="text-emerald-600 group-hover:translate-x-1 transition-transform flex items-center">
                  Detail
                  <ChevronRight className="w-4 h-4 ml-0.5" />
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </motion.div>
  );
}
