import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Settings, 
  User, 
  Trash2, 
  RefreshCw, 
  ShieldCheck, 
  Check, 
  FileText,
  Dumbbell
} from 'lucide-react';

interface SettingsViewProps {
  trainer: { name: string; gymName: string; bio: string };
  onUpdateTrainer: (trainer: { name: string; gymName: string; bio: string }) => void;
  onResetData: () => void;
  onClearAllData: () => void;
  onLogout: () => void;
}

export default function SettingsView({ 
  trainer, 
  onUpdateTrainer, 
  onResetData, 
  onClearAllData,
  onLogout
}: SettingsViewProps) {
  
  const [name, setName] = useState(trainer.name);
  const [gymName, setGymName] = useState(trainer.gymName);
  const [bio, setBio] = useState(trainer.bio);
  const [isSaved, setIsSaved] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateTrainer({ name, gymName, bio });
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000); // 2s save alert
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6 max-w-2xl mx-auto"
    >
      <div>
        <h2 className="text-2.5xl font-extrabold tracking-tight text-neutral-900">Pengaturan</h2>
        <p className="text-xs text-neutral-500">Edit profil kepelatihan gym Anda atau reset simulasi database lokal.</p>
      </div>

      {/* Profile Form card */}
      <div className="bg-white rounded-2.5xl border border-neutral-200 p-6 shadow-xs">
        <div className="flex items-center space-x-2.5 border-b border-neutral-100 pb-3 mb-4">
          <User className="w-5 h-5 text-emerald-600" />
          <h3 className="font-extrabold text-neutral-900 text-base">Profil Keanggotaan Personal Trainer</h3>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-neutral-500 uppercase tracking-wider mb-1.5">Nama Trainer / Coach <span className="text-red-500">*</span></label>
            <input
              id="settings-trainer-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-neutral-50 text-neutral-800 p-3 rounded-xl border border-neutral-200 text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-400 focus:bg-white font-semibold"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-neutral-500 uppercase tracking-wider mb-1.5">Nama Gimnasium Utama <span className="text-red-500">*</span></label>
            <input
              id="settings-gym-name"
              type="text"
              required
              value={gymName}
              onChange={(e) => setGymName(e.target.value)}
              className="w-full bg-neutral-50 text-neutral-800 p-3 rounded-xl border border-neutral-200 text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-400 focus:bg-white font-semibold"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-neutral-500 uppercase tracking-wider mb-1.5 font-sans">Kualifikasi Sertifikasi / Bio Singkat</label>
            <textarea
              id="settings-trainer-bio"
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full bg-neutral-50 text-neutral-800 p-3 rounded-xl border border-neutral-200 text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-400 focus:bg-white"
              placeholder="Contoh: Certified Sports Nutritionist, Rehab Specialist."
            ></textarea>
          </div>

          <div className="flex justify-between items-center pt-3 border-t border-neutral-100">
            {isSaved ? (
              <span className="flex items-center text-xs font-bold text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-100">
                <Check className="w-4 h-4 mr-1 stroke-[2.5]" />
                Perubahan tersimpan!
              </span>
            ) : (
              <div />
            )}

            <button
              id="settings-save-profile-btn"
              type="submit"
              className="bg-neutral-900 hover:bg-neutral-800 text-white font-bold py-2.5 px-6 rounded-xl transition-all text-xs cursor-pointer active:scale-98"
            >
              Simpan Profil
            </button>
          </div>
        </form>
      </div>

      {/* Simulator Actions card */}
      <div className="bg-white rounded-2.5xl border border-neutral-200 p-6 shadow-xs space-y-4">
        
        <div className="flex items-center space-x-2.5 border-b border-neutral-100 pb-3">
          <Settings className="w-5 h-5 text-amber-600" />
          <h3 className="font-extrabold text-neutral-900 text-base">Kontrol Simulasi & Uji Empty State</h3>
        </div>

        <p className="text-xs text-neutral-550 leading-relaxed">
          Gunakan tombol di bawah untuk mengetes skenario aplikasi dengan data penuh (mock data default) atau menghapus semua data untuk mengamati modul <strong>Empty States</strong> aplikasi:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          
          {/* RESET DATA BUTTON */}
          <button
            id="settings-reset-mock-btn"
            onClick={() => {
              if (confirm('Apakah Anda ingin memuat ulang 4 member default dan log latihan sesi ke database simulasi? Perubahan kustom Anda akan tertimpa.')) {
                onResetData();
                alert('Database simulasi berhasil di-reset dengan 4 member default!');
              }
            }}
            className="flex items-center justify-between p-4 bg-sky-50 border border-sky-200 hover:bg-sky-100 text-sky-800 rounded-xl transition-all cursor-pointer group font-bold text-xs"
          >
            <div className="flex items-center space-x-2.5">
              <RefreshCw className="w-4 h-4 text-sky-600 group-hover:rotate-180 transition-transform duration-500" />
              <span>Muat Ulang Default Mock Data</span>
            </div>
          </button>

          {/* CLEAR ALL DATA BUTTON (FOR EMPTY STATES) */}
          <button
            id="settings-clear-all-btn"
            onClick={() => {
              if (confirm('UJI EMPTY STATE: Anda yakin ingin menghapus semua member dan sesi harian? Ini berguna untuk mengulas tampilan "Belum ada data" aplikasi.')) {
                onClearAllData();
                alert('Semua data member dan sesi dihapus! Silakan ulas dashboard dan halaman utama.');
              }
            }}
            className="flex items-center justify-between p-4 bg-red-50 border border-red-200 hover:bg-red-100 text-red-800 rounded-xl transition-all cursor-pointer group font-bold text-xs"
          >
            <div className="flex items-center space-x-2.5">
              <Trash2 className="w-4 h-4 text-red-600" />
              <span>Hapus Semua (Uji Empty State)</span>
            </div>
          </button>

        </div>
        
        <div className="pt-2">
          <span className="text-[10px] text-neutral-400 block bg-neutral-50 p-2.5 rounded-lg border border-neutral-100 font-mono">
            💡 Tips Empty State: Setelah mengklik &ldquo;Hapus Semua&rdquo;, buka menu <strong>Dashboard</strong>, <strong>Members</strong>, atau <strong>Sesi Latihan</strong> untuk melihat layout ramah pengguna saat data kosong.
          </span>
        </div>

      </div>

      {/* Logout/Exit app button */}
      <button
        id="settings-logout-btn"
        onClick={onLogout}
        className="w-full py-3.5 bg-red-50 border border-red-200 hover:bg-red-100 text-red-700 hover:text-red-800 font-bold rounded-xl transition-all text-sm cursor-pointer text-center block"
      >
        Keluar Akun Trainer
      </button>

    </motion.div>
  );
}
