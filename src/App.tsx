import React, { useState, useEffect } from 'react';
import { Member, Session, AssessmentAwal, AIProfilingResult, ProgressRecord, AIProgressAnalysis } from './types';
import { initialSessions } from './data/mockData';
import { generateMockAIProfiling } from './utils/aiGenerator';
import * as memberService from './services/memberService';

// Component views
import LayoutShell from './layouts/LayoutShell';
import LoginView from './pages/LoginView';
import DashboardView from './pages/DashboardView';
import MemberListView from './pages/MemberListView';
import MemberFormView from './pages/MemberFormView';
import AssessmentFormView from './pages/AssessmentFormView';
import MemberDetailView from './pages/MemberDetailView';
import SessionListView from './pages/SessionListView';
import SessionDetailView from './pages/SessionDetailView';
import ReportPreviewView from './pages/ReportPreviewView';
import ReportListView from './pages/ReportListView';
import SettingsView from './pages/SettingsView';
import { listMemberSessions } from './services/sessionService';
import { getTrainerProfile, updateTrainerProfile } from './services/trainerProfileService';
// BACKEND_TRAINER_PROFILE_MAPPER
function mapBackendTrainerProfile(profile: any, fallback: any) {
  if (!profile) {
    return fallback;
  }

  return {
    ...fallback,
    name: profile.trainerName || profile.name || fallback.name,
    gymName: profile.gymName || fallback.gymName,
    bio: profile.bio ?? fallback.bio ?? '',
  };
}
const TRAINER_PROFILE_STORAGE_KEY = 'trainer-ai-profile';

function loadStoredTrainerProfile<T extends Record<string, unknown>>(fallback: T): T {
  try {
    const raw = localStorage.getItem(TRAINER_PROFILE_STORAGE_KEY);

    if (!raw) {
      return fallback;
    }

    return {
      ...fallback,
      ...JSON.parse(raw),
    } as T;
  } catch (error) {
    console.error('Failed to load trainer profile:', error);
    return fallback;
  }
}

function saveStoredTrainerProfile(profile: unknown) {
  try {
    localStorage.setItem(TRAINER_PROFILE_STORAGE_KEY, JSON.stringify(profile));
  } catch (error) {
    console.error('Failed to save trainer profile:', error);
  }
}

// BACKEND_SESSION_MAPPING_HELPERS
function normalizeBackendSessionStatus(status: string | undefined) {
  const normalized = String(status || '').toLowerCase();

  if (normalized === 'completed') return 'Completed';
  if (normalized === 'cancelled') return 'Cancelled';
  if (normalized === 'no_show' || normalized === 'no show') return 'No Show';

  return 'Planned';
}

function toDateOnly(value: string | undefined) {
  if (!value) return new Date().toISOString().slice(0, 10);

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return String(value).slice(0, 10);
  }

  return date.toISOString().slice(0, 10);
}

function mapBackendWorkoutLogToFrontend(workout: any) {
  return {
    id: workout.id,
    exerciseName: workout.exerciseName,
    namaLatihan: workout.exerciseName,
    category: workout.category,
    kategori: workout.category,
    sets: workout.sets,
    reps: workout.reps,
    load: workout.load,
    beban: workout.load,
    loadUnit: workout.loadUnit,
    satuanBeban: workout.loadUnit,
    duration: workout.duration,
    durasi: workout.duration,
    rpe: workout.rpe,
    techniqueNotes: workout.techniqueNotes,
    catatanTeknik: workout.techniqueNotes,
    order: workout.order,
    createdAt: workout.createdAt,
    updatedAt: workout.updatedAt,
  };
}

