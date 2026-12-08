import React, { useEffect, useState } from 'react';
import {
  Calendar,
  Check,
  FileSpreadsheet,
  FileText,
  Plus,
  Search,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { HEURES, SALLES } from '../../data/seed';
import { exportConventionWord } from '../../services/exportService';
import {
  getSoutenanceByStage,
  getStageStatusInfo,
  getUserById,
  isStageActive,
} from '../../utils/academic';
import { StatusBadge } from '../common/Badges';
import { SoutenancesTable } from '../common/SoutenancesTable';
import { RoleQuickTourBanner } from '../guide/OnboardingTour';

export const AdminView: React.FC = () => {
  const {
    state,
    setStageAdminDecision,
    uploadStageRapport,
    scheduleSoutenance,
    adminCreateStageDirect,
    setActiveTab,
    notify,
  } = useApp();

  const [admSearch, setAdmSearch] = useState('');
  const [admFilter, setAdmFilter] = useState('all');

  const eligiblesSout = state.stages.filter(
    (s) => isStageActive(s) && s.rap && !getSoutenanceByStage(state, s.id)
  );
  const encs = state.users.filter((u) => u.role === 'enc');
  const etus = state.users.filter((u) => u.role === 'etu');

  // Formulaire de planification
  const [planStageId, setPlanStageId] = useState<number>(eligiblesSout[0]?.id || 0);
  const [planDate, setPlanDate] = useState('2026-12-18');
  const [planH, setPlanH] = useState(HEURES[0]);
  const [planSalle, setPlanSalle] = useState(SALLES[0]);
  const [planJ2, setPlanJ2] = useState(encs[0]?.id || '');
  const [planJ3, setPlanJ3] = useState(encs[1]?.id || '');

  useEffect(() => {
    if (eligiblesSout.length > 0 && !eligiblesSout.some((s) => s.id === planStageId)) {
      const first = eligiblesSout[0];
      setPlanStageId(first.id);
      const otherEncs = encs.filter((e) => e.id !== first.enc);
      if (otherEncs[0]) setPlanJ2(otherEncs[0].id);
      if (otherEncs[1]) setPlanJ3(otherEncs[1].id);
    }
  }, [eligiblesSout, planStageId, encs]);

  // Formulaire création directe
  const [dirEtu, setDirEtu] = useState(etus[0]?.id || '');
  const [dirEnc, setDirEnc] = useState(encs[0]?.id || '');
  const [dirEnt, setDirEnt] = useState('');
  const [dirVille, setDirVille] = useState('Yaoundé');
  const [dirSuj, setDirSuj] = useState('');

  const q = admSearch.toLowerCase().trim();
  const filteredDossiers = state.stages.filter((s) => {
    const st = getStageStatusInfo(state, s);
    if (admFilter !== 'all' && st.code !== admFilter) return false;
    if (!q) return true;
    return `${getUserById(state, s.etu).nom} ${s.ent} ${s.suj} ${getUserById(state, s.enc).nom}`
      .toLowerCase()
      .includes(q);
  });

  return (
    <div className="space-y-6">
      <RoleQuickTourBanner role="adm" />

      {/* Table de contrôle des conventions */}
      <div className="pro-card rounded-2xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="text-base sm:text-lg font-extrabold">
              Gestion administrative des conventions ({filteredDossiers.length}/{state.stages.length})
            </h3>
            <p className="text-xs text-slate-500">
              Validez les dossiers soumis ou importez une promotion complète via Excel/CSV.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            <button
              onClick={() => setActiveTab('import_export')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-brand-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-xs font-bold hover:bg-emerald-100 transition cursor-pointer"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" /> Importer Excel / CSV
            </button>
            <div className="relative flex-1 sm:w-52">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={admSearch}
                onChange={(e) => setAdmSearch(e.target.value)}
                placeholder="Filtrer un dossier..."
                className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
              />
            </div>
            <select
              value={admFilter}
              onChange={(e) => setAdmFilter(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold"
            >
              <option value="all">Tous les statuts</option>
              <option value="soumis">En attente validation</option>
              <option value="attente">Attente encadreur</option>
              <option value="actif">Stage actif</option>
              <option value="rapport">Rapport PDF déposé</option>
              <option value="planifie">Soutenance planifiée</option>
              <option value="note">Soutenance délibérée</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 dark:bg-slate-800 text-xs uppercase text-slate-500">
              <tr>
                <th className="p-3">Étudiant</th>
                <th className="p-3">Entreprise & Sujet</th>
                <th className="p-3">Encadreur</th>
                <th className="p-3">Statut</th>
                <th className="p-3 text-right">Actions rapides</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {filteredDossiers.map((s) => (
                <tr
                  key={s.id}
                  className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition"
                >
                  <td className="p-3">
                    <div className="font-bold">{getUserById(state, s.etu).nom}</div>
                    <div className="text-xs text-slate-500">{getUserById(state, s.etu).meta}</div>
                  </td>
                  <td className="p-3 max-w-md">
                    <strong>
                      {s.ent}
                      {s.ville ? ` (${s.ville})` : ''}
                    </strong>
                    <div className="text-xs text-slate-500 line-clamp-2">{s.suj}</div>
                  </td>
                  <td className="p-3 text-xs sm:text-sm">{getUserById(state, s.enc).nom}</td>
                  <td className="p-3">
                    <StatusBadge state={state} stage={s} />
                  </td>
                  <td className="p-3 text-right space-x-1.5 whitespace-nowrap">
                    {s.st === 'soumis' && (
                      <>
                        <button
                          onClick={() => setStageAdminDecision(s.id, 'valide')}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-brand-700 hover:bg-brand-600 text-white text-xs font-bold cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" /> Valider
                        </button>
                        <button
                          onClick={() => setStageAdminDecision(s.id, 'refuse')}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" /> Refuser
                        </button>
                      </>
                    )}
                    {isStageActive(s) && !s.rap && (
                      <button
                        onClick={() =>
                          uploadStageRapport(s.id, {
                            nom: `Rapport_${getUserById(state, s.etu).nom.replace(/\s+/g, '_')}.pdf`,
                            date: new Date().toLocaleDateString('fr-FR'),
                            tailleKo: 2150,
                          })
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-teal-600 text-teal-700 dark:text-teal-300 hover:bg-teal-700 hover:text-white text-xs font-bold transition cursor-pointer"
                      >
                        <FileText className="w-3.5 h-3.5" /> Valider dépôt PDF
                      </button>
                    )}
                    <button
                      onClick={async () => {
                        await exportConventionWord(state, s);
                        notify('Convention Word (.docx) téléchargée.');
                      }}
                      title="Exporter la convention en Word (.docx)"
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 hover:bg-blue-700 hover:text-white text-xs font-bold transition cursor-pointer"
                    >
                      <FileText className="w-3.5 h-3.5" /> .docx
                    </button>
                  </td>
                </tr>
              ))}
              {filteredDossiers.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-6 text-center text-xs text-slate-500">
                    Aucun dossier ne correspond aux filtres actifs.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Planification sans conflit & Création directe */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="pro-card rounded-2xl p-6">
          <h3 className="text-base font-extrabold mb-1">
            Planifier une soutenance (Contrôle anti-conflit actif)
          </h3>
          <p className="text-xs text-slate-500 mb-4">
            L’encadreur académique siège d’office. Le système vérifie les disponibilités de la salle et des 3 enseignants.
          </p>

          {eligiblesSout.length === 0 ? (
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 text-xs text-slate-500 border border-slate-200 dark:border-slate-800">
              Aucun dossier en attente de soutenance. (Condition : stage validé + encadreur accepté + rapport PDF déposé).
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                scheduleSoutenance({
                  stageId: planStageId,
                  date: planDate,
                  h: planH,
                  salle: planSalle,
                  j2: planJ2,
                  j3: planJ3,
                });
              }}
              className="space-y-3"
            >
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                  Candidat éligible (mémoire PDF déposé) *
                </label>
                <select
                  value={planStageId}
                  onChange={(e) => {
                    const id = Number(e.target.value);
                    setPlanStageId(id);
                    const stg = eligiblesSout.find((x) => x.id === id);
                    if (stg) {
                      const others = encs.filter((en) => en.id !== stg.enc);
                      if (others[0]) setPlanJ2(others[0].id);
                      if (others[1]) setPlanJ3(others[1].id);
                    }
                  }}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                >
                  {eligiblesSout.map((s) => (
                    <option key={s.id} value={s.id}>
                      {getUserById(state, s.etu).nom} — Dir. {getUserById(state, s.enc).nom}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                    Date *
                  </label>
                  <input
                    type="date"
                    value={planDate}
                    onChange={(e) => setPlanDate(e.target.value)}
                    required
                    className="w-full px-2.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                    Créneau *
                  </label>
                  <select
                    value={planH}
                    onChange={(e) => setPlanH(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                  >
                    {HEURES.map((h) => (
                      <option key={h} value={h}>
                        {h}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                    Salle *
                  </label>
                  <select
                    value={planSalle}
                    onChange={(e) => setPlanSalle(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                  >
                    {SALLES.map((sa) => (
                      <option key={sa} value={sa}>
                        {sa}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                    Examinateur 2 *
                  </label>
                  <select
                    value={planJ2}
                    onChange={(e) => setPlanJ2(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                  >
                    {encs.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.nom}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                    Examinateur 3 *
                  </label>
                  <select
                    value={planJ3}
                    onChange={(e) => setPlanJ3(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                  >
                    {encs.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.nom}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-brand-700 hover:bg-brand-600 text-white font-bold text-xs shadow-sm inline-flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <Calendar className="w-4 h-4" /> Programmer officiellement la soutenance
              </button>
            </form>
          )}
        </div>

        <div className="pro-card rounded-2xl p-6">
          <h3 className="text-base font-extrabold mb-1">
            Enregistrement direct d’un stage validé
          </h3>
          <p className="text-xs text-slate-500 mb-4">
            Inscrivez et activez immédiatement une convention signée déposée au secrétariat.
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              adminCreateStageDirect({
                etu: dirEtu,
                enc: dirEnc,
                ent: dirEnt,
                ville: dirVille,
                suj: dirSuj,
              });
              setDirEnt('');
              setDirSuj('');
            }}
            className="space-y-3"
          >
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                  Étudiant *
                </label>
                <select
                  value={dirEtu}
                  onChange={(e) => setDirEtu(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                >
                  {etus.map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.nom}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                  Encadreur *
                </label>
                <select
                  value={dirEnc}
                  onChange={(e) => setDirEnc(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                >
                  {encs.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.nom}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div className="col-span-2">
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                  Entreprise *
                </label>
                <input
                  value={dirEnt}
                  onChange={(e) => setDirEnt(e.target.value)}
                  required
                  placeholder="Ex: Camtel"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                  Ville
                </label>
                <input
                  value={dirVille}
                  onChange={(e) => setDirVille(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                Sujet officiel *
              </label>
              <input
                value={dirSuj}
                onChange={(e) => setDirSuj(e.target.value)}
                required
                placeholder="Ex: Déploiement d'un backbone MPLS..."
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-slate-900 dark:bg-slate-700 hover:bg-brand-700 text-white font-bold text-xs inline-flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Enregistrer et activer immédiatement
            </button>
          </form>
        </div>
      </div>

      <SoutenancesTable canManage />
    </div>
  );
};
