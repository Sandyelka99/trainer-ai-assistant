const sessionService = require('../services/sessionService');

async function listSessions(req, res, next) {
  try {
    const sessions = await sessionService.listSessions({
      memberId: req.params.memberId,
      trainerId: req.user.id,
    });

    res.json({ sessions });
  } catch (error) {
    next(error);
  }
}

async function getSession(req, res, next) {
  try {
    const session = await sessionService.getSession({
      memberId: req.params.memberId,
      sessionId: req.params.sessionId,
      trainerId: req.user.id,
    });

    res.json({ session });
  } catch (error) {
    next(error);
  }
}

async function createSession(req, res, next) {
  try {
    const session = await sessionService.createSession({
      memberId: req.params.memberId,
      trainerId: req.user.id,
      payload: req.body,
    });

    res.status(201).json({ session });
  } catch (error) {
    next(error);
  }
}

async function updateSession(req, res, next) {
  try {
    const session = await sessionService.updateSession({
      memberId: req.params.memberId,
      sessionId: req.params.sessionId,
      trainerId: req.user.id,
      payload: req.body,
    });

    res.json({ session });
  } catch (error) {
    next(error);
  }
}

async function cancelSession(req, res, next) {
  try {
    const session = await sessionService.cancelSession({
      memberId: req.params.memberId,
      sessionId: req.params.sessionId,
      trainerId: req.user.id,
    });

    res.json({ session });
  } catch (error) {
    next(error);
  }
}

async function createWorkoutLog(req, res, next) {
  try {
    const workoutLog = await sessionService.createWorkoutLog({
      memberId: req.params.memberId,
      sessionId: req.params.sessionId,
      trainerId: req.user.id,
      payload: req.body,
    });

    res.status(201).json({ workoutLog });
  } catch (error) {
    next(error);
  }
}

async function updateWorkoutLog(req, res, next) {
  try {
    const workoutLog = await sessionService.updateWorkoutLog({
      memberId: req.params.memberId,
      sessionId: req.params.sessionId,
      workoutId: req.params.workoutId,
      trainerId: req.user.id,
      payload: req.body,
    });

    res.json({ workoutLog });
  } catch (error) {
    next(error);
  }
}

async function deleteWorkoutLog(req, res, next) {
  try {
    const result = await sessionService.deleteWorkoutLog({
      memberId: req.params.memberId,
      sessionId: req.params.sessionId,
      workoutId: req.params.workoutId,
      trainerId: req.user.id,
    });

    res.json(result);
  } catch (error) {
    next(error);
  }
}

module.exports = {
  listSessions,
  getSession,
  createSession,
  updateSession,
  cancelSession,
  createWorkoutLog,
  updateWorkoutLog,
  deleteWorkoutLog,
};