function mapBackendSessionToFrontend(session: any) {
  return {
    id: session.id,
    memberId: session.memberId,
    tanggalSesi: toDateOnly(session.date),
    sesiKe: session.sessionNumber || 0,
    durasi: session.durationMinutes || 0,
    fokusSesi: session.focus || '',
    status: normalizeBackendSessionStatus(session.status),
    energiMember: session.energyLevel || 0,
    performa: session.performanceLevel || 0,
    keluhanNyeri: session.painLevel || 'Tidak ada',
    areaNyeri: session.painArea || '',
    catatanTrainer: session.trainerNotes || '',
    workoutLogs: Array.isArray(session.workoutLogs)
      ? session.workoutLogs.map(mapBackendWorkoutLogToFrontend)
      : [],
    reportStatus: 'Draft',
    backendSession: session,
  };
}

interface NavState {
  view: string;
  params: any;
}

export default function App() {
  // Login State
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [trainer, setTrainer] = useState(() => loadStoredTrainerProfile({
    name: 'Coach Adrian Wijaya',
    gymName: 'Gold Standard Gym & Athletics',
    bio: 'Certified Strength & Conditioning Specialist (CSCS) & Sports Biomechanics Specialist.'
  }));

  // BACKEND_TRAINER_PROFILE_SYNC
  useEffect(() => {
    let isMounted = true;

    async function loadTrainerProfileFromBackend() {
      try {
        const response = await getTrainerProfile();

        if (!isMounted) {
          return;
        }

        if (response.profile) {
          setTrainer((currentTrainer) =>
            mapBackendTrainerProfile(response.profile, currentTrainer)
          );
        }
      } catch (error) {
        console.error('Failed to load trainer profile from backend:', error);
      }
    }

    loadTrainerProfileFromBackend();

    return () => {
      isMounted = false;
    };
  }, []);

  async function handleUpdateTrainerProfile(nextTrainer: typeof trainer) {
    const optimisticTrainer = {
      ...trainer,
      ...nextTrainer,
    };

    setTrainer(optimisticTrainer);

    try {
      const response = await updateTrainerProfile({
        trainerName: optimisticTrainer.name,
        gymName: optimisticTrainer.gymName,
        bio: optimisticTrainer.bio || '',
      });

      if (response.profile) {
        setTrainer((currentTrainer) =>
          mapBackendTrainerProfile(response.profile, currentTrainer)
        );
      }
    } catch (error) {
      console.error('Failed to update trainer profile to backend:', error);
    }
  }


  


  // Database State (remote)
  const [members, setMembers] = useState<Member[]>([]);
  const [sessions, setSessions] = useState<Session[]>(initialSessions);

  // GLOBAL_BACKEND_SESSION_LOADER
  async function loadBackendSessionsForMembers(sourceMembers = members) {
    if (!Array.isArray(sourceMembers) || sourceMembers.length === 0) {
      setSessions([]);
      return;
    }

    try {
      const results = await Promise.all(
        sourceMembers.map(async (member: any) => {
          try {
            const response = await listMemberSessions(member.id);
            return response.sessions || [];
          } catch (error) {
            console.error('Failed to load sessions for member:', member.id, error);
            return [];
          }
        })
      );

      const mappedSessions = results
        .flat()
        .map(mapBackendSessionToFrontend)
        .sort((a: any, b: any) => {
          const dateA = new Date(a.tanggalSesi).getTime();
          const dateB = new Date(b.tanggalSesi).getTime();
          return dateB - dateA;
        });

      setSessions(mappedSessions as any);
    } catch (error) {
      console.error('Failed to load backend sessions:', error);
    }
  }

  useEffect(() => {
    if (members.length > 0) {
      loadBackendSessionsForMembers(members);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [members.length]);


  // Routing State
  const [activeView, setActiveView] = useState<string>('dashboard');
  const [navParams, setNavParams] = useState<any>(null);
  const [navStack, setNavStack] = useState<NavState[]>([{ view: 'dashboard', params: null }]);

  // Route Navigator Helper
  const navigateTo = (view: string, params: any = null) => {
    setActiveView(view);
    setNavParams(params);
    setNavStack((prev) => [...prev, { view, params }]);
  };

  // Back Button Navigation Helper
  const goBack = () => {
    if (navStack.length > 1) {
      const updatedStack = [...navStack];
      updatedStack.pop(); // remove current view
      const previous = updatedStack[updatedStack.length - 1];
      setActiveView(previous.view);
      setNavParams(previous.params);
      setNavStack(updatedStack);
    } else {
      setActiveView('dashboard');
      setNavParams(null);
      setNavStack([{ view: 'dashboard', params: null }]);
    }
  };

  // Authentication callbacks
  const handleLogin = (trainerName: string, gymName: string) => {
    setTrainer((prev) => ({
      ...prev,
      name: trainerName,
      gymName: gymName
    }));
    setIsLoggedIn(true);
    setActiveView('dashboard');
    setNavParams(null);
    setNavStack([{ view: 'dashboard', params: null }]);
    // load members after login
    loadMembers();
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setActiveView('login');
    setNavParams(null);
    setNavStack([{ view: 'dashboard', params: null }]);
    try { localStorage.removeItem('auth_token'); } catch {}
  };

  // Member CRUD actions
  const loadMembers = async () => {
    try {
      const list = await memberService.fetchMembers();
      // memberService returns backend shape normalized earlier in MemberListView; ensure mapping to UI shape here
      setMembers(list.map((m: any) => ({
        id: m.id,
        nama: m.name || m.nama || '',
        whatsapp: m.phone || m.whatsapp || '',
        usia: m.age || m.usia || 0,
        gender: m.gender || 'Laki-laki',
        tinggiBadan: m.heightCm || m.tinggiBadan || 0,
        beratBadan: m.startingWeightKg || m.beratBadan || 0,
        goalUtama: m.mainGoal || m.goalUtama || '',
        targetSpesifik: m.specificTarget || m.targetSpesifik || '',
        levelLatihan: m.trainingLevel || m.levelLatihan || 'Pemula',
        statusMember: m.status === 'active' ? 'Aktif' : (m.status === 'trial' ? 'Trial' : (m.status === 'inactive' ? 'Nonaktif' : m.status || 'Aktif')),
        tanggalMulai: m.startDate || m.tanggalMulai || '',
        assessment: m.assessment,
        aiProfiling: m.aiProfiling,
        progressRecords: m.progressRecords,
        aiProgressAnalysis: m.aiProgressAnalysis,
      })));
    } catch (err) {
      console.error('Load members failed', err);
    }
  };

  const handleSaveMember = async (memberData: Omit<Member, 'id'> & { id?: string }) => {
    try {
      if (memberData.id) {
        const updated = await memberService.updateMember(memberData.id, {
          name: memberData.nama,
          phone: memberData.whatsapp,
          age: memberData.usia,
          gender: memberData.gender,
          heightCm: memberData.tinggiBadan,
          startingWeightKg: memberData.beratBadan,
          mainGoal: memberData.goalUtama,
          specificTarget: memberData.targetSpesifik,
          trainingLevel: memberData.levelLatihan,
          status: memberData.statusMember === 'Aktif' ? 'active' : (memberData.statusMember === 'Trial' ? 'trial' : 'inactive'),
          startDate: memberData.tanggalMulai,
        });
        await loadMembers();
        navigateTo('member-detail', { memberId: updated.id });
      } else {
        const created = await memberService.createMember({
          name: memberData.nama,
          phone: memberData.whatsapp,
          age: memberData.usia,
          gender: memberData.gender,
          heightCm: memberData.tinggiBadan,
          startingWeightKg: memberData.beratBadan,
          mainGoal: memberData.goalUtama,
          specificTarget: memberData.targetSpesifik,
          trainingLevel: memberData.levelLatihan,
          status: memberData.statusMember === 'Aktif' ? 'active' : (memberData.statusMember === 'Trial' ? 'trial' : 'inactive'),
          startDate: memberData.tanggalMulai,
        });
        await loadMembers();
        navigateTo('member-detail', { memberId: created.id });
      }
    } catch (err) {
      console.error('Save member failed', err);
    }
  };

  // Physical Assessment initial record saving
  const handleSaveAssessment = (memberId: string, assessment: AssessmentAwal) => {
    setMembers((prev) =>
      prev.map((m) => {
        if (m.id === memberId) {
          // Compile physical assessment only (user triggers AI profiling manually via button in detail screen)
          return { ...m, assessment, aiProfiling: undefined };
        }
        return m;
      })
    );
    navigateTo('member-detail', { memberId });
  };

  // Dynamic AI Profile trigger
  const handleGenerateAIProfiling = (memberId: string) => {
    setMembers((prev) =>
      prev.map((m) => {
        if (m.id === memberId && m.assessment) {
          const aiProfiling = generateMockAIProfiling(m, m.assessment);
          return { ...m, aiProfiling };
        }
        return m;
      })
    );
  };

  // Visual manually-edited AI Profiling update
  const handleUpdateAIProfiling = (memberId: string, aiProfiling: AIProfilingResult) => {
    setMembers((prev) =>
      prev.map((m) => {
        if (m.id === memberId) {
          return { ...m, aiProfiling };
        }
        return m;
      })
    );
  };

  // Progress record trackers
  const handleSaveProgressRecord = (memberId: string, record: ProgressRecord) => {
    setMembers((prev) =>
      prev.map((m) => {
        if (m.id === memberId) {
          const records = m.progressRecords || [];
          const exists = records.some((r) => r.id === record.id);
          const updatedRecords = exists
            ? records.map((r) => (r.id === record.id ? record : r))
            : [...records, record].sort((a, b) => b.tanggalProgress.localeCompare(a.tanggalProgress));
          return { ...m, progressRecords: updatedRecords };
        }
        return m;
      })
    );
  };

  const handleDeleteProgressRecord = (memberId: string, recordId: string) => {
    setMembers((prev) =>
      prev.map((m) => {
        if (m.id === memberId) {
          const records = m.progressRecords || [];
          const updatedRecords = records.filter((r) => r.id !== recordId);
          return { ...m, progressRecords: updatedRecords };
        }
        return m;
      })
    );
  };

  const handleSaveAIProgressAnalysis = (memberId: string, analysis: AIProgressAnalysis) => {
    setMembers((prev) =>
      prev.map((m) => {
        if (m.id === memberId) {
          return { ...m, aiProgressAnalysis: analysis };
        }
        return m;
      })
    );
  };

  // Session trackers
  const handleAddSession = (sessionData: Omit<Session, 'id' | 'workoutLogs'>) => {
    const newSessionId = `s-${Date.now()}`;
    const newSession: Session = {
      ...sessionData,
      id: newSessionId,
      workoutLogs: []
    };
    setSessions((prev) => [...prev, newSession]);
    navigateTo('session-detail', { sessionId: newSessionId });
  };

  const handleUpdateSession = (updatedSession: Session) => {
    setSessions((prev) =>
      prev.map((s) => (s.id === updatedSession.id ? updatedSession : s))
    );
  };

  // Simulation Controls (Reset / Clear database for testing empty states)




  // Main login screening routing
  if (!isLoggedIn) {
    return <LoginView onLogin={handleLogin} />;
  }

  // Active Screen Selector Switch
  const renderActiveView = () => {
    switch (activeView) {
      case 'dashboard':
        return (
          <DashboardView
            members={members}
            sessions={sessions}
            onNavigate={navigateTo}
          />
        );

      case 'members':
        return (
          <MemberListView
            members={members}
            onNavigate={navigateTo}
          />
        );

      case 'member-add':
        return (
          <MemberFormView
            onSave={handleSaveMember}
            onBack={goBack}
          />
        );

      case 'member-edit': {
        const id = navParams?.memberId;
        const member = members.find((m) => m.id === id);
        return (
          <MemberFormView
            memberToEdit={member}
            onSave={handleSaveMember}
            onBack={goBack}
          />
        );
      }

      case 'member-detail': {
        const id = navParams?.memberId;
        const member = members.find((m) => m.id === id);
        if (!member) {
          return (
            <div className="text-center p-8 bg-white border rounded-xl">
              <p className="text-red-505 font-bold">Data member tidak ditemukan.</p>
              <button onClick={() => navigateTo('members')} className="mt-4 text-xs font-bold text-neutral-800">Kembali</button>
            </div>
          );
        }
        return (
          <MemberDetailView
            member={member}
            sessions={sessions}
            onNavigate={navigateTo}
            onGenerateAI={handleGenerateAIProfiling}
            onUpdateAI={(aiProf) => handleUpdateAIProfiling(member.id, aiProf)}
            onAddSessionForMember={(mId) => {
              // Redirect harian to Sesi list after pre-filling member with params
              navigateTo('sessions', { selectMemberId: mId });
            }}
            onSaveProgress={(rec) => handleSaveProgressRecord(member.id, rec)}
            onDeleteProgress={(recId) => handleDeleteProgressRecord(member.id, recId)}
            onSaveAIProgress={(analysis) => handleSaveAIProgressAnalysis(member.id, analysis)}
          />
        );
      }

      case 'assessment-add': {
        const id = navParams?.memberId;
        const member = members.find((m) => m.id === id);
        if (!member) {
          return (
            <div className="text-center p-8">
              <p className="text-red-500 font-bold">Member tidak valid harian.</p>
            </div>
          );
        }
        return (
          <AssessmentFormView
            member={member}
            onSave={(assess) => handleSaveAssessment(member.id, assess)}
            onBack={goBack}
          />
        );
      }

      case 'sessions':
        return (
          <SessionListView
            sessions={sessions}
            members={members}
            onNavigate={navigateTo}
            onAddSession={handleAddSession}
            navParams={navParams}
          />
        );

      case 'session-detail': {
        const id = navParams?.sessionId;
        const session = sessions.find((s) => s.id === id);
        if (!session) {
          return (
            <div className="text-center p-8">
              <p className="text-red-500 font-bold">Data sesi tidak ditemukan.</p>
              <button onClick={() => navigateTo('sessions')} className="mt-3 text-xs bg-neutral-900 px-3 py-1.5 text-white rounded-lg">Kembali</button>
            </div>
          );
        }
        const member = members.find((m) => m.id === session.memberId);
        return (
          <SessionDetailView
            session={session}
            member={member!}
            onNavigate={navigateTo}
            onUpdateSession={handleUpdateSession}
          />
        );
      }

      case 'report-preview': {
        const sId = navParams?.sessionId;
        const session = sessions.find((s) => s.id === sId);
        if (!session) return <p className="text-center">Sesi tidak valid</p>;
        const member = members.find((m) => m.id === session.memberId);
        return (
          <ReportPreviewView
            session={session}
            member={member!}
            trainer={trainer}
            onBack={goBack}
            onUpdateSession={handleUpdateSession}
          />
        );
      }

      case 'reports':
        return (
          <ReportListView
            sessions={sessions}
            members={members}
            onNavigate={navigateTo}
          />
        );

      case 'settings':
        return (
          <SettingsView
            trainer={trainer}
            onUpdateTrainer={handleUpdateTrainerProfile}
            onLogout={handleLogout}
          />
        );

      default:
        return <p className="text-center">Halaman tidak ditemukan.</p>;
    }
  };

  return (
    <LayoutShell
      activeView={activeView}
      onNavigate={navigateTo}
      trainer={trainer}
      onLogout={handleLogout}
    >
      {renderActiveView()}
    </LayoutShell>
  );
}
