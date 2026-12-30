import { Check } from 'lucide-react';
import React, { useState } from 'react';
import axios from '../api';

function FlashcardCreator({ getAuthConfig, onCardCreated }) {
  const [front, setFront] = useState('');
  const [back, setBack] = useState('');
  const [subject, setSubject] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!front.trim() || !back.trim() || !subject.trim()) {
      setError('Please fill in all fields');
      return;
    }

    setLoading(true);
    try {
      await axios.post(
        '/flashcards',
        { front, back, subject },
        getAuthConfig()
      );
      onCardCreated();
    } catch (err) {
      setError(err.response?.data?.message || 'Error creating flashcard');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-3">
      <h4 className="text-white mb-4">Create a Study Flashcard</h4>
      {error && <div className="alert alert-danger">{error}</div>}

      <form onSubmit={handleSubmit}>
        <div className="mb-3">
          <label className="form-label text-secondary small fw-bold">Subject</label>
          <input 
            type="text" 
            className="form-control" 
            placeholder="e.g. Biology, Computer Science" 
            value={subject} 
            onChange={(e) => setSubject(e.target.value)} 
            required 
          />
        </div>

        <div className="mb-3">
          <label className="form-label text-secondary small fw-bold">Front Content (Question / Concept)</label>
          <textarea 
            className="form-control" 
            placeholder="e.g. What are the building blocks of proteins?" 
            value={front} 
            onChange={(e) => setFront(e.target.value)} 
            rows="3"
            required
          ></textarea>
        </div>

        <div className="mb-3">
          <label className="form-label text-secondary small fw-bold">Back Content (Answer / Explanation)</label>
          <textarea 
            className="form-control" 
            placeholder="e.g. Amino acids" 
            value={back} 
            onChange={(e) => setBack(e.target.value)} 
            rows="3"
            required
          ></textarea>
        </div>

        <button 
          type="submit" 
          className="btn btn-primary-custom px-5 mt-3"
          disabled={loading}
        >
          {loading ? 'Creating...' : <><Check /> Save flashcard</>}
        </button>
      </form>
    </div>
  );
}

export default FlashcardCreator;
