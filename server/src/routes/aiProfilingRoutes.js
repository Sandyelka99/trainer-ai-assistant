const express = require('express');
const { authenticate } = require('../middleware/authMiddleware');
const aiProfilingController = require('../controllers/aiProfilingController');

const router = express.Router();

router.use(authenticate);

router.post('/:memberId/ai-profiling/generate', aiProfilingController.generate);
router.get('/:memberId/ai-profiling/latest', aiProfilingController.latest);
router.get('/:memberId/ai-profilings', aiProfilingController.list);

module.exports = router;
