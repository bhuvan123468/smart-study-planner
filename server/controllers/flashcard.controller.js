const Flashcard = require('../models/Flashcard');

// GET all flashcards for authenticated user
const getFlashcards = async (req, res) => {
  try {
    const flashcards = await Flashcard.find({ user: req.user.id }).sort({ createdAt: -1 });
    res.status(200).json(flashcards);
  } catch (err) {
    res.status(500).json({ message: 'Error retrieving flashcards', error: err.message });
  }
};

// POST a new flashcard linked to the user
const createFlashcard = async (req, res) => {
  try {
    const { front, back, subject } = req.body;

    if (!front || !back || !subject) {
      return res.status(400).json({ message: 'Front, Back, and Subject fields are required' });
    }

    const newFlashcard = new Flashcard({
      front,
      back,
      subject,
      user: req.user.id
    });

    const savedFlashcard = await newFlashcard.save();
    res.status(201).json(savedFlashcard);
  } catch (err) {
    res.status(500).json({ message: 'Error creating flashcard', error: err.message });
  }
};

// DELETE a flashcard belonging to the user
const deleteFlashcard = async (req, res) => {
  try {
    const result = await Flashcard.findOneAndDelete({ _id: req.params.id, user: req.user.id });

    if (!result) {
      return res.status(404).json({ message: 'Flashcard not found or unauthorized' });
    }

    res.status(200).json({ message: 'Flashcard deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Error deleting flashcard', error: err.message });
  }
};

module.exports = {
  getFlashcards,
  createFlashcard,
  deleteFlashcard
};
