const Note = require('../models/Note');

// GET all notes for the authenticated user
const getNotes = async (req, res) => {
  try {
    const notes = await Note.find({ user: req.user.id }).sort({ isPinned: -1, updatedAt: -1 });
    res.status(200).json(notes);
  } catch (err) {
    res.status(500).json({ message: 'Error retrieving notes', error: err.message });
  }
};

// POST a new note linked to the user
const createNote = async (req, res) => {
  try {
    const { title, content, subject } = req.body;

    const newNote = new Note({
      title: title || 'Untitled Note',
      content: content || '',
      subject: subject || 'General',
      user: req.user.id
    });

    const savedNote = await newNote.save();
    res.status(201).json(savedNote);
  } catch (err) {
    res.status(500).json({ message: 'Error creating note', error: err.message });
  }
};

// PUT (update) an existing note
const updateNote = async (req, res) => {
  try {
    const { title, content, subject } = req.body;
    
    const note = await Note.findOne({ _id: req.params.id, user: req.user.id });

    if (!note) {
      return res.status(404).json({ message: 'Note not found or unauthorized' });
    }

    if (title !== undefined) note.title = title;
    if (content !== undefined) note.content = content;
    if (subject !== undefined) note.subject = subject;
    if (req.body.isPinned !== undefined) note.isPinned = req.body.isPinned;

    const updatedNote = await note.save();
    res.status(200).json(updatedNote);
  } catch (err) {
    res.status(500).json({ message: 'Error updating note', error: err.message });
  }
};

// DELETE a note belonging to the authenticated user
const deleteNote = async (req, res) => {
  try {
    const result = await Note.findOneAndDelete({ _id: req.params.id, user: req.user.id });

    if (!result) {
      return res.status(404).json({ message: 'Note not found or unauthorized' });
    }

    res.status(200).json({ message: 'Note deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Error deleting note', error: err.message });
  }
};

module.exports = {
  getNotes,
  createNote,
  updateNote,
  deleteNote
};
