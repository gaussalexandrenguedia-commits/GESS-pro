import { AppDataState, RoleKey } from '../types';

export const STORAGE_KEY = 'gess_pro_v5_modular';
export const ONBOARDING_SEEN_KEY = 'gess_pro_v5_onboarding_seen';
export const ROLE_TOURS_KEY = 'gess_pro_v5_role_tours';
export const CHECKLIST_KEY = 'gess_pro_v5_checklist';
export const THEME_KEY = 'gess_pro_v5_theme';

export const SALLES = [
  'Salle A — Amphi Turing',
  'Salle B — Labo Réseaux',
  'Salle C — Conseil Académique',
  'Salle D — Visioconférence',
];

export const HEURES = ['08h00', '10h00', '13h30', '15h30'];

export const CAP_ENCADREMENT = 4;

export const ROLES_META: Record<
  RoleKey,
  {
    label: string;
    shortLabel: string;
    subtitle: string;
    badgeCls: string;
    accentCls: string;
  }
> = {
  etu: {
    label: 'Étudiant',
    shortLabel: 'Étudiant',
    subtitle: 'Convention, dépôt PDF, convocation & Tutorat IA',
    badgeCls:
      'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/70 dark:text-emerald-300 dark:border-emerald-800',
    accentCls: 'from-emerald-600 to-teal-700',
  },
  enc: {
    label: 'Enseignant Encadreur',
    shortLabel: 'Encadreur',
    subtitle: 'Validation des sujets, suivi des mémoires & notation Jury',
    badgeCls:
      'bg-teal-50 text-teal-800 border-teal-200 dark:bg-teal-950/70 dark:text-teal-300 dark:border-teal-800',
    accentCls: 'from-teal-600 to-cyan-700',
  },
  adm: {
    label: 'Administration & Scolarité',
    shortLabel: 'Administration',
    subtitle: 'Contrôle des dossiers, imports Excel/CSV & planification',
    badgeCls:
      'bg-sky-50 text-sky-800 border-sky-200 dark:bg-sky-950/70 dark:text-sky-300 dark:border-sky-800',
    accentCls: 'from-slate-700 to-slate-900',
  },
  chef: {
    label: 'Chef de Département',
    shortLabel: 'Direction',
    subtitle: 'Pilotage KPI, équilibre des charges & exports officiels',
    badgeCls:
      'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/70 dark:text-amber-300 dark:border-amber-800',
    accentCls: 'from-amber-600 to-orange-700',
  },
};

