const express = require('express');
const router = express.Router();
const { Quiz, QuizAttempt } = require('../models/Quiz');
const Question = require('../models/Question');
const { isAuthenticated, isTeacher, isStudent } = require('../middleware/auth');

// Create Question records from inline questions written by the teacher
const createQuestionsFromInline = async (inlineQuestions, category, createdBy) => {
  const questionIds = [];
  for (const q of inlineQuestions) {
    if (!q.question || !q.options || q.options.length < 2 || !q.correctAnswer) {
      throw new Error('Each question needs text, at least 2 options, and a correct answer');
    }
    const createdQuestion = new Question({
      title: q.question,
      description: q.question,
      category,
      difficulty: 'Medium',
      question: q.question,
      options: q.options.map(text => ({ text, isCorrect: text === q.correctAnswer })),
      correctAnswer: q.correctAnswer,
      createdBy
    });
    await createdQuestion.save();
    questionIds.push(createdQuestion._id);
  }
  return questionIds;
};

// GET ALL QUIZZES
router.get('/', async (req, res) => {
  try {
    const quizzes = await Quiz.find({ isActive: true })
      .populate('questions')
      .populate('createdBy', 'fullName email')
      .sort({ createdAt: -1 });

    res.json(quizzes);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch quizzes' });
  }
});

// GET SINGLE QUIZ
router.get('/:id', async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id)
      .populate('questions')
      .populate('createdBy', 'fullName email');

    if (!quiz) {
      return res.status(404).json({ error: 'Quiz not found' });
    }

    res.json(quiz);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch quiz' });
  }
});

// CREATE QUIZ (TEACHER ONLY)
router.post('/', isAuthenticated, isTeacher, async (req, res) => {
  try {
    const { title, category, questions, inlineQuestions, passingScore, duration } = req.body;

    if (!title || !category) {
      return res.status(400).json({ error: 'Title and category are required' });
    }

    // Start with any existing question IDs provided
    const questionIds = Array.isArray(questions) ? questions : [];

    // Create Question records from questions written inline by the teacher
    if (Array.isArray(inlineQuestions) && inlineQuestions.length > 0) {
      try {
        const createdIds = await createQuestionsFromInline(inlineQuestions, category, req.session.user.id);
        questionIds.push(...createdIds);
      } catch (error) {
        return res.status(400).json({ error: error.message });
      }
    }

    if (questionIds.length === 0) {
      return res.status(400).json({ error: 'Quiz must have at least one question' });
    }

    const quiz = new Quiz({
      title,
      category,
      questions: questionIds,
      totalQuestions: questionIds.length,
      passingScore: passingScore || 60,
      duration: duration || 60,
      createdBy: req.session.user.id
    });

    await quiz.save();
    res.status(201).json({
      message: 'Quiz created successfully',
      quiz
    });

  } catch (error) {
    console.error('Create quiz error:', error);
    res.status(500).json({ error: 'Failed to create quiz' });
  }
});

// UPDATE QUIZ (TEACHER ONLY)
router.put('/:id', isAuthenticated, isTeacher, async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);

    if (!quiz) {
      return res.status(404).json({ error: 'Quiz not found' });
    }

    if (quiz.createdBy.toString() !== req.session.user.id) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    const { title, category, questions, inlineQuestions, totalQuestions, passingScore, duration, isActive } = req.body;

    if (title) quiz.title = title;
    if (category) quiz.category = category;
    if (questions) quiz.questions = questions;
    if (totalQuestions) quiz.totalQuestions = totalQuestions;
    if (passingScore !== undefined) quiz.passingScore = passingScore;
    if (duration) quiz.duration = duration;
    if (isActive !== undefined) quiz.isActive = isActive;

    // Create Question records from questions written inline by the teacher
    if (Array.isArray(inlineQuestions) && inlineQuestions.length > 0) {
      try {
        const createdIds = await createQuestionsFromInline(inlineQuestions, category || quiz.category, req.session.user.id);
        quiz.questions.push(...createdIds);
        quiz.totalQuestions = quiz.questions.length;
      } catch (error) {
        return res.status(400).json({ error: error.message });
      }
    }

    await quiz.save();

    res.json({
      message: 'Quiz updated successfully',
      quiz
    });

  } catch (error) {
    res.status(500).json({ error: 'Failed to update quiz' });
  }
});

// DELETE QUIZ (TEACHER ONLY)
router.delete('/:id', isAuthenticated, isTeacher, async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);

    if (!quiz) {
      return res.status(404).json({ error: 'Quiz not found' });
    }

    if (quiz.createdBy.toString() !== req.session.user.id) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    await Quiz.deleteOne({ _id: req.params.id });
    res.json({ message: 'Quiz deleted successfully' });

  } catch (error) {
    res.status(500).json({ error: 'Failed to delete quiz' });
  }
});

// SUBMIT QUIZ ANSWERS (STUDENT ONLY)
router.post('/:id/submit', isAuthenticated, isStudent, async (req, res) => {
  try {
    const { answers } = req.body;
    const quizId = req.params.id;

    const quiz = await Quiz.findById(quizId).populate('questions');

    if (!quiz) {
      return res.status(404).json({ error: 'Quiz not found' });
    }

    if (!answers || answers.length === 0) {
      return res.status(400).json({ error: 'Answers required' });
    }

    // Calculate score
    let correctAnswers = 0;
    const processedAnswers = answers.map((answer) => {
      const question = quiz.questions.find(q => q._id.toString() === answer.questionId);
      const isCorrect = question && question.correctAnswer === answer.selectedAnswer;
      
      if (isCorrect) correctAnswers++;

      return {
        questionId: answer.questionId,
        selectedAnswer: answer.selectedAnswer,
        isCorrect
      };
    });

    const totalScore = (correctAnswers / quiz.totalQuestions) * 100;
    const isPassed = totalScore >= quiz.passingScore;

    // Save quiz attempt
    const quizAttempt = new QuizAttempt({
      student: req.session.user.id,
      quiz: quizId,
      answers: processedAnswers,
      totalScore: correctAnswers,
      percentage: totalScore,
      isPassed,
      completedAt: Date.now()
    });

    await quizAttempt.save();

    res.json({
      message: 'Quiz submitted successfully',
      result: {
        totalScore: correctAnswers,
        totalQuestions: quiz.totalQuestions,
        percentage: totalScore.toFixed(2),
        isPassed,
        passingScore: quiz.passingScore,
        attemptId: quizAttempt._id
      }
    });

  } catch (error) {
    console.error('Submit quiz error:', error);
    res.status(500).json({ error: 'Failed to submit quiz' });
  }
});

// GET QUIZ RESULTS (STUDENT)
router.get('/:quizId/attempt/:attemptId', isAuthenticated, async (req, res) => {
  try {
    const attempt = await QuizAttempt.findById(req.params.attemptId)
      .populate('quiz')
      .populate('student', 'fullName email');

    if (!attempt) {
      return res.status(404).json({ error: 'Attempt not found' });
    }

    // Ensure student can only see their own results
    if (attempt.student._id.toString() !== req.session.user.id && req.session.user.role !== 'teacher') {
      return res.status(403).json({ error: 'Not authorized' });
    }

    res.json(attempt);

  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch results' });
  }
});

module.exports = router;
