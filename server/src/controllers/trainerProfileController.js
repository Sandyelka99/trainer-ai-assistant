const {
  getOrCreateTrainerProfile,
  updateTrainerProfile,
} = require('../services/trainerProfileService');

async function getProfile(req, res, next) {
  try {
    const profile = await getOrCreateTrainerProfile(req.user);
    res.json({ profile });
  } catch (error) {
    next(error);
  }
}

async function updateProfile(req, res, next) {
  try {
    const profile = await updateTrainerProfile(req.user, req.body);
    res.json({ profile });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getProfile,
  updateProfile,
};
