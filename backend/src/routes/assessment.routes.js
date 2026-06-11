const express = require('express');
const router = express.Router();
const assessmentController = require('../controllers/assessment.controller');
const { protect } = require('../middleware/auth.middleware');

router.post('/', protect, assessmentController.submitAssessment);

module.exports = router;
