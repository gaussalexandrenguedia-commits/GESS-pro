import { AppDataState, Soutenance, Stage, User } from '../types';

export function formatDateFr(dateIso?: string): string {
  if (!dateIso) return '—';
  if (dateIso.includes('/')) return dateIso;
  const parts = dateIso.split('-');
  if (parts.length !== 3) return dateIso;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

export function getUserById(state: AppDataState, id: string): User {
  return (
    state.users.find((u) => u.id === id) || {
      id,
      nom: 'Utilisateur inconnu',
      role: 'etu',
      meta: 'Non renseigné',
      email: '',
    }
  );
}

export function getStageById(state: AppDataState, id: number): Stage | undefined {
  return state.stages.find((s) => s.id === id);
}

export function getSoutenanceByStage(state: AppDataState, stageId: number): Soutenance | undefined {
  return state.sout.find((x) => x.stage === stageId);
}

export function isStageActive(s: Stage): boolean {
  return s.st === 'valide' && s.ok === 'accepte';
}

export function getFinalGrade(sout?: Soutenance): number | null {
  if (!sout || !sout.jury.length) return null;
  const grades = sout.jury.map((j) => sout.notes[j]);
  if (grades.some((n) => n === undefined || n === null || Number.isNaN(Number(n)))) {
    return null;
  }
  const avg = grades.reduce((acc, val) => acc + Number(val), 0) / grades.length;
  return Math.round(avg * 100) / 100;
}

export function getMention(grade: number | null): string {
  if (grade === null) return 'En attente';
  if (grade >= 16) return 'Très Bien';
  if (grade >= 14) return 'Bien';
  if (grade >= 12) return 'Assez Bien';
  if (grade >= 10) return 'Passable';
  return 'Ajourné';
}

export interface StageStatusInfo {
  code: 'refuse' | 'soumis' | 'attente' | 'actif' | 'rapport' | 'planifie' | 'note';
  label: string;
  cls: string;
  stepIndex: number; // 1..6
}

export function getStageStatusInfo(state: AppDataState, s: Stage): StageStatusInfo {
  if (s.st === 'refuse') {
    return {
      code: 'refuse',
      label: "Refusé par l'administration",
      cls: 'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800',
      stepIndex: 0,
    };
  }
  if (s.ok === 'refuse') {
    return {
      code: 'refuse',
      label: "Refusé par l'encadreur",
      cls: 'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800',
      stepIndex: 0,
    };
  }
  if (s.st === 'soumis') {
    return {
      code: 'soumis',
      label: 'En attente de validation',
      cls: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800',
      stepIndex: 1,
    };
  }
  if (s.ok === 'attente') {
    return {
      code: 'attente',
      label: "En attente de l'encadreur",
      cls: 'bg-orange-50 text-orange-800 border-orange-200 dark:bg-orange-950/60 dark:text-orange-300 dark:border-orange-800',
      stepIndex: 2,
    };
  }

  const sout = getSoutenanceByStage(state, s.id);
  if (sout) {
    const finalGrade = getFinalGrade(sout);
    if (finalGrade !== null) {
      return {
        code: 'note',
        label: 'Soutenance délibérée',
        cls: 'bg-indigo-50 text-indigo-800 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800',
        stepIndex: 6,
      };
    }
    return {
      code: 'planifie',
      label: 'Soutenance planifiée',
      cls: 'bg-sky-50 text-sky-800 border-sky-200 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800',
      stepIndex: 5,
    };
  }

  if (s.rap) {
    return {
      code: 'rapport',
      label: 'Rapport PDF déposé',
      cls: 'bg-teal-50 text-teal-800 border-teal-200 dark:bg-teal-950/60 dark:text-teal-300 dark:border-teal-800',
      stepIndex: 4,
    };
  }

  return {
    code: 'actif',
    label: 'Stage actif en cours',
    cls: 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800',
    stepIndex: 3,
  };
}

export function checkSoutenanceConflicts(
  state: AppDataState,
  date: string,
  h: string,
  salle: string,
  jury: string[],
  skipSoutId = 0
): string[] {
  const errors: string[] = [];
  state.sout
    .filter((x) => x.id !== skipSoutId && x.date === date && x.h === h)
    .forEach((x) => {
      if (x.salle === salle) {
        errors.push(`La salle « ${salle} » est déjà réservée le ${formatDateFr(date)} à ${h}`);
      }
      jury.forEach((j) => {
        if (x.jury.includes(j)) {
          errors.push(
            `${getUserById(state, j).nom} siège déjà dans un autre jury sur ce créneau (${h})`
          );
        }
      });
    });
  return errors;
}
