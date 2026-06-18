const {
  getLatestAIProgressAnalysis,
  listAIProgressAnalyses,
  generateAIProgressAnalysis,
  updateAIProgressAnalysis,
} = require('../services/aiProgressService');

async function latest(req, res, next) {
  try {
    const analysis = await getLatestAIProgressAnalysis({
      memberId: req.params.memberId,
      trainerId: req.user.id,
    });

    res.json({ aiProgressAnalysis: analysis });
  } catch (error) {
    next(error);
  }
}

async function list(req, res, next) {
  try {
    const analyses = await listAIProgressAnalyses({
      memberId: req.params.memberId,
      trainerId: req.user.id,
    });

    res.json({ aiProgressAnalyses: analyses });
  } catch (error) {
    next(error);
  }
}

async function generate(req, res, next) {
  try {
    const analysis = await generateAIProgressAnalysis({
      memberId: req.params.memberId,
      trainerId: req.user.id,
    });

    res.status(201).json({ aiProgressAnalysis: analysis });
  } catch (error) {
    next(error);
  }
}

async function update(req, res, next) {
  try {
    const analysis = await updateAIProgressAnalysis({
      memberId: req.params.memberId,
      trainerId: req.user.id,
      analysisId: req.params.analysisId,
      payload: req.body || {},
    });

    res.json({ aiProgressAnalysis: analysis });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  latest,
  list,
  generate,
  update,
};
