const mongoose = require('mongoose');

const QuizSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  category: {
    type: String,
    required: true,
  },
  relatedTutorial: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Tutorial'
  },
  questions: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Question'
  }],
  totalQuestions: {
    type: Number,
    required: true,
  },
  passingScore: {
    type: Number,
    default: 60,
  },
  duration: Number, // in minutes
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  isActive: {
    type: Boolean,
    default: true
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const QuizAttemptSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  quiz: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Quiz',
    required: true,
  },
  answers: [{
    questionId: mongoose.Schema.Types.ObjectId,
    selectedAnswer: String,
    isCorrect: Boolean
  }],
  totalScore: Number,
  percentage: Number,
  isPassed: Boolean,
  certificateGenerated: {
    type: Boolean,
    default: false
  },
  attemptedAt: {
    type: Date,
    default: Date.now,
  },
  completedAt: Date,
});

module.exports = {
  Quiz: mongoose.model('Quiz', QuizSchema),
  QuizAttempt: mongoose.model('QuizAttempt', QuizAttemptSchema)
};
