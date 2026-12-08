# GeSS Pro v5 — Système Modulaire de Gestion des Stages, Soutenances & Tutorat IA

**GeSS Pro v5** est une plateforme académique modulaire (React 19 + TypeScript + Vite + Tailwind CSS v4) permettant de piloter l'intégralité du cycle des stages et des soutenances universitaires avec un accompagnement interactif dès la première visite.

## Nouveautés majeures de l'édition modulaire v5

1. **Architecture modulaire complète (`src/`)** :
   - Découpage strict par responsabilités : `types/`, `data/`, `context/`, `utils/`, `services/` et `components/` (vues métiers, tutorat IA, guide interactif, modales).
2. **Onboarding & Mode d'emploi interactif de première visite** :
   - **Assistant « Qui êtes-vous aujourd'hui ? »** affiché automatiquement à la première ouverture pour orienter immédiatement l'étudiant, l'enseignant, la scolarité ou le chef de département vers son espace dédié.
   - **Bannière d'accompagnement en 4 étapes** propre à chaque rôle lors de l'accès à son espace.
   - **Simulateur interactif en 6 étapes** branché en direct sur les dossiers réels.
3. **Tutorat Académique IA propulsé par Google Gemini 2.5 Flash (`StudentAITutor`)** :
   - Intégration du SDK officiel `@google/genai` configuré sur le modèle `gemini-2.5-flash`.
   - **Transmission automatique en temps réel du dossier complet de l'étudiant** (nom, matricule, filière, entreprise, ville, tuteur professionnel, sujet exact du mémoire, directeur académique, statut sur 6 étapes, fichier PDF versionné, date/salle/membres du jury et notes) directement dans le `systemInstruction` de Gemini, avec bouton **« Voir JSON IA »** pour inspecter le payload exact transmis.
   - Clé API configurable via `.env.local` (`VITE_GEMINI_API_KEY`) ou directement dans l'interface du Tuteur IA, avec relais méthodologique hors-ligne intégré.
4. **Fonctionnalités d'Importation Réelle** :
   - **Import Excel (`.xlsx`, `.xls`) et CSV (`.csv`)** avec aperçu de validation avant fusion dans la base et téléchargement d'un modèle Excel pré-formaté.
   - **Dépôt réel de mémoires PDF (`.pdf`)** côté étudiant avec gestion des versions (`v1`, `v2`...) et réouverture directe.
   - **Restauration complète d'archives JSON (`.json`)**.
5. **Catalogue complet d'Exportations Professionnelles** :
   - **Microsoft Word (`.docx`)** : Bilan institutionnel complet, Procès-Verbaux individuels de soutenance et Conventions de stage.
   - **PDF Vectoriel (`.pdf`)** : Bilan officiel A4 Paysage multi-tableaux et Procès-Verbaux officiels signables.
   - **Classeur Excel multi-feuilles (`.xlsx`)** : 3 onglets (*Stages_Soutenances*, *Annuaire_Utilisateurs*, *Calendrier_Jurys*).
   - **Portail Web autonome (`.html`)**, **CSV UTF-8 (`.csv`)** et **Sauvegarde JSON (`.json`)**.

## Structure du projet

```text
GESS-pro/
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── src/
    ├── App.tsx
    ├── main.tsx
    ├── index.css
    ├── types/
    │   └── index.ts
    ├── data/
    │   └── seed.ts                  # Jeu de données académique enrichi (17 profils, 9 stages, 3 jurys)
    ├── context/
    │   └── AppContext.tsx           # État global, persistance locale & actions métiers
    ├── utils/
    │   └── academic.ts              # Calculs de notes, mentions et détection de conflits
    ├── services/
    │   ├── aiTutorService.ts        # Moteur de Tutorat Académique IA contextuel
    │   ├── exportService.ts         # Générateurs Word (.docx), PDF (.pdf), Excel (.xlsx), CSV, HTML, JSON
    │   └── importService.ts         # Parseurs réels Excel (.xlsx), CSV et JSON
    └── components/
        ├── common/
        │   ├── Badges.tsx
        │   └── SoutenancesTable.tsx
        ├── guide/
        │   ├── OnboardingTour.tsx   # Assistant 1ère visite + Guide contextuel par rôle
        │   └── InteractiveGuide.tsx # Mode d'emploi interactif & Simulateur 6 étapes
        ├── modals/
        │   └── PVModal.tsx          # Procès-Verbal officiel (Impression + Export Word & PDF)
        ├── tutor/
        │   └── StudentAITutor.tsx   # Interface de coaching IA pour étudiants
        └── views/
            ├── LoginScreen.tsx
            ├── StudentView.tsx
            ├── EncadreurView.tsx
            ├── AdminView.tsx
            ├── DashboardView.tsx
            ├── UsersManagerView.tsx
            └── ImportExportHubView.tsx
```

## Lancement en local

```bash
npm install
npm run dev
```

Application accessible sur `http://localhost:3000`.
