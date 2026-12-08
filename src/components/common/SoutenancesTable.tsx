import React from 'react';
import { Calendar, ClipboardCheck, FileText, Trash2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { exportPVWord } from '../../services/exportService';
import { formatDateFr, getFinalGrade, getMention, getStageById, getUserById } from '../../utils/academic';

export const SoutenancesTable: React.FC<{ canManage?: boolean }> = ({ canManage = false }) => {
  const { state, setPvModalSoutId, deleteSoutenance, notify } = useApp();

  const sorted = [...state.sout].sort((a, b) => (a.date + a.h).localeCompare(b.date + b.h));

  return (
    <div className="pro-card rounded-2xl p-6">
      <div className="flex items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2">
          <Calendar className="w-5 h-5 text-brand-700 dark:text-emerald-400" />
          <h3 className="text-base font-extrabold">
            Calendrier officiel des soutenances ({sorted.length})
          </h3>
        </div>
      </div>

      {sorted.length === 0 ? (
        <p className="text-xs text-slate-500">Aucune soutenance planifiée pour le moment.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 dark:bg-slate-800/80 text-xs uppercase text-slate-500">
              <tr>
                <th className="p-3 rounded-l-lg">Date & Créneau</th>
                <th className="p-3">Salle</th>
                <th className="p-3">Candidat & Sujet</th>
                <th className="p-3">Jury (Notes)</th>
                <th className="p-3">Moyenne</th>
                <th className="p-3 text-right rounded-r-lg">PV / Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {sorted.map((x) => {
                const s = getStageById(state, x.stage);
                const grade = getFinalGrade(x);
                return (
                  <tr
                    key={x.id}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition"
                  >
                    <td className="p-3 whitespace-nowrap">
                      <strong className="block">{formatDateFr(x.date)}</strong>
                      <span className="text-xs text-slate-500">{x.h}</span>
                    </td>
                    <td className="p-3 font-medium text-xs sm:text-sm">{x.salle}</td>
                    <td className="p-3">
                      <div className="font-bold">
                        {s ? getUserById(state, s.etu).nom : '—'}
                      </div>
                      <div className="text-xs text-slate-500 line-clamp-1 max-w-xs">
                        {s ? s.suj : ''}
                      </div>
                    </td>
                    <td className="p-3 text-xs space-y-0.5">
                      {x.jury.map((j) => (
                        <div key={j} className="flex items-center gap-1.5">
                          <span>{getUserById(state, j).nom}</span>
                          {x.notes[j] !== undefined && (
                            <span className="font-extrabold text-brand-700 dark:text-emerald-400">
                              ({x.notes[j]})
                            </span>
                          )}
                        </div>
                      ))}
                    </td>
                    <td className="p-3 whitespace-nowrap">
                      {grade !== null ? (
                        <div>
                          <span className="font-extrabold text-brand-700 dark:text-emerald-400">
                            {grade.toFixed(2)} / 20
                          </span>
                          <div className="text-[11px] text-slate-500 font-semibold">
                            {getMention(grade)}
                          </div>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400">En vote</span>
                      )}
                    </td>
                    <td className="p-3 text-right space-x-1.5 whitespace-nowrap">
                      <button
                        onClick={() => setPvModalSoutId(x.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-brand-600 text-brand-700 dark:text-emerald-300 hover:bg-brand-700 hover:text-white text-xs font-bold transition cursor-pointer"
                      >
                        <ClipboardCheck className="w-3.5 h-3.5" /> PV
                      </button>
                      <button
                        onClick={async () => {
                          await exportPVWord(state, x);
                          notify('PV Word (.docx) téléchargé !');
                        }}
                        title="Télécharger directement le PV en Word (.docx)"
                        className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 hover:bg-blue-700 hover:text-white text-xs font-bold transition cursor-pointer"
                      >
                        <FileText className="w-3.5 h-3.5" /> .docx
                      </button>
                      {canManage && (
                        <button
                          onClick={() => deleteSoutenance(x.id)}
                          title="Annuler la soutenance"
                          className="inline-flex items-center p-1.5 rounded-lg bg-rose-50 dark:bg-rose-950/50 text-rose-600 hover:bg-rose-600 hover:text-white transition cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
