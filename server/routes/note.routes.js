const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth.middleware');
const { getNotes, createNote, updateNote, deleteNote } = require('../controllers/note.controller');

// All note routes secured by JWT verification
router.get('/', protect, getNotes);
router.post('/', protect, createNote);
router.put('/:id', protect, updateNote);
router.delete('/:id', protect, deleteNote);

module.exports = router;
