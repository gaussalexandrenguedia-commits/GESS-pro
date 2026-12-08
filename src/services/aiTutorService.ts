import { AppDataState, Soutenance, Stage, TutorMessage, User } from '../types';
import { formatDateFr, getFinalGrade, getMention, getUserById } from '../utils/academic';

export interface TutorContext {
  student: User;
  stage?: Stage;
  soutenance?: Soutenance;
  state: AppDataState;
}

export function generateWelcomeTutorMessage(ctx: TutorContext): TutorMessage {
  const { student, stage, soutenance } = ctx;
  const firstName = student.nom.split(' ')[0];

  let statusAdvice = '';
  if (!stage) {
    statusAdvice =
      "Je vois que tu n'as pas encore soumis ta convention de stage. Je peux t'aider à formuler une problématique solide et un intitulé académique percutant avant ton dépôt !";
  } else if (!stage.rap) {
    statusAdvice = `Tu travailles actuellement chez **${stage.ent}** sur le thème : *« ${stage.suj} »*. Ton prochain jalon clé est la rédaction et le dépôt de ton mémoire PDF. Je peux te générer un plan détaillé sur mesure ou relire ton résumé !`;
  } else if (!soutenance) {
    statusAdvice = `Bravo, ton mémoire **${stage.rap.nom}** (v${stage.rap.v}) est bien déposé ! Pendant que la scolarité planifie ton jury, préparons ton pitch de soutenance de 15 minutes et les questions probables des examinateurs.`;
  } else {
    const g = getFinalGrade(soutenance);
    if (g === null) {
      statusAdvice = `Ta soutenance est programmée le **${formatDateFr(soutenance.date)} à ${soutenance.h}** (${soutenance.salle}). Entraînons-nous aux questions-réponses du jury !`;
    } else {
      statusAdvice = `Félicitations pour ta soutenance délibérée à **${g.toFixed(2)}/20 (Mention ${getMention(g)})** ! Je reste disponible pour préparer ta valorisation professionnelle (article scientifique, CV ou synthèse exécutive).`;
    }
  }

  return {
    id: 'welcome_' + student.id,
    sender: 'ai',
    timestamp: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
    category: 'general',
    text: `Bonjour **${firstName}** ! Je suis ton **Tuteur Académique IA GeSS Pro**.\n\n${statusAdvice}\n\nUtilise les boutons d'assistance rapide ci-dessous ou pose-moi directement ta question (ex. *plan du mémoire, problématique, simulation de jury, résumé français/anglais, normes bibliographiques*).`,
  };
}

