const Feedback = require('../models/feedback.model');

exports.submitFeedback = async (req, res, next) => {
  try {
    const { studentId, studentName, category, rating, subject, message } = req.body;
    if (!category || !message?.trim()) {
      return res.status(400).json({ success: false, message: 'Category and message are required.' });
    }
    const feedback = await Feedback.create({
      studentId: studentId || '',
      studentName: studentName || 'Anonymous',
      category,
      rating: rating || 0,
      subject: subject || '',
      message,
    });
    res.status(201).json({ success: true, data: feedback });
  } catch (err) {
    next(err);
  }
};

exports.getAllFeedback = async (req, res, next) => {
  try {
    const feedbacks = await Feedback.find().sort({ createdAt: -1 }).limit(100);
    res.json({ success: true, data: feedbacks });
  } catch (err) {
    next(err);
  }
};
