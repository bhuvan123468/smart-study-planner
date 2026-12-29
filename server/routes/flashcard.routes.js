const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth.middleware');
const { getFlashcards, createFlashcard, deleteFlashcard } = require('../controllers/flashcard.controller');

// Secure all flashcard routes
router.get('/', protect, getFlashcards);
router.post('/', protect, createFlashcard);
router.delete('/:id', protect, deleteFlashcard);

module.exports = router;
