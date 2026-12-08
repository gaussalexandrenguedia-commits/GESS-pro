import React from 'react';
import {
  AlertCircle,
  BookOpen,
  Check,
  ChevronDown,
  Compass,
  FileSpreadsheet,
  FileText,
  Home,
  LayoutDashboard,
  LogOut,
  Moon,
  Play,
  Sparkles,
  Sun,
  Users,
  X,
} from 'lucide-react';
import { BrandLogo, RoleIcon } from './components/common/Badges';
import { SoutenancesTable } from './components/common/SoutenancesTable';
import { GuideModal, InteractiveGuide } from './components/guide/InteractiveGuide';
import { OnboardingWizardModal } from './components/guide/OnboardingTour';
import { PVModal } from './components/modals/PVModal';
import { StudentAITutor } from './components/tutor/StudentAITutor';
import { AdminView } from './components/views/AdminView';
import { DashboardView } from './components/views/DashboardView';
import { EncadreurView } from './components/views/EncadreurView';
import { ImportExportHubView } from './components/views/ImportExportHubView';
import { LoginScreen } from './components/views/LoginScreen';
import { StudentView } from './components/views/StudentView';
import { UsersManagerView } from './components/views/UsersManagerView';
import { AppProvider, useApp } from './context/AppContext';
import { ROLES_META } from './data/seed';
import { exportInstitutionalWord } from './services/exportService';
import { ActiveTab, RoleKey } from './types';

