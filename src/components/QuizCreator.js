import { Plus, Check } from 'lucide-react';
import React, { useState } from 'react';
import axios from '../api';

function QuizCreator({ getAuthConfig, onQuizCreated }) {
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('');
  const [questions, setQuestions] = useState([
    { questionText: '', options: ['', '', '', ''], correctOptionIndex: 0 }
  ]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleQuestionChange = (index, value) => {
    const updated = [...questions];
    updated[index].questionText = value;
    setQuestions(updated);
  };

  const handleOptionChange = (qIndex, oIndex, value) => {
    const updated = [...questions];
    updated[qIndex].options[oIndex] = value;
    setQuestions(updated);
  };

  const handleCorrectOptionChange = (qIndex, value) => {
    const updated = [...questions];
    updated[qIndex].correctOptionIndex = parseInt(value, 10);
    setQuestions(updated);
  };

  const addQuestion = () => {
    setQuestions([
      ...questions,
      { questionText: '', options: ['', '', '', ''], correctOptionIndex: 0 }
    ]);
  };

  const removeQuestion = (index) => {
    if (questions.length === 1) return;
    const updated = [...questions];
    updated.splice(index, 1);
    setQuestions(updated);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    // Simple validation
    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      if (!q.questionText.trim()) {
        setError(`Question ${i + 1} text is empty`);
        return;
      }
      for (let j = 0; j < q.options.length; j++) {
        if (!q.options[j].trim()) {
          setError(`Option ${j + 1} for Question ${i + 1} is empty`);
          return;
        }
      }
    }

    setLoading(true);
    try {
      await axios.post(
        '/quizzes',
        { title, subject, questions },
        getAuthConfig()
      );
      onQuizCreated();
    } catch (err) {
      setError(err.response?.data?.message || 'Error creating quiz');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-3">
      <h4 className="text-white mb-4">Create a Study Quiz</h4>
      {error && <div className="alert alert-danger">{error}</div>}

      <form onSubmit={handleSubmit}>
        <div className="row mb-4">
          <div className="col-md-6 mb-3">
            <label className="form-label text-secondary small fw-bold">Quiz Title</label>
            <input 
              type="text" 
              className="form-control" 
              placeholder="e.g. Calculus Midterm Prep" 
              value={title} 
              onChange={(e) => setTitle(e.target.value)} 
              required 
            />
          </div>
          <div className="col-md-6 mb-3">
            <label className="form-label text-secondary small fw-bold">Subject</label>
            <input 
              type="text" 
              className="form-control" 
              placeholder="e.g. Mathematics" 
              value={subject} 
              onChange={(e) => setSubject(e.target.value)} 
              required 
            />
          </div>
        </div>

        <h5 className="text-white mb-3">Questions</h5>

        {questions.map((q, qIndex) => (
          <div key={qIndex} className="glass-panel p-4 mb-4" style={{ borderLeft: '4px solid #6366f1' }}>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <span className="text-white fw-bold">Question #{qIndex + 1}</span>
              {questions.length > 1 && (
                <button 
                  type="button" 
                  className="btn btn-sm btn-outline-danger"
                  onClick={() => removeQuestion(qIndex)}
                >
                  Remove Question
                </button>
              )}
            </div>

            <div className="mb-3">
              <input 
                type="text" 
                className="form-control" 
                placeholder="Question text (e.g. What is the derivative of x^2?)" 
                value={q.questionText}
                onChange={(e) => handleQuestionChange(qIndex, e.target.value)}
                required
              />
            </div>

            <div className="row">
              {q.options.map((opt, oIndex) => (
                <div key={oIndex} className="col-md-6 mb-2">
                  <div className="input-group">
                    <span className="input-group-text bg-dark border-secondary text-secondary">
                      {String.fromCharCode(65 + oIndex)}
                    </span>
                    <input 
                      type="text" 
                      className="form-control" 
                      placeholder={`Option ${oIndex + 1}`} 
                      value={opt}
                      onChange={(e) => handleOptionChange(qIndex, oIndex, e.target.value)}
                      required
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-3 col-md-6">
              <label className="form-label text-secondary small fw-bold">Correct Answer</label>
              <select 
                className="form-select"
                value={q.correctOptionIndex}
                onChange={(e) => handleCorrectOptionChange(qIndex, e.target.value)}
              >
                {q.options.map((_, oIndex) => (
                  <option key={oIndex} value={oIndex}>
                    Option {String.fromCharCode(65 + oIndex)}
                  </option>
                ))}
              </select>
            </div>
          </div>
        ))}

        <div className="d-flex gap-3 mt-4">
          <button 
            type="button" 
            className="btn btn-outline-light px-4"
            onClick={addQuestion}
          >
            <Plus /> Add another question
          </button>
          
          <button 
            type="submit" 
            className="btn btn-primary-custom px-5"
            disabled={loading}
          >
            {loading ? 'Creating...' : <><Check /> Publish quiz</>}
          </button>
        </div>
      </form>
    </div>
  );
}

export default QuizCreator;
