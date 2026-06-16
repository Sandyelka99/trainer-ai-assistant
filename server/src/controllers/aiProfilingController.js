const {
  generateAiProfiling,
  getLatestAiProfiling,
  listAiProfilings,
} = require('../services/aiProfilingService');

async function generate(req, res, next) {
  try {
    const profiling = await generateAiProfiling({
      memberId: req.params.memberId,
      trainerId: req.user.id,
    });

    res.status(201).json({ aiProfiling: profiling });
  } catch (error) {
    next(error);
  }
}

async function latest(req, res, next) {
  try {
    const profiling = await getLatestAiProfiling({
      memberId: req.params.memberId,
      trainerId: req.user.id,
    });

    res.json({ aiProfiling: profiling });
  } catch (error) {
    next(error);
  }
}

async function list(req, res, next) {
  try {
    const profilings = await listAiProfilings({
      memberId: req.params.memberId,
      trainerId: req.user.id,
    });

    res.json({ aiProfilings: profilings });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  generate,
  latest,
  list,
};