const MainShell: React.FC = () => {
  const {
    state,
    currentUser,
    activeTab,
    theme,
    lastSaved,
    toast,
    guideHint,
    roleToursDismissed,
    setActiveTab,
    loginAs,
    logout,
    toggleTheme,
    dismissGuideHint,
    resetRoleTour,
    openOnboarding,
    notify,
  } = useApp();

  if (!currentUser) {
    return (
      <>
        <LoginScreen />
        <OnboardingWizardModal />
        <GuideModal />
        <PVModal />
      </>
    );
  }

  const roleInfo = ROLES_META[currentUser.role];

  const pendingCount =
    currentUser.role === 'adm'
      ? state.stages.filter((s) => s.st === 'soumis').length
      : currentUser.role === 'enc'
        ? state.stages.filter(
            (s) => s.enc === currentUser.id && s.st === 'valide' && s.ok === 'attente'
          ).length +
          state.sout.filter(
            (x) => x.jury.includes(currentUser.id) && x.notes[currentUser.id] === undefined
          ).length
        : 0;

  const tabs: { id: ActiveTab; label: string; icon: React.ReactNode; badge?: number; accent?: boolean }[] = [
    {
      id: 'main',
      label: currentUser.role === 'chef' ? 'Pilotage Direction' : 'Mon espace',
      icon:
        currentUser.role === 'chef' ? (
          <LayoutDashboard className="w-4 h-4" />
        ) : (
          <Home className="w-4 h-4" />
        ),
      badge: pendingCount,
    },
    ...(currentUser.role === 'etu'
      ? [
          {
            id: 'tutor_ia' as ActiveTab,
            label: 'Tuteur IA',
            icon: <Sparkles className="w-4 h-4" />,
            accent: true,
          },
        ]
      : []),
    ...(currentUser.role !== 'chef'
      ? [
          {
            id: 'dashboard' as ActiveTab,
            label: 'Tableau de bord',
            icon: <LayoutDashboard className="w-4 h-4" />,
            badge: state.stages.length,
          },
        ]
      : []),
    {
      id: 'users',
      label: 'Annuaire',
      icon: <Users className="w-4 h-4" />,
      badge: state.users.length,
    },
    {
      id: 'import_export',
      label: 'Imports & Exports (Word/PDF/Excel)',
      icon: <FileSpreadsheet className="w-4 h-4" />,
    },
    {
      id: 'guide',
      label: 'Mode d’emploi',
      icon: <BookOpen className="w-4 h-4" />,
    },
  ];

  const effectiveTab: ActiveTab = tabs.some((t) => t.id === activeTab) ? activeTab : 'main';
  const activeTabObj = tabs.find((t) => t.id === effectiveTab);

  let viewContent: React.ReactNode = null;
  if (effectiveTab === 'tutor_ia' && currentUser.role === 'etu') {
    viewContent = <StudentAITutor student={currentUser} />;
  } else if (
    effectiveTab === 'dashboard' ||
    (effectiveTab === 'main' && currentUser.role === 'chef')
  ) {
    viewContent = (
      <div className="space-y-6">
        <DashboardView isChefPrimary={currentUser.role === 'chef' && effectiveTab === 'main'} />
        {currentUser.role === 'chef' && <SoutenancesTable canManage={false} />}
      </div>
    );
  } else if (effectiveTab === 'users') {
    viewContent = <UsersManagerView />;
  } else if (effectiveTab === 'import_export') {
    viewContent = <ImportExportHubView />;
  } else if (effectiveTab === 'guide') {
    viewContent = <InteractiveGuide />;
  } else {
    if (currentUser.role === 'etu') viewContent = <StudentView user={currentUser} />;
    else if (currentUser.role === 'enc') viewContent = <EncadreurView user={currentUser} />;
    else if (currentUser.role === 'adm') viewContent = <AdminView />;
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header immersif */}
      <header className="header-immersive text-white shadow-lg sticky top-0 z-30 no-print">
        <div className="max-w-6xl mx-auto px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <button
              onClick={logout}
              title="Retour au portail d'accueil"
              className="hover:opacity-90 transition cursor-pointer"
            >
              <BrandLogo size="sm" />
            </button>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-base tracking-tight">GeSS Pro</span>
                <span className="hidden md:inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full glass-pill text-emerald-100 text-[10px] font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  Sauvegardé {lastSaved}
                </span>
              </div>
              <div className="text-[11px] text-emerald-100 truncate max-w-[210px] sm:max-w-xs">
                {currentUser.nom} · {roleInfo.shortLabel}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            {/* Sélecteur instantané de compte */}
            <div className="relative">
              <select
                aria-label="Basculer vers un autre utilisateur"
                value={currentUser.id}
                onChange={(e) => loginAs(e.target.value, 'main')}
                className="appearance-none glass-pill hover:bg-white/20 text-white text-xs font-bold pl-3 pr-7 py-1.5 rounded-xl focus:outline-none cursor-pointer max-w-[180px] sm:max-w-[240px]"
              >
                {(Object.keys(ROLES_META) as RoleKey[]).map((rk) => (
                  <optgroup
                    key={rk}
                    label={ROLES_META[rk].label}
                    className="text-slate-900 bg-white"
                  >
                    {state.users
                      .filter((u) => u.role === rk)
                      .map((u) => (
                        <option
                          key={u.id}
                          value={u.id}
                          className="text-slate-900 bg-white"
                        >
                          {u.nom} ({ROLES_META[rk].shortLabel})
                        </option>
                      ))}
                  </optgroup>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-emerald-200" />
            </div>

            <button
              onClick={openOnboarding}
              title="Relancer l'assistant d'orientation par rôle"
              className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl glass-pill hover:bg-white/20 text-xs font-bold transition cursor-pointer"
            >
              <Compass className="w-3.5 h-3.5 text-emerald-300" />
              <span className="hidden lg:inline">Assistant</span>
            </button>

            <button
              onClick={() => setActiveTab('guide')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white text-brand-800 hover:bg-emerald-50 text-xs font-extrabold shadow-sm transition cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Mode d’emploi</span>
            </button>

            <button
              onClick={toggleTheme}
              aria-label="Basculer le thème"
              className="p-1.5 rounded-xl glass-pill hover:bg-white/20 transition cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              onClick={logout}
              title="Déconnexion / Accueil"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl glass-pill hover:bg-rose-600/80 text-xs font-bold transition cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Accueil</span>
            </button>
          </div>
        </div>

        {/* Barre d'onglets */}
        <div className="bg-black/25 border-t border-white/10">
          <div className="max-w-6xl mx-auto px-4 flex gap-1.5 overflow-x-auto py-1.5">
            {tabs.map((t) => {
              const isAct = effectiveTab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setActiveTab(t.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                    isAct
                      ? 'bg-white text-brand-800 shadow-sm'
                      : t.accent
                        ? 'bg-emerald-400/20 text-emerald-100 border border-emerald-300/30 hover:bg-emerald-400/30'
                        : 'text-emerald-100/90 hover:bg-white/10'
                  }`}
                >
                  {t.icon}
                  <span>{t.label}</span>
                  {t.badge !== undefined && t.badge > 0 && (
                    <span
                      className={`px-1.5 py-0.2 rounded-full text-[10px] font-extrabold ${
                        isAct ? 'bg-brand-700 text-white' : 'bg-white/20 text-white'
                      }`}
                    >
                      {t.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto w-full px-4 py-6 flex-1">
        {/* Fil d'Ariane + Actions rapides */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 mb-5 no-print">
          <div className="flex items-center gap-1.5">
            <button
              onClick={logout}
              className="hover:text-brand-700 dark:hover:text-emerald-400 font-semibold cursor-pointer"
            >
              Portail d’accueil
            </button>
            <span>/</span>
            <span className="inline-flex items-center gap-1 font-bold text-slate-700 dark:text-slate-200">
              <RoleIcon role={currentUser.role} className="w-3.5 h-3.5" />
              {currentUser.nom}
            </span>
            <span>/</span>
            <span className="text-brand-700 dark:text-emerald-400 font-extrabold">
              {activeTabObj?.label}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {roleToursDismissed[currentUser.role] && effectiveTab === 'main' && (
              <button
                onClick={() => resetRoleTour(currentUser.role)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-brand-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 font-bold transition cursor-pointer"
              >
                <Compass className="w-3.5 h-3.5" /> Réafficher le guide {roleInfo.shortLabel}
              </button>
            )}
            <button
              onClick={async () => {
                await exportInstitutionalWord(state);
                notify('Rapport Word (.docx) téléchargé !');
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-600 font-bold transition cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5 text-blue-600" /> Export Word (.docx)
            </button>
          </div>
        </div>

        {/* Bannière d'action guidée issue du simulateur */}
        {guideHint && (
          <div className="mb-5 p-4 rounded-2xl bg-teal-50 dark:bg-teal-950/60 border border-teal-300 dark:border-teal-800 text-teal-900 dark:text-teal-100 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm shadow-sm no-print">
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-lg bg-teal-700 text-white flex items-center justify-center shrink-0">
                <Play className="w-3.5 h-3.5" />
              </span>
              <span>
                <strong>Parcours guidé :</strong> {guideHint.bannerText}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setActiveTab('guide')}
                className="px-3 py-1.5 rounded-xl bg-teal-700 hover:bg-teal-600 text-white text-xs font-bold cursor-pointer"
              >
                Retour au Simulateur
              </button>
              <button
                onClick={dismissGuideHint}
                aria-label="Fermer l'indication"
                className="p-1.5 rounded-lg hover:bg-teal-200/50 dark:hover:bg-teal-800/50 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Toast notification */}
        {toast && (
          <div
            className={`mb-5 p-3.5 rounded-2xl border flex items-center gap-2.5 pro-card text-sm font-semibold no-print ${
              toast.isError
                ? 'bg-rose-50 border-rose-300 text-rose-800 dark:bg-rose-950/70 dark:border-rose-800 dark:text-rose-200'
                : 'bg-emerald-50 border-emerald-300 text-emerald-800 dark:bg-emerald-950/70 dark:border-emerald-800 dark:text-emerald-200'
            }`}
          >
            {toast.isError ? (
              <AlertCircle className="w-4 h-4 shrink-0" />
            ) : (
              <Check className="w-4 h-4 shrink-0" />
            )}
            <span>{toast.text}</span>
          </div>
        )}

        {viewContent}
      </main>

      <footer className="border-t border-slate-200/80 dark:border-slate-800 py-4 px-4 text-center text-xs text-slate-500 no-print">
        <strong>GeSS Pro v5</strong> — Architecture Modulaire Locale · {state.users.length} profils ·{' '}
        {state.stages.length} dossiers · {state.sout.length} soutenances · Exports Word, PDF, Excel & Tutorat IA
      </footer>

      <OnboardingWizardModal />
      <GuideModal />
      <PVModal />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainShell />
    </AppProvider>
  );
}
