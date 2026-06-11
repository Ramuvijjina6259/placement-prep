exports.errorHandler = (err, req, res, next) => {
  console.error(`[ERROR] ${err.message}`);

  // AI Client Rate Limit error (429 status code no body)
  if (err.status === 429 || (err.message && err.message.includes('429'))) {
    return res.status(429).json({
      success: false,
      message: 'AI Placement Coach is currently busy (Rate Limit exceeded). Please wait a few seconds and try again.',
    });
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ success: false, message: messages.join(', ') });
  }

  // Mongoose duplicate key
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    return res.status(409).json({ success: false, message: `${field} already exists.` });
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({ success: false, message: 'Invalid token.' });
  }
  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({ success: false, message: 'Token expired.' });
  }

  // OpenAI API errors
  if (err.status && err.error) {
    return res.status(502).json({
      success: false,
      message: 'AI service error. Please try again.',
      detail: err.error.message,
    });
  }

  // Default server error
  res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || 'Internal server error.',
  });
};
