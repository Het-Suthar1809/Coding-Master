const express = require('express');
const router = express.Router();
const Tutorial = require('../models/Tutorial');
const { isAuthenticated, isTeacher } = require('../middleware/auth');

// GET ALL TUTORIALS
router.get('/', async (req, res) => {
  try {
    const tutorials = await Tutorial.find()
      .populate('instructor', 'fullName email')
      .sort({ createdAt: -1 });
    res.json(tutorials);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch tutorials' });
  }
});

// GET SINGLE TUTORIAL
router.get('/:id', async (req, res) => {
  try {
    const tutorial = await Tutorial.findById(req.params.id)
      .populate('instructor', 'fullName email')
      .populate('enrolledStudents', 'fullName email');
    
    if (!tutorial) {
      return res.status(404).json({ error: 'Tutorial not found' });
    }

    // Increment view count
    tutorial.viewCount += 1;
    await tutorial.save();

    res.json(tutorial);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch tutorial' });
  }
});

// CREATE TUTORIAL (TEACHER ONLY)
router.post('/', isAuthenticated, isTeacher, async (req, res) => {
  try {
    const { title, description, category, videoUrl, duration, level, thumbnail, content } = req.body;

    if (!title || !description || !category || !videoUrl) {
      return res.status(400).json({ error: 'Required fields missing' });
    }

    const tutorial = new Tutorial({
      title,
      description,
      category,
      videoUrl,
      duration,
      level,
      thumbnail: thumbnail || 'default-thumbnail.jpg',
      content,
      instructor: req.session.user.id
    });

    await tutorial.save();
    res.status(201).json({
      message: 'Tutorial created successfully',
      tutorial
    });

  } catch (error) {
    console.error('Create tutorial error:', error);
    res.status(500).json({ error: 'Failed to create tutorial' });
  }
});

// UPDATE TUTORIAL (TEACHER ONLY)
router.put('/:id', isAuthenticated, isTeacher, async (req, res) => {
  try {
    const tutorial = await Tutorial.findById(req.params.id);

    if (!tutorial) {
      return res.status(404).json({ error: 'Tutorial not found' });
    }

    // Check if user is the instructor
    if (tutorial.instructor.toString() !== req.session.user.id) {
      return res.status(403).json({ error: 'Not authorized to update this tutorial' });
    }

    const { title, description, category, videoUrl, duration, level, thumbnail, content } = req.body;

    if (title) tutorial.title = title;
    if (description) tutorial.description = description;
    if (category) tutorial.category = category;
    if (videoUrl) tutorial.videoUrl = videoUrl;
    if (duration) tutorial.duration = duration;
    if (level) tutorial.level = level;
    if (thumbnail) tutorial.thumbnail = thumbnail;
    if (content) tutorial.content = content;

    tutorial.updatedAt = Date.now();
    await tutorial.save();

    res.json({
      message: 'Tutorial updated successfully',
      tutorial
    });

  } catch (error) {
    res.status(500).json({ error: 'Failed to update tutorial' });
  }
});

// DELETE TUTORIAL (TEACHER ONLY)
router.delete('/:id', isAuthenticated, isTeacher, async (req, res) => {
  try {
    const tutorial = await Tutorial.findById(req.params.id);

    if (!tutorial) {
      return res.status(404).json({ error: 'Tutorial not found' });
    }

    if (tutorial.instructor.toString() !== req.session.user.id) {
      return res.status(403).json({ error: 'Not authorized to delete this tutorial' });
    }

    await Tutorial.deleteOne({ _id: req.params.id });
    res.json({ message: 'Tutorial deleted successfully' });

  } catch (error) {
    res.status(500).json({ error: 'Failed to delete tutorial' });
  }
});

// ENROLL STUDENT (STUDENT ONLY)
router.post('/:id/enroll', isAuthenticated, async (req, res) => {
  try {
    const tutorial = await Tutorial.findById(req.params.id);

    if (!tutorial) {
      return res.status(404).json({ error: 'Tutorial not found' });
    }

    if (tutorial.enrolledStudents.includes(req.session.user.id)) {
      return res.status(400).json({ error: 'Already enrolled in this tutorial' });
    }

    tutorial.enrolledStudents.push(req.session.user.id);
    await tutorial.save();

    res.json({ message: 'Enrolled successfully', tutorial });

  } catch (error) {
    res.status(500).json({ error: 'Failed to enroll' });
  }
});

module.exports = router;
