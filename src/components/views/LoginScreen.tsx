import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  Check,
  Compass,
  FileSpreadsheet,
  FileText,
  Moon,
  Play,
  Plus,
  RefreshCw,
  Sparkles,
  Sun,
  UserPlus,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { CAP_ENCADREMENT, ROLES_META } from '../../data/seed';
import { RoleKey } from '../../types';
import { BrandLogo, RoleBadge, RoleIcon } from '../common/Badges';

export const LoginScreen: React.FC = () => {
  const {
    state,
    theme,
    lastSaved,
    toast,
    toggleTheme,
    loginAs,
    registerOrAddUser,
    setIsGuideModalOpen,
    openOnboarding,
    injectExtraTestDossiers,
    resetToDemoSeed,
    launchGuidedRole,
  } = useApp();

  const [roleFilter, setRoleFilter] = useState<'all' | RoleKey>('all');
  const [nom, setNom] = useState('');
  const [role, setRole] = useState<RoleKey>('etu');
  const [meta, setMeta] = useState('');
  const [email, setEmail] = useState('');
  const [autoLogin, setAutoLogin] = useState(true);

  const filteredUsers =
    roleFilter === 'all' ? state.users : state.users.filter((u) => u.role === roleFilter);

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    registerOrAddUser({ nom, role, meta, email }, autoLogin);
    setNom('');
    setMeta('');
    setEmail('');
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Barre supérieure institutionnelle */}
      <header className="header-immersive text-white shadow-lg sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <BrandLogo size="md" />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-lg font-extrabold tracking-tight">
                  GeSS Pro <span className="text-emerald-300 font-bold text-xs">v5</span>
                </h1>
                <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full glass-pill text-emerald-100 text-[11px] font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  Persistance locale ({lastSaved})
                </span>
              </div>
              <p className="text-xs text-emerald-100/85">
                Système Modulaire de Gestion des Stages, Soutenances & Tutorat IA
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={openOnboarding}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-400/20 border border-emerald-300/40 hover:bg-emerald-400/30 text-emerald-100 text-xs font-bold transition cursor-pointer"
            >
              <Compass className="w-3.5 h-3.5" /> Assistant 1ère visite
            </button>
            <button
              onClick={() => setIsGuideModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white text-brand-800 hover:bg-emerald-50 text-xs font-extrabold shadow-sm transition cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5" /> Mode d’emploi interactif
            </button>
            <button
              onClick={injectExtraTestDossiers}
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl glass-pill hover:bg-white/20 text-white text-xs font-semibold transition cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> +Données test
            </button>
            <button
              onClick={resetToDemoSeed}
              title="Réinitialiser la base de démonstration"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl glass-pill hover:bg-rose-600/90 text-white text-xs font-medium transition cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={toggleTheme}
              aria-label="Changer le thème"
              className="p-2 rounded-xl glass-pill hover:bg-white/20 text-white transition cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto w-full px-4 py-7 flex-1 space-y-7">
        {toast && (
          <div
            className={`p-3.5 rounded-2xl border flex items-center gap-2.5 pro-card text-sm font-semibold ${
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

        {/* Hero immersif avec accès guidé immédiat */}
        <section className="hero-immersive rounded-3xl p-6 sm:p-8 text-white shadow-xl">
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full glass-pill text-emerald-200 text-xs font-bold">
                  <Sparkles className="w-3.5 h-3.5" /> Architecture Modulaire · 100% Opérationnel en Local
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full glass-pill text-white/90 text-xs font-semibold">
                  Word · PDF · Excel · Tuteur IA
                </span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight">
                Pilotez vos stages et soutenances avec un accompagnement guidé dès la première seconde
              </h2>
              <p className="text-xs sm:text-sm text-emerald-100/90 leading-relaxed max-w-2xl">
                Que vous soyez <strong>étudiant</strong>, <strong>enseignant encadreur</strong>, agent de <strong>scolarité</strong> ou <strong>chef de département</strong>, accédez directement à votre espace accompagné de son guide interactif, de l’import réel Excel/PDF et du <strong>Tuteur Académique IA</strong>.
              </p>

              <div className="flex flex-wrap gap-2.5 pt-2">
                <button
                  onClick={() => setIsGuideModalOpen(true)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-brand-800 hover:bg-emerald-50 font-extrabold text-xs shadow transition cursor-pointer"
                >
                  <Play className="w-4 h-4" /> Lancer le Simulateur en 6 étapes
                </button>
                <button
                  onClick={() =>
                    launchGuidedRole(
                      'etu',
                      'e5',
                      'tutor_ia',
                      'Bienvenue sur le Tuteur Académique IA ! Testez la génération de plan ou les questions de jury.'
                    )
                  }
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl glass-pill hover:bg-white/20 text-white font-bold text-xs transition cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 text-emerald-300" /> Essayer le Tuteur IA Étudiant
                </button>
                <button
                  onClick={() =>
                    launchGuidedRole(
                      'adm',
                      'a1',
                      'import_export',
                      'Centre d’Imports & Exports : chargez un fichier Excel/CSV réel ou exportez en Word (.docx) et PDF.'
                    )
                  }
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl glass-pill hover:bg-white/20 text-white font-bold text-xs transition cursor-pointer"
                >
                  <FileSpreadsheet className="w-4 h-4 text-emerald-300" /> Imports Excel & Exports Word/PDF
                </button>
              </div>
            </div>

            {/* Cartes d'accès direct guidé par rôle (comme lors du déploiement) */}
            <div className="lg:col-span-5 grid grid-cols-2 gap-2.5">
              {(
                [
                  { role: 'etu' as RoleKey, tag: '+ Tuteur IA & PDF' },
                  { role: 'enc' as RoleKey, tag: 'Validation & Jury' },
                  { role: 'adm' as RoleKey, tag: 'Excel & Planning' },
                  { role: 'chef' as RoleKey, tag: 'KPI & Word/PDF' },
                ] as const
              ).map((item) => (
                <button
                  key={item.role}
                  onClick={() =>
                    launchGuidedRole(
                      item.role,
                      null,
                      'main',
                      `Accès direct ${ROLES_META[item.role].label} ouvert avec le guide de prise en main.`
                    )
                  }
                  className="text-left p-3.5 rounded-2xl glass-pill hover:bg-white/20 transition group cursor-pointer"
                >
                  <div className="flex items-center justify-between text-emerald-300 mb-1.5">
                    <RoleIcon role={item.role} className="w-4 h-4" />
                    <ArrowRight className="w-3.5 h-3.5 opacity-70 group-hover:translate-x-0.5 transition" />
                  </div>
                  <div className="font-extrabold text-xs sm:text-sm text-white">
                    Espace {ROLES_META[item.role].shortLabel}
                  </div>
                  <div className="text-[11px] text-emerald-200/90 mt-0.5">{item.tag}</div>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Grille Principale : Auto-inscription + Sélection de compte */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          {/* Formulaire d'inscription */}
          <div className="lg:col-span-5 pro-card rounded-2xl p-6">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-brand-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-xs font-bold mb-3">
              <UserPlus className="w-3.5 h-3.5" /> Nouvel utilisateur
            </div>
            <h3 className="text-lg font-extrabold mb-1">Créer mon profil académique</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-5">
              Inscrivez-vous librement en tant qu’étudiant, enseignant ou personnel administratif : votre guide dédié s’affichera dès l’ouverture.
            </p>

            <form onSubmit={handleRegister} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                  Nom et prénom *
                </label>
                <input
                  type="text"
                  value={nom}
                  onChange={(e) => setNom(e.target.value)}
                  required
                  placeholder="Ex: Jean-Paul Kouam"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                  Votre rôle dans l’établissement *
                </label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as RoleKey)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                >
                  <option value="etu">Étudiant (Stage, PDF & Tuteur IA)</option>
                  <option value="enc">Enseignant Encadreur & Membre de Jury</option>
                  <option value="adm">Administration & Scolarité</option>
                  <option value="chef">Chef de Département (Direction)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                  Matricule / Spécialité / Grade
                </label>
                <input
                  type="text"
                  value={meta}
                  onChange={(e) => setMeta(e.target.value)}
                  placeholder="Ex: Matricule 24G012 · Master 2 Génie Logiciel"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                  Adresse email institutionnelle
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Ex: jp.kouam@univ-yaounde.cm"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>

              <label className="flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300 pt-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoLogin}
                  onChange={(e) => setAutoLogin(e.target.checked)}
                  className="rounded border-slate-300 text-brand-600"
                />
                Ouvrir immédiatement mon espace guidé
              </label>

              <button
                type="submit"
                className="w-full py-2.5 px-4 rounded-xl bg-brand-700 hover:bg-brand-600 text-white font-bold text-sm shadow-sm transition inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Check className="w-4 h-4" /> Créer le compte et démarrer
              </button>
            </form>
          </div>

          {/* Connexion rapide aux comptes de test complets */}
          <div className="lg:col-span-7 pro-card rounded-2xl p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div>
                <h3 className="text-lg font-extrabold">
                  Annuaire de connexion directe ({state.users.length} comptes pré-configurés)
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Cliquez sur n’importe quel acteur pour ouvrir instantanément sa session de travail.
                </p>
              </div>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-brand-700 dark:text-emerald-400">
                <FileText className="w-3.5 h-3.5" /> {state.stages.length} stages · {state.sout.length} jurys
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5 mb-5">
              <button
                onClick={() => setRoleFilter('all')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                  roleFilter === 'all'
                    ? 'bg-brand-700 text-white border-brand-700'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-brand-500'
                }`}
              >
                Tous ({state.users.length})
              </button>
              {(Object.keys(ROLES_META) as RoleKey[]).map((k) => {
                const count = state.users.filter((u) => u.role === k).length;
                return (
                  <button
                    key={k}
                    onClick={() => setRoleFilter(k)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                      roleFilter === k
                        ? 'bg-brand-700 text-white border-brand-700'
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-brand-500'
                    }`}
                  >
                    <RoleIcon role={k} className="w-3.5 h-3.5" />
                    {ROLES_META[k].shortLabel} ({count})
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[450px] overflow-y-auto pr-1">
              {filteredUsers.map((u) => {
                const stageCount =
                  u.role === 'etu'
                    ? state.stages.filter((s) => s.etu === u.id).length
                    : u.role === 'enc'
                      ? state.stages.filter(
                          (s) => s.enc === u.id && s.st !== 'refuse' && s.ok !== 'refuse'
                        ).length
                      : null;

                return (
                  <button
                    key={u.id}
                    onClick={() => loginAs(u.id, 'main')}
                    className="group text-left p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-brand-600 dark:hover:border-emerald-500 bg-slate-50/50 dark:bg-slate-800/40 hover:bg-emerald-50/40 dark:hover:bg-emerald-950/20 transition flex items-start justify-between gap-2 cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="font-bold text-sm truncate group-hover:text-brand-700 dark:group-hover:text-emerald-400">
                        {u.nom}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                        {u.meta}
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5 mt-2">
                        <RoleBadge role={u.role} />
                        {stageCount !== null && (
                          <span className="text-[11px] text-slate-400 font-semibold">
                            {u.role === 'etu'
                              ? stageCount === 0
                                ? 'Nouveau (sans stage)'
                                : `${stageCount} dossier`
                              : `${stageCount}/${CAP_ENCADREMENT} encadrés`}
                          </span>
                        )}
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-brand-600 mt-1 shrink-0 transition" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
