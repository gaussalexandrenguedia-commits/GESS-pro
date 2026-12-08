import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  CHECKLIST_KEY,
  ONBOARDING_SEEN_KEY,
  ROLE_TOURS_KEY,
  ROLES_META,
  SALLES,
  HEURES,
  STORAGE_KEY,
  THEME_KEY,
  getInitialSeed,
} from '../data/seed';
import {
  ActiveTab,
  AppDataState,
  GuidedStepHint,
  RapportInfo,
  RoleKey,
  Soutenance,
  Stage,
  TutorMessage,
  User,
} from '../types';
import { checkSoutenanceConflicts, getStageById, getUserById } from '../utils/academic';

interface ToastState {
  text: string;
  isError?: boolean;
}

interface AppContextValue {
  state: AppDataState;
  currentUser: User | null;
  currentUserId: string | null;
  activeTab: ActiveTab;
  theme: 'light' | 'dark';
  lastSaved: string;
  toast: ToastState | null;
  guideHint: GuidedStepHint | null;
  pvModalSoutId: number | null;
  isGuideModalOpen: boolean;
  isOnboardingOpen: boolean;
  roleToursDismissed: Record<string, boolean>;
  checklist: Record<string, boolean>;

  // Actions de session & UI
  loginAs: (userId: string, targetTab?: ActiveTab, hint?: GuidedStepHint | null) => void;
  logout: () => void;
  setActiveTab: (tab: ActiveTab) => void;
  toggleTheme: () => void;
  notify: (text: string, isError?: boolean) => void;
  dismissGuideHint: () => void;
  setPvModalSoutId: (id: number | null) => void;
  setIsGuideModalOpen: (open: boolean) => void;
  openOnboarding: () => void;
  closeOnboarding: (markSeen?: boolean) => void;
  dismissRoleTour: (role: RoleKey) => void;
  resetRoleTour: (role: RoleKey) => void;
  toggleChecklistItem: (id: string) => void;
  launchGuidedRole: (role: RoleKey, preferredUserId?: string | null, tab?: ActiveTab, hintText?: string) => void;

  // Actions métiers
  registerOrAddUser: (payload: Omit<User, 'id'>, autoLogin?: boolean) => User;
  updateUser: (user: User) => void;
  deleteUser: (userId: string) => void;
  submitStage: (payload: Omit<Stage, 'id' | 'st' | 'ok' | 'rap'>) => boolean;
  adminCreateStageDirect: (payload: { etu: string; enc: string; ent: string; ville?: string; suj: string }) => void;
  setStageAdminDecision: (stageId: number, decision: 'valide' | 'refuse') => void;
  setStageEncadreurDecision: (stageId: number, decision: 'accepte' | 'refuse') => void;
  uploadStageRapport: (stageId: number, rapport: Omit<RapportInfo, 'v'>) => void;
  scheduleSoutenance: (payload: { stageId: number; date: string; h: string; salle: string; j2: string; j3: string }) => boolean;
  deleteSoutenance: (soutId: number) => void;
  saveJuryNote: (soutId: number, juryUserId: string, note: number, appreciation?: string) => void;
  appendTutorMessages: (studentId: string, messages: TutorMessage[]) => void;
  clearTutorHistory: (studentId: string) => void;

