import * as XLSX from 'xlsx';
import { AppDataState, RoleKey, Stage, User } from '../types';

export interface ParsedImportRow {
  nom: string;
  role: RoleKey;
  meta: string;
  email: string;
  entreprise?: string;
  sujet?: string;
  deb?: string;
  fin?: string;
}

export interface ImportSummary {
  addedUsers: number;
  addedStages: number;
  rowsRead: number;
  preview: ParsedImportRow[];
}

function normalizeRole(raw: string): RoleKey {
  const s = (raw || '').toLowerCase().trim();
  if (s.startsWith('enc') || s.includes('enseign') || s.includes('prof') || s.includes('dr')) {
    return 'enc';
  }
  if (s.startsWith('adm') || s.includes('scolar') || s.includes('secr')) {
    return 'adm';
  }
  if (s.startsWith('chef') || s.includes('dir')) {
    return 'chef';
  }
  return 'etu';
}

function pickField(obj: Record<string, unknown>, candidates: string[]): string {
  const keys = Object.keys(obj);
  for (const cand of candidates) {
    const found = keys.find(
      (k) =>
        k
          .toLowerCase()
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .replace(/[^a-z0-9]/g, '') === cand
    );
    if (found && obj[found] !== undefined && obj[found] !== null) {
      return String(obj[found]).trim();
    }
  }
  return '';
}

export async function parseSpreadsheetFile(file: File): Promise<ParsedImportRow[]> {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: 'array' });
  const firstSheetName = workbook.SheetNames[0];
  if (!firstSheetName) return [];

  const worksheet = workbook.Sheets[firstSheetName];
  const rawRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(worksheet, { defval: '' });

  const parsed: ParsedImportRow[] = [];
  for (const r of rawRows) {
    const nom = pickField(r, ['nom', 'nomcomplet', 'etudiant', 'utilisateur', 'fullname', 'name']);
    if (!nom) continue;

    const roleRaw = pickField(r, ['role', 'profil', 'type', 'statututilisateur']);
    const role = normalizeRole(roleRaw);
    const meta =
      pickField(r, ['meta', 'matricule', 'matriculespecialite', 'detailsacademiques', 'filiere', 'grade']) ||
      (role === 'etu' ? 'Étudiant importé' : role === 'enc' ? 'Enseignant importé' : 'Personnel académique');
    const email =
      pickField(r, ['email', 'emailetudiant', 'courriel', 'mail']) ||
      `${nom.toLowerCase().replace(/[^a-z0-9]/g, '.').replace(/\.+/g, '.')}@univ-yaounde.cm`;
    const entreprise = pickField(r, ['entreprise', 'organisme', 'societe', 'structure']);
    const sujet = pickField(r, ['sujet', 'theme', 'sujetdememoire', 'intitule']);
    const deb = pickField(r, ['datedebut', 'debut', 'deb']) || '2026-07-01';
    const fin = pickField(r, ['datefin', 'fin']) || '2026-10-01';

    parsed.push({ nom, role, meta, email, entreprise, sujet, deb, fin });
  }

  return parsed;
}

export function applySpreadsheetImport(
  currentState: AppDataState,
  rows: ParsedImportRow[]
): { nextState: AppDataState; addedUsers: number; addedStages: number } {
  let nextId = currentState.nextId;
  const users: User[] = [...currentState.users];
  const stages: Stage[] = [...currentState.stages];

  let addedUsers = 0;
  let addedStages = 0;

  const encadreurs = () => users.filter((u) => u.role === 'enc');

  rows.forEach((row, idx) => {
    let existingUser = users.find(
      (u) =>
        u.nom.toLowerCase() === row.nom.toLowerCase() ||
        (row.email && u.email && u.email.toLowerCase() === row.email.toLowerCase())
    );

    if (!existingUser) {
      const uid = `imp_${nextId++}`;
      existingUser = {
        id: uid,
        nom: row.nom,
        role: row.role,
        meta: row.meta,
        email: row.email,
      };
      users.unshift(existingUser);
      addedUsers++;
    }

    if (existingUser.role === 'etu' && row.entreprise && row.sujet) {
      const alreadyHasStage = stages.some(
        (s) => s.etu === existingUser!.id && s.suj.toLowerCase() === row.sujet!.toLowerCase()
      );
      if (!alreadyHasStage) {
        const encList = encadreurs();
        const chosenEnc = encList.length > 0 ? encList[idx % encList.length].id : 't1';
        stages.push({
          id: nextId++,
          etu: existingUser.id,
          ent: row.entreprise,
          suj: row.sujet,
          deb: row.deb || '2026-07-01',
          fin: row.fin || '2026-10-01',
          enc: chosenEnc,
          st: 'valide',
          ok: 'accepte',
          rap: null,
        });
        addedStages++;
      }
    }
  });

  return {
    nextState: {
      ...currentState,
      nextId,
      users,
      stages,
    },
    addedUsers,
    addedStages,
  };
}

export function validateAndRestoreJSON(rawText: string): AppDataState {
  const parsed = JSON.parse(rawText);
  if (!parsed || !Array.isArray(parsed.users) || !Array.isArray(parsed.stages)) {
    throw new Error(
      'Le fichier JSON ne contient pas les collections obligatoires (users, stages).'
    );
  }
  return {
    nextId: Number(parsed.nextId) || 200,
    users: parsed.users,
    stages: parsed.stages,
    sout: Array.isArray(parsed.sout) ? parsed.sout : [],
    tutorHistory: parsed.tutorHistory || {},
  };
}
