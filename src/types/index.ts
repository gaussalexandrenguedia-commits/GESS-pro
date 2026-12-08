export type RoleKey = 'etu' | 'enc' | 'adm' | 'chef';

export interface User {
  id: string;
  nom: string;
  role: RoleKey;
  meta: string;
  email: string;
}

export interface RapportInfo {
  nom: string;
  v: number;
  date: string;
  tailleKo?: number;
  dataUrl?: string; // vrai fichier PDF en base64 si < 2.5 Mo pour ouverture directe
  resumeExtrait?: string;
}

export interface Stage {
  id: number;
  etu: string;
  ent: string;
  ville?: string;
  tuteurPro?: string;
  suj: string;
  deb: string;
  fin: string;
  enc: string;
  st: 'soumis' | 'valide' | 'refuse';
  ok: 'attente' | 'accepte' | 'refuse';
  rap: RapportInfo | null;
}

export interface Soutenance {
  id: number;
  stage: number;
  date: string;
  h: string;
  salle: string;
  jury: string[];
  notes: Record<string, number>;
  appreciation?: string;
}

export interface TutorMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
  category?: 'methodologie' | 'plan' | 'soutenance' | 'diagnostic' | 'general';
  engine?: 'gemini-2.5-flash' | 'local-fallback';
}

export interface AppDataState {
  nextId: number;
  users: User[];
  stages: Stage[];
  sout: Soutenance[];
  tutorHistory: Record<string, TutorMessage[]>; // par ID étudiant
}

export type ActiveTab = 'main' | 'dashboard' | 'users' | 'import_export' | 'tutor_ia' | 'guide';

export interface GuidedStepHint {
  bannerText: string;
  stepNumber?: number;
  roleTarget?: RoleKey;
}
