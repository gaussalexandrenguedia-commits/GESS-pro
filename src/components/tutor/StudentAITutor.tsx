import React, { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Bot,
  Check,
  CheckCircle2,
  Code2,
  FileText,
  KeyRound,
  Lightbulb,
  MessageSquare,
  RotateCcw,
  Send,
  Sparkles,
  User as UserIcon,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  GEMINI_MODEL_ID,
  askStudentTutorAI,
  buildStudentContextPayload,
  generateWelcomeTutorMessage,
  getConfiguredGeminiApiKey,
  isEnvGeminiKeyActive,
  setLocalGeminiApiKey,
} from '../../services/aiTutorService';
import { User } from '../../types';
import { getSoutenanceByStage, getUserById } from '../../utils/academic';

export const StudentAITutor: React.FC<{ student: User }> = ({ student }) => {
  const { state, appendTutorMessages, clearTutorHistory, setActiveTab, notify } = useApp();
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showKeyPanel, setShowKeyPanel] = useState(false);
  const [showPayloadModal, setShowPayloadModal] = useState(false);
  const [apiKeyDraft, setApiKeyDraft] = useState(() => getConfiguredGeminiApiKey());
  const [hasGeminiKey, setHasGeminiKey] = useState(() => Boolean(getConfiguredGeminiApiKey()));
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const stage = state.stages.filter((s) => s.etu === student.id).slice(-1)[0];
  const soutenance = stage ? getSoutenanceByStage(state, stage.id) : undefined;

  const tutorContext = { student, stage, soutenance, state };
  const studentPayload = buildStudentContextPayload(tutorContext);

  const history = state.tutorHistory[student.id] || [];
  const welcomeMsg = generateWelcomeTutorMessage(tutorContext);
  const allMessages = [welcomeMsg, ...history];

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history.length, isTyping]);

  const handleSaveKey = (e: React.FormEvent) => {
    e.preventDefault();
    setLocalGeminiApiKey(apiKeyDraft);
    const active = Boolean(getConfiguredGeminiApiKey());
    setHasGeminiKey(active);
    setShowKeyPanel(false);
    notify(
      active
        ? `Clé API enregistrée ! Le Tuteur IA interroge désormais ${GEMINI_MODEL_ID} en direct.`
        : 'Clé API retirée. Bascule sur le moteur pédagogique local.'
    );
  };

  const sendQuestion = async (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed || isTyping) return;

    const userMsg = {
      id: 'u_' + Date.now(),
      sender: 'user' as const,
      text: trimmed,
      timestamp: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
    };

    appendTutorMessages(student.id, [userMsg]);
    setInput('');
    setIsTyping(true);

    const aiReply = await askStudentTutorAI(trimmed, tutorContext, history);
    appendTutorMessages(student.id, [aiReply]);
    setIsTyping(false);
  };

  const quickPrompts = [
    {
      label: 'Générer le plan complet de mon mémoire',
      prompt:
        'Peux-tu me proposer un plan détaillé chapitre par chapitre parfaitement adapté à mon sujet de stage et à mon entreprise ?',
      icon: <BookOpen className="w-3.5 h-3.5" />,
    },
    {
      label: 'Formuler ma problématique & mes objectifs',
      prompt:
        'Aide-moi à rédiger ma problématique scientifique, mon hypothèse principale et 3 objectifs spécifiques mesurables.',
      icon: <Lightbulb className="w-3.5 h-3.5" />,
    },
    {
      label: 'Simuler les questions pièges de mon Jury',
      prompt:
        'Prépare mon pitch de soutenance de 15 min et pose-moi 5 questions techniques exigeantes que mon jury pourrait me poser.',
      icon: <MessageSquare className="w-3.5 h-3.5" />,
    },
    {
      label: 'Rédiger mon Résumé / Abstract (FR & EN)',
      prompt:
        'Rédige un modèle de Résumé en français et Abstract en anglais (200 mots) pour la 4ème de couverture de mon mémoire.',
      icon: <FileText className="w-3.5 h-3.5" />,
    },
    {
      label: 'Diagnostic IA de mon dossier actuel',
      prompt:
        'Analyse mon avancement actuel dans GeSS Pro et donne-moi ma feuille de route prioritaire pour réussir ma soutenance.',
      icon: <CheckCircle2 className="w-3.5 h-3.5" />,
    },
  ];

  // Rendu riche léger du markdown (**gras**, *italique*, `code`)
  const renderFormattedText = (text: string) => {
    return text.split('\n').map((line, i) => {
      const parts = line.split(/(\*\*.*?\*\*|\*.*?\*|`.*?`)/g);
      return (
        <p key={i} className={line.trim() === '' ? 'h-2' : 'leading-relaxed'}>
          {parts.map((part, j) => {
            if (part.startsWith('**') && part.endsWith('**')) {
              return (
                <strong key={j} className="font-extrabold">
                  {part.slice(2, -2)}
                </strong>
              );
            }
            if (part.startsWith('*') && part.endsWith('*')) {
              return (
                <em key={j} className="italic">
                  {part.slice(1, -1)}
                </em>
              );
            }
            if (part.startsWith('`') && part.endsWith('`')) {
              return (
                <code
                  key={j}
                  className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono text-[11px] text-brand-700 dark:text-emerald-300"
                >
                  {part.slice(1, -1)}
                </code>
              );
            }
            return <React.Fragment key={j}>{part}</React.Fragment>;
          })}
        </p>
      );
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Colonne contextuelle gauche : Données automatiquement transmises à Gemini 2.5 Flash */}
      <div className="lg:col-span-4 space-y-4">
        <div className="pro-card rounded-2xl p-5">
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/70 text-brand-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-[11px] font-extrabold">
              <Sparkles className="w-3.5 h-3.5" /> Auto-transmis à Gemini 2.5 Flash
            </span>
            <button
              onClick={() => setShowPayloadModal(true)}
              title="Inspecter le JSON exact transmis au modèle Gemini 2.5 Flash"
              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-brand-600 text-[11px] font-bold text-slate-600 dark:text-slate-300 transition cursor-pointer"
            >
              <Code2 className="w-3.5 h-3.5" /> Voir JSON IA
            </button>
          </div>

          <h3 className="text-base font-extrabold">{student.nom}</h3>
          <p className="text-xs text-slate-500 mt-0.5">{student.meta}</p>

          <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2.5 text-xs">
            {stage ? (
              <>
                <div>
                  <span className="text-slate-400 font-semibold block uppercase text-[10px]">
                    Entreprise & Ville transmises
                  </span>
                  <strong className="text-brand-700 dark:text-emerald-400">
                    {stage.ent}
                    {stage.ville ? ` (${stage.ville})` : ''}
                  </strong>
                </div>
                <div>
                  <span className="text-slate-400 font-semibold block uppercase text-[10px]">
                    Sujet exact injecté dans le prompt système
                  </span>
                  <p className="font-semibold text-slate-800 dark:text-slate-200">{stage.suj}</p>
                </div>
                <div>
                  <span className="text-slate-400 font-semibold block uppercase text-[10px]">
                    Encadreur académique & Jury
                  </span>
                  <span>
                    {getUserById(state, stage.enc).nom}
                    {soutenance ? ` · Jury en ${soutenance.salle}` : ''}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 font-semibold block uppercase text-[10px]">
                    État du mémoire PDF
                  </span>
                  <span>
                    {stage.rap
                      ? `${stage.rap.nom} (v${stage.rap.v})`
                      : 'Non déposé (phase rédaction)'}
                  </span>
                </div>
              </>
            ) : (
              <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-200">
                Profil synchronisé (aucune convention enregistrée). Gemini 2.5 Flash va vous guider pour définir votre sujet avant la soumission dans{' '}
                <button
                  onClick={() => setActiveTab('main')}
                  className="underline font-bold cursor-pointer"
                >
                  Mon espace
                </button>
                .
              </div>
            )}
          </div>
        </div>

        {/* Prompts méthodologiques en 1 clic */}
        <div className="pro-card rounded-2xl p-5">
          <h4 className="font-extrabold text-xs uppercase tracking-wider text-slate-500 mb-3">
            Requêtes académiques en 1 clic
          </h4>
          <div className="space-y-2">
            {quickPrompts.map((qp, idx) => (
              <button
                key={idx}
                onClick={() => sendQuestion(qp.prompt)}
                disabled={isTyping}
                className="w-full text-left p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-brand-600 bg-slate-50/70 dark:bg-slate-800/40 hover:bg-emerald-50/40 dark:hover:bg-emerald-950/30 text-xs font-semibold flex items-center gap-2.5 transition cursor-pointer disabled:opacity-50"
              >
                <span className="w-7 h-7 rounded-lg bg-brand-700/10 dark:bg-emerald-500/15 text-brand-700 dark:text-emerald-300 flex items-center justify-center shrink-0">
                  {qp.icon}
                </span>
                <span>{qp.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Colonne droite : Fenêtre de discussion Gemini 2.5 Flash */}
      <div className="lg:col-span-8 pro-card rounded-2xl overflow-hidden flex flex-col h-[660px]">
        {/* Header du chat */}
        <div className="hero-immersive text-white px-5 py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="relative z-10 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl glass-pill flex items-center justify-center text-emerald-300">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-extrabold text-sm sm:text-base">
                  Tuteur Académique IA — Gemini 2.5 Flash
                </h3>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${
                    hasGeminiKey
                      ? 'bg-emerald-400/25 border-emerald-300/50 text-emerald-100'
                      : 'bg-amber-400/20 border-amber-300/40 text-amber-100'
                  }`}
                >
                  {hasGeminiKey ? `API ${GEMINI_MODEL_ID} connectée` : 'Clé API Gemini requise (Relais local actif)'}
                </span>
              </div>
              <p className="text-xs text-emerald-100/85">
                Contexte étudiant injecté automatiquement dans chaque requête Gemini
              </p>
            </div>
          </div>

          <div className="relative z-10 flex items-center gap-2">
            {!isEnvGeminiKeyActive() && (
              <button
                onClick={() => setShowKeyPanel((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl glass-pill hover:bg-white/20 text-xs font-bold transition cursor-pointer"
              >
                <KeyRound className="w-3.5 h-3.5 text-emerald-300" />
                {hasGeminiKey ? 'Clé Gemini OK' : 'Clé API Gemini'}
              </button>
            )}
            {history.length > 0 && (
              <button
                onClick={() => clearTutorHistory(student.id)}
                title="Réinitialiser la conversation"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl glass-pill hover:bg-white/20 text-xs font-semibold transition cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Panneau déroulant de configuration de la clé API Gemini 2.5 Flash */}
        {showKeyPanel && !isEnvGeminiKeyActive() && (
          <form
            onSubmit={handleSaveKey}
            className="p-4 bg-emerald-50/90 dark:bg-emerald-950/60 border-b border-emerald-200 dark:border-emerald-800 space-y-2"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-brand-800 dark:text-emerald-200">
                Configuration locale Google AI Studio — Modèle `{GEMINI_MODEL_ID}`
              </span>
              <button
                type="button"
                onClick={() => setShowKeyPanel(false)}
                className="text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-[11px] text-slate-600 dark:text-slate-300">
              Collez votre clé API Google Gemini (`AIza...`) ou définissez `VITE_GEMINI_API_KEY` dans un fichier `.env.local`. La clé reste stockée uniquement sur votre navigateur.
            </p>
            <div className="flex gap-2">
              <input
                type="password"
                value={apiKeyDraft}
                onChange={(e) => setApiKeyDraft(e.target.value)}
                placeholder="AIzaSy..."
                className="flex-1 px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-mono"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-xl bg-brand-700 hover:bg-brand-600 text-white text-xs font-bold cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" /> Activer Gemini 2.5 Flash
              </button>
            </div>
          </form>
        )}

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-slate-50/50 dark:bg-slate-950/30">
          {allMessages.map((msg) => {
            const isAI = msg.sender === 'ai';
            return (
              <div
                key={msg.id}
                className={`flex items-start gap-3 ${isAI ? '' : 'flex-row-reverse'}`}
              >
                <div
                  className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                    isAI
                      ? 'bg-brand-700 text-white'
                      : 'bg-slate-800 dark:bg-slate-700 text-white'
                  }`}
                >
                  {isAI ? <Bot className="w-4 h-4" /> : <UserIcon className="w-4 h-4" />}
                </div>
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-xs sm:text-sm shadow-sm space-y-1 ${
                    isAI
                      ? 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100'
                      : 'bg-brand-700 text-white'
                  }`}
                >
                  {renderFormattedText(msg.text)}
                  <div
                    className={`flex items-center justify-between gap-2 text-[10px] pt-1.5 ${
                      isAI ? 'text-slate-400' : 'text-emerald-200 justify-end'
                    }`}
                  >
                    {isAI && (
                      <span className="font-semibold">
                        {msg.engine === 'gemini-2.5-flash'
                          ? 'gemini-2.5-flash · Dossier synchronisé'
                          : 'Assistant académique GeSS'}
                      </span>
                    )}
                    <span>{msg.timestamp}</span>
                  </div>
                </div>
              </div>
            );
          })}

          {isTyping && (
            <div className="flex items-center gap-2 text-xs text-slate-500 pl-11">
              <span className="w-2 h-2 rounded-full bg-brand-600 animate-bounce" />
              <span className="w-2 h-2 rounded-full bg-brand-600 animate-bounce [animation-delay:120ms]" />
              <span className="w-2 h-2 rounded-full bg-brand-600 animate-bounce [animation-delay:240ms]" />
              <span>
                {hasGeminiKey
                  ? `Gemini 2.5 Flash analyse le dossier de ${student.nom.split(' ')[0]}...`
                  : 'Génération des recommandations académiques...'}
              </span>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Zone de saisie */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendQuestion(input);
          }}
          className="p-3.5 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={`Interroger Gemini 2.5 Flash pour ${student.nom.split(' ')[0]} (plan, code, jury, bibliographie...)`}
            className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
          <button
            type="submit"
            disabled={!input.trim() || isTyping}
            className="px-4 py-2.5 rounded-xl bg-brand-700 hover:bg-brand-600 disabled:opacity-50 text-white font-bold text-xs sm:text-sm inline-flex items-center gap-1.5 shadow-sm transition cursor-pointer"
          >
            <Send className="w-4 h-4" /> Envoyer
          </button>
        </form>
      </div>

      {/* Modale d'inspection transparente du JSON transmis automatiquement à Gemini 2.5 Flash */}
      {showPayloadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-4">
          <div className="max-w-xl w-full rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl p-6">
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-200 dark:border-slate-800">
              <div>
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-brand-700 dark:text-emerald-400">
                  Synchronisation Automatique GeSS Pro → Gemini
                </span>
                <h4 className="font-extrabold text-base">
                  Données étudiant injectées dans `{GEMINI_MODEL_ID}`
                </h4>
              </div>
              <button
                onClick={() => setShowPayloadModal(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-500 mb-3">
              À chaque message envoyé par l’étudiant, ce bloc JSON est mis à jour en temps réel et transmis dans le `systemInstruction` de l’API Gemini 2.5 Flash :
            </p>
            <pre className="p-4 rounded-xl bg-slate-950 text-emerald-300 text-xs font-mono overflow-x-auto max-h-80">
              {JSON.stringify(studentPayload, null, 2)}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
};
