const mongoose = require('mongoose');

const CertificateSchema = new mongoose.Schema({
  certificateNumber: {
    type: String,
    unique: true,
    required: true,
  },
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  course: {
    type: String,
    required: true,
  },
  quizAttempt: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'QuizAttempt',
  },
  score: Number,
  issueDate: {
    type: Date,
    default: Date.now,
  },
  expiryDate: Date,
  issuedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  certificateFile: String, // Path to generated PDF
  verificationCode: {
    type: String,
    unique: true,
  },
  isValid: {
    type: Boolean,
    default: true
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Certificate', CertificateSchema);