export function generateTutorResponse(prompt: string, ctx: TutorContext): TutorMessage {
  const q = prompt.toLowerCase();
  const { student, stage, soutenance, state } = ctx;
  const sujet = stage?.suj || 'ton futur thème d’ingénierie informatique';
  const entreprise = stage?.ent || "ton organisme d'accueil";
  const encadreur = stage ? getUserById(state, stage.enc).nom : 'ton encadreur académique';

  let answer = '';
  let category: TutorMessage['category'] = 'general';

  if (q.includes('plan') || q.includes('sommaire') || q.includes('chapitre') || q.includes('structur')) {
    category = 'plan';
    answer = `Voici une proposition de **plan académique normalisé (IMRaD / Ingénierie)** adapté à ton sujet chez **${entreprise}** (*« ${sujet} »*) :

1. **Pages liminaires** : Dédicace, Remerciements (incluant ${encadreur} et l'équipe de ${entreprise}), Résumé FR / Abstract EN, Liste des figures et acronymes.
2. **Introduction Générale (3–4 pages)** : Contexte général, présentation succincte du problème, question de recherche, objectifs (général & spécifiques) et annonce du plan.
3. **Chapitre 1 — Cadre contextuel et analyse de l’existant** : Présentation ciblée de ${entreprise}, étude critique du système actuel, identification des limites techniques et cahier des charges fonctionnel/non-fonctionnel.
4. **Chapitre 2 — État de l’art et choix méthodologiques** : Revue comparative des architectures/algorithmes existants, justification rigoureuse des technologies retenues et méthode de conduite de projet.
5. **Chapitre 3 — Conception et modélisation détaillée** : Architecture globale, modélisation (UML / C4 / pipeline de données), politique de sécurité et maquettage.
6. **Chapitre 4 — Implémentation, tests et évaluation des résultats** : Environnement matériel/logiciel, extraits clés commentés, protocole de validation (métriques de performance, sécurité, charge) et discussion critique.
7. **Conclusion Générale & Perspectives** : Bilan par rapport aux objectifs initiaux, apports personnels et pistes d’évolution industrielle.
8. **Références bibliographiques (norme IEEE ou APA) & Annexes**.`;
  } else if (
    q.includes('problématique') ||
    q.includes('problematique') ||
    q.includes('objectif') ||
    q.includes('hypoth')
  ) {
    category = 'methodologie';
    answer = `Pour formuler une **problématique scientifique et technique solide** autour de *« ${sujet} »* chez **${entreprise}**, structure ta réflexion en entonnoir :

• **Constat de terrain** : Actuellement au sein de ${entreprise}, quels goulots d'étranglement observes-tu (latence, risque opérationnel, absence d'automatisation, manque de traçabilité) ?
• **Question centrale recommandée** :
  *« Dans quelle mesure la mise en œuvre d'une architecture dédiée à [${sujet}] permet-elle d'optimiser la fiabilité, la sécurité et la performance opérationnelle au sein de ${entreprise} tout en respectant les contraintes de coût et d'interopérabilité ? »*
• **3 Objectifs spécifiques mesurables (SMART)** :
  1. Cartographier l'existant et spécifier les exigences critiques de sécurité et de scalabilité.
  2. Concevoir et prototyper un module fonctionnel répondant aux cas d'usage prioritaires.
  3. Évaluer expérimentalement le gain obtenu (temps de réponse, taux d'erreur, disponibilité) avant déploiement.`;
  } else if (
    q.includes('jury') ||
    q.includes('question') ||
    q.includes('soutenance') ||
    q.includes('pitch') ||
    q.includes('oral')
  ) {
    category = 'soutenance';
    const juryInfo = soutenance
      ? `Ton jury prévu le **${formatDateFr(soutenance.date)} à ${soutenance.h}** (${soutenance.salle}) est composé de : **${soutenance.jury.map((j) => getUserById(state, j).nom).join(', ')}**.`
      : `Ton jury sera composé de 3 enseignants dont **${encadreur}**.`;

    answer = `Préparation intensive à la **Soutenance Orale** (${juryInfo}) :

**1. Minutage idéal de ton exposé (15 minutes chrono) :**
• **00:00 – 02:30** : Accroche, contexte chez ${entreprise} et problématique claire.
• **02:30 – 05:30** : Analyse critique de l'existant et justification de tes choix d'architecture (pourquoi cette solution plutôt qu'une autre ?).
• **05:30 – 10:00** : Cœur de ta contribution technique + démonstration ciblée sur le scénario métier principal.
• **10:00 – 13:30** : Résultats chiffrés, tests de robustesse/sécurité et limites honnêtes.
• **13:30 – 15:00** : Conclusion synthétique et perspectives d'évolution.

**2. Les 5 questions pièges fréquentes du jury sur ton thème :**
1. *« Pourquoi avez-vous retenu cette stack technologique plutôt qu'une alternative open-source concurrente ? »*
2. *« Comment votre solution passe-t-elle à l'échelle si le volume de transactions de ${entreprise} est multiplié par 10 ? »*
3. *« Quelles mesures concrètes garantissent la confidentialité et l'intégrité des données traitées ? »*
4. *« Quelle a été votre contribution strictement personnelle par rapport à l'équipe de ${entreprise} ? »*
5. *« Si vous aviez 4 semaines supplémentaires, quel composant refactoriseriez-vous en priorité ? »*`;
  } else if (q.includes('résumé') || q.includes('resume') || q.includes('abstract')) {
    category = 'methodologie';
    answer = `Voici un **canevas prêt à adapter** (200–250 mots) pour le **Résumé / Abstract** de quatrième de couverture de ton mémoire pour **${entreprise}** :

**Résumé (FR) :**
*Ce mémoire s'inscrit dans le cadre de la modernisation des infrastructures numériques de ${entreprise}. Face aux limites observées dans le traitement actuel des opérations, ce travail porte sur « ${sujet} ». Après une étude analytique de l'existant et une revue comparative des approches de l'état de l'art, nous avons conçu et implémenté une architecture modulaire alliant sécurité, maintenabilité et haute performance. Les tests de validation menés sur des jeux de données représentatifs démontrent une amélioration significative de la réactivité opérationnelle et de la fiabilité des traitements. Mots-clés : Ingénierie logicielle, Architecture distribuée, Sécurité, Performance, ${entreprise}.*

**Conseil de relecture** : Ajoute impérativement **1 ou 2 chiffres réels** issus de tes tests avant la phrase des mots-clés (ex. *réduction de 42 % du temps de traitement*).`;
  } else if (
    q.includes('évalu') ||
    q.includes('evalu') ||
    q.includes('diagnostic') ||
    q.includes('audit') ||
    q.includes('check')
  ) {
    category = 'diagnostic';
    const scoreItems = [
      { ok: !!stage, label: 'Convention de stage déclarée' },
      { ok: stage?.st === 'valide', label: 'Validation administrative obtenue' },
      { ok: stage?.ok === 'accepte', label: `Validation académique (${encadreur})` },
      { ok: !!stage?.rap, label: 'Dépôt du rapport PDF versionné' },
      { ok: !!soutenance, label: 'Programmation de la soutenance' },
    ];
    const done = scoreItems.filter((i) => i.ok).length;
    const pct = Math.round((done / scoreItems.length) * 100);

    answer = `**Diagnostic IA de maturité de ton dossier (${student.nom}) — Score : ${pct} % (${done}/5 jalons)**\n\n` +
      scoreItems.map((i) => `${i.ok ? '[OK]' : '[À FAIRE]'} ${i.label}`).join('\n') +
      `\n\n**Recommandation prioritaire immédiate** : ` +
      (!stage
        ? 'Rends-toi dans « Mon espace » pour soumettre ta fiche de convention avec un sujet précis.'
        : !stage.rap
          ? 'Finalise la mise en page PDF de ton mémoire (vérifie la numérotation, la bibliographie IEEE et la taille < 10 Mo) puis téléverse-le dans ton espace.'
          : 'Répète ta présentation orale à voix haute avec un chronomètre de 15 minutes et prépare une vidéo de secours de ta démo.');
  } else {
    answer = `Merci pour ta question concernant **« ${prompt} »** dans le cadre de ton dossier (*${sujet}* — **${entreprise}**).\n\nVoici mes **3 recommandations méthodologiques directes** :\n1. **Clarté et traçabilité** : Relie toujours chaque choix technique à un besoin métier concret observé chez ${entreprise} et validé avec ${encadreur}.\n2. **Preuve expérimentale** : Illustre ton argumentation par un schéma d'architecture lisible, un tableau comparatif et des métriques mesurables (temps d'exécution, couverture de tests, sécurité).\n3. **Posture d'ingénieur** : Distingue clairement l'existant, l'état de l'art et ton apport personnel.\n\nSouhaites-tu que je te génère maintenant : **le plan détaillé**, **les questions probables du jury**, ou **le modèle de résumé / abstract** ?`;
  }

  return {
    id: 'ai_' + Date.now(),
    sender: 'ai',
    text: answer,
    timestamp: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
    category,
  };
}
