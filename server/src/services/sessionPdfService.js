const PDFDocument = require('pdfkit');
const path = require('path');
const fs = require('fs');
const prisma = require('../lib/prisma');

function createHttpError(message, statusCode = 400) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function sessionDelegate() {
  const delegate = prisma.trainingSession || prisma.session;

  if (!delegate) {
    console.error('Available Prisma delegates:', Object.keys(prisma).sort());
    throw createHttpError('TrainingSession Prisma delegate is not available.', 500);
  }

  return delegate;
}

function reportDelegate() {
  const delegate = prisma.sessionReport;

  if (!delegate) {
    console.error('Available Prisma delegates:', Object.keys(prisma).sort());
    throw createHttpError('SessionReport Prisma delegate is not available.', 500);
  }

  return delegate;
}

function formatDate(value) {
  if (!value) return '-';

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return String(value);
  }

  return date.toLocaleDateString('id-ID', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

function safeText(value, fallback = '-') {
  if (value === undefined || value === null || value === '') return fallback;
  return String(value);
}

function sectionTitle(doc, title) {
  doc.moveDown(0.8);
  doc.font('Helvetica-Bold').fontSize(13).fillColor('#111111').text(title);
  doc.moveDown(0.3);
  doc.moveTo(doc.x, doc.y).lineTo(540, doc.y).strokeColor('#dddddd').stroke();
  doc.moveDown(0.5);
}

function keyValue(doc, key, value) {
  doc.font('Helvetica-Bold').fontSize(9).fillColor('#555555').text(`${key}:`, {
    continued: true,
  });
  doc.font('Helvetica').fontSize(9).fillColor('#111111').text(` ${safeText(value)}`);
}

function paragraph(doc, value) {
  doc.font('Helvetica').fontSize(9).fillColor('#222222').text(safeText(value), {
    align: 'left',
    lineGap: 3,
  });
}

function bulletList(doc, items) {
  if (!items || items.length === 0) {
    paragraph(doc, '-');
    return;
  }

  items.forEach((item) => {
    doc.font('Helvetica').fontSize(9).fillColor('#222222').text(`- ${item}`, {
      lineGap: 2,
    });
  });
}

async function getOwnedSessionReportContext({ memberId, sessionId, trainerId }) {
  const session = await sessionDelegate().findFirst({
    where: {
      id: sessionId,
      memberId,
      member: {
        trainerId,
      },
    },
    include: {
      member: true,
      workoutLogs: {
        orderBy: [{ order: 'asc' }, { createdAt: 'asc' }],
      },
    },
  });

  if (!session) {
    throw createHttpError('Session not found.', 404);
  }

  const report = await reportDelegate().findUnique({
    where: {
      sessionId,
    },
  });

  if (!report) {
    throw createHttpError('Session report not found. Generate AI summary first.', 404);
  }

  const trainerProfile =
    prisma.trainerProfile
      ? await prisma.trainerProfile.findUnique({
          where: {
            userId: trainerId,
          },
        })
      : null;

  return {
    member: session.member,
    session,
    report,
    trainerProfile,
  };
}

function generatePdfBuffer({ member, session, report, trainerProfile }) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: 'A4',
      margin: 48,
      info: {
        Title: `Session Report - ${member.name || member.nama || member.id}`,
        Author: 'Trainer AI Assistant',
        Subject: 'Personal Trainer Session Report',
      },
    });

    const buffers = [];

    doc.on('data', (chunk) => buffers.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(buffers)));
    doc.on('error', reject);

    const result = report.result || {};
    const trainerName = trainerProfile?.trainerName || 'Trainer';
    const gymName = trainerProfile?.gymName || '-';
    const trainerBio = trainerProfile?.bio || '';

  const reportPageWidth = doc.page.width;
  const reportLeftMargin = 48;
  const reportRightMargin = 48;
  const reportContentWidth = reportPageWidth - reportLeftMargin - reportRightMargin;

  const logoPath = path.resolve(__dirname, '../../public/branding/UkhtiFitReport.png');
  const logoWidth = 105;
  const logoX = (reportPageWidth - logoWidth) / 2;
  const logoY = 24;

  if (fs.existsSync(logoPath)) {
    try {
      doc.image(logoPath, logoX, logoY, { width: logoWidth });
    } catch (error) {
      doc.font('Helvetica-Bold').fontSize(16).fillColor('#111111').text('UkhtiFit', reportLeftMargin, 52, {
        width: reportContentWidth,
        align: 'center',
      });
    }
  }

  doc.font('Helvetica-Bold').fontSize(26).fillColor('#111111').text('Laporan Sesi Latihan', reportLeftMargin, 122, {
    width: reportContentWidth,
    align: 'center',
  });

  doc.font('Helvetica').fontSize(10).fillColor('#666666').text('UkhtiFit | Personal Trainer Muslimah', reportLeftMargin, 156, {
    width: reportContentWidth,
    align: 'center',
  });

  const infoBoxY = 205;
  const infoBoxHeight = 112;

  doc.roundedRect(reportLeftMargin, infoBoxY, reportContentWidth, infoBoxHeight, 10).strokeColor('#d9d9d9').stroke();
  doc.y = infoBoxY + 14;

  keyValue(doc, 'Member', member.name || member.nama || member.id);
    keyValue(doc, 'Trainer', trainerName);
    keyValue(doc, 'Gym / Studio', gymName);
    keyValue(doc, 'Tanggal Sesi', formatDate(session.date));
    keyValue(doc, 'Sesi Ke', session.sessionNumber || '-');
    keyValue(doc, 'Fokus', session.focus || '-');
    keyValue(doc, 'Status', session.status || '-');
    keyValue(doc, 'Durasi', session.durationMinutes ? `${session.durationMinutes} menit` : '-');

  doc.y = Math.max(doc.y, infoBoxY + infoBoxHeight + 22);

    sectionTitle(doc, 'Ringkasan AI Sesi');
    paragraph(doc, report.aiSummary || result.sessionSummary || '-');

    sectionTitle(doc, 'Evaluasi Performa');
    paragraph(doc, report.performanceNotes || result.performanceEvaluation || '-');

    sectionTitle(doc, 'Catatan Teknik');
    paragraph(doc, report.techniqueNotes || result.techniqueNotes || '-');

    sectionTitle(doc, 'Risk Notes');
    paragraph(doc, report.riskNotes || result.riskNotes || '-');

    sectionTitle(doc, 'Workout Log');
    if (!session.workoutLogs || session.workoutLogs.length === 0) {
      paragraph(doc, 'Belum ada workout log.');
    } else {
      session.workoutLogs.forEach((workout, index) => {
        doc.font('Helvetica-Bold').fontSize(10).fillColor('#111111').text(
          `${index + 1}. ${safeText(workout.exerciseName)}`
        );
        doc.font('Helvetica').fontSize(9).fillColor('#333333').text(
          `Kategori: ${safeText(workout.category)} | Set: ${safeText(workout.sets)} | Reps: ${safeText(workout.reps)} | Beban: ${safeText(workout.load)} ${safeText(workout.loadUnit, '')} | RPE: ${safeText(workout.rpe)}`
        );
        if (workout.techniqueNotes) {
          doc.font('Helvetica').fontSize(9).fillColor('#555555').text(
            `Catatan: ${workout.techniqueNotes}`
          );
        }
        doc.moveDown(0.4);
      });
    }

    sectionTitle(doc, 'Rekomendasi Sesi Berikutnya');
    paragraph(doc, report.nextSessionRecommendation || result.nextSessionRecommendation || '-');

    sectionTitle(doc, 'Homework');
    paragraph(doc, report.homework || result.homework || '-');

    sectionTitle(doc, 'Catatan Trainer');
    paragraph(doc, report.trainerNotes || result.trainerNotes || '-');

    sectionTitle(doc, 'Pesan untuk Member');
    paragraph(doc, report.memberFriendlyMessage || result.memberFriendlyMessage || '-');

    sectionTitle(doc, 'Profil Trainer');
    keyValue(doc, 'Nama Trainer', trainerName);
    keyValue(doc, 'Gym / Studio', gymName);
    if (trainerBio) {
      doc.moveDown(0.3);
      paragraph(doc, trainerBio);
    }

    sectionTitle(doc, 'Disclaimer');
    paragraph(
      doc,
      result.disclaimer ||
        'Laporan ini adalah ringkasan pendamping latihan dan bukan pengganti konsultasi dokter, fisioterapis, atau tenaga kesehatan profesional.'
    );

    doc.moveDown(1);
    doc.font('Helvetica').fontSize(8).fillColor('#888888').text(
      `Generated by Trainer AI Assistant - ${new Date().toLocaleString('id-ID')}`,
      {
        align: 'center',
      }
    );

    doc.end();
  });
}

async function buildSessionReportPdf({ memberId, sessionId, trainerId }) {
  const context = await getOwnedSessionReportContext({
    memberId,
    sessionId,
    trainerId,
  });

  const buffer = await generatePdfBuffer(context);

  const filename = `session-report-${sessionId}.pdf`;

  return {
    buffer,
    filename,
  };
}

module.exports = {
  buildSessionReportPdf,
};
