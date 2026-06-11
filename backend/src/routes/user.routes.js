const express = require('express');
const router = express.Router();
const userController = require('../controllers/user.controller');
const { protect } = require('../middleware/auth.middleware');

router.post('/firebase-auth', userController.firebaseAuth);
router.get('/me', protect, userController.getMe);

module.exports = router;
