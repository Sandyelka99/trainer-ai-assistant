const express = require('express');
const { authenticate } = require('../middleware/authMiddleware');
const aiProgressController = require('../controllers/aiProgressController');

const router = express.Router();

router.use(authenticate);

router.get('/:memberId/ai-progress/latest', aiProgressController.latest);
router.get('/:memberId/ai-progress', aiProgressController.list);
router.post('/:memberId/ai-progress/generate', aiProgressController.generate);
router.put('/:memberId/ai-progress/:analysisId', aiProgressController.update);

module.exports = router;
