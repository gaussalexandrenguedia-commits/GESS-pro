import React, { useState } from 'react';
import { Check, ClipboardCheck, ExternalLink, FileText, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { CAP_ENCADREMENT } from '../../data/seed';
import { User } from '../../types';
import { formatDateFr, getFinalGrade, getStageById, getUserById, isStageActive } from '../../utils/academic';
import { StatusBadge } from '../common/Badges';
import { RoleQuickTourBanner } from '../guide/OnboardingTour';

export const EncadreurView: React.FC<{ user: User }> = ({ user }) => {
  const {
    state,
    setStageEncadreurDecision,
    saveJuryNote,
    setPvModalSoutId,
  } = useApp();

  const [noteInputs, setNoteInputs] = useState<Record<number, string>>({});
  const [appInputs, setAppInputs] = useState<Record<number, string>>({});

  const demandes = state.stages.filter(
    (s) => s.enc === user.id && s.st === 'valide' && s.ok === 'attente'
  );
  const mesEtudiants = state.stages.filter((s) => s.enc === user.id && isStageActive(s));
  const mesJurys = state.sout.filter((x) => x.jury.includes(user.id));

  return (
    <div className="space-y-6">
      <RoleQuickTourBanner role="enc" />

      {/* 1. Demandes d'encadrement */}
      <div className="pro-card rounded-2xl p-6">
        <h3 className="text-base font-extrabold mb-3">
          Sollicitations d’encadrement en attente ({demandes.length})
        </h3>
        {demandes.length === 0 ? (
          <p className="text-xs text-slate-500">
            Aucune nouvelle sollicitation en attente de votre accord.
          </p>
        ) : (
          <div className="space-y-3">
            {demandes.map((s) => {
              const etu = getUserById(state, s.etu);
              return (
                <div
                  key={s.id}
                  className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 flex flex-wrap items-center justify-between gap-4"
                >
                  <div className="max-w-xl">
                    <div className="font-bold text-sm">
                      {etu.nom}{' '}
                      <span className="text-xs font-normal text-slate-500">
                        · {s.ent} ({etu.meta})
                      </span>
                    </div>
                    <div className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 mt-1">
                      {s.suj}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setStageEncadreurDecision(s.id, 'accepte')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-brand-700 hover:bg-brand-600 text-white text-xs font-bold shadow-sm transition cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" /> Accepter l’encadrement
                    </button>
                    <button
                      onClick={() => setStageEncadreurDecision(s.id, 'refuse')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" /> Décliner
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 2. Étudiants encadrés */}
      <div className="pro-card rounded-2xl p-6">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-base font-extrabold">
            Mes étudiants encadrés ({mesEtudiants.length} / {CAP_ENCADREMENT})
          </h3>
          <span className="text-xs font-semibold text-slate-500">
            Quota réglementaire : {CAP_ENCADREMENT} mémoires max
          </span>
        </div>

        {mesEtudiants.length === 0 ? (
          <p className="text-xs text-slate-500">Aucun étudiant actif sous votre direction.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 dark:bg-slate-800 text-xs uppercase text-slate-500">
                <tr>
                  <th className="p-3">Étudiant</th>
                  <th className="p-3">Entreprise & Thème</th>
                  <th className="p-3">Avancement</th>
                  <th className="p-3">Mémoire PDF</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {mesEtudiants.map((s) => (
                  <tr key={s.id}>
                    <td className="p-3">
                      <div className="font-bold">{getUserById(state, s.etu).nom}</div>
                      <div className="text-xs text-slate-500">{getUserById(state, s.etu).meta}</div>
                    </td>
                    <td className="p-3">
                      <strong>{s.ent}</strong>
                      <div className="text-xs text-slate-500">{s.suj}</div>
                    </td>
                    <td className="p-3">
                      <StatusBadge state={state} stage={s} />
                    </td>
                    <td className="p-3 text-xs">
                      {s.rap ? (
                        <div className="flex items-center gap-2">
                          <span className="inline-flex items-center gap-1 font-bold text-teal-700 dark:text-teal-400">
                            <FileText className="w-3.5 h-3.5" /> {s.rap.nom} (v{s.rap.v})
                          </span>
                          {s.rap.dataUrl && (
                            <a
                              href={s.rap.dataUrl}
                              download={s.rap.nom}
                              className="p-1 rounded bg-teal-100 dark:bg-teal-900/60 text-teal-800 dark:text-teal-200"
                              title="Ouvrir le PDF déposé"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          )}
                        </div>
                      ) : (
                        <span className="text-slate-400">En rédaction</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* 3. Jurys de soutenance & Délibération */}
      <div className="pro-card rounded-2xl p-6">
        <h3 className="text-base font-extrabold mb-4">
          Mes jurys de soutenance & Saisie des notes ({mesJurys.length})
        </h3>

        {mesJurys.length === 0 ? (
          <p className="text-xs text-slate-500">Vous n’êtes affecté à aucun jury actuellement.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {mesJurys.map((x) => {
              const s = getStageById(state, x.stage);
              if (!s) return null;
              const existingNote = x.notes[user.id];
              const finalGrade = getFinalGrade(x);
              const val =
                noteInputs[x.id] !== undefined
                  ? noteInputs[x.id]
                  : existingNote !== undefined
                    ? String(existingNote)
                    : '';
              const appVal =
                appInputs[x.id] !== undefined ? appInputs[x.id] : x.appreciation || '';

              return (
                <div
                  key={x.id}
                  className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/30 flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex justify-between items-start gap-2">
                      <div>
                        <span className="text-xs font-extrabold text-brand-700 dark:text-emerald-400">
                          {formatDateFr(x.date)} à {x.h} · {x.salle}
                        </span>
                        <h4 className="font-extrabold text-sm mt-0.5">
                          {getUserById(state, s.etu).nom}
                        </h4>
                        <p className="text-xs text-slate-500 line-clamp-2 mt-0.5">{s.suj}</p>
                      </div>
                      <button
                        onClick={() => setPvModalSoutId(x.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-brand-600 text-brand-700 dark:text-emerald-300 hover:bg-brand-700 hover:text-white text-xs font-bold transition cursor-pointer shrink-0"
                      >
                        <ClipboardCheck className="w-3.5 h-3.5" /> PV
                      </button>
                    </div>
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      saveJuryNote(x.id, user.id, parseFloat(val), appVal.trim() || undefined);
                    }}
                    className="pt-3 border-t border-slate-200 dark:border-slate-700 space-y-2"
                  >
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min="0"
                        max="20"
                        step="0.25"
                        required
                        value={val}
                        onChange={(e) =>
                          setNoteInputs((p) => ({ ...p, [x.id]: e.target.value }))
                        }
                        placeholder="Note / 20"
                        className="w-28 px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-extrabold"
                      />
                      <input
                        type="text"
                        value={appVal}
                        onChange={(e) =>
                          setAppInputs((p) => ({ ...p, [x.id]: e.target.value }))
                        }
                        placeholder="Observation du jury (optionnel)"
                        className="flex-1 px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                      />
                      <button
                        type="submit"
                        className="px-3.5 py-1.5 rounded-xl bg-brand-700 hover:bg-brand-600 text-white text-xs font-bold transition cursor-pointer shrink-0"
                      >
                        {existingNote !== undefined ? 'Modifier' : 'Voter'}
                      </button>
                    </div>
                    <div className="text-xs text-slate-500 flex justify-between">
                      <span>
                        Votes exprimés : {Object.keys(x.notes).length}/{x.jury.length} jurés
                      </span>
                      {finalGrade !== null && (
                        <strong className="text-brand-700 dark:text-emerald-400">
                          Moyenne : {finalGrade.toFixed(2)} / 20
                        </strong>
                      )}
                    </div>
                  </form>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
