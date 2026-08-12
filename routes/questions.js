const express = require('express');
const router = express.Router();
const Question = require('../models/Question');
const { isAuthenticated, isTeacher } = require('../middleware/auth');

// GET ALL QUESTIONS
router.get('/', async (req, res) => {
  try {
    const { category, difficulty } = req.query;
    let filter = {};

    if (category) filter.category = category;
    if (difficulty) filter.difficulty = difficulty;

    const questions = await Question.find(filter)
      .populate('createdBy', 'fullName email')
      .populate('relatedTutorial', 'title')
      .sort({ createdAt: -1 });

    res.json(questions);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch questions' });
  }
});

// GET SINGLE QUESTION
router.get('/:id', async (req, res) => {
  try {
    const question = await Question.findById(req.params.id)
      .populate('createdBy', 'fullName email')
      .populate('relatedTutorial', 'title');

    if (!question) {
      return res.status(404).json({ error: 'Question not found' });
    }

    res.json(question);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch question' });
  }
});

// CREATE QUESTION (TEACHER ONLY)
router.post('/', isAuthenticated, isTeacher, async (req, res) => {
  try {
    const { title, description, category, question, options, correctAnswer, explanation, relatedTutorial, difficulty } = req.body;

    if (!title || !description || !category || !question || !options || !correctAnswer) {
      return res.status(400).json({ error: 'Required fields missing' });
    }

    if (options.length < 2) {
      return res.status(400).json({ error: 'At least 2 options are required' });
    }

    const newQuestion = new Question({
      title,
      description,
      category,
      question,
      options,
      correctAnswer,
      explanation: explanation || '',
      relatedTutorial,
      difficulty: difficulty || 'Medium',
      createdBy: req.session.user.id
    });

    await newQuestion.save();
    res.status(201).json({
      message: 'Question created successfully',
      question: newQuestion
    });

  } catch (error) {
    console.error('Create question error:', error);
    res.status(500).json({ error: 'Failed to create question' });
  }
});

// UPDATE QUESTION (TEACHER ONLY)
router.put('/:id', isAuthenticated, isTeacher, async (req, res) => {
  try {
    const question = await Question.findById(req.params.id);

    if (!question) {
      return res.status(404).json({ error: 'Question not found' });
    }

    // Check authorization
    if (question.createdBy.toString() !== req.session.user.id) {
      return res.status(403).json({ error: 'Not authorized to update this question' });
    }

    const { title, description, category, q, options, correctAnswer, explanation, difficulty } = req.body;

    if (title) question.title = title;
    if (description) question.description = description;
    if (category) question.category = category;
    if (q) question.question = q;
    if (options) question.options = options;
    if (correctAnswer) question.correctAnswer = correctAnswer;
    if (explanation) question.explanation = explanation;
    if (difficulty) question.difficulty = difficulty;

    question.updatedAt = Date.now();
    await question.save();

    res.json({
      message: 'Question updated successfully',
      question
    });

  } catch (error) {
    res.status(500).json({ error: 'Failed to update question' });
  }
});

// DELETE QUESTION (TEACHER ONLY)
router.delete('/:id', isAuthenticated, isTeacher, async (req, res) => {
  try {
    const question = await Question.findById(req.params.id);

    if (!question) {
      return res.status(404).json({ error: 'Question not found' });
    }

    if (question.createdBy.toString() !== req.session.user.id) {
      return res.status(403).json({ error: 'Not authorized to delete this question' });
    }

    await Question.deleteOne({ _id: req.params.id });
    res.json({ message: 'Question deleted successfully' });

  } catch (error) {
    res.status(500).json({ error: 'Failed to delete question' });
  }
});

module.exports = router;
