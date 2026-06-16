const express = require('express');
const { authenticate } = require('../middleware/authMiddleware');
const sessionController = require('../controllers/sessionController');

const router = express.Router();

router.use(authenticate);

router.get('/:memberId/sessions', sessionController.listSessions);
router.post('/:memberId/sessions', sessionController.createSession);
router.get('/:memberId/sessions/:sessionId', sessionController.getSession);
router.put('/:memberId/sessions/:sessionId', sessionController.updateSession);
router.delete('/:memberId/sessions/:sessionId', sessionController.cancelSession);

router.post('/:memberId/sessions/:sessionId/workouts', sessionController.createWorkoutLog);
router.put('/:memberId/sessions/:sessionId/workouts/:workoutId', sessionController.updateWorkoutLog);
router.delete('/:memberId/sessions/:sessionId/workouts/:workoutId', sessionController.deleteWorkoutLog);

module.exports = router;
