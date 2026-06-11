const express = require('express');
const router = express.Router();
const planController = require('../controllers/plan.controller');
const { protect } = require('../middleware/auth.middleware');

router.use(protect);
router.get('/:studentId', planController.getWeeklyPlan);

module.exports = router;
