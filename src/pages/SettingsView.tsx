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
      {/* Mock/simulation controls removed from final UI. */}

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
