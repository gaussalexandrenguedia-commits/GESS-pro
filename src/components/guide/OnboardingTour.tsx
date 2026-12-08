import React from 'react';
import { BookOpen, CheckCircle2, Compass, HelpCircle, Sparkles, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { RoleKey } from '../../types';

const ROLE_QUICK_GUIDES: Record<
  RoleKey,
  {
    title: string;
    welcome: string;
    steps: { title: string; detail: string }[];
  }
> = {
  etu: {
    title: 'Guide de démarrage — Espace Étudiant',
    welcome:
      'Bienvenue dans votre espace personnel. Voici vos 4 actions essentielles du début du stage jusqu’au Procès-Verbal :',
    steps: [
      {
        title: '1. Déclarer votre convention',
        detail:
          'Saisissez l’entreprise, le sujet et choisissez un enseignant encadreur ayant des places disponibles.',
      },
      {
        title: '2. Solliciter le Tuteur IA',
        detail:
          'Ouvrez l’onglet « Tuteur IA » pour générer votre plan de mémoire, affiner votre problématique et simuler les questions du jury.',
      },
      {
        title: '3. Déposer votre mémoire PDF réel',
        detail:
          'Une fois le stage validé, téléversez votre fichier PDF (les versions v1, v2… sont historisées et consultables).',
      },
      {
        title: '4. Consulter convocation & PV Word/PDF',
        detail:
          'Dès la délibération du jury, téléchargez votre convention ou votre Procès-Verbal officiel en Word (.docx) ou PDF.',
      },
    ],
  },
  enc: {
    title: 'Guide de démarrage — Espace Enseignant Encadreur & Jury',
    welcome:
      'Vous intervenez à la fois comme directeur de mémoire et comme membre de jury lors des soutenances :',
    steps: [
      {
        title: '1. Accepter ou décliner les demandes',
        detail:
          'Les dossiers pré-validés par la scolarité apparaissent en haut de votre espace (plafond de 4 étudiants actifs).',
      },
      {
        title: '2. Consulter les rapports PDF déposés',
        detail:
          'Visualisez les versions déposées par vos étudiants encadrés avant d’autoriser le passage en soutenance.',
      },
      {
        title: '3. Noter en tant que membre du Jury',
        detail:
          'Dans « Mes jurys de soutenance », saisissez votre note sur 20 et une appréciation pédagogique.',
      },
      {
        title: '4. Éditer le Procès-Verbal officiel',
        detail:
          'Dès que les 3 membres du jury ont voté, la moyenne et la mention sont calculées et exportables en PDF/Word.',
      },
    ],
  },
  adm: {
    title: 'Guide de démarrage — Administration & Scolarité',
    welcome:
      'Vous orchestrez la conformité administrative, les imports de promotions et le calendrier sans conflit :',
    steps: [
      {
        title: '1. Importer une promotion réelle (Excel / CSV)',
        detail:
          'Rendez-vous dans « Imports & Exports » pour charger un fichier .xlsx ou .csv d’étudiants et de stages en un clic.',
      },
      {
        title: '2. Valider les conventions soumises',
        detail:
          'Filtrez sur « En attente validation » pour approuver ou rejeter les nouvelles demandes des étudiants.',
      },
      {
        title: '3. Planifier les soutenances (zéro conflit)',
        detail:
          'Affectez date, créneau, salle et 2 examinateurs : le moteur bloque automatiquement tout chevauchement de salle ou d’enseignant.',
      },
      {
        title: '4. Produire les états officiels Word / PDF / Excel',
        detail:
          'Générez à tout moment les PV individuels, le rapport institutionnel Word (.docx) ou le classeur Excel complet.',
      },
    ],
  },
  chef: {
    title: 'Guide de démarrage — Direction du Département',
    welcome:
      'Pilotez l’activité académique globale du département grâce aux indicateurs temps réel :',
    steps: [
      {
        title: '1. Suivre les 6 KPI stratégiques',
        detail:
          'Contrôlez le taux de couverture des stages, l’avancement des dépôts PDF, la moyenne générale et le taux d’admission.',
      },
      {
        title: '2. Équilibrer la charge d’encadrement',
        detail:
          'Visualisez instantanément la saturation de chaque enseignant encadreur par rapport au quota réglementaire.',
      },
      {
        title: '3. Auditer les délibérations & mentions',
        detail:
          'Consultez la répartition des mentions (Très Bien à Passable) et ouvrez n’importe quel Procès-Verbal officiel.',
      },
      {
        title: '4. Diffuser le bilan officiel',
        detail:
          'Téléchargez le Rapport Word (.docx), le Bilan PDF paysage ou le Portail Web autonome (.html) prêt à publier.',
      },
    ],
  },
};

export const RoleQuickTourBanner: React.FC<{ role: RoleKey }> = ({ role }) => {
  const { roleToursDismissed, dismissRoleTour, setActiveTab } = useApp();
  if (roleToursDismissed[role]) return null;

  const data = ROLE_QUICK_GUIDES[role];

  return (
    <div className="mb-6 rounded-2xl border border-emerald-300/80 dark:border-emerald-800/80 bg-gradient-to-br from-emerald-50/90 via-white to-teal-50/70 dark:from-emerald-950/50 dark:via-slate-900 dark:to-teal-950/40 p-5 shadow-sm no-print">
      <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-2.5">
          <span className="w-9 h-9 rounded-xl bg-brand-700 text-white flex items-center justify-center shrink-0 shadow-sm">
            <Compass className="w-5 h-5" />
          </span>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-brand-700 dark:text-emerald-400">
                Prise en main guidée
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-emerald-900/70 text-emerald-800 dark:text-emerald-200">
                Spécial {role === 'etu' ? 'Étudiant' : role === 'enc' ? 'Enseignant' : role === 'adm' ? 'Scolarité' : 'Direction'}
              </span>
            </div>
            <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">
              {data.title}
            </h3>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {role === 'etu' && (
            <button
              onClick={() => setActiveTab('tutor_ia')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brand-700 hover:bg-brand-600 text-white text-xs font-bold transition shadow-sm cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" /> Ouvrir mon Tuteur IA
            </button>
          )}
          <button
            onClick={() => setActiveTab('guide')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-brand-600 text-xs font-semibold transition cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5" /> Guide complet
          </button>
          <button
            onClick={() => dismissRoleTour(role)}
            title="Masquer ce guide de bienvenue"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-slate-800 transition cursor-pointer"
          >
            <CheckCircle2 className="w-3.5 h-3.5" /> J’ai compris
          </button>
        </div>
      </div>

      <p className="text-xs text-slate-600 dark:text-slate-300 mb-3.5">{data.welcome}</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {data.steps.map((st, i) => (
          <div
            key={i}
            className="p-3 rounded-xl bg-white/85 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800"
          >
            <div className="font-bold text-xs text-brand-700 dark:text-emerald-400 mb-1">
              {st.title}
            </div>
            <p className="text-[11.5px] text-slate-600 dark:text-slate-400 leading-relaxed">
              {st.detail}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

export const OnboardingWizardModal: React.FC = () => {
  const {
    isOnboardingOpen,
    closeOnboarding,
    launchGuidedRole,
    setIsGuideModalOpen,
    state,
  } = useApp();

  if (!isOnboardingOpen) return null;

  // Trouver un étudiant avec un dossier riche ou nouveau pour la démo
  const etuActive = state.users.find((u) => u.id === 'e5') || state.users.find((u) => u.role === 'etu');
  const encActive = state.users.find((u) => u.id === 't1') || state.users.find((u) => u.role === 'enc');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-md p-4 overflow-y-auto no-print">
      <div className="max-w-3xl w-full rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden my-auto">
        {/* Bandeau supérieur immersif */}
        <div className="hero-immersive text-white p-6 sm:p-8">
          <div className="relative z-10 flex items-start justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full glass-pill text-emerald-200 text-xs font-bold mb-3">
                <Sparkles className="w-3.5 h-3.5" /> Bienvenue sur GeSS Pro v5 — Édition Institutionnelle
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                Qui êtes-vous aujourd’hui ?
              </h2>
              <p className="text-xs sm:text-sm text-emerald-100/90 mt-2 max-w-xl leading-relaxed">
                Pour votre première visite, sélectionnez votre profil afin d’ouvrir directement votre espace de travail avec un <strong>accompagnement pas-à-pas sur mesure</strong>, ou lancez le simulateur interactif complet.
              </p>
            </div>
            <button
              onClick={() => closeOnboarding(true)}
              aria-label="Fermer l'assistant"
              className="p-2 rounded-xl glass-pill hover:bg-white/20 text-white transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Grille des 4 profils guidés */}
        <div className="p-6 sm:p-8 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <button
              onClick={() =>
                launchGuidedRole(
                  'etu',
                  etuActive?.id || null,
                  'main',
                  'Parcours Étudiant activé : suivez votre dossier, déposez un rapport PDF ou consultez l’onglet « Tuteur IA ».'
                )
              }
              className="group text-left p-4 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-emerald-500 bg-slate-50/70 dark:bg-slate-800/40 hover:bg-emerald-50/40 dark:hover:bg-emerald-950/20 transition cursor-pointer"
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                  Je suis Étudiant(e)
                </span>
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-200">
                  + Tuteur IA inclus
                </span>
              </div>
              <div className="font-bold text-sm text-slate-900 dark:text-white group-hover:text-brand-700 dark:group-hover:text-emerald-300">
                Déclarer mon stage, déposer mon PDF & préparer ma soutenance
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Inclut l’assistant IA de méthodologie, génération de plan et simulation de jury.
              </p>
            </button>

            <button
              onClick={() =>
                launchGuidedRole(
                  'enc',
                  encActive?.id || null,
                  'main',
                  'Parcours Enseignant Encadreur : validez vos demandes d’encadrement et saisissez vos notes de jury.'
                )
              }
              className="group text-left p-4 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-teal-500 bg-slate-50/70 dark:bg-slate-800/40 hover:bg-teal-50/40 dark:hover:bg-teal-950/20 transition cursor-pointer"
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-extrabold uppercase tracking-wider text-teal-700 dark:text-teal-400">
                  Je suis Enseignant / Jury
                </span>
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-teal-100 dark:bg-teal-900/60 text-teal-800 dark:text-teal-200">
                  Encadrement & Notes
                </span>
              </div>
              <div className="font-bold text-sm text-slate-900 dark:text-white group-hover:text-teal-700 dark:group-hover:text-teal-300">
                Valider les sujets, lire les rapports PDF & délibérer en jury
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Suivi du quota d’encadrement, consultation des mémoires et édition des PV.
              </p>
            </button>

            <button
              onClick={() =>
                launchGuidedRole(
                  'adm',
                  'a1',
                  'main',
                  'Parcours Scolarité & Administration : validez les conventions, importez vos listes Excel/CSV et planifiez les jurys.'
                )
              }
              className="group text-left p-4 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-sky-500 bg-slate-50/70 dark:bg-slate-800/40 hover:bg-sky-50/40 dark:hover:bg-sky-950/20 transition cursor-pointer"
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-extrabold uppercase tracking-wider text-sky-700 dark:text-sky-400">
                  Administration / Scolarité
                </span>
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-sky-100 dark:bg-sky-900/60 text-sky-800 dark:text-sky-200">
                  Imports & Planning
                </span>
              </div>
              <div className="font-bold text-sm text-slate-900 dark:text-white group-hover:text-sky-700 dark:group-hover:text-sky-300">
                Importer des fichiers Excel/CSV, valider & planifier sans conflit
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Détection automatique des collisions d’horaires, de salles et de membres du jury.
              </p>
            </button>

            <button
              onClick={() =>
                launchGuidedRole(
                  'chef',
                  'c1',
                  'main',
                  'Parcours Chef de Département : supervisez les indicateurs analytiques et téléchargez les rapports Word / PDF.'
                )
              }
              className="group text-left p-4 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-amber-500 bg-slate-50/70 dark:bg-slate-800/40 hover:bg-amber-50/40 dark:hover:bg-amber-950/20 transition cursor-pointer"
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-extrabold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                  Chef de Département
                </span>
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-900/60 text-amber-800 dark:text-amber-200">
                  KPI & Rapports Word/PDF
                </span>
              </div>
              <div className="font-bold text-sm text-slate-900 dark:text-white group-hover:text-amber-700 dark:group-hover:text-amber-300">
                Piloter les statistiques globales, charges & exports officiels
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Vue exécutive sur les taux de réussite, mentions et bilans institutionnels.
              </p>
            </button>
          </div>

          {/* Barre d'actions inférieure */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
            <button
              onClick={() => {
                closeOnboarding(true);
                setIsGuideModalOpen(true);
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-700 hover:bg-brand-600 text-white text-xs font-bold shadow-sm transition cursor-pointer"
            >
              <BookOpen className="w-4 h-4" /> Ouvrir le Mode d’emploi interactif (6 étapes)
            </button>
            <button
              onClick={() => closeOnboarding(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold transition cursor-pointer"
            >
              <HelpCircle className="w-4 h-4" /> Accéder au portail général d’accueil
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
