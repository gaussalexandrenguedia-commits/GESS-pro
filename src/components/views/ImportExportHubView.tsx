import React, { useState } from 'react';
import {
  CheckCircle2,
  Database,
  Download,
  FileSpreadsheet,
  FileText,
  Globe,
  Plus,
  RefreshCw,
  Upload,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  exportCSV,
  exportExcelWorkbook,
  exportImportTemplateExcel,
  exportInstitutionalPDF,
  exportInstitutionalWord,
  exportJSONBackup,
  exportWebStandalone,
} from '../../services/exportService';
import {
  ParsedImportRow,
  applySpreadsheetImport,
  parseSpreadsheetFile,
  validateAndRestoreJSON,
} from '../../services/importService';
import { RoleBadge } from '../common/Badges';
import { SoutenancesTable } from '../common/SoutenancesTable';

export const ImportExportHubView: React.FC = () => {
  const {
    state,
    replaceFullState,
    injectExtraTestDossiers,
    resetToDemoSeed,
    notify,
  } = useApp();

  const [previewRows, setPreviewRows] = useState<ParsedImportRow[] | null>(null);
  const [previewFileName, setPreviewFileName] = useState('');

  const handleSpreadsheetChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const rows = await parseSpreadsheetFile(file);
      if (rows.length === 0) {
        notify(
          'Aucune ligne exploitable trouvée. Vérifiez la présence d’une colonne « Nom ».',
          true
        );
        return;
      }
      setPreviewFileName(file.name);
      setPreviewRows(rows);
      notify(`${rows.length} ligne(s) analysée(s) depuis « ${file.name} ». Confirmez l’import ci-dessous.`);
    } catch {
      notify('Erreur de lecture du fichier Excel / CSV.', true);
    }
    e.target.value = '';
  };

  const confirmSpreadsheetImport = () => {
    if (!previewRows) return;
    const { nextState, addedUsers, addedStages } = applySpreadsheetImport(state, previewRows);
    replaceFullState(
      nextState,
      `Importation réussie : ${addedUsers} nouveau(x) profil(s) et ${addedStages} stage(s) intégré(s) !`
    );
    setPreviewRows(null);
    setPreviewFileName('');
  };

  const handleJsonRestore = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const restored = validateAndRestoreJSON(String(ev.target?.result || ''));
        replaceFullState(
          restored,
          `Base de données JSON restaurée (${restored.users.length} profils, ${restored.stages.length} stages).`
        );
      } catch (err) {
        notify(err instanceof Error ? err.message : 'Fichier JSON invalide.', true);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-6">
      {/* SECTION 1 : IMPORTS RÉELS (EXCEL, CSV, JSON) */}
      <div className="pro-card rounded-2xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <div>
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-brand-700 dark:text-emerald-400">
              Interopérabilité & Alimentation Réelle
            </span>
            <h3 className="text-lg sm:text-xl font-extrabold mt-0.5">
              Centre d’Importation Réelle (Excel .xlsx, CSV & Archives JSON)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Chargez vos listes officielles de scolarité pour créer automatiquement les étudiants, les enseignants et leurs dossiers de stage.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => {
                exportImportTemplateExcel();
                notify('Modèle Excel prêt à remplir (Modele_Import_GeSS_Pro.xlsx) téléchargé !');
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-brand-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-xs font-bold hover:bg-emerald-100 transition cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" /> Télécharger le Modèle Excel (.xlsx)
            </button>
            <button
              onClick={injectExtraTestDossiers}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-bold transition cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> +3 Dossiers de test
            </button>
            <button
              onClick={resetToDemoSeed}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-rose-600 hover:text-white hover:border-rose-600 text-xs font-bold transition cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Réinitialiser
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Import Excel / CSV */}
          <div className="p-5 rounded-2xl border-2 border-dashed border-emerald-300 dark:border-emerald-800 bg-emerald-50/40 dark:bg-emerald-950/20 flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-center gap-2.5 mb-2">
                <span className="w-9 h-9 rounded-xl bg-brand-700 text-white flex items-center justify-center">
                  <FileSpreadsheet className="w-5 h-5" />
                </span>
                <div>
                  <h4 className="font-extrabold text-sm">
                    Importer un classeur Excel (.xlsx / .xls) ou CSV (.csv)
                  </h4>
                  <p className="text-[11px] text-slate-500">
                    Colonnes reconnues : Nom, Role, Meta/Matricule, Email, Entreprise, Sujet, Date_Debut, Date_Fin
                  </p>
                </div>
              </div>
            </div>
            <label className="w-full py-2.5 px-4 rounded-xl bg-brand-700 hover:bg-brand-600 text-white text-xs font-bold inline-flex items-center justify-center gap-2 shadow-sm cursor-pointer transition">
              <Upload className="w-4 h-4" /> Sélectionner un fichier .xlsx ou .csv à importer
              <input
                type="file"
                accept=".xlsx,.xls,.csv"
                onChange={handleSpreadsheetChange}
                className="hidden"
              />
            </label>
          </div>

          {/* Restauration JSON */}
          <div className="p-5 rounded-2xl border-2 border-dashed border-indigo-300 dark:border-indigo-800 bg-indigo-50/30 dark:bg-indigo-950/20 flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-center gap-2.5 mb-2">
                <span className="w-9 h-9 rounded-xl bg-indigo-700 text-white flex items-center justify-center">
                  <Database className="w-5 h-5" />
                </span>
                <div>
                  <h4 className="font-extrabold text-sm">
                    Restaurer une sauvegarde intégrale (.json)
                  </h4>
                  <p className="text-[11px] text-slate-500">
                    Recharge l’intégralité des comptes, conventions, jurys, notes et historiques IA.
                  </p>
                </div>
              </div>
            </div>
            <label className="w-full py-2.5 px-4 rounded-xl bg-indigo-700 hover:bg-indigo-600 text-white text-xs font-bold inline-flex items-center justify-center gap-2 shadow-sm cursor-pointer transition">
              <Upload className="w-4 h-4" /> Importer un fichier de sauvegarde .json
              <input
                type="file"
                accept=".json,application/json"
                onChange={handleJsonRestore}
                className="hidden"
              />
            </label>
          </div>
        </div>

        {/* Aperçu avant validation de l'import Excel/CSV */}
        {previewRows && (
          <div className="mt-5 p-4 rounded-2xl bg-white dark:bg-slate-900 border-2 border-brand-600 shadow-lg">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
              <div>
                <h4 className="font-extrabold text-sm text-brand-700 dark:text-emerald-400">
                  Aperçu avant intégration — {previewFileName} ({previewRows.length} entrées détectées)
                </h4>
                <p className="text-xs text-slate-500">
                  Vérifiez les lignes reconnues avant de les fusionner dans la base locale.
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={confirmSpreadsheetImport}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-700 hover:bg-brand-600 text-white text-xs font-bold cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" /> Confirmer l’importation
                </button>
                <button
                  onClick={() => setPreviewRows(null)}
                  className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold cursor-pointer"
                >
                  Annuler
                </button>
              </div>
            </div>
            <div className="overflow-x-auto max-h-56">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-100 dark:bg-slate-800 uppercase text-slate-500">
                  <tr>
                    <th className="p-2">Nom</th>
                    <th className="p-2">Rôle</th>
                    <th className="p-2">Matricule / Détails</th>
                    <th className="p-2">Stage (Entreprise — Sujet)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {previewRows.slice(0, 12).map((r, i) => (
                    <tr key={i}>
                      <td className="p-2 font-bold">{r.nom}</td>
                      <td className="p-2">
                        <RoleBadge role={r.role} />
                      </td>
                      <td className="p-2 text-slate-500">{r.meta}</td>
                      <td className="p-2">
                        {r.entreprise ? `${r.entreprise} — ${r.sujet || ''}` : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* SECTION 2 : EXPORTS PROFESSIONNELS (WORD, PDF, EXCEL, WEB, CSV, JSON) */}
      <div className="pro-card rounded-2xl p-6">
        <h3 className="text-lg font-extrabold mb-1">
          Catalogue d’Exportations Officielles (Word, PDF, Excel, Web & JSON)
        </h3>
        <p className="text-xs text-slate-500 mb-5">
          Tous les documents sont générés localement dans votre navigateur avec mise en page institutionnelle.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Word .docx */}
          <div className="p-5 rounded-2xl border border-blue-200 dark:border-blue-900 bg-blue-50/40 dark:bg-blue-950/20 flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-xl bg-blue-700 text-white flex items-center justify-center mb-3">
                <FileText className="w-5 h-5" />
              </div>
              <h4 className="font-extrabold text-sm">Rapport Officiel Word (.docx)</h4>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                Document Microsoft Word natif éditable comprenant l’en-tête ministériel, les statistiques globales et le tableau complet des délibérations.
              </p>
            </div>
            <button
              onClick={async () => {
                await exportInstitutionalWord(state);
                notify('Document Microsoft Word (.docx) généré et téléchargé !');
              }}
              className="mt-4 w-full py-2.5 rounded-xl bg-blue-700 hover:bg-blue-600 text-white font-bold text-xs inline-flex items-center justify-center gap-2 shadow-sm transition cursor-pointer"
            >
              <Download className="w-4 h-4" /> Télécharger en Word (.docx)
            </button>
          </div>

          {/* PDF .pdf */}
          <div className="p-5 rounded-2xl border border-rose-200 dark:border-rose-900 bg-rose-50/40 dark:bg-rose-950/20 flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-xl bg-rose-700 text-white flex items-center justify-center mb-3">
                <FileText className="w-5 h-5" />
              </div>
              <h4 className="font-extrabold text-sm">Bilan Vectoriel PDF (.pdf)</h4>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                État officiel A4 Paysage prêt à signer et archiver, incluant le répertoire des stages et le calendrier complet des jurys.
              </p>
            </div>
            <button
              onClick={() => {
                exportInstitutionalPDF(state);
                notify('Rapport officiel PDF (.pdf) téléchargé !');
              }}
              className="mt-4 w-full py-2.5 rounded-xl bg-rose-700 hover:bg-rose-600 text-white font-bold text-xs inline-flex items-center justify-center gap-2 shadow-sm transition cursor-pointer"
            >
              <Download className="w-4 h-4" /> Télécharger en PDF (.pdf)
            </button>
          </div>

          {/* Excel .xlsx */}
          <div className="p-5 rounded-2xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50/40 dark:bg-emerald-950/20 flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-xl bg-emerald-700 text-white flex items-center justify-center mb-3">
                <FileSpreadsheet className="w-5 h-5" />
              </div>
              <h4 className="font-extrabold text-sm">Classeur Excel Multi-Feuilles (.xlsx)</h4>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                Génère un classeur Excel structuré en 3 onglets : Stages & Notes, Annuaire complet des utilisateurs et Calendrier des Jurys.
              </p>
            </div>
            <button
              onClick={() => {
                exportExcelWorkbook(state);
                notify('Classeur Excel (.xlsx) à 3 feuilles téléchargé !');
              }}
              className="mt-4 w-full py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white font-bold text-xs inline-flex items-center justify-center gap-2 shadow-sm transition cursor-pointer"
            >
              <Download className="w-4 h-4" /> Télécharger Excel (.xlsx)
            </button>
          </div>

          {/* Portail Web .html */}
          <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/30 flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-xl bg-brand-700 text-white flex items-center justify-center mb-3">
                <Globe className="w-5 h-5" />
              </div>
              <h4 className="font-extrabold text-sm">Portail Web d’Affichage (.html)</h4>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                Page Web statique autonome pour publication intranet ou tableau d’affichage numérique des résultats.
              </p>
            </div>
            <button
              onClick={() => {
                exportWebStandalone(state);
                notify('Portail Web autonome (.html) téléchargé !');
              }}
              className="mt-4 w-full py-2.5 rounded-xl bg-brand-700 hover:bg-brand-600 text-white font-bold text-xs inline-flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <Download className="w-4 h-4" /> Télécharger Page Web (.html)
            </button>
          </div>

          {/* CSV */}
          <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/30 flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-xl bg-slate-800 text-white flex items-center justify-center mb-3">
                <Download className="w-5 h-5" />
              </div>
              <h4 className="font-extrabold text-sm">Export CSV Universel (.csv)</h4>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                Format CSV encodé UTF-8 avec BOM pour importation directe dans tout progiciel de scolarité.
              </p>
            </div>
            <button
              onClick={() => {
                exportCSV(state);
                notify('Fichier CSV téléchargé.');
              }}
              className="mt-4 w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs inline-flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <Download className="w-4 h-4" /> Télécharger CSV (.csv)
            </button>
          </div>

          {/* Sauvegarde JSON */}
          <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/30 flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-xl bg-indigo-700 text-white flex items-center justify-center mb-3">
                <Database className="w-5 h-5" />
              </div>
              <h4 className="font-extrabold text-sm">Archive JSON Complète (.json)</h4>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                Sauvegarde complète de l’état local pour transfert d’un poste à un autre sans serveur.
              </p>
            </div>
            <button
              onClick={() => {
                exportJSONBackup(state);
                notify('Sauvegarde JSON complète téléchargée.');
              }}
              className="mt-4 w-full py-2.5 rounded-xl bg-indigo-700 hover:bg-indigo-600 text-white font-bold text-xs inline-flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <Download className="w-4 h-4" /> Télécharger JSON (.json)
            </button>
          </div>
        </div>
      </div>

      <SoutenancesTable canManage />
    </div>
  );
};