export function getInitialSeed(): AppDataState {
  return {
    nextId: 120,
    users: [
      // Étudiants (10 profils couvrant tous les cas de figure)
      {
        id: 'e1',
        nom: 'Amina Ngo Mback',
        role: 'etu',
        meta: 'Matricule 23G014 · Master 2 Génie Logiciel',
        email: 'amina.ngo@univ-yaounde.cm',
      },
      {
        id: 'e2',
        nom: 'Brice Tchoua Nkem',
        role: 'etu',
        meta: 'Matricule 23G042 · Master 2 Réseaux & Télécoms',
        email: 'brice.tchoua@univ-yaounde.cm',
      },
      {
        id: 'e3',
        nom: 'Carine Fouda Essomba',
        role: 'etu',
        meta: "Matricule 23G089 · Master 2 Systèmes d'Information",
        email: 'carine.fouda@univ-yaounde.cm',
      },
      {
        id: 'e4',
        nom: 'David Kameni Talla',
        role: 'etu',
        meta: 'Matricule 23G105 · Master 2 Cybersécurité',
        email: 'david.kameni@univ-yaounde.cm',
      },
      {
        id: 'e5',
        nom: 'Estelle Mballa Ondoa',
        role: 'etu',
        meta: 'Matricule 23G118 · Master 2 Science des Données & IA',
        email: 'estelle.mballa@univ-yaounde.cm',
      },
      {
        id: 'e6',
        nom: 'Franck Ndjock Biloa',
        role: 'etu',
        meta: 'Matricule 23G130 · Licence Pro Génie Logiciel',
        email: 'franck.ndjock@univ-yaounde.cm',
      },
      {
        id: 'e7',
        nom: 'Grace Ewane Moukouri',
        role: 'etu',
        meta: 'Matricule 23G144 · Master 2 Architecture Cloud & DevOps',
        email: 'grace.ewane@univ-yaounde.cm',
      },
      {
        id: 'e8',
        nom: 'Hervé Njoya Mfoumou',
        role: 'etu',
        meta: 'Matricule 23G159 · Master 2 Science des Données & IA',
        email: 'herve.njoya@univ-yaounde.cm',
      },
      {
        id: 'e9',
        nom: 'Inès Atangana Bella',
        role: 'etu',
        meta: "Matricule 23G172 · Licence Pro Systèmes d'Information",
        email: 'ines.atangana@univ-yaounde.cm',
      },
      {
        id: 'e10',
        nom: 'Joël Kengne Djomo',
        role: 'etu',
        meta: 'Matricule 23G188 · Master 2 Cybersécurité',
        email: 'joel.kengne@univ-yaounde.cm',
      },

      // Encadreurs / Enseignants (5 profils)
      {
        id: 't1',
        nom: 'Pr Samuel Mbarga',
        role: 'enc',
        meta: 'Professeur Titulaire · Génie Logiciel & IA',
        email: 's.mbarga@univ-yaounde.cm',
      },
      {
        id: 't2',
        nom: 'Pr Clarisse Ngono',
        role: 'enc',
        meta: 'Maître de Conférences · Réseaux & Cybersécurité',
        email: 'c.ngono@univ-yaounde.cm',
      },
      {
        id: 't3',
        nom: 'Dr Armand Fotso',
        role: 'enc',
        meta: 'Chargé de Cours · Science des Données & BI',
        email: 'a.fotso@univ-yaounde.cm',
      },
      {
        id: 't4',
        nom: 'Dr Mireille Kamga',
        role: 'enc',
        meta: 'Chargée de Cours · Cloud Computing & DevOps',
        email: 'm.kamga@univ-yaounde.cm',
      },
      {
        id: 't5',
        nom: 'Dr Léopold Ebogo',
        role: 'enc',
        meta: "Chargé de Cours · Audit SI & Gouvernance",
        email: 'l.ebogo@univ-yaounde.cm',
      },

      // Administration & Direction
      {
        id: 'a1',
        nom: 'Mme Chantal Abena (Scolarité)',
        role: 'adm',
        meta: 'Cheffe du Service des Stages & Planification',
        email: 'scolarite.info@univ-yaounde.cm',
      },
      {
        id: 'c1',
        nom: 'Pr Jean-Marc Ekotto',
        role: 'chef',
        meta: "Chef du Département de Génie Informatique",
        email: 'direction.info@univ-yaounde.cm',
      },
    ],
    stages: [
      {
        id: 1,
        etu: 'e3',
        ent: 'Express Union FinTech',
        ville: 'Yaoundé',
        tuteurPro: 'M. Rodrigue Nkoa',
        suj: 'Conception et sécurisation cryptographique d’une API de rapprochement interbancaire temps réel',
        deb: '2026-06-15',
        fin: '2026-09-30',
        enc: 't1',
        st: 'valide',
        ok: 'accepte',
        rap: {
          nom: 'Memoire_M2_Carine_Fouda_v2.pdf',
          v: 2,
          date: '14/11/2026',
          tailleKo: 2840,
        },
      },
      {
        id: 2,
        etu: 'e2',
        ent: 'Orange Cameroun',
        ville: 'Douala',
        tuteurPro: 'Mme Nadège Epée',
        suj: 'Supervision prédictive d’un cœur de réseau 5G par télémétrie streaming et détection d’anomalies',
        deb: '2026-07-01',
        fin: '2026-10-15',
        enc: 't2',
        st: 'valide',
        ok: 'accepte',
        rap: {
          nom: 'Rapport_Brice_Tchoua_5G_v1.pdf',
          v: 1,
          date: '20/11/2026',
          tailleKo: 3120,
        },
      },
      {
        id: 3,
        etu: 'e4',
        ent: 'MTN Cameroon',
        ville: 'Douala',
        tuteurPro: 'M. Cédric Mouelle',
        suj: 'Système SIEM automatisé de détection d’intrusions réseau basé sur l’apprentissage fédéré',
        deb: '2026-07-10',
        fin: '2026-10-25',
        enc: 't2',
        st: 'valide',
        ok: 'accepte',
        rap: {
          nom: 'Memoire_Kameni_SIEM_v1.pdf',
          v: 1,
          date: '28/11/2026',
          tailleKo: 1950,
        },
      },
      {
        id: 4,
        etu: 'e7',
        ent: 'Camtel DataCenter Zamengoué',
        ville: 'Yaoundé',
        tuteurPro: 'Ing. Patrick Olinga',
        suj: 'Orchestration multi-clusters Kubernetes haute disponibilité et stratégie GitOps souveraine',
        deb: '2026-06-20',
        fin: '2026-09-30',
        enc: 't4',
        st: 'valide',
        ok: 'accepte',
        rap: {
          nom: 'Memoire_Grace_Ewane_K8s_v3.pdf',
          v: 3,
          date: '10/11/2026',
          tailleKo: 4110,
        },
      },
      {
        id: 5,
        etu: 'e8',
        ent: 'BEAC — Direction des Systèmes d’Information',
        ville: 'Yaoundé',
        tuteurPro: 'Dr Christian Zogo',
        suj: 'Entrepôt décisionnel Lakehouse et tableaux de bord macroéconomiques automatisés en zone CEMAC',
        deb: '2026-07-01',
        fin: '2026-10-10',
        enc: 't3',
        st: 'valide',
        ok: 'accepte',
        rap: {
          nom: 'Memoire_Herve_Njoya_BEAC_v1.pdf',
          v: 1,
          date: '02/12/2026',
          tailleKo: 2680,
        },
      },
      {
        id: 6,
        etu: 'e5',
        ent: 'Afriland First Bank',
        ville: 'Yaoundé',
        tuteurPro: 'M. Serge Tagne',
        suj: 'Modélisation prédictive explicable (XAI) du risque de défaut de crédit PME',
        deb: '2026-08-01',
        fin: '2026-11-15',
        enc: 't3',
        st: 'valide',
        ok: 'accepte',
        rap: null,
      },
      {
        id: 7,
        etu: 'e6',
        ent: 'Campost Digital',
        ville: 'Yaoundé',
        tuteurPro: 'Mme Sylvie Onana',
        suj: 'Refonte progressive en micro-frontends du portail national de traçabilité des colis',
        deb: '2026-08-10',
        fin: '2026-11-20',
        enc: 't1',
        st: 'valide',
        ok: 'attente',
        rap: null,
      },
      {
        id: 8,
        etu: 'e1',
        ent: 'ENEO Cameroun',
        ville: 'Douala',
        tuteurPro: 'M. Blaise Ngassa',
        suj: 'Plateforme IoT et application mobile hors-ligne de télérelève intelligente des compteurs prépayés',
        deb: '2026-09-01',
        fin: '2026-12-05',
        enc: 't4',
        st: 'soumis',
        ok: 'attente',
        rap: null,
      },
      {
        id: 9,
        etu: 'e9',
        ent: 'CNPS Cameroun',
        ville: 'Yaoundé',
        tuteurPro: 'M. Fabrice Essono',
        suj: 'Dématérialisation et signature électronique qualifiée des dossiers d’allocations familiales',
        deb: '2026-08-15',
        fin: '2026-11-30',
        enc: 't5',
        st: 'soumis',
        ok: 'attente',
        rap: null,
      },
      // Note: e10 (Joël Kengne) n'a pas encore soumis de stage -> idéal pour tester l'étape 1 !
    ],
    sout: [
      {
        id: 1,
        stage: 1,
        date: '2026-12-10',
        h: '08h00',
        salle: 'Salle A — Amphi Turing',
        jury: ['t1', 't3', 't5'],
        notes: { t1: 17.0, t3: 16.0, t5: 16.5 },
        appreciation:
          'Excellent travail d’ingénierie logicielle, démonstration convaincante et maîtrise remarquable des protocoles de sécurité bancaire.',
      },
      {
        id: 2,
        stage: 4,
        date: '2026-12-10',
        h: '10h00',
        salle: 'Salle B — Labo Réseaux',
        jury: ['t4', 't1', 't2'],
        notes: { t4: 15.5, t1: 14.5, t2: 15.0 },
        appreciation:
          'Architecture Cloud solide et bien documentée. Déploiement GitOps fonctionnel présenté en direct.',
      },
      {
        id: 3,
        stage: 2,
        date: '2026-12-15',
        h: '10h00',
        salle: 'Salle A — Amphi Turing',
        jury: ['t2', 't1', 't3'],
        notes: { t2: 15.5, t1: 14.5 }, // En attente de la 3ème note (Dr Fotso t3) -> parfait pour tester la notation !
      },
    ],
    tutorHistory: {},
  };
}
