import { Play, Trash2 } from 'lucide-react';
import React, { useState, useEffect } from 'react';
import axios from '../api';
import QuizRunner from './QuizRunner';

function QuizList({ getAuthConfig }) {
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeQuiz, setActiveQuiz] = useState(null); // quiz object or null

  useEffect(() => {
    fetchQuizzes();
  }, []);

  const fetchQuizzes = async () => {
    try {
      const response = await axios.get('/quizzes', getAuthConfig());
      setQuizzes(response.data);
    } catch (error) {
      console.error('Error fetching quizzes:', error);
    } finally {
      setLoading(false);
    }
  };

  const deleteQuiz = async (id, e) => {
    e.stopPropagation(); // Avoid triggering quiz run
    if (!window.confirm('Are you sure you want to delete this quiz?')) return;
    try {
      await axios.delete(`/quizzes/${id}`, getAuthConfig());
      fetchQuizzes();
    } catch (error) {
      console.error('Error deleting quiz:', error);
    }
  };

  if (activeQuiz) {
    return (
      <QuizRunner
        quiz={activeQuiz}
        onFinish={() => {
          setActiveQuiz(null);
          fetchQuizzes();
        }}
      />
    );
  }

  if (loading) {
    return <div className="text-center text-secondary py-5">Loading quizzes...</div>;
  }

  if (quizzes.length === 0) {
    return (
      <div className="text-center text-secondary py-5">
        <p>No quizzes available yet. Create one to test your knowledge!</p>
      </div>
    );
  }

  return (
    <div className="row">
      {quizzes.map((quiz) => (
        <div key={quiz._id} className="col-md-6 mb-3">
          <div className="glass-panel glass-panel-hover p-4 d-flex flex-column justify-content-between h-100">
            <div>
              <div className="d-flex justify-content-between align-items-start mb-2">
                <span className="badge bg-indigo text-white">{quiz.subject}</span>
                <span className="text-secondary small">{quiz.questions.length} Questions</span>
              </div>
              <h4 className="text-white mb-3 fw-bold">{quiz.title}</h4>
            </div>

            <div className="d-flex justify-content-between align-items-center mt-3 border-top pt-3 border-secondary border-opacity-25">
              <button
                className="btn btn-primary-custom btn-sm px-4"
                onClick={() => setActiveQuiz(quiz)}
              >
                <Play /> Start quiz
              </button>

              <button
                className="btn btn-sm btn-outline-danger"
                onClick={(e) => deleteQuiz(quiz._id, e)}
              >
                <Trash2 /> Delete
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export default QuizList;
