import {
  AlignmentType,
  BorderStyle,
  Document,
  HeadingLevel,
  Packer,
  Paragraph,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from 'docx';
import { saveAs } from 'file-saver';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { AppDataState, Soutenance, Stage } from '../types';
import {
  formatDateFr,
  getFinalGrade,
  getMention,
  getSoutenanceByStage,
  getStageById,
  getStageStatusInfo,
  getUserById,
  isStageActive,
} from '../utils/academic';

const todayStamp = () => new Date().toISOString().slice(0, 10);

/* ============================================================================
 * 1. EXPORT WORD (.docx) — BILAN INSTITUTIONNEL COMPLET
 * ============================================================================ */
export async function exportInstitutionalWord(state: AppDataState): Promise<void> {
  const grades = state.sout.map(getFinalGrade).filter((g): g is number => g !== null);
  const avg = grades.length
    ? (grades.reduce((a, b) => a + b, 0) / grades.length).toFixed(2)
    : '—';
  const admis = grades.filter((g) => g >= 10).length;
  const taux = grades.length ? `${Math.round((admis / grades.length) * 100)} %` : '—';

  const makeHeaderCell = (text: string) =>
    new TableCell({
      shading: { fill: '0B4F3D' },
      children: [
        new Paragraph({
          children: [new TextRun({ text, bold: true, color: 'FFFFFF', size: 20 })],
        }),
      ],
    });

  const makeCell = (text: string, bold = false) =>
    new TableCell({
      children: [
        new Paragraph({
          children: [new TextRun({ text, bold, size: 19 })],
        }),
      ],
    });

  const stageRows = [
    new TableRow({
      children: [
        makeHeaderCell('Étudiant'),
        makeHeaderCell('Entreprise'),
        makeHeaderCell('Sujet de mémoire'),
        makeHeaderCell('Encadreur'),
        makeHeaderCell('Statut'),
        makeHeaderCell('Note / 20'),
      ],
    }),
    ...state.stages.map((s) => {
      const etu = getUserById(state, s.etu);
      const enc = getUserById(state, s.enc);
      const status = getStageStatusInfo(state, s);
      const sout = getSoutenanceByStage(state, s.id);
      const grade = sout ? getFinalGrade(sout) : null;
      return new TableRow({
        children: [
          makeCell(`${etu.nom} (${etu.meta})`, true),
          makeCell(s.ent),
          makeCell(s.suj),
          makeCell(enc.nom),
          makeCell(status.label),
          makeCell(grade !== null ? `${grade.toFixed(2)} (${getMention(grade)})` : '—', true),
        ],
      });
    }),
  ];

  const doc = new Document({
    sections: [
      {
        children: [
          new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [
              new TextRun({
                text: 'ENSEIGNEMENT SUPÉRIEUR — DÉPARTEMENT DE GÉNIE INFORMATIQUE',
                bold: true,
                size: 22,
                color: '0B4F3D',
              }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 120, after: 200 },
            heading: HeadingLevel.HEADING_1,
            children: [
              new TextRun({
                text: 'RAPPORT OFFICIEL DES STAGES ET SOUTENANCES — GeSS Pro',
                bold: true,
                size: 30,
                color: '07382B',
              }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 320 },
            children: [
              new TextRun({
                text: `Document édité le ${new Date().toLocaleDateString('fr-FR')} · Dossiers : ${state.stages.length} · Stages actifs : ${state.stages.filter(isStageActive).length} · Moyenne générale : ${avg}/20 · Taux d'admission : ${taux}`,
                italics: true,
                size: 20,
                color: '475569',
              }),
            ],
          }),
          new Paragraph({
            text: '1. Répertoire officiel des dossiers de stage et résultats',
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 200, after: 160 },
          }),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: stageRows,
          }),
          new Paragraph({
            spacing: { before: 400 },
            alignment: AlignmentType.RIGHT,
            children: [
              new TextRun({
                text: 'Visa de la Direction du Département / Service Académique',
                bold: true,
                size: 20,
              }),
            ],
          }),
        ],
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  saveAs(blob, `GeSS_Pro_Rapport_Institutionnel_${todayStamp()}.docx`);
}

/* ============================================================================
 * 2. EXPORT WORD (.docx) — PROCÈS-VERBAL INDIVIDUEL DE SOUTENANCE
 * ============================================================================ */
export async function exportPVWord(state: AppDataState, sout: Soutenance): Promise<void> {
  const stage = getStageById(state, sout.stage);
  if (!stage) return;
  const etu = getUserById(state, stage.etu);
  const grade = getFinalGrade(sout);
  const mention = getMention(grade);

  const juryRows = [
    new TableRow({
      children: ['Membre du Jury', 'Qualité / Rôle', 'Note / 20'].map(
        (h) =>
          new TableCell({
            shading: { fill: '0B4F3D' },
            children: [
              new Paragraph({
                children: [new TextRun({ text: h, bold: true, color: 'FFFFFF', size: 21 })],
              }),
            ],
          })
      ),
    }),
    ...sout.jury.map((j, idx) => {
      const u = getUserById(state, j);
      const roleJury =
        j === stage.enc ? 'Encadreur académique' : idx === 0 ? 'Président du Jury' : 'Examinateur';
      const n = sout.notes[j];
      return new TableRow({
        children: [
          new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: u.nom, bold: true })] })] }),
          new TableCell({ children: [new Paragraph(roleJury)] }),
          new TableCell({
            children: [
              new Paragraph({
                children: [new TextRun({ text: n !== undefined ? `${Number(n).toFixed(2)} / 20` : 'En attente', bold: true })],
              }),
            ],
          }),
        ],
      });
    }),
  ];

  const doc = new Document({
    sections: [
      {
        children: [
          new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [
              new TextRun({
                text: 'RÉPUBLIQUE DU CAMEROUN · ENSEIGNEMENT SUPÉRIEUR',
                bold: true,
                size: 20,
                color: '0B4F3D',
              }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 120, after: 260 },
            children: [
              new TextRun({
                text: `PROCÈS-VERBAL DE SOUTENANCE DE STAGE (Réf. PV-${new Date().getFullYear()}-00${sout.id})`,
                bold: true,
                size: 28,
              }),
            ],
          }),
          new Paragraph({
            spacing: { after: 100 },
            children: [
              new TextRun({ text: 'Candidat(e) : ', bold: true }),
              new TextRun({ text: `${etu.nom} (${etu.meta})` }),
            ],
          }),
          new Paragraph({
            spacing: { after: 100 },
            children: [
              new TextRun({ text: "Structure d'accueil : ", bold: true }),
              new TextRun({ text: `${stage.ent} — Période du ${formatDateFr(stage.deb)} au ${formatDateFr(stage.fin)}` }),
            ],
          }),
          new Paragraph({
            spacing: { after: 100 },
            children: [
              new TextRun({ text: 'Thème du mémoire : ', bold: true }),
              new TextRun({ text: stage.suj, italics: true }),
            ],
          }),
          new Paragraph({
            spacing: { after: 240 },
            children: [
              new TextRun({ text: 'Séance publique : ', bold: true }),
              new TextRun({ text: `${formatDateFr(sout.date)} à ${sout.h} — ${sout.salle}` }),
            ],
          }),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            borders: {
              top: { style: BorderStyle.SINGLE, size: 1, color: 'CBD5E1' },
              bottom: { style: BorderStyle.SINGLE, size: 1, color: 'CBD5E1' },
            },
            rows: juryRows,
          }),
          new Paragraph({
            spacing: { before: 280, after: 160 },
            children: [
              new TextRun({ text: 'DÉCISION FINALE DU JURY : ', bold: true, size: 24 }),
              new TextRun({
                text:
                  grade !== null
                    ? `${grade.toFixed(2)} / 20 — ${grade >= 10 ? `ADMIS(E) avec Mention ${mention}` : 'AJOURNÉ(E)'}`
                    : 'Délibération en cours',
                bold: true,
                size: 24,
                color: grade !== null && grade >= 10 ? '0B4F3D' : 'B91C1C',
              }),
            ],
          }),
          ...(sout.appreciation
            ? [
                new Paragraph({
                  spacing: { after: 280 },
                  children: [
                    new TextRun({ text: 'Appréciation du jury : ', bold: true }),
                    new TextRun({ text: sout.appreciation, italics: true }),
                  ],
                }),
              ]
            : []),
          new Paragraph({
            spacing: { before: 420 },
            text: 'Signatures :   Président du Jury                    Encadreur Académique                    Chef de Département',
          }),
        ],
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  saveAs(blob, `PV_Soutenance_${etu.nom.replace(/\s+/g, '_')}.docx`);
}

