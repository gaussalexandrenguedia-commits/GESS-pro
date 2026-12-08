import { GoogleGenAI } from '@google/genai';
import { AppDataState, Soutenance, Stage, TutorMessage, User } from '../types';
import {
  formatDateFr,
  getFinalGrade,
  getMention,
  getStageStatusInfo,
  getUserById,
} from '../utils/academic';

export const GEMINI_MODEL_ID = 'gemini-2.5-flash';
const GEMINI_KEY_STORAGE = 'gess_pro_gemini_api_key';

export interface TutorContext {
  student: User;
  stage?: Stage;
  soutenance?: Soutenance;
  state: AppDataState;
}

/**
 * Récupère la clé API Gemini configurée (variable d'environnement Vite .env.local ou saisie UI locale).
 */
export function getConfiguredGeminiApiKey(): string {
  const envKey = (import.meta.env.VITE_GEMINI_API_KEY as string | undefined)?.trim();
  if (envKey) return envKey;
  try {
    return (localStorage.getItem(GEMINI_KEY_STORAGE) || '').trim();
  } catch {
    return '';
  }
}

export function isEnvGeminiKeyActive(): boolean {
  return Boolean((import.meta.env.VITE_GEMINI_API_KEY as string | undefined)?.trim());
}

export function setLocalGeminiApiKey(apiKey: string): void {
  try {
    const cleaned = apiKey.trim();
    if (cleaned) localStorage.setItem(GEMINI_KEY_STORAGE, cleaned);
    else localStorage.removeItem(GEMINI_KEY_STORAGE);
  } catch {
    // ignore storage errors
  }
}

/**
 * Construit le dossier académique structuré de l'étudiant transmis automatiquement à Gemini 2.5 Flash.
 */
export function buildStudentContextPayload(ctx: TutorContext) {
  const { student, stage, soutenance, state } = ctx;
  const encadreur = stage ? getUserById(state, stage.enc) : null;
  const statusInfo = stage ? getStageStatusInfo(state, stage) : null;
  const finalGrade = soutenance ? getFinalGrade(soutenance) : null;

  return {
    etudiant: {
      id: student.id,
      nomComplet: student.nom,
      matriculeEtFiliere: student.meta,
      emailAcademique: student.email,
    },
    stage: stage
      ? {
          idDossier: stage.id,
          entrepriseAccueil: stage.ent,
          ville: stage.ville || 'Non précisée',
          encadreurProfessionnel: stage.tuteurPro || 'Non précisé',
          sujetMemoire: stage.suj,
          periode: `Du ${formatDateFr(stage.deb)} au ${formatDateFr(stage.fin)}`,
          statutActuel: statusInfo?.label || stage.st,
          etapeProgressionSur6: statusInfo?.stepIndex ?? 1,
          directeurMemoireAcademique: encadreur
            ? `${encadreur.nom} (${encadreur.meta})`
            : 'Non assigné',
          rapportPDF: stage.rap
            ? {
                fichier: stage.rap.nom,
                version: `v${stage.rap.v}`,
                dateDepot: stage.rap.date,
                tailleKo: stage.rap.tailleKo || null,
              }
            : 'Aucun rapport PDF déposé pour le moment',
        }
      : null,
    soutenance: soutenance
      ? {
          date: formatDateFr(soutenance.date),
          creneauHoraire: soutenance.h,
          salle: soutenance.salle,
          membresJury: soutenance.jury.map((jid) => getUserById(state, jid).nom),
          moyenneFinaleSur20: finalGrade !== null ? finalGrade : 'Délibération en attente',
          mention: finalGrade !== null ? getMention(finalGrade) : 'En attente',
          appreciationJury: soutenance.appreciation || null,
        }
      : null,
  };
}

/**
 * Construit l'instruction système complète injectée dans `gemini-2.5-flash` avec toutes les données de l'étudiant.
 */
