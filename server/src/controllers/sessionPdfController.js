const { buildSessionReportPdf } = require('../services/sessionPdfService');

async function downloadReportPdf(req, res, next) {
  try {
    const { buffer, filename } = await buildSessionReportPdf({
      memberId: req.params.memberId,
      sessionId: req.params.sessionId,
      trainerId: req.user.id,
    });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="${filename}"`);
    res.setHeader('Content-Length', buffer.length);

    res.send(buffer);
  } catch (error) {
    next(error);
  }
}

module.exports = {
  downloadReportPdf,
};
