const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth.middleware');
const { getQuizzes, createQuiz, deleteQuiz } = require('../controllers/quiz.controller');

// All quiz routes are secured with JWT auth middleware
router.get('/', protect, getQuizzes);
router.post('/', protect, createQuiz);
router.delete('/:id', protect, deleteQuiz);

module.exports = router;