export function buildGeminiSystemInstruction(ctx: TutorContext): string {
  const payload = buildStudentContextPayload(ctx);

  return `Tu es le Tuteur Académique IA officiel de la plateforme universitaire GeSS Pro (Département de Génie Informatique).
Ton rôle est d'accompagner de manière bienveillante, rigoureuse, méthodique et ultra-personnalisée l'étudiant connecté tout au long de son stage académique, de la rédaction de son mémoire d'ingénieur/Master et de la préparation de sa soutenance devant le jury.

VOICI LES INFORMATIONS OFFICIELLES EN TEMPS RÉEL DU DOSSIER DE L'ÉTUDIANT (transmises automatiquement par GeSS Pro) :
\`\`\`json
${JSON.stringify(payload, null, 2)}
\`\`\`

RÈGLES PÉDAGOGIQUES STRICTES :
1. Personnalise TOUJOURS tes réponses en citant le prénom de l'étudiant, son entreprise d'accueil, son sujet exact de mémoire, son directeur de mémoire et l'étape précise où il se trouve (ex: s'il n'a pas encore déposé son PDF, aide-le sur le plan et la rédaction ; si sa soutenance est programmée, prépare-le aux questions des membres exacts de son jury).
2. Ne rédige jamais un mémoire entier frauduleux à sa place, mais fournis des plans détaillés (norme IMRaD / Ingénierie), des problématiques scientifiques précises, des méthodologies d'état de l'art, des grilles d'auto-évaluation, des canevas d'Abstract FR/EN et des simulations réalistes de questions-réponses de jury.
3. Structure tes réponses clairement en français académique avec des listes à puces et des titres en gras (**Titre**). Sois concret, actionnable et adapté au contexte technologique et universitaire.`;
}

export function generateWelcomeTutorMessage(ctx: TutorContext): TutorMessage {
  const { student, stage, soutenance } = ctx;
  const firstName = student.nom.split(' ')[0];
  const hasKey = Boolean(getConfiguredGeminiApiKey());

  let statusAdvice = '';
  if (!stage) {
    statusAdvice =
      "Ton profil étudiant est synchronisé, mais tu n'as pas encore soumis ta convention de stage. Je peux t'aider à formuler ton intitulé de mémoire et ta problématique avant ton dépôt !";
  } else if (!stage.rap) {
    statusAdvice = `J'ai reçu automatiquement les paramètres de ton dossier : stage chez **${stage.ent}** sur le thème *« ${stage.suj} »*. Ton prochain jalon est le dépôt de ton mémoire PDF : travaillons sur ton plan détaillé, ton état de l'art ou ton résumé !`;
  } else if (!soutenance) {
    statusAdvice = `Ton dossier indique que ton mémoire **${stage.rap.nom}** (v${stage.rap.v}) est bien déposé ! Pendant que la scolarité planifie ton jury, préparons ton pitch oral de 15 minutes et les questions techniques probables.`;
  } else {
    const g = getFinalGrade(soutenance);
    if (g === null) {
      statusAdvice = `J'ai bien noté ta convocation le **${formatDateFr(soutenance.date)} à ${soutenance.h}** en **${soutenance.salle}**. Entraînons-nous aux questions-réponses face à ton jury !`;
    } else {
      statusAdvice = `Félicitations pour ta soutenance validée à **${g.toFixed(2)}/20 (Mention ${getMention(g)})** ! Je peux t'aider à transformer ton mémoire en article scientifique ou à valoriser ce projet sur ton CV.`;
    }
  }

  const engineNote = hasKey
    ? `Propulsé en direct par l'API **Google Gemini 2.5 Flash** (\`${GEMINI_MODEL_ID}\`) avec transmission automatique de ton dossier.`
    : `Prêt pour l'API **Google Gemini 2.5 Flash** (\`${GEMINI_MODEL_ID}\`). Configure ta clé API Gemini en haut à droite du chat (ou dans \`.env.local\`) pour activer la génération cloud en direct — en attendant, le moteur pédagogique local assure le relais.`;

  return {
    id: 'welcome_' + student.id,
    sender: 'ai',
    timestamp: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
    category: 'general',
    engine: hasKey ? 'gemini-2.5-flash' : 'local-fallback',
    text: `Bonjour **${firstName}** ! Je suis ton **Tuteur Académique IA GeSS Pro**.\n\n${statusAdvice}\n\n*${engineNote}*`,
  };
}

/**
 * Interroge l'API officielle Google Gemini (`gemini-2.5-flash`) via `@google/genai`
 * en injectant automatiquement tout le contexte de l'étudiant + l'historique de conversation.
 * Bascule proprement sur l'assistant méthodologique local si aucune clé API n'est fournie.
 */
