import React, { useState } from 'react';
import {
  Award,
  Briefcase,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Download,
  FileText,
  Search,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { CAP_ENCADREMENT } from '../../data/seed';
import { exportInstitutionalPDF, exportInstitutionalWord } from '../../services/exportService';
import {
  getFinalGrade,
  getSoutenanceByStage,
  getStageStatusInfo,
  getUserById,
  isStageActive,
} from '../../utils/academic';
import { StatusBadge } from '../common/Badges';
import { RoleQuickTourBanner } from '../guide/OnboardingTour';

export const DashboardView: React.FC<{ isChefPrimary?: boolean }> = ({
  isChefPrimary = false,
}) => {
  const { state, setPvModalSoutId, notify } = useApp();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const total = state.stages.length;
  const actifs = state.stages.filter(isStageActive).length;
  const rapports = state.stages.filter((s) => !!s.rap).length;
  const soutCount = state.sout.length;
  const grades = state.sout.map(getFinalGrade).filter((g): g is number => g !== null);
  const moy = grades.length
    ? (grades.reduce((a, b) => a + b, 0) / grades.length).toFixed(2)
    : '—';
  const admisCount = grades.filter((g) => g >= 10).length;
  const tauxReussite = grades.length
    ? `${Math.round((admisCount / grades.length) * 100)}%`
    : '—';

  const kpis = [
    {
      label: 'Total dossiers',
      val: total,
      icon: <Briefcase className="w-4 h-4" />,
      accent: 'text-slate-900 dark:text-white',
    },
    {
      label: 'Stages actifs',
      val: actifs,
      icon: <CheckCircle2 className="w-4 h-4" />,
      accent: 'text-emerald-700 dark:text-emerald-400',
    },
    {
      label: 'Mémoires PDF',
      val: rapports,
      icon: <FileText className="w-4 h-4" />,
      accent: 'text-teal-700 dark:text-teal-400',
    },
    {
      label: 'Soutenances',
      val: soutCount,
      icon: <Calendar className="w-4 h-4" />,
      accent: 'text-sky-700 dark:text-sky-400',
    },
    {
      label: 'Moyenne / 20',
      val: moy,
      icon: <Award className="w-4 h-4" />,
      accent: 'text-indigo-700 dark:text-indigo-400',
    },
    {
      label: "Taux d'admission",
      val: tauxReussite,
      icon: <ClipboardCheck className="w-4 h-4" />,
      accent: 'text-brand-700 dark:text-emerald-400',
    },
  ];

  const statusDistribution = [
    {
      label: 'Convention soumise',
      count: state.stages.filter((s) => getStageStatusInfo(state, s).code === 'soumis').length,
      color: 'bg-amber-500',
    },
    {
      label: 'Attente encadreur',
      count: state.stages.filter((s) => getStageStatusInfo(state, s).code === 'attente').length,
      color: 'bg-orange-500',
    },
    {
      label: 'Stage actif en cours',
      count: state.stages.filter((s) => getStageStatusInfo(state, s).code === 'actif').length,
      color: 'bg-emerald-500',
    },
    {
      label: 'Rapport PDF déposé',
      count: state.stages.filter((s) => getStageStatusInfo(state, s).code === 'rapport').length,
      color: 'bg-teal-600',
    },
    {
      label: 'Soutenance planifiée',
      count: state.stages.filter((s) => getStageStatusInfo(state, s).code === 'planifie').length,
      color: 'bg-sky-600',
    },
    {
      label: 'Soutenance délibérée',
      count: state.stages.filter((s) => getStageStatusInfo(state, s).code === 'note').length,
      color: 'bg-indigo-600',
    },
  ];

  const encadreurs = state.users
    .filter((u) => u.role === 'enc')
    .map((t) => {
      const count = state.stages.filter(
        (s) => s.enc === t.id && s.st !== 'refuse' && s.ok !== 'refuse'
      ).length;
      return {
        nom: t.nom,
        count,
        pct: Math.min(100, Math.round((count / CAP_ENCADREMENT) * 100)),
      };
    });

  const mentions = [
    { label: 'Très Bien (16 – 20)', count: grades.filter((g) => g >= 16).length },
    { label: 'Bien (14 – 15.99)', count: grades.filter((g) => g >= 14 && g < 16).length },
    { label: 'Assez Bien (12 – 13.99)', count: grades.filter((g) => g >= 12 && g < 14).length },
    { label: 'Passable (10 – 11.99)', count: grades.filter((g) => g >= 10 && g < 12).length },
    { label: 'Ajourné (< 10)', count: grades.filter((g) => g < 10).length },
  ];

  const q = search.toLowerCase().trim();
  const filteredStages = state.stages.filter((s) => {
    const st = getStageStatusInfo(state, s);
    if (statusFilter !== 'all' && st.code !== statusFilter) return false;
    if (!q) return true;
    return `${getUserById(state, s.etu).nom} ${s.ent} ${s.suj} ${getUserById(state, s.enc).nom}`
      .toLowerCase()
      .includes(q);
  });

  return (
    <div className="space-y-6">
      {isChefPrimary && <RoleQuickTourBanner role="chef" />}

      {/* Barre exécutive d'export rapide */}
      <div className="pro-card rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-brand-700 dark:text-emerald-400">
            Observatoire Académique Temps Réel
          </span>
          <h2 className="text-base sm:text-lg font-extrabold">
            Pilotage analytique des stages et délibérations
          </h2>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={async () => {
              await exportInstitutionalWord(state);
              notify('Bilan institutionnel Word (.docx) téléchargé !');
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-700 hover:bg-blue-600 text-white text-xs font-bold shadow-sm transition cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5" /> Exporter Bilan Word (.docx)
          </button>
          <button
            onClick={() => {
              exportInstitutionalPDF(state);
              notify('Bilan institutionnel PDF (.pdf) téléchargé !');
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-700 hover:bg-rose-600 text-white text-xs font-bold shadow-sm transition cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> Exporter Bilan PDF (.pdf)
          </button>
        </div>
      </div>

      {/* 6 KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
        {kpis.map((k, idx) => (
          <div key={idx} className="pro-card p-4 rounded-2xl">
            <div className="flex items-center justify-between text-slate-400 mb-1.5">
              <span className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
                {k.label}
              </span>
              {k.icon}
            </div>
            <div className={`text-2xl font-extrabold ${k.accent}`}>{k.val}</div>
          </div>
        ))}
      </div>

      {/* 3 Graphiques analytiques */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="pro-card p-5 rounded-2xl">
          <h3 className="font-extrabold text-xs uppercase tracking-wider text-slate-500 mb-4">
            Pipeline d’avancement des dossiers
          </h3>
          <div className="space-y-3">
            {statusDistribution.map((st, idx) => {
              const pct = total ? Math.round((st.count / total) * 100) : 0;
              return (
                <div key={idx}>
                  <div className="flex justify-between text-xs font-semibold mb-1">
                    <span>{st.label}</span>
                    <span className="text-slate-500">
                      {st.count} ({pct}%)
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${st.color} rounded-full transition-all duration-500`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="pro-card p-5 rounded-2xl">
          <h3 className="font-extrabold text-xs uppercase tracking-wider text-slate-500 mb-4">
            Charge d’encadrement (Quota max {CAP_ENCADREMENT})
          </h3>
          <div className="space-y-3">
            {encadreurs.map((e, idx) => (
              <div key={idx}>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="truncate pr-2">{e.nom}</span>
                  <span
                    className={
                      e.count >= CAP_ENCADREMENT
                        ? 'text-rose-600 font-extrabold'
                        : 'text-slate-500'
                    }
                  >
                    {e.count} / {CAP_ENCADREMENT}
                  </span>
                </div>
                <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${
                      e.count >= CAP_ENCADREMENT ? 'bg-rose-500' : 'bg-brand-600'
                    } rounded-full transition-all duration-500`}
                    style={{ width: `${e.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="pro-card p-5 rounded-2xl">
          <h3 className="font-extrabold text-xs uppercase tracking-wider text-slate-500 mb-4">
            Répartition des mentions ({grades.length} jurys clos)
          </h3>
          <div className="space-y-3">
            {mentions.map((m, idx) => {
              const pct = grades.length ? Math.round((m.count / grades.length) * 100) : 0;
              return (
                <div key={idx}>
                  <div className="flex justify-between text-xs font-semibold mb-1">
                    <span>{m.label}</span>
                    <span className="text-slate-500">
                      {m.count} ({pct}%)
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-indigo-600 rounded-full transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Table globale filtrable */}
      <div className="pro-card rounded-2xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h3 className="font-extrabold text-base">
            Explorateur général des dossiers ({filteredStages.length})
          </h3>
          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-64">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Étudiant, entreprise, thème..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold"
            >
              <option value="all">Tous les statuts</option>
              <option value="soumis">En attente validation</option>
              <option value="attente">Attente encadreur</option>
              <option value="actif">Stage en cours</option>
              <option value="rapport">Rapport déposé</option>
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
                <th className="p-3 text-right">Résultat / PV</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {filteredStages.map((s) => {
                const sout = getSoutenanceByStage(state, s.id);
                const note = sout ? getFinalGrade(sout) : null;
                return (
                  <tr
                    key={s.id}
                    className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition"
                  >
                    <td className="p-3 font-bold">
                      {getUserById(state, s.etu).nom}
                      <div className="text-xs font-normal text-slate-500">
                        {getUserById(state, s.etu).meta}
                      </div>
                    </td>
                    <td className="p-3 max-w-md">
                      <span className="font-semibold">{s.ent}</span>
                      <div className="text-xs text-slate-500 line-clamp-1">{s.suj}</div>
                    </td>
                    <td className="p-3 text-xs sm:text-sm">{getUserById(state, s.enc).nom}</td>
                    <td className="p-3">
                      <StatusBadge state={state} stage={s} />
                    </td>
                    <td className="p-3 text-right whitespace-nowrap">
                      {sout ? (
                        <div className="inline-flex items-center gap-2">
                          {note !== null && (
                            <span className="font-extrabold text-brand-700 dark:text-emerald-400">
                              {note.toFixed(2)}/20
                            </span>
                          )}
                          <button
                            onClick={() => setPvModalSoutId(sout.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-brand-600 text-brand-700 dark:text-emerald-300 hover:bg-brand-700 hover:text-white text-xs font-bold transition cursor-pointer"
                          >
                            <ClipboardCheck className="w-3.5 h-3.5" /> PV
                          </button>
                        </div>
                      ) : (
                        '—'
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
