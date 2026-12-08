import React from 'react';
import { ClipboardCheck, Download, FileText, Printer, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { exportPVPdf, exportPVWord } from '../../services/exportService';
import { formatDateFr, getFinalGrade, getMention, getStageById, getUserById } from '../../utils/academic';

export const PVModal: React.FC = () => {
  const { state, pvModalSoutId, setPvModalSoutId, notify } = useApp();
  if (!pvModalSoutId) return null;

  const sout = state.sout.find((x) => x.id === pvModalSoutId);
  if (!sout) return null;
  const stage = getStageById(state, sout.stage);
  if (!stage) return null;

  const etu = getUserById(state, stage.etu);
  const grade = getFinalGrade(sout);
  const mention = getMention(grade);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="print-sheet bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 max-w-2xl w-full rounded-2xl shadow-2xl border border-slate-300 dark:border-slate-700 p-6 sm:p-8 my-auto">
        <div className="flex justify-between items-start border-b-2 border-brand-700 pb-4 mb-5">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-brand-700 text-white flex items-center justify-center shrink-0">
              <ClipboardCheck className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[11px] font-extrabold uppercase tracking-widest text-brand-600 dark:text-emerald-400">
                Enseignement Supérieur · Génie Informatique
              </span>
              <h3 className="text-xl font-extrabold tracking-tight mt-0.5">
                PROCÈS-VERBAL DE SOUTENANCE
              </h3>
              <p className="text-xs text-slate-500">
                Référence officielle : PV-{new Date().getFullYear()}-00{sout.id}
              </p>
            </div>
          </div>
          <button
            onClick={() => setPvModalSoutId(null)}
            className="no-print inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-bold cursor-pointer"
          >
            <X className="w-4 h-4" /> Fermer
          </button>
        </div>

        {/* Infos candidat */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 p-4 rounded-xl mb-5 text-sm">
          <div>
            <span className="text-[11px] uppercase font-bold text-slate-500 block">
              Candidat(e)
            </span>
            <strong className="text-base">{etu.nom}</strong>
            <span className="block text-xs text-slate-500 mt-0.5">{etu.meta}</span>
          </div>
          <div>
            <span className="text-[11px] uppercase font-bold text-slate-500 block">
              Organisme d’accueil
            </span>
            <strong>{stage.ent}</strong>
            <span className="block text-xs text-slate-500 mt-0.5">
              Du {formatDateFr(stage.deb)} au {formatDateFr(stage.fin)}
            </span>
          </div>
          <div className="sm:col-span-2 pt-2 border-t border-slate-200 dark:border-slate-700">
            <span className="text-[11px] uppercase font-bold text-slate-500 block">
              Intitulé du mémoire de fin d’études
            </span>
            <strong className="text-sm">{stage.suj}</strong>
          </div>
          <div>
            <span className="text-[11px] uppercase font-bold text-slate-500 block">
              Date & Créneau
            </span>
            <strong>
              {formatDateFr(sout.date)} à {sout.h}
            </strong>
          </div>
          <div>
            <span className="text-[11px] uppercase font-bold text-slate-500 block">
              Salle de soutenance
            </span>
            <strong>{sout.salle}</strong>
          </div>
        </div>

        {/* Grille du jury */}
        <h4 className="font-bold text-xs uppercase tracking-wider text-slate-500 mb-2">
          Grille de délibération du Jury
        </h4>
        <div className="overflow-x-auto border border-slate-200 dark:border-slate-700 rounded-xl mb-5">
          <table className="w-full text-sm">
            <thead className="bg-slate-100 dark:bg-slate-800 text-left text-xs uppercase text-slate-500">
              <tr>
                <th className="p-3">Membre du Jury</th>
                <th className="p-3">Qualité</th>
                <th className="p-3 text-right">Note / 20</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
              {sout.jury.map((j, idx) => (
                <tr key={j}>
                  <td className="p-3 font-semibold">{getUserById(state, j).nom}</td>
                  <td className="p-3 text-slate-500">
                    {j === stage.enc
                      ? 'Encadreur académique'
                      : idx === 0
                        ? 'Président du jury'
                        : 'Examinateur'}
                  </td>
                  <td className="p-3 text-right font-extrabold">
                    {sout.notes[j] !== undefined ? Number(sout.notes[j]).toFixed(2) : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {sout.appreciation && (
          <div className="mb-5 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-xs italic text-slate-600 dark:text-slate-300">
            <strong>Appréciation générale du jury :</strong> « {sout.appreciation} »
          </div>
        )}

        {/* Décision */}
        <div className="flex flex-wrap items-center justify-between gap-4 bg-brand-50 dark:bg-emerald-950/40 border border-brand-200 dark:border-emerald-800 p-4 rounded-xl mb-6">
          <div>
            <span className="text-xs text-slate-500 dark:text-slate-400 block">
              Moyenne Générale Attribuée
            </span>
            <span className="text-2xl font-extrabold text-brand-700 dark:text-emerald-400">
              {grade !== null ? `${grade.toFixed(2)} / 20` : 'Délibération en cours'}
            </span>
          </div>
          <div className="text-right">
            <span className="text-xs text-slate-500 dark:text-slate-400 block">
              Décision Officielle
            </span>
            <span
              className={`text-base font-extrabold ${
                grade !== null && grade >= 10
                  ? 'text-brand-700 dark:text-emerald-400'
                  : 'text-rose-600'
              }`}
            >
              {grade !== null
                ? grade >= 10
                  ? `ADMIS(E) — Mention ${mention}`
                  : 'AJOURNÉ(E)'
                : 'En attente des notes'}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 text-center text-xs text-slate-500 pt-2 pb-4 border-t border-slate-200 dark:border-slate-800">
          <div className="h-14 flex flex-col justify-between">
            <span>Signature Président</span>
            <span className="border-b border-dashed border-slate-300 dark:border-slate-700" />
          </div>
          <div className="h-14 flex flex-col justify-between">
            <span>Signature Encadreur</span>
            <span className="border-b border-dashed border-slate-300 dark:border-slate-700" />
          </div>
          <div className="h-14 flex flex-col justify-between">
            <span>Visa Chef Département</span>
            <span className="border-b border-dashed border-slate-300 dark:border-slate-700" />
          </div>
        </div>

        {/* Boutons d'export Word, PDF et Impression */}
        <div className="flex flex-wrap justify-end gap-2.5 no-print pt-3">
          <button
            onClick={async () => {
              await exportPVWord(state, sout);
              notify('Procès-Verbal Word (.docx) téléchargé !');
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-700 hover:bg-blue-600 text-white font-bold text-xs shadow-sm transition cursor-pointer"
          >
            <FileText className="w-4 h-4" /> Télécharger en Word (.docx)
          </button>
          <button
            onClick={() => {
              exportPVPdf(state, sout);
              notify('Procès-Verbal PDF (.pdf) téléchargé !');
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-700 hover:bg-rose-600 text-white font-bold text-xs shadow-sm transition cursor-pointer"
          >
            <Download className="w-4 h-4" /> Télécharger en PDF (.pdf)
          </button>
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-brand-700 hover:bg-brand-600 text-white font-bold text-xs shadow-sm transition cursor-pointer"
          >
            <Printer className="w-4 h-4" /> Imprimer
          </button>
        </div>
      </div>
    </div>
  );
};