  // Données globales / Import
  replaceFullState: (newState: AppDataState, message?: string) => void;
  resetToDemoSeed: () => void;
  injectExtraTestDossiers: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppDataState>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.users) && Array.isArray(parsed.stages)) {
          return {
            ...parsed,
            sout: Array.isArray(parsed.sout) ? parsed.sout : [],
            tutorHistory: parsed.tutorHistory || {},
          };
        }
      }
    } catch (e) {
      console.error('Erreur chargement localStorage', e);
    }
    return getInitialSeed();
  });

  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<ActiveTab>('main');
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    return (localStorage.getItem(THEME_KEY) as 'light' | 'dark') || 'light';
  });
  const [lastSaved, setLastSaved] = useState<string>(() =>
    new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
  );
  const [toast, setToast] = useState<ToastState | null>(null);
  const [guideHint, setGuideHint] = useState<GuidedStepHint | null>(null);
  const [pvModalSoutId, setPvModalSoutId] = useState<number | null>(null);
  const [isGuideModalOpen, setIsGuideModalOpen] = useState<boolean>(false);

  // Assistant de première utilisation : s'ouvre automatiquement si jamais vu !
  const [isOnboardingOpen, setIsOnboardingOpen] = useState<boolean>(() => {
    return localStorage.getItem(ONBOARDING_SEEN_KEY) !== '1';
  });

  const [roleToursDismissed, setRoleToursDismissed] = useState<Record<string, boolean>>(() => {
    try {
      return JSON.parse(localStorage.getItem(ROLE_TOURS_KEY) || '{}');
    } catch {
      return {};
    }
  });

  const [checklist, setChecklist] = useState<Record<string, boolean>>(() => {
    try {
      return JSON.parse(localStorage.getItem(CHECKLIST_KEY) || '{}');
    } catch {
      return {};
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      setLastSaved(
        new Date().toLocaleTimeString('fr-FR', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        })
      );
    } catch (e) {
      console.warn('Espace localStorage limité', e);
    }
  }, [state]);

  const notify = useCallback((text: string, isError = false) => {
    setToast({ text, isError });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4800);
    return () => clearTimeout(t);
  }, [toast]);

  const currentUser = currentUserId
    ? state.users.find((u) => u.id === currentUserId) || null
    : null;

  const loginAs = useCallback(
    (userId: string, targetTab: ActiveTab = 'main', hint: GuidedStepHint | null = null) => {
      setCurrentUserId(userId);
      setActiveTab(targetTab);
      setGuideHint(hint);
      setIsGuideModalOpen(false);
      setIsOnboardingOpen(false);
      localStorage.setItem(ONBOARDING_SEEN_KEY, '1');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    []
  );

  const logout = useCallback(() => {
    setCurrentUserId(null);
    setGuideHint(null);
    setActiveTab('main');
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const dismissGuideHint = useCallback(() => setGuideHint(null), []);

  const openOnboarding = useCallback(() => setIsOnboardingOpen(true), []);

  const closeOnboarding = useCallback((markSeen = true) => {
    if (markSeen) localStorage.setItem(ONBOARDING_SEEN_KEY, '1');
    setIsOnboardingOpen(false);
  }, []);

  const dismissRoleTour = useCallback((role: RoleKey) => {
    setRoleToursDismissed((prev) => {
      const next = { ...prev, [role]: true };
      localStorage.setItem(ROLE_TOURS_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const resetRoleTour = useCallback((role: RoleKey) => {
    setRoleToursDismissed((prev) => {
      const next = { ...prev, [role]: false };
      localStorage.setItem(ROLE_TOURS_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const toggleChecklistItem = useCallback((id: string) => {
    setChecklist((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      localStorage.setItem(CHECKLIST_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const launchGuidedRole = useCallback(
    (
      role: RoleKey,
      preferredUserId: string | null = null,
      tab: ActiveTab = 'main',
      hintText?: string
    ) => {
      let target = preferredUserId
        ? state.users.find((u) => u.id === preferredUserId && u.role === role)
        : undefined;
      if (!target) {
        target = state.users.find((u) => u.role === role);
      }
      if (!target) {
        const newId = `auto_${state.nextId}`;
        const created: User = {
          id: newId,
          nom: `Compte Démo ${ROLES_META[role].shortLabel}`,
          role,
          meta: ROLES_META[role].subtitle,
          email: `${newId}@univ-yaounde.cm`,
        };
        setState((prev) => ({
          ...prev,
          nextId: prev.nextId + 1,
          users: [created, ...prev.users],
        }));
        target = created;
      }
      loginAs(target.id, tab, hintText ? { bannerText: hintText, roleTarget: role } : null);
    },
    [state.users, state.nextId, loginAs]
  );

  const registerOrAddUser = useCallback(
    (payload: Omit<User, 'id'>, autoLogin = false): User => {
      const newId = `u_${state.nextId}`;
      const newUser: User = {
        id: newId,
        nom: payload.nom.trim(),
        role: payload.role,
        meta: payload.meta.trim() || ROLES_META[payload.role].label,
        email: payload.email.trim(),
      };
      setState((prev) => ({
        ...prev,
        nextId: prev.nextId + 1,
        users: [newUser, ...prev.users],
      }));
      if (autoLogin) {
        loginAs(newId, 'main', {
          bannerText: `Bienvenue ${newUser.nom} ! Voici votre espace ${ROLES_META[newUser.role].label} avec son guide intégré.`,
          roleTarget: newUser.role,
        });
      } else {
        notify(`Profil de ${newUser.nom} ajouté à l'annuaire.`);
      }
      return newUser;
    },
    [state.nextId, loginAs, notify]
  );

  const updateUser = useCallback(
    (updated: User) => {
      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) => (u.id === updated.id ? updated : u)),
      }));
      notify(`Profil de ${updated.nom} mis à jour.`);
    },
    [notify]
  );

  const deleteUser = useCallback(
    (userId: string) => {
      const linked = state.stages.some((s) => s.etu === userId || s.enc === userId);
      if (linked) {
        notify(
          "Suppression refusée : cet utilisateur est rattaché à au moins un dossier de stage.",
          true
        );
        return;
      }
      setState((prev) => ({
        ...prev,
        users: prev.users.filter((u) => u.id !== userId),
      }));
      notify("Utilisateur retiré de l'annuaire.");
    },
    [state.stages, notify]
  );

  const submitStage = useCallback(
    (payload: Omit<Stage, 'id' | 'st' | 'ok' | 'rap'>): boolean => {
      if (payload.fin < payload.deb) {
        notify('La date de fin doit être postérieure à la date de début.', true);
        return false;
      }
      const existingActive = state.stages.some(
        (s) => s.etu === payload.etu && s.st !== 'refuse' && s.ok !== 'refuse'
      );
      if (existingActive) {
        notify('Un dossier de stage actif ou en cours de validation existe déjà.', true);
        return false;
      }
      setState((prev) => ({
        ...prev,
        nextId: prev.nextId + 1,
        stages: [
          ...prev.stages,
          {
            ...payload,
            id: prev.nextId,
            st: 'soumis',
            ok: 'attente',
            rap: null,
          },
        ],
      }));
      notify("Convention de stage soumise avec succès ! En attente du visa de l'administration.");
      return true;
    },
    [state.stages, notify]
  );

  const adminCreateStageDirect = useCallback(
    (payload: { etu: string; enc: string; ent: string; ville?: string; suj: string }) => {
      setState((prev) => ({
        ...prev,
        nextId: prev.nextId + 1,
        stages: [
          ...prev.stages,
          {
            id: prev.nextId,
            etu: payload.etu,
            enc: payload.enc,
            ent: payload.ent.trim(),
            ville: payload.ville?.trim() || 'Yaoundé',
            suj: payload.suj.trim(),
            deb: '2026-07-01',
            fin: '2026-10-01',
            st: 'valide',
            ok: 'accepte',
            rap: null,
          },
        ],
      }));
      notify('Convention enregistrée et activée directement.');
    },
    [notify]
  );

  const setStageAdminDecision = useCallback(
    (stageId: number, decision: 'valide' | 'refuse') => {
      setState((prev) => ({
        ...prev,
        stages: prev.stages.map((s) => (s.id === stageId ? { ...s, st: decision } : s)),
      }));
      notify(
        decision === 'valide'
          ? "Dossier validé par l'administration. Transmis à l'encadreur."
          : "Dossier refusé par l'administration."
      );
    },
    [notify]
  );

  const setStageEncadreurDecision = useCallback(
    (stageId: number, decision: 'accepte' | 'refuse') => {
      setState((prev) => ({
        ...prev,
        stages: prev.stages.map((s) => (s.id === stageId ? { ...s, ok: decision } : s)),
      }));
      notify(
        decision === 'accepte'
          ? 'Encadrement accepté ! Le stage est désormais actif.'
          : "Demande d'encadrement déclinée."
      );
    },
    [notify]
  );

  const uploadStageRapport = useCallback(
    (stageId: number, rapport: Omit<RapportInfo, 'v'>) => {
      let version = 1;
      setState((prev) => ({
        ...prev,
        stages: prev.stages.map((s) => {
          if (s.id !== stageId) return s;
          version = (s.rap ? s.rap.v : 0) + 1;
          return {
            ...s,
            rap: {
              ...rapport,
              v: version,
            },
          };
        }),
      }));
      notify(`Rapport PDF enregistré avec succès (version v${version}).`);
    },
    [notify]
  );

  const scheduleSoutenance = useCallback(
    (payload: {
      stageId: number;
      date: string;
      h: string;
      salle: string;
      j2: string;
      j3: string;
    }): boolean => {
      const s = getStageById(state, payload.stageId);
      if (!s) return false;
      const jury = [s.enc, payload.j2, payload.j3];
      if (new Set(jury).size < 3) {
        notify(
          "Composition invalide : le jury doit réunir 3 enseignants distincts (incluant l'encadreur).",
          true
        );
        return false;
      }
      const conflicts = checkSoutenanceConflicts(
        state,
        payload.date,
        payload.h,
        payload.salle,
        jury
      );
      if (conflicts.length > 0) {
        notify(`Conflit détecté : ${conflicts.join(' · ')}`, true);
        return false;
      }
      const newSout: Soutenance = {
        id: state.nextId,
        stage: s.id,
        date: payload.date,
        h: payload.h,
        salle: payload.salle,
        jury,
        notes: {},
      };
      setState((prev) => ({
        ...prev,
        nextId: prev.nextId + 1,
        sout: [...prev.sout, newSout],
      }));
      notify(`Soutenance de ${getUserById(state, s.etu).nom} planifiée sans aucun conflit !`);
      return true;
    },
    [state, notify]
  );

  const deleteSoutenance = useCallback(
    (soutId: number) => {
      setState((prev) => ({
        ...prev,
        sout: prev.sout.filter((x) => x.id !== soutId),
      }));
      notify('Soutenance annulée. Le dossier redevient éligible à la planification.');
    },
    [notify]
  );

  const saveJuryNote = useCallback(
    (soutId: number, juryUserId: string, note: number, appreciation?: string) => {
      if (Number.isNaN(note) || note < 0 || note > 20) {
        notify('La note saisie doit être comprise entre 0 et 20.', true);
        return;
      }
      setState((prev) => ({
        ...prev,
        sout: prev.sout.map((x) => {
          if (x.id !== soutId) return x;
          return {
            ...x,
            notes: { ...x.notes, [juryUserId]: note },
            appreciation: appreciation !== undefined ? appreciation : x.appreciation,
          };
        }),
      }));
      notify('Note de délibération enregistrée.');
    },
    [notify]
  );

  const appendTutorMessages = useCallback((studentId: string, messages: TutorMessage[]) => {
    setState((prev) => {
      const existing = prev.tutorHistory[studentId] || [];
      return {
        ...prev,
        tutorHistory: {
          ...prev.tutorHistory,
          [studentId]: [...existing, ...messages],
        },
      };
    });
  }, []);

  const clearTutorHistory = useCallback(
    (studentId: string) => {
      setState((prev) => {
        const copy = { ...prev.tutorHistory };
        delete copy[studentId];
        return { ...prev, tutorHistory: copy };
      });
      notify('Historique de conversation avec le Tuteur IA réinitialisé.');
    },
    [notify]
  );

  const replaceFullState = useCallback(
    (newState: AppDataState, message = 'Données importées avec succès.') => {
      setState(newState);
      notify(message);
    },
    [notify]
  );

  const resetToDemoSeed = useCallback(() => {
    setState(getInitialSeed());
    notify('Base de démonstration complète restaurée à son état initial.');
  }, [notify]);

  const injectExtraTestDossiers = useCallback(() => {
    const encs = state.users.filter((u) => u.role === 'enc');
    if (encs.length < 3) {
      notify("Au moins 3 encadreurs sont requis dans l'annuaire.", true);
      return;
    }
    const noms = [
      'Gaston Biya Mvondo',
      'Hélène Ndi Ewane',
      'Ibrahim Moussa Garba',
      'Kévin Talla Fotso',
      'Laure Essomba Manga',
      'Marc-Aurèle Zambo',
    ];
    const entreprises = [
      'Canal+ Cameroun',
      'Société Générale Cameroun',
      'Port Autonome de Douala',
      'SABC Digital Factory',
      'GIMAC Afrique Centrale',
      'ANTIC — CIRT National',
    ];
    const sujets = [
      'Pipeline DevSecOps et analyse statique automatisée des vulnérabilités applicatives',
      'Système distribué d’archivage probant à valeur légale sur stockage objet immuable',
      'Entrepôt analytique temps réel pour l’optimisation du trafic logistique portuaire',
      'Portail unifié d’observabilité OpenTelemetry pour architectures microservices',
      'Détection de fraude monétique interbancaire par réseaux de neurones sur graphes',
      'Audit cryptographique post-quantique des infrastructures PKI gouvernementales',
    ];

    setState((prev) => {
      let nextId = prev.nextId;
      const newUsers = [...prev.users];
      const newStages = [...prev.stages];
      const newSout = [...prev.sout];

      for (let i = 0; i < 3; i++) {
        const idx = (nextId + i) % noms.length;
        const etuId = `etu_${nextId++}`;
        newUsers.unshift({
          id: etuId,
          nom: `${noms[idx]} #${nextId % 90}`,
          role: 'etu',
          meta: `Matricule 24G${200 + (nextId % 700)} · Master 2 Génie Informatique`,
          email: `${etuId}@univ-yaounde.cm`,
        });

        const enc = encs[(nextId + i) % encs.length];
        const stageId = nextId++;
        const mode = i % 3;
        newStages.push({
          id: stageId,
          etu: etuId,
          ent: entreprises[idx],
          ville: i % 2 === 0 ? 'Yaoundé' : 'Douala',
          suj: sujets[idx],
          deb: '2026-07-01',
          fin: '2026-10-10',
          enc: enc.id,
          st: mode === 0 ? 'soumis' : 'valide',
          ok: mode === 0 ? 'attente' : 'accepte',
          rap:
            mode >= 1
              ? {
                  nom: `Memoire_${etuId}_v1.pdf`,
                  v: 1,
                  date: new Date().toLocaleDateString('fr-FR'),
                  tailleKo: 2450,
                }
              : null,
        });

        if (mode === 2) {
          const others = encs.filter((e) => e.id !== enc.id);
          const jury = [enc.id, others[0].id, others[1].id];
          const base = 13.5 + (nextId % 4);
          newSout.push({
            id: nextId++,
            stage: stageId,
            date: `2026-12-${20 + (nextId % 8)}`,
            h: HEURES[nextId % HEURES.length],
            salle: SALLES[nextId % SALLES.length],
            jury,
            notes: { [jury[0]]: base, [jury[1]]: base + 0.5, [jury[2]]: base - 0.5 },
            appreciation: 'Dossier complet généré automatiquement pour les tests de délibération.',
          });
        }
      }

      return { ...prev, nextId, users: newUsers, stages: newStages, sout: newSout };
    });

    notify('3 nouveaux dossiers complets injectés (1 soumis, 1 prêt à planifier, 1 délibéré).');
  }, [state.users, notify]);

  return (
    <AppContext.Provider
      value={{
        state,
        currentUser,
        currentUserId,
        activeTab,
        theme,
        lastSaved,
        toast,
        guideHint,
        pvModalSoutId,
        isGuideModalOpen,
        isOnboardingOpen,
        roleToursDismissed,
        checklist,
        loginAs,
        logout,
        setActiveTab,
        toggleTheme,
        notify,
        dismissGuideHint,
        setPvModalSoutId,
        setIsGuideModalOpen,
        openOnboarding,
        closeOnboarding,
        dismissRoleTour,
        resetRoleTour,
        toggleChecklistItem,
        launchGuidedRole,
        registerOrAddUser,
        updateUser,
        deleteUser,
        submitStage,
        adminCreateStageDirect,
        setStageAdminDecision,
        setStageEncadreurDecision,
        uploadStageRapport,
        scheduleSoutenance,
        deleteSoutenance,
        saveJuryNote,
        appendTutorMessages,
        clearTutorHistory,
        replaceFullState,
        resetToDemoSeed,
        injectExtraTestDossiers,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp doit être utilisé dans un AppProvider');
  return ctx;
}
