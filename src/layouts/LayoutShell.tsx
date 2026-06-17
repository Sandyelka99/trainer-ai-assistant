import React, { useEffect, useState } from 'react';
import { 
  LayoutDashboard, 
  Users, 
  CalendarRange, 
  Settings, 
  LogOut,
  UserRound,
  Dumbbell,
  FileText
} from 'lucide-react';
import { getTrainerProfile } from '../services/trainerProfileService';

interface LayoutShellProps {
  children: React.ReactNode;
  activeView: string;
  onNavigate: (view: string, params?: any) => void;
  trainer: { name: string; gymName: string };
  onLogout: () => void;
}

export default function LayoutShell({ 
  children, 
  activeView, 
  onNavigate, 
  trainer,
  onLogout 
}: LayoutShellProps) {
  // LAYOUT_TRAINER_PROFILE_SYNC
  const [displayTrainer, setDisplayTrainer] = useState(trainer);

  useEffect(() => {
    let isMounted = true;

    async function loadTrainerProfile() {
      try {
        const response = await getTrainerProfile();

        if (!isMounted || !response.profile) return;

        setDisplayTrainer({
          name: response.profile.trainerName || trainer.name,
          gymName: response.profile.gymName || trainer.gymName,
        });
      } catch (error) {
        console.error('Failed to load trainer profile for layout:', error);
        setDisplayTrainer(trainer);
      }
    }

    loadTrainerProfile();

    return () => {
      isMounted = false;
    };
  }, [trainer]);
  
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'members', label: 'Member', icon: Users },
    { id: 'sessions', label: 'Sesi', icon: CalendarRange },
    { id: 'reports', label: 'Laporan', icon: FileText },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-800 flex flex-col md:flex-row font-sans">
      
      {/* Side Navigation - DESKTOP ONLY */}
      <aside className="hidden md:flex md:w-64 bg-neutral-900 text-white flex-col shrink-0 border-r border-neutral-800 shadow-xl">
        {/* Brand Header */}
        <div className="p-6 border-b border-neutral-800 flex items-center space-x-3">
          <div className="bg-emerald-500 p-2 rounded-xl text-neutral-950 flex items-center justify-center">
            <Dumbbell className="w-6 h-6 stroke-[2.5]" />
          </div>
          <div>
            <h1 className="font-bold text-lg tracking-tight leading-none text-white">Trainer AI</h1>
            <span className="text-xs text-neutral-400 font-mono">ASSISTANT PRO</span>
          </div>
        </div>

        {/* Trainer Profile Snippet */}
        <div className="p-4 mx-3 my-4 bg-neutral-800/40 border border-neutral-800 rounded-xl flex items-center space-x-3">
          <div className="w-10 h-10 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
            <UserRound className="w-5 h-5" />
          </div>
          <div className="overflow-hidden">
            <div className="text-sm font-semibold truncate text-neutral-200">{displayTrainer.name}</div>
            <div className="text-xs text-neutral-400 truncate font-mono">{displayTrainer.gymName}</div>
          </div>
        </div>

        {/* Nav Links */}
        <nav className="flex-1 px-3 space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id || 
              (item.id === 'members' && ['member-detail', 'member-add', 'member-edit', 'assessment-add'].includes(activeView)) ||
              (item.id === 'sessions' && ['session-detail'].includes(activeView)) ||
              (item.id === 'reports' && ['report-preview'].includes(activeView));
              
            return (
              <button
                key={item.id}
                id={`sidebar-nav-${item.id}`}
                onClick={() => onNavigate(item.id)}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                  isActive 
                    ? 'bg-emerald-500 text-neutral-950 shadow-md font-semibold' 
                    : 'text-neutral-400 hover:bg-neutral-800 hover:text-neutral-100'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Footer/Logout */}
        <div className="p-4 border-t border-neutral-800">
          <button
            id="sidebar-logout"
            onClick={onLogout}
            className="w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-sm font-medium text-red-400 hover:bg-red-500/15 hover:text-red-300 transition-colors cursor-pointer"
          >
            <LogOut className="w-5 h-5" />
            <span>Keluar Aplikasi</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 pb-20 md:pb-0 overflow-y-auto max-h-screen">
        {/* Header - Top bar for Mobile with branding */}
        <header className="bg-neutral-900 text-white p-4 flex items-center justify-between shadow-md md:hidden shrink-0">
          <div className="flex items-center space-x-2">
            <div className="bg-emerald-500 p-1.5 rounded-lg text-neutral-950 flex items-center justify-center">
              <Dumbbell className="w-5 h-5 stroke-[2.5]" />
            </div>
            <div>
              <span className="font-bold text-base tracking-tight text-white block">Trainer AI</span>
            </div>
          </div>
          
          <div className="flex items-center space-x-3 text-xs">
            <div className="text-right">
              <div className="font-semibold text-neutral-200 truncate max-w-[120px]">{displayTrainer.name}</div>
              <div className="text-[10px] text-neutral-400 font-mono">{displayTrainer.gymName}</div>
            </div>
            <button 
              id="mobile-header-logout"
              onClick={onLogout} 
              className="p-1 px-2 rounded-lg bg-neutral-800 text-red-400 active:bg-neutral-700"
            >
              Out
            </button>
          </div>
        </header>

        {/* Core Content Slot */}
        <div className="flex-1 w-full max-w-7xl mx-auto p-4 md:p-8">
          {children}
        </div>
      </main>

      {/* Bottom Tab Navigation - MOBILE ONLY */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-neutral-900 border-t border-neutral-800 flex justify-around items-center px-2 py-2 shadow-lg z-50">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id || 
            (item.id === 'members' && ['member-detail', 'member-add', 'member-edit', 'assessment-add'].includes(activeView)) ||
            (item.id === 'sessions' && ['session-detail'].includes(activeView)) ||
            (item.id === 'reports' && ['report-preview'].includes(activeView));
            
          return (
            <button
              key={item.id}
              id={`bottom-nav-${item.id}`}
              onClick={() => onNavigate(item.id)}
              className={`flex flex-col items-center space-y-1 py-1 px-3 rounded-xl transition-all cursor-pointer ${
                isActive 
                  ? 'text-emerald-400 transform scale-105' 
                  : 'text-neutral-400 active:text-neutral-200'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] font-medium leading-none">{item.label}</span>
            </button>
          );
        })}
      </nav>
      
    </div>
  );
}
