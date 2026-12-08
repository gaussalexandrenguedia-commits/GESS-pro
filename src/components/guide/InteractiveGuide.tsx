import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Check,
  ChevronDown,
  ClipboardCheck,
  FileSpreadsheet,
  FileText,
  HelpCircle,
  LayoutDashboard,
  Play,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  UserPlus,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ROLES_META } from '../../data/seed';
import {
  exportInstitutionalPDF,
  exportInstitutionalWord,
  exportWebStandalone,
} from '../../services/exportService';
import { RoleKey } from '../../types';
import { getFinalGrade, getSoutenanceByStage, getStageById, getUserById, isStageActive } from '../../utils/academic';
import { RoleIcon } from '../common/Badges';

export const InteractiveGuide: React.FC = () => {
  const {
    state,
    checklist,
    toggleChecklistItem,
    launchGuidedRole,
    setPvModalSoutId,
    setIsGuideModalOpen,
    injectExtraTestDossiers,
    resetToDemoSeed,
    openOnboarding,
    notify,
  } = useApp();

  const [section, setSection] = useState<'all' | 'start' | 'scenario' | 'roles' | 'faq'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [openFaq, setOpenFaq] = useState<Record<number, boolean>>({ 0: true, 1: true });

  const q = searchQuery.toLowerCase().trim();
  const match = (txt: string) => !q || txt.toLowerCase().includes(q);

  // Calcul temps réel de l'état des 6 étapes sur la base locale
  const etuWithoutStage = state.users.find(
    (u) => u.role === 'etu' && !state.stages.some((s) => s.etu === u.id)
  );
  const submittedStages = state.stages.filter((s) => s.st === 'soumis');
  const waitingEncStages = state.stages.filter((s) => s.st === 'valide' && s.ok === 'attente');
  const activeNoRapStages = state.stages.filter((s) => isStageActive(s) && !s.rap);
  const readySoutStages = state.stages.filter(
    (s) => isStageActive(s) && s.rap && !getSoutenanceByStage(state, s.id)
  );
  const pendingGradeSouts = state.sout.filter((x) => getFinalGrade(x) === null);
  const completedSouts = state.sout.filter((x) => getFinalGrade(x) !== null);

  const firstSub = submittedStages[0];
  const firstWaitEnc = waitingEncStages[0];
  const firstNoRap = activeNoRapStages[0];
  const firstReadySout = readySoutStages[0];
  const firstPendingSout = pendingGradeSouts[0];
  const nextJuryMemberId = firstPendingSout
    ? firstPendingSout.jury.find((j) => firstPendingSout.notes[j] === undefined) ||
      firstPendingSout.jury[0]
    : null;
  const firstCompletedSout = completedSouts[0];

  const handleScenarioStep = (step: number) => {
    setIsGuideModalOpen(false);
    if (step === 1) {
      launchGuidedRole(
        'etu',
        etuWithoutStage?.id || null,
        'main',
        etuWithoutStage
          ? `Étape 1/6 — Vous êtes connecté en tant que ${etuWithoutStage.nom}. Remplissez et envoyez le formulaire de convention ci-dessous.`
          : 'Étape 1/6 — Consultez votre convention ou créez un nouvel étudiant pour soumettre un nouveau stage.'
      );
    } else if (step === 2) {
      launchGuidedRole(
        'adm',
        'a1',
        'main',
        firstSub
          ? `Étape 2/6 — Cliquez sur le bouton vert « Valider » en face du dossier de ${getUserById(state, firstSub.etu).nom} (${firstSub.ent}).`
          : 'Étape 2/6 — Contrôlez la liste des dossiers soumis dans le tableau de la Scolarité.'
      );
    } else if (step === 3) {
      launchGuidedRole(
        'enc',
        firstWaitEnc ? firstWaitEnc.enc : 't1',
        'main',
        firstWaitEnc
          ? `Étape 3/6 — En tant que ${getUserById(state, firstWaitEnc.enc).nom}, cliquez sur « Accepter » pour encadrer ${getUserById(state, firstWaitEnc.etu).nom}.`
          : 'Étape 3/6 — Consultez vos demandes d’encadrement et vos étudiants suivis.'
      );
    } else if (step === 4) {
      launchGuidedRole(
        'etu',
        firstNoRap ? firstNoRap.etu : 'e5',
        'main',
        firstNoRap
          ? `Étape 4/6 — Téléversez un vrai fichier PDF (ou utilisez le dépôt de démonstration) pour le dossier de ${getUserById(state, firstNoRap.etu).nom}.`
          : 'Étape 4/6 — Déposez ou mettez à jour votre mémoire PDF.'
      );
    } else if (step === 5) {
      launchGuidedRole(
        'adm',
        'a1',
        'main',
        firstReadySout
          ? `Étape 5/6 — Dans le bloc « Planifier une soutenance », programmez ${getUserById(state, firstReadySout.etu).nom} avec une salle et 2 examinateurs.`
          : 'Étape 5/6 — Sélectionnez un dossier avec rapport déposé pour fixer la date et le jury.'
      );
    } else if (step === 6) {
      if (firstPendingSout && nextJuryMemberId) {
        const stg = getStageById(state, firstPendingSout.stage);
        launchGuidedRole(
          'enc',
          nextJuryMemberId,
          'main',
          `Étape 6/6 — Vous êtes connecté en tant que ${getUserById(state, nextJuryMemberId).nom}. Saisissez votre note sur 20 pour ${stg ? getUserById(state, stg.etu).nom : 'le candidat'} afin de déclencher la délibération finale !`
        );
      } else if (firstCompletedSout) {
        setPvModalSoutId(firstCompletedSout.id);
      } else {
        launchGuidedRole('enc', 't1', 'main', 'Étape 6/6 — Saisissez vos notes de jury.');
      }
    }
  };

  const scenarioCards = [
    {
      num: '01',
      title: 'Déclaration de la convention de stage',
      actor: 'Étudiant',
      role: 'etu' as RoleKey,
      badge: etuWithoutStage ? `Prêt (${etuWithoutStage.nom.split(' ')[0]})` : `${state.stages.length} dossiers`,
      desc: etuWithoutStage
        ? `${etuWithoutStage.nom} n'a pas encore déposé de convention : testez la soumission en conditions réelles.`
        : "L'étudiant renseigne l'entreprise, la période, le sujet et choisit un encadreur ayant des places disponibles.",
      btn: etuWithoutStage ? `Soumettre avec ${etuWithoutStage.nom.split(' ')[0]}` : "Ouvrir l'espace Étudiant",
      step: 1,
    },
    {
      num: '02',
      title: 'Visa administratif de la Scolarité',
      actor: 'Administration',
      role: 'adm' as RoleKey,
      badge: `${submittedStages.length} en attente`,
      desc: firstSub
        ? `Dossier prêt à contrôler : ${getUserById(state, firstSub.etu).nom} chez ${firstSub.ent}.`
        : "La scolarité vérifie l'éligibilité administrative avant transmission à l'enseignant.",
      btn: firstSub ? `Valider ${getUserById(state, firstSub.etu).nom.split(' ')[0]}` : 'Ouvrir la Scolarité',
      step: 2,
    },
    {
      num: '03',
      title: "Acceptation par l'Enseignant Encadreur",
      actor: 'Encadreur',
      role: 'enc' as RoleKey,
      badge: `${waitingEncStages.length} sollicitation(s)`,
      desc: firstWaitEnc
        ? `${getUserById(state, firstWaitEnc.enc).nom} a une demande en attente pour ${getUserById(state, firstWaitEnc.etu).nom}.`
        : "L'enseignant valide la pertinence scientifique du thème proposé dans la limite de son quota.",
      btn: firstWaitEnc ? `Ouvrir ${getUserById(state, firstWaitEnc.enc).nom}` : "Ouvrir l'espace Encadreur",
      step: 3,
    },
    {
      num: '04',
      title: 'Rédaction assistée IA & Dépôt PDF réel',
      actor: 'Étudiant + Tuteur IA',
      role: 'etu' as RoleKey,
      badge: `${activeNoRapStages.length} stage(s) sans PDF`,
      desc: firstNoRap
        ? `${getUserById(state, firstNoRap.etu).nom} est en stage actif chez ${firstNoRap.ent} et peut téléverser son mémoire PDF.`
        : "L'étudiant structure son mémoire avec le Tuteur IA puis téléverse son fichier PDF versionné.",
      btn: firstNoRap ? `Déposer PDF (${getUserById(state, firstNoRap.etu).nom.split(' ')[0]})` : 'Tester le dépôt PDF',
      step: 4,
    },
    {
      num: '05',
      title: 'Planification de soutenance sans conflit',
      actor: 'Administration',
      role: 'adm' as RoleKey,
      badge: `${readySoutStages.length} prêt(s) à programmer`,
      desc: firstReadySout
        ? `${getUserById(state, firstReadySout.etu).nom} a déposé son rapport (${firstReadySout.rap?.nom}) et attend sa date.`
        : 'Affectation salle + créneau + 3 jurés distincts avec contrôle anti-chevauchement.',
      btn: firstReadySout ? `Planifier ${getUserById(state, firstReadySout.etu).nom.split(' ')[0]}` : 'Planifier un jury',
      step: 5,
    },
    {
      num: '06',
      title: 'Délibération du Jury & Export PV (Word/PDF)',
      actor: 'Jury & Direction',
      role: 'enc' as RoleKey,
      badge: `${pendingGradeSouts.length} en vote · ${completedSouts.length} PV`,
      desc:
        firstPendingSout && nextJuryMemberId
          ? `Il manque la note de ${getUserById(state, nextJuryMemberId).nom} pour clôturer la délibération en cours !`
          : 'Calcul automatique de la moyenne /20, de la mention et téléchargement du PV en Word (.docx) ou PDF.',
      btn:
        firstPendingSout && nextJuryMemberId
          ? `Voter avec ${getUserById(state, nextJuryMemberId).nom}`
          : 'Ouvrir un Procès-Verbal',
      step: 6,
    },
  ];

  const checklistItems = [
    { id: 'c1', label: 'Lancer l’assistant de bienvenue « Qui êtes-vous ? » pour tester un rôle guidé' },
    { id: 'c2', label: 'Importer un fichier Excel (.xlsx) ou CSV réel dans l’onglet « Imports & Exports »' },
    { id: 'c3', label: 'Dialoguer avec le Tuteur Académique IA depuis un compte Étudiant' },
    { id: 'c4', label: 'Programmer une soutenance et vérifier le blocage automatique des conflits' },
    { id: 'c5', label: 'Télécharger un Procès-Verbal ou le Bilan officiel en Word (.docx) et PDF (.pdf)' },
  ];

  const faqItems = [
    {
      q: 'Comment un nouvel utilisateur (enseignant, étudiant, scolarité) est-il guidé dès la première ouverture ?',
      a: "Au premier lancement (et à tout moment via le bouton « Assistant 1ère visite »), une fenêtre d'orientation demande à l'utilisateur son rôle (Étudiant, Enseignant, Administration ou Direction) et ouvre directement son espace avec une bannière explicative en 4 points clés adaptés à son métier.",
    },
    {
      q: 'Comment fonctionne l’importation réelle de fichiers Excel (.xlsx), CSV et PDF ?',
      a: "Dans l'onglet « Imports & Exports », vous pouvez téléverser un vrai classeur Excel (.xlsx) ou fichier CSV contenant une liste d'étudiants, d'encadreurs et de sujets de stage (un modèle Excel pré-formaté est téléchargeable en 1 clic). Côté étudiant, le téléversement d'un vrai fichier PDF conserve ses métadonnées et permet sa prévisualisation directe.",
    },
    {
      q: 'Quels formats d’exportation bureautique sont générés par GeSS Pro ?',
      a: 'GeSS Pro génère nativement 5 formats : Documents Microsoft Word (.docx) pour le Bilan général, les Conventions de stage et les Procès-Verbaux ; Documents PDF vectoriels (.pdf) multi-pages ; Classeurs Excel multi-feuilles (.xlsx) ; Fichiers CSV UTF-8 ; Portail Web autonome (.html) et Sauvegarde intégrale JSON.',
    },
    {
      q: 'Que peut faire le Tuteur Académique IA pour les étudiants ?',
      a: "Accessible depuis l'espace Étudiant (onglet « Tuteur IA »), l'assistant analyse en temps réel le sujet de l'étudiant, son entreprise d'accueil et l'avancement de son dossier pour proposer un plan IMRaD/Ingénierie sur mesure, formuler la problématique, rédiger un canevas d'Abstract et simuler les questions pièges du jury.",
    },
    {
      q: 'Comment sont évités les conflits d’emploi du temps lors des soutenances ?',
      a: "Lorsqu'un gestionnaire programme une soutenance, l'algorithme vérifie simultanément que les 3 membres du jury sont distincts, que la salle choisie est libre sur ce créneau date/heure, et qu'aucun des 3 enseignants ne siège déjà dans une autre salle à la même heure.",
    },
  ];

  const showQuick =
    (section === 'all' || section === 'start') &&
    match('démarrage rapide assistant import excel word pdf checklist raccourcis');
  const showScenario =
    (section === 'all' || section === 'scenario') &&
    match('scénario simulateur 6 étapes convention validation encadreur pdf soutenance jury pv');
  const showRoles =
    (section === 'all' || section === 'roles') &&
    match('rôles étudiant enseignant encadreur administration scolarité chef département tuteur ia');
  const showFaq =
    (section === 'all' || section === 'faq') &&
    match('faq questions première visite import excel word pdf tuteur ia conflits');

  const completedChecks = checklistItems.filter((i) => !!checklist[i.id]).length;

  return (
    <div className="space-y-6">
      {/* En-tête de recherche & navigation du Guide */}
      <div className="pro-card rounded-2xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/70 text-brand-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-xs font-bold">
                <BookOpen className="w-3.5 h-3.5" /> Mode d’emploi interactif & Simulateur temps réel
              </span>
              <button
                onClick={() => {
                  setIsGuideModalOpen(false);
                  openOnboarding();
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800 text-xs font-bold hover:bg-amber-100 transition cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" /> Relancer l’assistant « Première Visite »
              </button>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold mt-2">
              Centre d’accompagnement pas-à-pas (Étudiants, Enseignants, Scolarité & Direction)
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
              Chaque bouton ci-dessous est connecté aux données réelles de l’application : cliquez sur une étape pour être automatiquement connecté au bon profil au bon endroit.
            </p>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-72">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Rechercher (ex: Word, Jury, IA, Excel)..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-xs focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                Effacer
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5 pt-3 border-t border-slate-200 dark:border-slate-800">
          {[
            { id: 'all', label: 'Vue complète' },
            { id: 'scenario', label: 'Simulateur en 6 étapes' },
            { id: 'roles', label: 'Parcours par profil (4)' },
            { id: 'start', label: 'Raccourcis & Checklist' },
            { id: 'faq', label: 'Règles & FAQ' },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setSection(t.id as typeof section)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                section === t.id
                  ? 'bg-brand-700 text-white shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* 1. Simulateur interactif 6 étapes */}
      {showScenario && (
        <div className="pro-card rounded-2xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
            <div>
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-brand-600 dark:text-emerald-400">
                Workflow académique guidé
              </span>
              <h3 className="text-lg font-extrabold">
                Simulateur interactif du cycle complet d’un stage (6 étapes en 1 clic)
              </h3>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={injectExtraTestDossiers}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-brand-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-xs font-bold hover:bg-emerald-100 transition cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> +3 dossiers variés
              </button>
              <button
                onClick={resetToDemoSeed}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold transition cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Réinitialiser la démo
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {scenarioCards.map((st) => (
              <div
                key={st.num}
                className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 flex flex-col justify-between gap-4 hover:border-brand-500 transition"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-brand-700 dark:text-emerald-400">
                      <span className="px-2 py-0.5 rounded-md bg-brand-700 text-white">{st.num}</span>
                      <RoleIcon role={st.role} className="w-4 h-4" />
                      <span>{st.actor}</span>
                    </span>
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                      {st.badge}
                    </span>
                  </div>
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white">{st.title}</h4>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                    {st.desc}
                  </p>
                </div>
                <button
                  onClick={() => handleScenarioStep(st.step)}
                  className="w-full py-2.5 px-3.5 rounded-xl bg-brand-700 hover:bg-brand-600 text-white text-xs font-bold inline-flex items-center justify-between gap-2 shadow-sm transition cursor-pointer"
                >
                  <span className="truncate">{st.btn}</span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 2. Accès guidé par rôle */}
      {showRoles && (
        <div className="pro-card rounded-2xl p-6">
          <h3 className="text-lg font-extrabold mb-1">
            Accès guidé par profil métier (avec bannière d’aide contextuelle)
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
            Ouvrez directement l’interface exacte d’un étudiant, d’un enseignant, de la scolarité ou du chef de département.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {(
              [
                {
                  role: 'etu' as RoleKey,
                  desc: 'Déclarer un stage, dialoguer avec le Tuteur IA, téléverser son mémoire PDF et télécharger sa convention Word.',
                  tab: 'main' as const,
                },
                {
                  role: 'enc' as RoleKey,
                  desc: 'Valider les demandes d’encadrement, inspecter les mémoires PDF déposés et saisir les notes de jury.',
                  tab: 'main' as const,
                },
                {
                  role: 'adm' as RoleKey,
                  desc: 'Importer des listes Excel/CSV réelles, valider les dossiers et planifier les soutenances sans conflit.',
                  tab: 'main' as const,
                },
                {
                  role: 'chef' as RoleKey,
                  desc: 'Superviser les 6 KPI temps réel, la charge des enseignants et exporter les bilans officiels Word/PDF.',
                  tab: 'main' as const,
                },
              ] as const
            ).map((rc) => {
              const info = ROLES_META[rc.role];
              return (
                <div
                  key={rc.role}
                  className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/30 flex flex-col justify-between gap-4"
                >
                  <div>
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold border mb-3 ${info.badgeCls}`}
                    >
                      <RoleIcon role={rc.role} className="w-3.5 h-3.5" /> {info.label}
                    </span>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      {rc.desc}
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setIsGuideModalOpen(false);
                      launchGuidedRole(
                        rc.role,
                        null,
                        rc.tab,
                        `Mode guidé ${info.label} activé : suivez les étapes recommandées en haut de page.`
                      );
                    }}
                    className="w-full py-2 px-3 rounded-xl bg-slate-900 dark:bg-slate-700 hover:bg-brand-700 dark:hover:bg-brand-600 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5" /> Ouvrir l’espace {info.shortLabel}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 3. Raccourcis directs & Checklist */}
      {showQuick && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 pro-card rounded-2xl p-6">
            <h3 className="text-base font-extrabold mb-1">
              Raccourcis vers les nouveaux modules (IA, Imports réels & Exports Word/PDF)
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Testez immédiatement les fonctionnalités avancées sans chercher dans les menus.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                onClick={() => {
                  setIsGuideModalOpen(false);
                  launchGuidedRole(
                    'etu',
                    'e5',
                    'tutor_ia',
                    'Tuteur Académique IA ouvert pour Estelle Mballa : cliquez sur une suggestion ou posez une question.'
                  );
                }}
                className="text-left p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-brand-600 bg-slate-50/70 dark:bg-slate-800/40 transition flex items-center justify-between gap-2 cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <span className="w-9 h-9 rounded-xl bg-brand-700 text-white flex items-center justify-center shrink-0">
                    <Sparkles className="w-4 h-4" />
                  </span>
                  <div>
                    <div className="font-bold text-xs">Tester le Tuteur IA Étudiant</div>
                    <div className="text-[11px] text-slate-500">Plan, problématique & oral</div>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400" />
              </button>

              <button
                onClick={() => {
                  setIsGuideModalOpen(false);
                  launchGuidedRole(
                    'adm',
                    'a1',
                    'import_export',
                    'Centre d’Imports & Exports : chargez un fichier Excel/CSV réel ou téléchargez les rapports Word et PDF.'
                  );
                }}
                className="text-left p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-brand-600 bg-slate-50/70 dark:bg-slate-800/40 transition flex items-center justify-between gap-2 cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <span className="w-9 h-9 rounded-xl bg-teal-700 text-white flex items-center justify-center shrink-0">
                    <FileSpreadsheet className="w-4 h-4" />
                  </span>
                  <div>
                    <div className="font-bold text-xs">Importer Excel / CSV réel</div>
                    <div className="text-[11px] text-slate-500">Avec modèle .xlsx fourni</div>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400" />
              </button>

              <button
                onClick={async () => {
                  await exportInstitutionalWord(state);
                  notify('Rapport officiel Microsoft Word (.docx) téléchargé !');
                }}
                className="text-left p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-brand-600 bg-slate-50/70 dark:bg-slate-800/40 transition flex items-center justify-between gap-2 cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <span className="w-9 h-9 rounded-xl bg-blue-700 text-white flex items-center justify-center shrink-0">
                    <FileText className="w-4 h-4" />
                  </span>
                  <div>
                    <div className="font-bold text-xs">Télécharger le Bilan Word</div>
                    <div className="text-[11px] text-slate-500">Fichier natif .docx éditable</div>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400" />
              </button>

              <button
                onClick={() => {
                  exportInstitutionalPDF(state);
                  notify('Rapport officiel PDF (.pdf) généré et téléchargé !');
                }}
                className="text-left p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-brand-600 bg-slate-50/70 dark:bg-slate-800/40 transition flex items-center justify-between gap-2 cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <span className="w-9 h-9 rounded-xl bg-rose-700 text-white flex items-center justify-center shrink-0">
                    <ClipboardCheck className="w-4 h-4" />
                  </span>
                  <div>
                    <div className="font-bold text-xs">Télécharger le Bilan PDF</div>
                    <div className="text-[11px] text-slate-500">Tableaux officiels A4 paysage</div>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400" />
              </button>

              <button
                onClick={() => {
                  setIsGuideModalOpen(false);
                  launchGuidedRole('adm', 'a1', 'dashboard');
                }}
                className="text-left p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-brand-600 bg-slate-50/70 dark:bg-slate-800/40 transition flex items-center justify-between gap-2 cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <span className="w-9 h-9 rounded-xl bg-indigo-700 text-white flex items-center justify-center shrink-0">
                    <LayoutDashboard className="w-4 h-4" />
                  </span>
                  <div>
                    <div className="font-bold text-xs">Ouvrir le Dashboard KPI</div>
                    <div className="text-[11px] text-slate-500">Statistiques & mentions</div>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400" />
              </button>

              <button
                onClick={() => {
                  setIsGuideModalOpen(false);
                  launchGuidedRole('adm', 'a1', 'users');
                }}
                className="text-left p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-brand-600 bg-slate-50/70 dark:bg-slate-800/40 transition flex items-center justify-between gap-2 cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <span className="w-9 h-9 rounded-xl bg-slate-800 text-white flex items-center justify-center shrink-0">
                    <UserPlus className="w-4 h-4" />
                  </span>
                  <div>
                    <div className="font-bold text-xs">Gérer l’Annuaire ({state.users.length})</div>
                    <div className="text-[11px] text-slate-500">Inscriptions & modifications</div>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 pro-card rounded-2xl p-6">
            <div className="flex items-center justify-between mb-1">
              <h3 className="text-base font-extrabold">Checklist d’exploration</h3>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/70 text-brand-700 dark:text-emerald-300 text-xs font-extrabold">
                {completedChecks}/{checklistItems.length}
              </span>
            </div>
            <p className="text-xs text-slate-500 mb-3.5">
              Suivez votre découverte des fonctionnalités clés de GeSS Pro v5.
            </p>
            <div className="space-y-2">
              {checklistItems.map((it) => {
                const done = !!checklist[it.id];
                return (
                  <button
                    key={it.id}
                    onClick={() => toggleChecklistItem(it.id)}
                    className={`w-full text-left p-2.5 rounded-xl border transition flex items-start gap-2.5 text-xs cursor-pointer ${
                      done
                        ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800 text-slate-500 line-through'
                        : 'bg-slate-50/60 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 hover:border-brand-600'
                    }`}
                  >
                    <span
                      className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 mt-0.5 ${
                        done ? 'bg-emerald-600 border-emerald-600 text-white' : 'border-slate-400'
                      }`}
                    >
                      {done && <Check className="w-3 h-3" />}
                    </span>
                    <span className="leading-snug font-medium">{it.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 4. FAQ */}
      {showFaq && (
        <div className="pro-card rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <HelpCircle className="w-5 h-5 text-brand-600 dark:text-emerald-400" />
            <h3 className="text-base font-extrabold">
              Questions fréquentes & Règles académiques
            </h3>
          </div>
          <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
            {faqItems.map((item, idx) => {
              const open = !!openFaq[idx];
              return (
                <div key={idx} className="bg-white dark:bg-slate-900/80">
                  <button
                    onClick={() => setOpenFaq((p) => ({ ...p, [idx]: !p[idx] }))}
                    className="w-full text-left px-4 py-3.5 flex items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition cursor-pointer"
                  >
                    <span className="font-bold text-xs sm:text-sm">{item.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${
                        open ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {open && (
                    <div className="px-4 pb-4 pt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-300 bg-slate-50/50 dark:bg-slate-800/20 leading-relaxed">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export const GuideModal: React.FC = () => {
  const { isGuideModalOpen, setIsGuideModalOpen } = useApp();
  if (!isGuideModalOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4 overflow-y-auto no-print">
      <div className="bg-[#f4f7f6] dark:bg-[#070d11] text-slate-900 dark:text-slate-100 max-w-5xl w-full max-h-[90vh] overflow-y-auto rounded-3xl shadow-2xl border border-slate-300 dark:border-slate-700 p-5 sm:p-7">
        <div className="flex justify-between items-center pb-4 mb-5 border-b border-slate-200 dark:border-slate-800 sticky top-0 bg-[#f4f7f6]/95 dark:bg-[#070d11]/95 backdrop-blur-sm z-10">
          <div className="flex items-center gap-2.5 font-extrabold text-base sm:text-lg">
            <Calendar className="w-5 h-5 text-brand-700 dark:text-emerald-400" />
            Mode d’emploi interactif — GeSS Pro
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => exportWebStandalone}
              className="hidden"
              aria-hidden="true"
            />
            <button
              onClick={() => setIsGuideModalOpen(false)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 hover:bg-rose-600 hover:text-white hover:border-rose-600 text-xs font-bold transition cursor-pointer"
            >
              <X className="w-4 h-4" /> Fermer
            </button>
          </div>
        </div>
        <InteractiveGuide />
      </div>
    </div>
  );
};
