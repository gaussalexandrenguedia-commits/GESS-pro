import React, { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Bot,
  CheckCircle2,
  FileText,
  Lightbulb,
  MessageSquare,
  RotateCcw,
  Send,
  Sparkles,
  User as UserIcon,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { generateTutorResponse, generateWelcomeTutorMessage } from '../../services/aiTutorService';
import { User } from '../../types';
import { getSoutenanceByStage, getUserById } from '../../utils/academic';

export const StudentAITutor: React.FC<{ student: User }> = ({ student }) => {
  const { state, appendTutorMessages, clearTutorHistory, setActiveTab } = useApp();
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const stage = state.stages.filter((s) => s.etu === student.id).slice(-1)[0];
  const soutenance = stage ? getSoutenanceByStage(state, stage.id) : undefined;

  const history = state.tutorHistory[student.id] || [];
  const welcomeMsg = generateWelcomeTutorMessage({ student, stage, soutenance, state });
  const allMessages = [welcomeMsg, ...history];

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history.length, isTyping]);

  const sendQuestion = (questionText: string) => {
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

    setTimeout(() => {
      const aiReply = generateTutorResponse(trimmed, { student, stage, soutenance, state });
      appendTutorMessages(student.id, [aiReply]);
      setIsTyping(false);
    }, 450);
  };

  const quickPrompts = [
    {
      label: 'Générer le plan complet de mon mémoire',
      prompt: 'Peux-tu me proposer un plan détaillé chapitre par chapitre pour mon sujet ?',
      icon: <BookOpen className="w-3.5 h-3.5" />,
    },
    {
      label: 'Formuler ma problématique & mes objectifs',
      prompt: 'Aide-moi à rédiger ma problématique scientifique et mes objectifs spécifiques.',
      icon: <Lightbulb className="w-3.5 h-3.5" />,
    },
    {
      label: 'Simuler les questions pièges du Jury',
      prompt: 'Prépare mon pitch de soutenance de 15 min et les 5 questions pièges du jury.',
      icon: <MessageSquare className="w-3.5 h-3.5" />,
    },
    {
      label: 'Rédiger mon Résumé / Abstract',
      prompt: 'Génère un modèle de résumé français / abstract pour ma 4ème de couverture.',
      icon: <FileText className="w-3.5 h-3.5" />,
    },
    {
      label: 'Diagnostic complet de mon dossier',
      prompt: 'Fais un diagnostic complet et un audit de maturité de mon dossier de stage.',
      icon: <CheckCircle2 className="w-3.5 h-3.5" />,
    },
  ];

  // Rendu riche léger du markdown (**gras** et *italique*)
  const renderFormattedText = (text: string) => {
    return text.split('\n').map((line, i) => {
      const parts = line.split(/(\*\*.*?\*\*|\*.*?\*)/g);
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
            return <React.Fragment key={j}>{part}</React.Fragment>;
          })}
        </p>
      );
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Colonne contextuelle gauche : Dossier analysé par l'IA */}
      <div className="lg:col-span-4 space-y-4">
        <div className="pro-card rounded-2xl p-5">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/70 text-brand-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-xs font-bold mb-3">
            <Sparkles className="w-3.5 h-3.5" /> Contexte synchronisé
          </div>
          <h3 className="text-base font-extrabold">{student.nom}</h3>
          <p className="text-xs text-slate-500 mt-0.5">{student.meta}</p>

          <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2.5 text-xs">
            {stage ? (
              <>
                <div>
                  <span className="text-slate-400 font-semibold block uppercase text-[10px]">
                    Entreprise d’accueil
                  </span>
                  <strong className="text-brand-700 dark:text-emerald-400">{stage.ent}</strong>
                </div>
                <div>
                  <span className="text-slate-400 font-semibold block uppercase text-[10px]">
                    Thème analysé par le Tuteur IA
                  </span>
                  <p className="font-semibold text-slate-800 dark:text-slate-200">{stage.suj}</p>
                </div>
                <div>
                  <span className="text-slate-400 font-semibold block uppercase text-[10px]">
                    Directeur de mémoire
                  </span>
                  <span>{getUserById(state, stage.enc).nom}</span>
                </div>
                <div>
                  <span className="text-slate-400 font-semibold block uppercase text-[10px]">
                    Rapport PDF déposé
                  </span>
                  <span>
                    {stage.rap ? `${stage.rap.nom} (v${stage.rap.v})` : 'Aucun rapport déposé'}
                  </span>
                </div>
              </>
            ) : (
              <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-200">
                Aucune convention enregistrée. Le Tuteur IA peut vous aider à définir votre sujet avant de remplir votre fiche dans{' '}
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
            Outils rapides d’accompagnement IA
          </h4>
          <div className="space-y-2">
            {quickPrompts.map((qp, idx) => (
              <button
                key={idx}
                onClick={() => sendQuestion(qp.prompt)}
                className="w-full text-left p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-brand-600 bg-slate-50/70 dark:bg-slate-800/40 hover:bg-emerald-50/40 dark:hover:bg-emerald-950/30 text-xs font-semibold flex items-center gap-2.5 transition cursor-pointer"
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

      {/* Colonne droite : Fenêtre de discussion Tuteur IA */}
      <div className="lg:col-span-8 pro-card rounded-2xl overflow-hidden flex flex-col h-[640px]">
        {/* Header du chat */}
        <div className="hero-immersive text-white px-5 py-4 flex items-center justify-between gap-3">
          <div className="relative z-10 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl glass-pill flex items-center justify-center text-emerald-300">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold text-sm sm:text-base">
                  Tuteur Académique IA — GeSS Pro
                </h3>
                <span className="px-2 py-0.5 rounded-full bg-emerald-400/20 border border-emerald-300/30 text-emerald-200 text-[10px] font-bold">
                  Actif en local
                </span>
              </div>
              <p className="text-xs text-emerald-100/85">
                Coaching méthodologique, structuration du mémoire & simulation d’oral
              </p>
            </div>
          </div>
          {history.length > 0 && (
            <button
              onClick={() => clearTutorHistory(student.id)}
              title="Effacer la conversation"
              className="relative z-10 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl glass-pill hover:bg-white/20 text-xs font-semibold transition cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Nouveau chat
            </button>
          )}
        </div>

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
                    className={`text-[10px] pt-1 ${
                      isAI ? 'text-slate-400' : 'text-emerald-200 text-right'
                    }`}
                  >
                    {msg.timestamp}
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
              <span>Le Tuteur IA rédige ses conseils académiques...</span>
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
            placeholder="Posez votre question (ex: Comment structurer le chapitre État de l'art ? Quelles questions du jury ?)"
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
    </div>
  );
};
