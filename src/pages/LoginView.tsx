import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Dumbbell, ShieldAlert, LogIn } from 'lucide-react';
import { API_BASE_URL } from '../services/api';

interface LoginViewProps {
  onLogin: (trainerName: string, gymName: string) => void;
}

export default function LoginView({ onLogin }: LoginViewProps) {

  const showDemoCredentials =
    import.meta.env.DEV && import.meta.env.VITE_SHOW_DEMO_CREDENTIALS === 'true';

  const [username, setUsername] = useState(showDemoCredentials ? 'trainer' : '');
  const [password, setPassword] = useState(showDemoCredentials ? 'password123' : '');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const resp = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim(), password }),
      });

      if (!resp.ok) {
        const txt = await resp.text();
        let body: any = txt;
        try { body = JSON.parse(txt); } catch {}
        setError(body?.error || 'Login gagal. Periksa username dan password.');
        setIsLoading(false);
        return;
      }

      const data = await resp.json();
      const token = data.token;
      const user = data.user;
      if (token) {
        try { localStorage.setItem('auth_token', token); } catch {}
      }

      setIsLoading(false);
      onLogin(user.displayName || user.username, 'Gold Standard Gym & Athletics');
    } catch (err: any) {
      setIsLoading(false);
      setError(err?.message || 'Login gagal.');
    }
  };

  return (
    <div className="min-h-screen bg-neutral-950 flex flex-col items-center justify-center p-4 text-white font-sans relative overflow-hidden">
      
      {/* Decorative premium ambient lights */}
      <div className="absolute top-0 left-0 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none transform -translate-x-12 -translate-y-12" />
      <div className="absolute bottom-0 right-0 w-80 h-80 bg-sky-500/15 rounded-full blur-3xl pointer-events-none transform translate-x-12 translate-y-12" />

      {/* Main card panel */}
      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="w-full max-w-md bg-neutral-900 border border-neutral-800 rounded-3xl p-6 md:p-8 shadow-2xl relative z-10 space-y-6"
      >
        
        {/* Brand Logo & Name */}
        <div className="flex flex-col items-center text-center space-y-2">
          <div className="bg-emerald-500 text-neutral-950 p-3 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-500/20">
            <Dumbbell className="w-8 h-8 stroke-[2.5]" />
          </div>
          <div>
            <h1 className="text-2xl font-black tracking-tight text-white uppercase">Trainer AI</h1>
            <span className="text-[10px] text-neutral-400 font-mono tracking-widest font-bold">PERSONAL TRAINER ASSISTANT</span>
          </div>
          <p className="text-xs text-neutral-400 pt-1 leading-relaxed max-w-xs">
            Platform pencatatan latihan, asesmen biomekanik, dan analisis progres member berbasis AI.
          </p>
        </div>

        {/* Error notification */}
        {error && (
          <div className="p-3 bg-red-500/10 border border-red-500/35 text-red-400 text-xs font-semibold rounded-xl flex items-center space-x-2">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Forms elements */}
        <div className="flex justify-center mb-6">
          <img
            src="/branding/UkhtiFitLogin.png"
            alt="UkhtiFit"
            className="h-24 w-auto object-contain drop-shadow-[0_16px_32px_rgba(16,185,129,0.18)]"
          />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-1.5 font-mono">Username</label>
            <input
              id="login-username"
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full bg-neutral-800/85 border border-neutral-700 text-white p-3 rounded-xl text-xs focus:outline-hidden focus:ring-2 focus:ring-emerald-400 font-semibold"
              placeholder="Masukkan username"
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-1.5 font-mono">Kata Sandi (Password)</label>
            <input
              id="login-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-neutral-800/85 border border-neutral-700 text-white p-3 rounded-xl text-xs focus:outline-hidden focus:ring-2 focus:ring-emerald-400 font-mono"
              placeholder="••••••••"
            />
          </div>

          <div className="text-center pt-1 pb-1">
            <span className="text-[11px] text-neutral-400 leading-normal block">
              Masuk menggunakan akun trainer yang diberikan admin
            </span>
          </div>

          <button
            id="login-submit-btn"
            type="submit"
            disabled={isLoading}
            className="w-full bg-emerald-500 hover:bg-emerald-400 text-neutral-950 font-black py-3 rounded-xl text-xs transition-all flex items-center justify-center space-x-2 shadow-lg hover:shadow-emerald-500/15 cursor-pointer disabled:opacity-50"
          >
            {isLoading ? (
              <span className="w-4 h-4 border-2 border-neutral-950 border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <LogIn className="w-4 h-4 stroke-[2.5]" />
                <span>Masuk</span>
              </>
            )}
          </button>
        </form>

        {/* Demo credentials tip */}
        {showDemoCredentials && (
        <div className="bg-neutral-950 p-3 rounded-xl border border-neutral-800 text-center text-[10px]">
          <span className="text-neutral-500 font-mono">Akses Demo Trainer:</span>
          <span className="block text-emerald-400 font-bold font-mono mt-0.5">username: trainer | password: password123</span>
        </div>
        )}

      </motion.div>

      {/* Footer Branding credits */}
      <span className="text-[10px] text-neutral-600 mt-6 font-mono text-center select-none leading-relaxed">
        Trainer AI Assistant Pro • Sistem pencatatan latihan dan analisis progres
      </span>
      
    </div>
  );
}
