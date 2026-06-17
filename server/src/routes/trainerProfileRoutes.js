const express = require('express');
const { authenticate } = require('../middleware/authMiddleware');
const trainerProfileController = require('../controllers/trainerProfileController');

const router = express.Router();

router.use(authenticate);

router.get('/', trainerProfileController.getProfile);
router.put('/', trainerProfileController.updateProfile);

module.exports = router;
