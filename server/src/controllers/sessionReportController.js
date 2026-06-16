const {
  generateSessionReport,
  getSessionReport,
  updateSessionReport,
} = require('../services/sessionReportService');

async function generate(req, res, next) {
  try {
    const report = await generateSessionReport({
      memberId: req.params.memberId,
      sessionId: req.params.sessionId,
      trainerId: req.user.id,
    });

    res.status(201).json({ report });
  } catch (error) {
    next(error);
  }
}

async function getReport(req, res, next) {
  try {
    const report = await getSessionReport({
      memberId: req.params.memberId,
      sessionId: req.params.sessionId,
      trainerId: req.user.id,
    });

    res.json({ report });
  } catch (error) {
    next(error);
  }
}

async function update(req, res, next) {
  try {
    const report = await updateSessionReport({
      memberId: req.params.memberId,
      sessionId: req.params.sessionId,
      trainerId: req.user.id,
      payload: req.body,
    });

    res.json({ report });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  generate,
  getReport,
  update,
};
