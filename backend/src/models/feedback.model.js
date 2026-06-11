const mongoose = require('mongoose');

const feedbackSchema = new mongoose.Schema(
  {
    studentId: { type: String, default: '' },
    studentName: { type: String, default: 'Anonymous' },
    category: {
      type: String,
      enum: ['Bug Report', 'Feature Request', 'UI/UX Improvement', 'Content Quality', 'Performance', 'General Feedback'],
      required: true,
    },
    rating: { type: Number, min: 0, max: 5, default: 0 },
    subject: { type: String, default: '' },
    message: { type: String, required: true, trim: true },
    status: { type: String, enum: ['new', 'read', 'resolved'], default: 'new' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Feedback', feedbackSchema);
