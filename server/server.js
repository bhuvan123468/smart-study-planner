const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const mongoose = require('mongoose');

dotenv.config();
const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Database Connection
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('💾 MongoDB Connected to studyplannerfinal'))
  .catch(err => console.log(err));

// --- API ROUTES OVERSEER ---
app.use('/api/tasks', require('./routes/task.routes'));
app.use('/api/users', require('./routes/auth.routes'));
app.use('/api/quizzes', require('./routes/quiz.routes'));
app.use('/api/flashcards', require('./routes/flashcard.routes'));
app.use('/api/notes', require('./routes/note.routes'));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(` Server running on port ${PORT}`);
});