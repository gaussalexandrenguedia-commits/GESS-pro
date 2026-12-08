import React, { useState } from 'react';
import {
  AlertTriangle,
  Briefcase,
  Check,
  ClipboardCheck,
  ExternalLink,
  FileText,
  Sparkles,
  Upload,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { CAP_ENCADREMENT } from '../../data/seed';
import { exportConventionWord } from '../../services/exportService';
import { User } from '../../types';
import {
  formatDateFr,
  getFinalGrade,
  getMention,
  getSoutenanceByStage,
  getUserById,
  isStageActive,
} from '../../utils/academic';
import { StatusBadge } from '../common/Badges';
import { RoleQuickTourBanner } from '../guide/OnboardingTour';

export const StudentView: React.FC<{ user: User }> = ({ user }) => {
  const {
    state,
    submitStage,
    uploadStageRapport,
    setPvModalSoutId,
    setActiveTab,
    notify,
  } = useApp();

  const encs = state.users.filter((t) => t.role === 'enc');
  const myStages = state.stages.filter((x) => x.etu === user.id);
  const currentStage = myStages.slice(-1)[0];

  const [ent, setEnt] = useState('');
  const [ville, setVille] = useState('Yaoundé');
  const [tuteurPro, setTuteurPro] = useState('');
  const [enc, setEnc] = useState(encs[0]?.id || 't1');
  const [suj, setSuj] = useState('');
  const [deb, setDeb] = useState('2026-07-01');
  const [fin, setFin] = useState('2026-10-01');

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const ok = submitStage({
      etu: user.id,
      ent: ent.trim(),
      ville: ville.trim(),
      tuteurPro: tuteurPro.trim(),
      enc,
      suj: suj.trim(),
      deb,
      fin,
    });
    if (ok) {
      setEnt('');
      setSuj('');
      setTuteurPro('');
    }
  };

  const handleRealPdfUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !currentStage) return;

    if (!/\.pdf$/i.test(file.name)) {
      notify('Format refusé : votre mémoire doit être un fichier PDF (.pdf).', true);
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      notify('Fichier trop volumineux (15 Mo maximum).', true);
      return;
    }

    const tailleKo = Math.max(1, Math.round(file.size / 1024));
    // Si < 2.2 Mo, on conserve aussi le DataURL pour ouverture réelle dans un nouvel onglet
    if (file.size <= 2.2 * 1024 * 1024) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        uploadStageRapport(currentStage.id, {
          nom: file.name,
          date: new Date().toLocaleDateString('fr-FR'),
          tailleKo,
          dataUrl: typeof ev.target?.result === 'string' ? ev.target.result : undefined,
        });
      };
      reader.readAsDataURL(file);
    } else {
      uploadStageRapport(currentStage.id, {
        nom: file.name,
        date: new Date().toLocaleDateString('fr-FR'),
        tailleKo,
      });
    }
  };

  const renderForm = () => (
    <div className="pro-card rounded-2xl p-6">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-brand-700 dark:text-emerald-400 text-xs font-extrabold uppercase tracking-wider mb-1">
            <Briefcase className="w-4 h-4" /> Convention académique
          </div>
          <h3 className="text-lg font-extrabold">Soumettre ma déclaration de stage</h3>
          <p className="text-xs text-slate-500">
            Renseignez votre structure d’accueil et sélectionnez un enseignant disponible. Besoin d’aide pour formuler votre sujet ? Consultez le{' '}
            <button
              type="button"
              onClick={() => setActiveTab('tutor_ia')}
              className="text-brand-700 dark:text-emerald-400 underline font-bold cursor-pointer"
            >
              Tuteur IA
            </button>
            .
          </p>
        </div>
      </div>

      <form onSubmit={handleFormSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
              Entreprise d’accueil *
            </label>
            <input
              value={ent}
              onChange={(e) => setEnt(e.target.value)}
              required
              placeholder="Ex: Orange Cameroun"
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
              Ville / Site
            </label>
            <input
              value={ville}
              onChange={(e) => setVille(e.target.value)}
              placeholder="Ex: Yaoundé"
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
              Encadreur professionnel
            </label>
            <input
              value={tuteurPro}
              onChange={(e) => setTuteurPro(e.target.value)}
              placeholder="Ex: Ing. Paul Nkoa"
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
              Intitulé exact du sujet de stage *
            </label>
            <input
              value={suj}
              onChange={(e) => setSuj(e.target.value)}
              required
              placeholder="Ex: Conception d'une architecture microservices sécurisée..."
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
              Encadreur académique souhaité *
            </label>
            <select
              value={enc}
              onChange={(e) => setEnc(e.target.value)}
              required
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              {encs.map((t) => {
                const count = state.stages.filter(
                  (st) => st.enc === t.id && st.st !== 'refuse' && st.ok !== 'refuse'
                ).length;
                return (
                  <option key={t.id} value={t.id} disabled={count >= CAP_ENCADREMENT}>
                    {t.nom} ({count}/{CAP_ENCADREMENT}
                    {count >= CAP_ENCADREMENT ? ' — Complet' : ''})
                  </option>
                );
              })}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
              Date de début *
            </label>
            <input
              type="date"
              value={deb}
              onChange={(e) => setDeb(e.target.value)}
              required
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
              Date de fin *
            </label>
            <input
              type="date"
              value={fin}
              onChange={(e) => setFin(e.target.value)}
              required
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-700 hover:bg-brand-600 text-white font-bold text-sm shadow-sm transition cursor-pointer"
          >
            <Check className="w-4 h-4" /> Envoyer ma convention de stage
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('tutor_ia')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/40 text-brand-700 dark:text-emerald-300 font-bold text-xs transition cursor-pointer"
          >
            <Sparkles className="w-4 h-4" /> Demander conseil au Tuteur IA
          </button>
        </div>
      </form>
    </div>
  );

  if (!currentStage) {
    return (
      <div>
        <RoleQuickTourBanner role="etu" />
        {renderForm()}
      </div>
    );
  }

  if (currentStage.st === 'refuse' || currentStage.ok === 'refuse') {
    return (
      <div>
        <RoleQuickTourBanner role="etu" />
        <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/50 border border-rose-300 dark:border-rose-800 text-rose-800 dark:text-rose-200 text-sm mb-6 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
          <div>
            <strong>Dossier précédent non retenu :</strong>{' '}
            {currentStage.st === 'refuse'
              ? "Refusé lors du contrôle administratif."
              : "L'enseignant sollicité n'a pas pu retenir ce thème."}{' '}
            Vous pouvez soumettre une nouvelle proposition ci-dessous.
          </div>
        </div>
        {renderForm()}
      </div>
    );
  }

  const sout = getSoutenanceByStage(state, currentStage.id);
  const grade = sout ? getFinalGrade(sout) : null;

  const steps = [
    { label: 'Convention soumise', done: true },
    { label: 'Validée Scolarité', done: currentStage.st === 'valide' },
    { label: 'Encadreur accepté', done: currentStage.ok === 'accepte' },
    { label: 'Mémoire PDF déposé', done: !!currentStage.rap },
    { label: 'Jury programmé', done: !!sout },
    { label: 'Note & PV publiés', done: grade !== null },
  ];

  return (
    <div className="space-y-6">
      <RoleQuickTourBanner role="etu" />

      {/* Carte principale du dossier */}
      <div className="pro-card rounded-2xl p-6">
        <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Dossier Académique #{currentStage.id}
            </span>
            <h3 className="text-xl font-extrabold text-brand-700 dark:text-emerald-400">
              {currentStage.ent}
              {currentStage.ville ? ` · ${currentStage.ville}` : ''}
            </h3>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge state={state} stage={currentStage} />
            <button
              onClick={async () => {
                await exportConventionWord(state, currentStage);
                notify('Votre Convention de stage Word (.docx) a été téléchargée.');
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 hover:bg-blue-700 hover:text-white text-xs font-bold transition cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5" /> Convention Word (.docx)
            </button>
          </div>
        </div>

        <p className="text-sm sm:text-base font-semibold text-slate-800 dark:text-slate-100">
          {currentStage.suj}
        </p>
        <p className="text-xs text-slate-500 mt-1.5">
          Période : du <strong>{formatDateFr(currentStage.deb)}</strong> au{' '}
          <strong>{formatDateFr(currentStage.fin)}</strong> · Directeur de mémoire :{' '}
          <strong>{getUserById(state, currentStage.enc).nom}</strong>
          {currentStage.tuteurPro ? ` · Tuteur entreprise : ${currentStage.tuteurPro}` : ''}
        </p>

        {/* Frise de progression 6 étapes */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 mt-6">
          {steps.map((st, idx) => (
            <div
              key={idx}
              className={`p-3 rounded-xl border text-xs font-bold flex items-center gap-2 ${
                st.done
                  ? 'bg-emerald-50/80 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800 text-brand-700 dark:text-emerald-300'
                  : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-800 text-slate-400'
              }`}
            >
              <span
                className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 text-[10px] font-extrabold ${
                  st.done
                    ? 'bg-brand-700 text-white'
                    : 'bg-slate-200 dark:bg-slate-700 text-slate-500'
                }`}
              >
                {st.done ? <Check className="w-3 h-3" /> : idx + 1}
              </span>
              <span className="leading-tight">{st.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Bloc raccourci Tuteur IA */}
      <div className="rounded-2xl hero-immersive text-white p-5 flex flex-wrap items-center justify-between gap-4 shadow-md">
        <div className="relative z-10 max-w-xl">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-300 mb-1">
            <Sparkles className="w-4 h-4" /> Accompagnement Pédagogique Intelligent
          </span>
          <h4 className="text-base sm:text-lg font-extrabold">
            Besoin d’aide pour rédiger votre mémoire ou préparer l’oral devant le jury ?
          </h4>
          <p className="text-xs text-emerald-100/90 mt-0.5">
            Votre Tuteur IA connaît déjà votre sujet chez <strong>{currentStage.ent}</strong> et génère plan détaillé, problématique, abstract et simulation de questions.
          </p>
        </div>
        <button
          onClick={() => setActiveTab('tutor_ia')}
          className="relative z-10 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-brand-800 hover:bg-emerald-50 font-extrabold text-xs shadow transition cursor-pointer"
        >
          <Sparkles className="w-4 h-4" /> Ouvrir mon Tuteur IA
        </button>
      </div>

      {/* Dépôt réel du rapport PDF */}
      {isStageActive(currentStage) && !sout && (
        <div className="pro-card rounded-2xl p-6">
          <h3 className="text-base font-extrabold mb-1">
            Dépôt officiel du mémoire de stage (Import PDF réel)
          </h3>
          <p className="text-xs text-slate-500 mb-4">
            Téléversez votre fichier PDF depuis votre ordinateur. Chaque nouveau dépôt incrémente automatiquement le numéro de version.
          </p>

          {currentStage.rap && (
            <div className="p-3.5 rounded-xl bg-teal-50 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800 text-xs sm:text-sm mb-4 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-teal-700 dark:text-teal-400 shrink-0" />
                <span>
                  Version active : <strong>{currentStage.rap.nom}</strong> (v{currentStage.rap.v} ·{' '}
                  {currentStage.rap.date}
                  {currentStage.rap.tailleKo ? ` · ${currentStage.rap.tailleKo} Ko` : ''})
                </span>
              </div>
              {currentStage.rap.dataUrl && (
                <a
                  href={currentStage.rap.dataUrl}
                  download={currentStage.rap.nom}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-teal-700 text-white text-xs font-bold hover:bg-teal-600"
                >
                  <ExternalLink className="w-3.5 h-3.5" /> Télécharger le PDF déposé
                </a>
              )}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-700 hover:bg-brand-600 text-white font-bold text-xs shadow-sm transition">
              <Upload className="w-4 h-4" /> Importer un fichier PDF réel (.pdf)
              <input
                type="file"
                accept=".pdf,application/pdf"
                onChange={handleRealPdfUpload}
                className="hidden"
              />
            </label>
            <button
              type="button"
              onClick={() =>
                uploadStageRapport(currentStage.id, {
                  nom: `Memoire_${user.nom.replace(/\s+/g, '_')}_Final.pdf`,
                  date: new Date().toLocaleDateString('fr-FR'),
                  tailleKo: 2340,
                })
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold transition cursor-pointer"
            >
              <FileText className="w-4 h-4" /> Simuler un dépôt PDF rapide (démo)
            </button>
          </div>
        </div>
      )}

      {/* Convocation et résultat de soutenance */}
      {sout && (
        <div className="pro-card rounded-2xl p-6 border-emerald-300 dark:border-emerald-800">
          <h3 className="text-base font-extrabold mb-3">
            Convocation officielle & Résultat de soutenance
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm mb-4">
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
              <span className="text-xs text-slate-500 block">Date & Heure</span>
              <strong>
                {formatDateFr(sout.date)} à {sout.h}
              </strong>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
              <span className="text-xs text-slate-500 block">Salle attribuée</span>
              <strong>{sout.salle}</strong>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
              <span className="text-xs text-slate-500 block">Membres du Jury</span>
              <strong className="text-xs">
                {sout.jury.map((j) => getUserById(state, j).nom).join(', ')}
              </strong>
            </div>
          </div>

          {grade !== null ? (
            <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800">
              <div>
                <span className="text-xs text-slate-500 block">Moyenne finale délibérée</span>
                <span className="text-2xl font-extrabold text-brand-700 dark:text-emerald-400">
                  {grade.toFixed(2)} / 20
                </span>
                <span
                  className={`ml-2.5 px-2.5 py-0.5 rounded-full text-xs font-bold ${
                    grade >= 10 ? 'bg-brand-700 text-white' : 'bg-rose-600 text-white'
                  }`}
                >
                  {grade >= 10 ? `Admis(e) — Mention ${getMention(grade)}` : 'Ajourné(e)'}
                </span>
              </div>
              <button
                onClick={() => setPvModalSoutId(sout.id)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-700 hover:bg-brand-600 text-white font-bold text-xs shadow-sm transition cursor-pointer"
              >
                <ClipboardCheck className="w-4 h-4" /> Ouvrir / Exporter mon PV (Word & PDF)
              </button>
            </div>
          ) : (
            <p className="text-xs text-slate-500">
              Délibération en cours : votre note finale et votre Procès-Verbal seront disponibles dès validation des 3 membres du jury.
            </p>
          )}
        </div>
      )}
    </div>
  );
};
