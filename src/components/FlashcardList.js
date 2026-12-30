import { Layers, Trash2 } from 'lucide-react';
import React, { useState, useEffect } from 'react';
import axios from '../api';
import FlashcardPlayer from './FlashcardPlayer';

function FlashcardList({ getAuthConfig }) {
  const [flashcards, setFlashcards] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState('All');
  const [loading, setLoading] = useState(true);
  const [practiceMode, setPracticeMode] = useState(false);

  useEffect(() => {
    fetchFlashcards();
  }, []);

  const fetchFlashcards = async () => {
    try {
      const response = await axios.get('/flashcards', getAuthConfig());
      setFlashcards(response.data);

      // Extract unique subjects
      const uniqueSubjects = ['All', ...new Set(response.data.map(card => card.subject))];
      setSubjects(uniqueSubjects);
    } catch (error) {
      console.error('Error fetching flashcards:', error);
    } finally {
      setLoading(false);
    }
  };

  const deleteCard = async (id) => {
    if (!window.confirm('Are you sure you want to delete this flashcard?')) return;
    try {
      await axios.delete(`/flashcards/${id}`, getAuthConfig());
      fetchFlashcards();
    } catch (error) {
      console.error('Error deleting flashcard:', error);
    }
  };

  // Filter cards by subject
  const filteredCards = selectedSubject === 'All'
    ? flashcards
    : flashcards.filter(card => card.subject === selectedSubject);

  if (practiceMode) {
    return (
      <FlashcardPlayer
        flashcards={filteredCards}
        onFinish={() => {
          setPracticeMode(false);
          fetchFlashcards();
        }}
      />
    );
  }

  if (loading) {
    return <div className="text-center text-secondary py-5">Loading flashcards...</div>;
  }

  if (flashcards.length === 0) {
    return (
      <div className="text-center text-secondary py-5">
        <p>No flashcards created yet. Add your first flashcard to get started!</p>
      </div>
    );
  }

  return (
    <div>
      {/* Filters & Actions Panel */}
      <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-3 mb-4 p-3 rounded bg-dark bg-opacity-25 border border-secondary border-opacity-10">
        <div className="d-flex align-items-center gap-2">
          <label className="text-secondary small fw-bold text-nowrap m-0">Filter by Subject:</label>
          <select
            className="form-select form-select-sm"
            style={{ width: '180px' }}
            value={selectedSubject}
            onChange={(e) => setSelectedSubject(e.target.value)}
          >
            {subjects.map((sub, i) => (
              <option key={i} value={sub}>{sub}</option>
            ))}
          </select>
        </div>

        <button
          className="btn btn-primary-custom btn-sm px-4"
          onClick={() => setPracticeMode(true)}
          disabled={filteredCards.length === 0}
        >
          <Layers /> Practice {filteredCards.length} cards
        </button>
      </div>

      {/* Grid of Flashcards for overview & management */}
      <div className="row">
        {filteredCards.map((card) => (
          <div key={card._id} className="col-md-6 mb-3">
            <div className="glass-panel p-3 d-flex flex-column justify-content-between h-100">
              <div>
                <div className="d-flex justify-content-between align-items-start mb-2">
                  <span className="badge bg-secondary">{card.subject}</span>
                  <button
                    className="btn btn-sm text-danger p-0"
                    onClick={() => deleteCard(card._id)}
                    title="Delete card"
                  >
                    <Trash2 /> Delete
                  </button>
                </div>

                <div className="mt-2">
                  <div className="mb-2">
                    <span className="text-secondary small d-block">Front:</span>
                    <p className="text-white mb-0 fw-bold">{card.front}</p>
                  </div>
                  <div>
                    <span className="text-secondary small d-block">Back:</span>
                    <p className="text-light mb-0">{card.back}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}

        {filteredCards.length === 0 && (
          <div className="text-center text-secondary py-4">
            No cards found for subject "{selectedSubject}".
          </div>
        )}
      </div>
    </div>
  );
}

export default FlashcardList;
