# GeSS Pro — Système Institutionnel de Gestion des Stages et Soutenances

**GeSS Pro** est une application web de gestion académique permettant de suivre de bout en bout le cycle des stages et des soutenances universitaires.

## Fonctionnalités principales

- **Multi-rôles & Espaces dédiés** :
  - **Étudiant** : déclaration de fiche de stage, suivi des validations, dépôt versionné du rapport PDF, consultation de la convocation et des résultats de soutenance.
  - **Encadreur / Membre de jury** : validation ou refus des demandes d'encadrement (avec plafond configurable), suivi des stagiaires, saisie des notes de jury.
  - **Administration** : validation administrative des stages, affectation d'encadreurs, planification des soutenances avec détection automatique des conflits (salle, créneau horaire, disponibilité du jury).
  - **Chef de département** : pilotage global, indicateurs analytiques, supervision de l'annuaire et génération des procès-verbaux officiels.
- **Tableau de bord analytique** : statistiques en temps réel, répartition des mentions, avancement des dossiers et taux de couverture.
- **Procès-Verbaux (PV) officiels** : génération prête à l'impression avec calcul automatique de la moyenne finale et de la mention.
- **Portabilité & Exportations** : export Web autonome (portail public de consultation), export CSV (tableur), sauvegarde et restauration complète au format JSON.
- **Mode d'emploi interactif intégré** : guide utilisateur avec actions guidées en un clic et thème clair/sombre.

## Démarrage rapide

### Utilisation locale

Aucun build n'est requis pour la version actuelle :

```bash
# Avec Python
python3 -m http.server 3000 --bind 0.0.0.0
```

Puis ouvrez `http://localhost:3000` dans votre navigateur (ou ouvrez directement `index.html`).

## Structure du dépôt

```text
.
├── index.html   # Application principale GeSS Pro (interface, logique métier, SVG)
├── .gitignore   # Fichiers ignorés par Git
└── README.md    # Documentation du projet
```
