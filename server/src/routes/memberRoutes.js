const express = require('express');
const {
  getMembers,
  getMemberById,
  createMember,
  updateMember,
  deleteMember,
} = require('../controllers/memberController');
const { authenticate } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(authenticate);
router.get('/', getMembers);
router.get('/:id', getMemberById);
router.post('/', createMember);
router.put('/:id', updateMember);
router.delete('/:id', deleteMember);

// Assessment routes (member-scoped)
const {
  getAssessment,
  createOrUpsertAssessment,
  updateAssessment,
  deleteAssessment,
} = require('../controllers/assessmentController');

router.get('/:memberId/assessment', getAssessment);
router.post('/:memberId/assessment', createOrUpsertAssessment);
router.put('/:memberId/assessment', updateAssessment);
router.delete('/:memberId/assessment', deleteAssessment);

module.exports = router;
