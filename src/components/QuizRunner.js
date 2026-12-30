import { Trophy, ArrowRight } from 'lucide-react';
import React, { useState } from 'react';

function QuizRunner({ quiz, onFinish }) {
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null); // null or option index
  const [hasAnswered, setHasAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);

  const currentQuestion = quiz.questions[currentQuestionIdx];

  const handleOptionClick = (idx) => {
    if (hasAnswered) return;
    
    setSelectedOption(idx);
    setHasAnswered(true);

    if (idx === currentQuestion.correctOptionIndex) {
      setScore(score + 1);
    }
  };

  const handleNext = () => {
    setSelectedOption(null);
    setHasAnswered(false);

    if (currentQuestionIdx < quiz.questions.length - 1) {
      setCurrentQuestionIdx(currentQuestionIdx + 1);
    } else {
      setQuizFinished(true);
    }
  };

  const getOptionClass = (idx) => {
    if (!hasAnswered) return '';
    
    if (idx === currentQuestion.correctOptionIndex) {
      return 'correct';
    }
    
    if (selectedOption === idx && selectedOption !== currentQuestion.correctOptionIndex) {
      return 'incorrect';
    }

    return '';
  };

  if (quizFinished) {
    const percentage = Math.round((score / quiz.questions.length) * 100);
    let comment = 'Keep studying to improve!';
    if (percentage >= 80) comment = 'Fantastic! You mastered this topic!';
    else if (percentage >= 50) comment = 'Good job, review the incorrect answers to polish up!';

    return (
      <div className="text-center py-5">
        <span className="fs-1 mb-3 d-block"><Trophy size={42} /></span>
        <h3 className="text-white mb-2">{quiz.title} Completed!</h3>
        <p className="text-secondary mb-4">{quiz.subject}</p>
        
        <div className="glass-panel p-4 max-w-sm mx-auto mb-4 inline-block" style={{ minWidth: '280px' }}>
          <span className="text-secondary small d-block mb-1">Your Score</span>
          <h1 className="text-white fw-bold display-4 m-0">{score} / {quiz.questions.length}</h1>
          <span className="badge bg-indigo mt-2 fs-6 px-3 py-2">{percentage}%</span>
        </div>

        <p className="text-light mt-3 fs-5">{comment}</p>

        <button 
          className="btn btn-primary-custom mt-4 px-5"
          onClick={onFinish}
        >
          Back to Quizzes
        </button>
      </div>
    );
  }

  // Quiz running interface
  const progressPercent = Math.round(((currentQuestionIdx) / quiz.questions.length) * 100);

  return (
    <div>
      {/* Quiz Progress header */}
      <div className="d-flex justify-content-between align-items-center mb-2">
        <span className="text-secondary small">Quiz: <strong className="text-white">{quiz.title}</strong></span>
        <span className="text-secondary small">Question {currentQuestionIdx + 1} of {quiz.questions.length}</span>
      </div>

      <div className="progress mb-4" style={{ height: '6px', background: 'rgba(255,255,255,0.05)' }}>
        <div 
          className="progress-bar bg-primary" 
          style={{ width: `${progressPercent}%`, transition: 'width 0.3s ease' }}
        ></div>
      </div>

      {/* Question Card */}
      <div key={currentQuestionIdx} className="glass-panel p-4 mb-4 question-panel">
        <span className="badge bg-info text-dark mb-3">{quiz.subject}</span>
        <h4 className="text-white mb-0" style={{ lineHeight: '1.4' }}>
          {currentQuestion.questionText}
        </h4>
      </div>

      {/* Options List */}
      <div className="options-container">
        {currentQuestion.options.map((opt, idx) => (
          <button
            key={idx}
            className={`w-100 quiz-option ${getOptionClass(idx)}`}
            onClick={() => handleOptionClick(idx)}
            disabled={hasAnswered}
          >
            <span className="me-3 text-secondary">{String.fromCharCode(65 + idx)}.</span>
            {opt}
          </button>
        ))}
      </div>

      {/* Footer controls */}
      {hasAnswered && (
        <div className="d-flex justify-content-end mt-4">
          <button 
            className="btn btn-primary-custom px-5"
            onClick={handleNext}
          >
            {currentQuestionIdx < quiz.questions.length - 1 ? 'Next question' : 'Finish quiz'} <ArrowRight />
          </button>
        </div>
      )}
    </div>
  );
}

export default QuizRunner;
