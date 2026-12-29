const Quiz = require('../models/Quiz');

// GET all quizzes for the authenticated user
const getQuizzes = async (req, res) => {
  try {
    const quizzes = await Quiz.find({ user: req.user.id }).sort({ createdAt: -1 });
    res.status(200).json(quizzes);
  } catch (err) {
    res.status(500).json({ message: 'Error retrieving quizzes', error: err.message });
  }
};

// POST a new quiz linked to the user
const createQuiz = async (req, res) => {
  try {
    const { title, subject, questions } = req.body;

    if (!title || !subject || !questions || questions.length === 0) {
      return res.status(400).json({ message: 'Title, Subject, and at least one Question are required' });
    }

    const newQuiz = new Quiz({
      title,
      subject,
      questions,
      user: req.user.id
    });

    const savedQuiz = await newQuiz.save();
    res.status(201).json(savedQuiz);
  } catch (err) {
    res.status(500).json({ message: 'Error creating quiz', error: err.message });
  }
};

// DELETE a quiz belonging to the authenticated user
const deleteQuiz = async (req, res) => {
  try {
    const result = await Quiz.findOneAndDelete({ _id: req.params.id, user: req.user.id });

    if (!result) {
      return res.status(404).json({ message: 'Quiz not found or unauthorized' });
    }

    res.status(200).json({ message: 'Quiz deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Error deleting quiz', error: err.message });
  }
};

module.exports = {
  getQuizzes,
  createQuiz,
  deleteQuiz
};