/* ============================================================================
 * 3. EXPORT WORD (.docx) — CONVENTION DE STAGE ÉTUDIANT
 * ============================================================================ */
export async function exportConventionWord(state: AppDataState, stage: Stage): Promise<void> {
  const etu = getUserById(state, stage.etu);
  const enc = getUserById(state, stage.enc);
  const status = getStageStatusInfo(state, stage);

  const doc = new Document({
    sections: [
      {
        children: [
          new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [
              new TextRun({
                text: 'CONVENTION ET FICHE D’AFFECTATION DE STAGE ACADÉMIQUE',
                bold: true,
                size: 28,
                color: '0B4F3D',
              }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 80, after: 300 },
            children: [
              new TextRun({
                text: `Référence Dossier #STG-2026-${stage.id} · Statut : ${status.label}`,
                italics: true,
                size: 20,
              }),
            ],
          }),
          new Paragraph({
            spacing: { after: 140 },
            children: [
              new TextRun({ text: '1. Étudiant Stagiaire : ', bold: true, size: 22 }),
              new TextRun({ text: `${etu.nom} — ${etu.meta} (${etu.email})`, size: 22 }),
            ],
          }),
          new Paragraph({
            spacing: { after: 140 },
            children: [
              new TextRun({ text: "2. Entreprise d'Accueil : ", bold: true, size: 22 }),
              new TextRun({
                text: `${stage.ent}${stage.ville ? ` (${stage.ville})` : ''}${stage.tuteurPro ? ` · Encadreur pro : ${stage.tuteurPro}` : ''}`,
                size: 22,
              }),
            ],
          }),
          new Paragraph({
            spacing: { after: 140 },
            children: [
              new TextRun({ text: '3. Thème officiel retenu : ', bold: true, size: 22 }),
              new TextRun({ text: stage.suj, italics: true, size: 22 }),
            ],
          }),
          new Paragraph({
            spacing: { after: 140 },
            children: [
              new TextRun({ text: '4. Période réglementaire : ', bold: true, size: 22 }),
              new TextRun({ text: `Du ${formatDateFr(stage.deb)} au ${formatDateFr(stage.fin)}`, size: 22 }),
            ],
          }),
          new Paragraph({
            spacing: { after: 340 },
            children: [
              new TextRun({ text: '5. Encadreur Académique : ', bold: true, size: 22 }),
              new TextRun({ text: `${enc.nom} (${enc.meta})`, size: 22 }),
            ],
          }),
          new Paragraph({
            text: "Le stagiaire s'engage à respecter le règlement intérieur de l'organisme d'accueil et à déposer son mémoire final au format PDF sur la plateforme GeSS Pro avant la session des soutenances.",
            spacing: { after: 440 },
          }),
          new Paragraph({
            text: "Signature de l'Étudiant               Cachet de l'Entreprise               Visa Scolarité / Département",
          }),
        ],
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  saveAs(blob, `Convention_Stage_${etu.nom.replace(/\s+/g, '_')}.docx`);
}

/* ============================================================================
 * 4. EXPORT PDF NATIF (.pdf) — RAPPORT INSTITUTIONNEL & CALENDRIER
 * ============================================================================ */
export function exportInstitutionalPDF(state: AppDataState): void {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  const grades = state.sout.map(getFinalGrade).filter((g): g is number => g !== null);
  const avg = grades.length
    ? (grades.reduce((a, b) => a + b, 0) / grades.length).toFixed(2)
    : '—';

  doc.setFillColor(11, 79, 61);
  doc.rect(0, 0, 297, 26, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text('GeSS Pro — État Officiel des Stages et Soutenances', 14, 12);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(
    `Édité le ${new Date().toLocaleDateString('fr-FR')}  |  Dossiers : ${state.stages.length}  |  Soutenances : ${state.sout.length}  |  Moyenne : ${avg}/20`,
    14,
    20
  );

  doc.setTextColor(15, 23, 42);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('1. Répertoire général des stages et délibérations', 14, 35);

  autoTable(doc, {
    startY: 39,
    head: [['Étudiant', 'Entreprise', 'Sujet du mémoire', 'Encadreur', 'Statut', 'Note & Mention']],
    body: state.stages.map((s) => {
      const etu = getUserById(state, s.etu);
      const enc = getUserById(state, s.enc);
      const st = getStageStatusInfo(state, s);
      const sout = getSoutenanceByStage(state, s.id);
      const g = sout ? getFinalGrade(sout) : null;
      return [
        `${etu.nom}\n${etu.meta}`,
        s.ent,
        s.suj,
        enc.nom,
        st.label,
        g !== null ? `${g.toFixed(2)}/20 (${getMention(g)})` : '—',
      ];
    }),
    headStyles: { fillColor: [11, 79, 61], textColor: 255, fontSize: 9 },
    styles: { fontSize: 8.5, cellPadding: 2.5 },
    alternateRowStyles: { fillColor: [244, 247, 246] },
  });

  if (state.sout.length > 0) {
    const finalY = (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? 120;
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('2. Calendrier officiel des soutenances', 14, finalY + 10);

    autoTable(doc, {
      startY: finalY + 14,
      head: [['Date & Heure', 'Salle', 'Candidat', 'Composition du Jury', 'Résultat']],
      body: [...state.sout]
        .sort((a, b) => (a.date + a.h).localeCompare(b.date + b.h))
        .map((x) => {
          const s = getStageById(state, x.stage);
          const f = getFinalGrade(x);
          return [
            `${formatDateFr(x.date)} à ${x.h}`,
            x.salle,
            s ? getUserById(state, s.etu).nom : '—',
            x.jury.map((j) => getUserById(state, j).nom).join(', '),
            f !== null ? `${f.toFixed(2)}/20 — ${getMention(f)}` : 'En attente',
          ];
        }),
      headStyles: { fillColor: [15, 107, 83], textColor: 255, fontSize: 9 },
      styles: { fontSize: 8.5, cellPadding: 2.5 },
    });
  }

  doc.save(`GeSS_Pro_Rapport_Officiel_${todayStamp()}.pdf`);
}

/* ============================================================================
 * 5. EXPORT PDF NATIF (.pdf) — PROCÈS-VERBAL INDIVIDUEL DE SOUTENANCE
 * ============================================================================ */
export function exportPVPdf(state: AppDataState, sout: Soutenance): void {
  const stage = getStageById(state, sout.stage);
  if (!stage) return;
  const etu = getUserById(state, stage.etu);
  const grade = getFinalGrade(sout);
  const mention = getMention(grade);

  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

  doc.setFillColor(11, 79, 61);
  doc.rect(0, 0, 210, 32, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(10);
  doc.text('ENSEIGNEMENT SUPÉRIEUR · DÉPARTEMENT DE GÉNIE INFORMATIQUE', 15, 11);
  doc.setFontSize(17);
  doc.setFont('helvetica', 'bold');
  doc.text('PROCÈS-VERBAL DE SOUTENANCE', 15, 21);
  doc.setFontSize(9.5);
  doc.setFont('helvetica', 'normal');
  doc.text(`Référence officielle : PV-${new Date().getFullYear()}-00${sout.id}`, 15, 27);

  doc.setTextColor(15, 23, 42);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('Informations sur le candidat et le mémoire', 15, 44);

  autoTable(doc, {
    startY: 48,
    theme: 'grid',
    styles: { fontSize: 9.5, cellPadding: 3 },
    columnStyles: { 0: { fontStyle: 'bold', fillColor: [241, 245, 249], cellWidth: 52 } },
    body: [
      ['Candidat(e)', `${etu.nom} (${etu.meta})`],
      ["Organisme d'accueil", `${stage.ent} — Du ${formatDateFr(stage.deb)} au ${formatDateFr(stage.fin)}`],
      ['Sujet du mémoire', stage.suj],
      ['Date, Heure & Salle', `${formatDateFr(sout.date)} à ${sout.h} · ${sout.salle}`],
    ],
  });

  const yAfterInfo = (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? 95;
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('Grille de délibération du Jury', 15, yAfterInfo + 10);

  autoTable(doc, {
    startY: yAfterInfo + 14,
    head: [['Membre du Jury', 'Qualité', 'Note sur 20']],
    headStyles: { fillColor: [11, 79, 61], textColor: 255 },
    styles: { fontSize: 10, cellPadding: 3.2 },
    body: sout.jury.map((j, idx) => [
      getUserById(state, j).nom,
      j === stage.enc ? 'Encadreur académique' : idx === 0 ? 'Président du Jury' : 'Examinateur',
      sout.notes[j] !== undefined ? `${Number(sout.notes[j]).toFixed(2)} / 20` : '—',
    ]),
  });

  const yAfterJury = (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? 150;
  doc.setFillColor(236, 253, 245);
  doc.setDrawColor(16, 185, 129);
  doc.roundedRect(15, yAfterJury + 10, 180, 24, 3, 3, 'FD');
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(11, 79, 61);
  doc.text(
    `MOYENNE FINALE : ${grade !== null ? `${grade.toFixed(2)} / 20` : 'En cours'}`,
    21,
    yAfterJury + 20
  );
  doc.text(
    `DÉCISION : ${grade !== null ? (grade >= 10 ? `ADMIS(E) — Mention ${mention}` : 'AJOURNÉ(E)') : 'En attente des 3 notes'}`,
    21,
    yAfterJury + 28
  );

  doc.setTextColor(71, 85, 105);
  doc.setFontSize(9.5);
  doc.setFont('helvetica', 'normal');
  doc.text('Président du Jury', 22, yAfterJury + 52);
  doc.text('Encadreur Académique', 86, yAfterJury + 52);
  doc.text('Chef de Département', 150, yAfterJury + 52);

  doc.save(`PV_Soutenance_${etu.nom.replace(/\s+/g, '_')}.pdf`);
}

/* ============================================================================
 * 6. EXPORT EXCEL MULTI-FEUILLES (.xlsx) & CSV & JSON & PORTAIL WEB (.html)
 * ============================================================================ */
export function exportExcelWorkbook(state: AppDataState): void {
  const wb = XLSX.utils.book_new();

  const stagesData = state.stages.map((s) => {
    const etu = getUserById(state, s.etu);
    const enc = getUserById(state, s.enc);
    const sout = getSoutenanceByStage(state, s.id);
    const grade = sout ? getFinalGrade(sout) : null;
    return {
      ID_Stage: s.id,
      Etudiant: etu.nom,
      Matricule_Filiere: etu.meta,
      Email_Etudiant: etu.email,
      Entreprise: s.ent,
      Ville: s.ville || '',
      Sujet: s.suj,
      Date_Debut: s.deb,
      Date_Fin: s.fin,
      Encadreur: enc.nom,
      Statut: getStageStatusInfo(state, s).label,
      Rapport_PDF: s.rap ? s.rap.nom : 'Non déposé',
      Date_Soutenance: sout ? sout.date : '',
      Heure: sout ? sout.h : '',
      Salle: sout ? sout.salle : '',
      Note_Finale: grade !== null ? grade : '',
      Mention: grade !== null ? getMention(grade) : '',
    };
  });

  const usersData = state.users.map((u) => ({
    ID: u.id,
    Nom_Complet: u.nom,
    Role: u.role,
    Details_Academiques: u.meta,
    Email: u.email,
  }));

  const soutData = state.sout.map((x) => {
    const s = getStageById(state, x.stage);
    const g = getFinalGrade(x);
    return {
      ID_Soutenance: x.id,
      Date: x.date,
      Heure: x.h,
      Salle: x.salle,
      Candidat: s ? getUserById(state, s.etu).nom : '',
      Sujet: s ? s.suj : '',
      Jury: x.jury.map((j) => getUserById(state, j).nom).join(' | '),
      Moyenne: g !== null ? g : 'En attente',
      Mention: g !== null ? getMention(g) : 'En attente',
    };
  });

  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(stagesData), 'Stages_Soutenances');
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(usersData), 'Annuaire_Utilisateurs');
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(soutData), 'Calendrier_Jurys');

  XLSX.writeFile(wb, `GeSS_Pro_Classeur_Complet_${todayStamp()}.xlsx`);
}

export function exportImportTemplateExcel(): void {
  const wb = XLSX.utils.book_new();
  const sampleRows = [
    {
      Nom: 'Nadine Biya Mvondo',
      Role: 'etu',
      Meta: 'Matricule 24G210 · Master 2 Génie Logiciel',
      Email: 'nadine.biya@univ-yaounde.cm',
      Entreprise: 'Société Générale Cameroun',
      Sujet: 'Automatisation RPA des contrôles de conformité bancaire',
      Date_Debut: '2026-07-15',
      Date_Fin: '2026-10-15',
    },
    {
      Nom: 'Dr Olivier Ndiaye',
      Role: 'enc',
      Meta: 'Chargé de Cours · Intelligence Artificielle',
      Email: 'o.ndiaye@univ-yaounde.cm',
      Entreprise: '',
      Sujet: '',
      Date_Debut: '',
      Date_Fin: '',
    },
  ];
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(sampleRows), 'Modele_Import_GeSS');
  XLSX.writeFile(wb, 'Modele_Import_GeSS_Pro.xlsx');
}

export function exportCSV(state: AppDataState): void {
  const sep = ';';
  const headers = [
    'ID',
    'Étudiant',
    'Matricule / Spécialité',
    'Email',
    'Entreprise',
    'Sujet',
    'Date Début',
    'Date Fin',
    'Encadreur',
    'Statut',
    'Rapport PDF',
    'Date Soutenance',
    'Heure',
    'Salle',
    'Note Finale',
    'Mention',
  ];
  const lines = [headers.join(sep)];
  state.stages.forEach((s) => {
    const etu = getUserById(state, s.etu);
    const enc = getUserById(state, s.enc);
    const st = getStageStatusInfo(state, s);
    const sout = getSoutenanceByStage(state, s.id);
    const g = sout ? getFinalGrade(sout) : null;
    const row = [
      s.id,
      etu.nom,
      etu.meta,
      etu.email,
      s.ent,
      s.suj,
      formatDateFr(s.deb),
      formatDateFr(s.fin),
      enc.nom,
      st.label,
      s.rap ? s.rap.nom : 'Non déposé',
      sout ? formatDateFr(sout.date) : '',
      sout ? sout.h : '',
      sout ? sout.salle : '',
      g !== null ? g.toFixed(2).replace('.', ',') : '',
      g !== null ? getMention(g) : '',
    ].map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`);
    lines.push(row.join(sep));
  });
  const blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8' });
  saveAs(blob, `GeSS_Pro_Stages_${todayStamp()}.csv`);
}

export function exportJSONBackup(state: AppDataState): void {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  saveAs(blob, `GeSS_Pro_Sauvegarde_${todayStamp()}.json`);
}

export function exportWebStandalone(state: AppDataState): void {
  const esc = (s: unknown) =>
    String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] || c));
  const now = new Date().toLocaleString('fr-FR');
  const grades = state.sout.map(getFinalGrade).filter((g): g is number => g !== null);
  const avg = grades.length ? (grades.reduce((a, b) => a + b, 0) / grades.length).toFixed(2) : '—';
  const admis = grades.filter((g) => g >= 10).length;
  const taux = grades.length ? `${Math.round((admis / grades.length) * 100)}%` : '—';

  const rowsSout = [...state.sout]
    .sort((a, b) => (a.date + a.h).localeCompare(b.date + b.h))
    .map((x) => {
      const s = getStageById(state, x.stage);
      const f = getFinalGrade(x);
      return `<tr>
        <td><strong>${formatDateFr(x.date)}</strong> à ${esc(x.h)}</td>
        <td>${esc(x.salle)}</td>
        <td>${s ? esc(getUserById(state, s.etu).nom) : '—'}</td>
        <td>${s ? esc(s.suj) : '—'}</td>
        <td>${x.jury.map((j) => esc(getUserById(state, j).nom)).join(', ')}</td>
        <td><strong>${f !== null ? `${f.toFixed(2)} / 20 (${getMention(f)})` : 'En attente'}</strong></td>
      </tr>`;
    })
    .join('');

  const rowsStages = state.stages
    .map((s) => {
      const st = getStageStatusInfo(state, s);
      const sout = getSoutenanceByStage(state, s.id);
      const g = sout ? getFinalGrade(sout) : null;
      return `<tr>
        <td><strong>${esc(getUserById(state, s.etu).nom)}</strong><br><small>${esc(getUserById(state, s.etu).meta)}</small></td>
        <td>${esc(s.ent)}</td>
        <td>${esc(s.suj)}</td>
        <td>${esc(getUserById(state, s.enc).nom)}</td>
        <td><span class="badge">${esc(st.label)}</span></td>
        <td><strong>${g !== null ? `${g.toFixed(2)} / 20` : '—'}</strong></td>
      </tr>`;
    })
    .join('');

  const html = `<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><title>Portail Officiel GeSS Pro</title>
<style>
  body{font-family:Inter,system-ui,sans-serif;background:#f4f7f6;color:#0f172a;margin:0;padding:28px;line-height:1.5}
  .container{max-width:1100px;margin:0 auto;background:#fff;padding:34px;border-radius:16px;border:1px solid #d1fae5;box-shadow:0 10px 30px rgba(0,0,0,.05)}
  header{border-bottom:3px solid #0b4f3d;padding-bottom:18px;margin-bottom:24px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px}
  h1{margin:0;color:#0b4f3d;font-size:22px} h2{color:#0f6b53;margin-top:32px;font-size:17px;border-bottom:1px solid #e2e8f0;padding-bottom:6px}
  .kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px;margin-bottom:24px}
  .kpi{background:#ecfdf5;padding:14px;border-radius:12px;border:1px solid #a7f3d0}
  .kpi b{display:block;font-size:22px;color:#0b4f3d}
  table{width:100%;border-collapse:collapse;margin-top:10px;font-size:13.5px}
  th,td{text-align:left;padding:10px;border-bottom:1px solid #e2e8f0;vertical-align:top}
  th{background:#f8fafc;color:#475569;font-weight:700;text-transform:uppercase;font-size:11px}
  .badge{background:#ecfdf5;color:#0b4f3d;border:1px solid #6ee7b7;padding:2px 9px;border-radius:99px;font-size:11.5px;font-weight:600}
  @media print{.no-print{display:none}body{background:#fff;padding:0}.container{box-shadow:none;border:0}}
</style></head>
<body><div class="container">
  <header>
    <div><h1>GeSS Pro — Portail Officiel d'Affichage des Stages & Soutenances</h1><div style="color:#475569;font-size:13px">Département de Génie Informatique · Publication officielle</div></div>
    <div style="text-align:right;font-size:12px;color:#475569">Édité le ${now}<br><button class="no-print" onclick="window.print()" style="margin-top:6px;padding:7px 14px;background:#0b4f3d;color:#fff;border:0;border-radius:8px;font-weight:600;cursor:pointer">Imprimer / PDF</button></div>
  </header>
  <div class="kpis">
    <div class="kpi"><b>${state.stages.length}</b>Dossiers enregistrés</div>
    <div class="kpi"><b>${state.stages.filter(isStageActive).length}</b>Stages actifs</div>
    <div class="kpi"><b>${state.sout.length}</b>Soutenances</div>
    <div class="kpi"><b>${avg} / 20</b>Moyenne générale</div>
    <div class="kpi"><b>${taux}</b>Taux d'admission</div>
  </div>
  <h2>1. Calendrier officiel et délibérations des soutenances</h2>
  <table><thead><tr><th>Date & Heure</th><th>Salle</th><th>Candidat</th><th>Sujet</th><th>Jury</th><th>Résultat</th></tr></thead><tbody>${rowsSout || "<tr><td colspan='6'>Aucune soutenance programmée.</td></tr>"}</tbody></table>
  <h2>2. Répertoire intégral des stages</h2>
  <table><thead><tr><th>Étudiant</th><th>Entreprise</th><th>Sujet</th><th>Encadreur</th><th>Statut</th><th>Note</th></tr></thead><tbody>${rowsStages}</tbody></table>
</div></body></html>`;

  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  saveAs(blob, `GeSS_Pro_Portail_Web_${todayStamp()}.html`);
}