export async function askStudentTutorAI(
  prompt: string,
  ctx: TutorContext,
  history: TutorMessage[] = []
): Promise<TutorMessage> {
  const apiKey = getConfiguredGeminiApiKey();

  if (apiKey) {
    try {
      const ai = new GoogleGenAI({ apiKey });
      const systemInstruction = buildGeminiSystemInstruction(ctx);

      // Conversion de l'historique récent au format multi-tours Gemini (`user` / `model`)
      const recentTurns = history.slice(-10).map((m) => ({
        role: m.sender === 'user' ? ('user' as const) : ('model' as const),
        parts: [{ text: m.text }],
      }));

      const response = await ai.models.generateContent({
        model: GEMINI_MODEL_ID,
        contents: [
          ...recentTurns,
          {
            role: 'user',
            parts: [{ text: prompt }],
          },
        ],
        config: {
          systemInstruction,
          temperature: 0.65,
          maxOutputTokens: 1600,
        },
      });

      const replyText = response.text?.trim();
      if (replyText) {
        return {
          id: 'gemini_' + Date.now(),
          sender: 'ai',
          text: replyText,
          timestamp: new Date().toLocaleTimeString('fr-FR', {
            hour: '2-digit',
            minute: '2-digit',
          }),
          engine: 'gemini-2.5-flash',
        };
      }
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : 'Erreur réseau ou clé API invalide';
      const fallback = generateLocalFallbackResponse(prompt, ctx);
      return {
        ...fallback,
        engine: 'local-fallback',
        text: `**Note API Gemini 2.5 Flash :** Impossible de joindre Gemini (${errMsg}). Vérifiez votre clé API dans les paramètres du Tuteur IA. Voici néanmoins une réponse générée par le moteur académique de secours :\n\n---\n\n${fallback.text}`,
      };
    }
  }

  // Mode local hors-ligne si aucune clé Gemini n'est encore renseignée
  return generateLocalFallbackResponse(prompt, ctx);
}

/**
 * Moteur pédagogique local de secours (utilisé uniquement si aucune clé Gemini n'est configurée).
 */
export function generateLocalFallbackResponse(prompt: string, ctx: TutorContext): TutorMessage {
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
*Ce mémoire s'inscrit dans le cadre de la modernisation des infrastructures numériques de ${entreprise}. Face aux limites observées dans le traitement actuel des opérations, ce travail porte sur « ${sujet} ». Après une étude analytique de l'existant et une revue comparative des approches de l'état de l'art, nous avons conçu et implémenté une architecture modulaire alliant sécurité, maintenabilité et haute performance. Les tests de validation menés sur des jeux de données représentatifs démontrent une amélioration significative de la réactivité opérationnelle et de la fiabilité des traitements. Mots-clés : Ingénierie logicielle, Architecture distribuée, Sécurité, Performance, ${entreprise}.*`;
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

    answer =
      `**Diagnostic IA de maturité de ton dossier (${student.nom}) — Score : ${pct} % (${done}/5 jalons)**\n\n` +
      scoreItems.map((i) => `${i.ok ? '[OK]' : '[À FAIRE]'} ${i.label}`).join('\n') +
      `\n\n**Recommandation prioritaire immédiate** : ` +
      (!stage
        ? 'Rends-toi dans « Mon espace » pour soumettre ta fiche de convention avec un sujet précis.'
        : !stage.rap
          ? 'Finalise la mise en page PDF de ton mémoire puis téléverse-le dans ton espace.'
          : 'Répète ta présentation orale à voix haute avec un chronomètre de 15 minutes.');
  } else {
    answer = `Merci pour ta question concernant **« ${prompt} »** dans le cadre de ton dossier (*${sujet}* — **${entreprise}**).\n\nVoici mes **3 recommandations méthodologiques directes** :\n1. **Clarté et traçabilité** : Relie toujours chaque choix technique à un besoin métier concret observé chez ${entreprise} et validé avec ${encadreur}.\n2. **Preuve expérimentale** : Illustre ton argumentation par un schéma d'architecture lisible, un tableau comparatif et des métriques mesurables.\n3. **Posture d'ingénieur** : Distingue clairement l'existant, l'état de l'art et ton apport personnel.\n\n*Astuce : Renseigne ta clé API Google Gemini (\`gemini-2.5-flash\`) via le bouton « Clé API Gemini » en haut du chat pour obtenir des réponses génératives libres illimitées sur ton sujet.*`;
  }

  return {
    id: 'local_' + Date.now(),
    sender: 'ai',
    text: answer,
    timestamp: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
    category,
    engine: 'local-fallback',
  };
}
