const express = require('express');
const router = express.Router();
const progressController = require('../controllers/progress.controller');
const { protect } = require('../middleware/auth.middleware');

router.use(protect);

router.get('/', progressController.getProgress);
router.get('/summary', progressController.getSummary);
router.get('/quiz/questions', progressController.getQuizQuestions);
router.get('/:studentId', progressController.getProgressByStudentId);
router.post('/quiz', progressController.addQuizScore);

module.exports = router;
