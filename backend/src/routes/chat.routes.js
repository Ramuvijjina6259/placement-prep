const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chat.controller');
const { protect } = require('../middleware/auth.middleware');
const { chatLimiter } = require('../middleware/rateLimiter');

// All chat routes require authentication
router.use(protect);

router.post('/', chatLimiter, chatController.sendMessage);
router.post('/message', chatLimiter, chatController.sendMessage);
router.get('/sessions', chatController.getSessions);
router.get('/history/:sessionId', chatController.getHistory);
router.delete('/session/:sessionId', chatController.deleteSession);

module.exports = router;
