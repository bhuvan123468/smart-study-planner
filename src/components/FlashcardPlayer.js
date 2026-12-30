import { ChevronLeft, ChevronRight } from 'lucide-react';
import React, { useState } from 'react';

function FlashcardPlayer({ flashcards, onFinish }) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  const currentCard = flashcards[currentIdx];

  const handleCardClick = () => {
    setIsFlipped(!isFlipped);
  };

  const handleNext = () => {
    setIsFlipped(false);
    // Give a split second for the flip animation to finish before moving card index
    setTimeout(() => {
      if (currentIdx < flashcards.length - 1) {
        setCurrentIdx(currentIdx + 1);
      }
    }, 150);
  };

  const handlePrev = () => {
    setIsFlipped(false);
    setTimeout(() => {
      if (currentIdx > 0) {
        setCurrentIdx(currentIdx - 1);
      }
    }, 150);
  };

  return (
    <div className="py-4 text-center max-w-lg mx-auto" style={{ maxWidth: '500px' }}>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <span className="text-secondary small">Studying: <span className="text-white fw-bold">{currentCard.subject}</span></span>
        <span className="text-secondary small">Card {currentIdx + 1} of {flashcards.length}</span>
      </div>

      {/* 3D Flashcard */}
      <button className="flashcard-container mb-4" onClick={handleCardClick} aria-label="Flip card">
        <div className={`flashcard-inner ${isFlipped ? 'flipped' : ''}`}>
          
          {/* FRONT (Question) */}
          <div className="flashcard-front">
            <span className="text-secondary small text-uppercase fw-bold mb-3 tracking-wider">Front (Question)</span>
            <h4 className="text-white m-0" style={{ lineHeight: '1.4' }}>{currentCard.front}</h4>
            <span className="text-secondary small mt-auto opacity-75">Flip card</span>
          </div>

          {/* BACK (Answer) */}
          <div className="flashcard-back">
            <span className="text-secondary small text-uppercase fw-bold mb-3 tracking-wider" style={{ color: '#c084fc' }}>Back (Answer)</span>
            <h4 className="text-white m-0" style={{ lineHeight: '1.4' }}>{currentCard.back}</h4>
            <span className="text-secondary small mt-auto opacity-75">Flip card</span>
          </div>

        </div>
      </button>

      {/* Navigation Buttons */}
      <div className="d-flex justify-content-between align-items-center mt-4 px-2">
        <button 
          className="btn btn-outline-light px-3" 
          onClick={handlePrev}
          disabled={currentIdx === 0}
        >
          <ChevronLeft /> Previous
        </button>

        <button 
          className="btn btn-outline-danger btn-sm"
          onClick={onFinish}
        >
          Exit Practice
        </button>

        <button 
          className="btn btn-primary-custom px-4" 
          onClick={handleNext}
          disabled={currentIdx === flashcards.length - 1}
        >
          Next <ChevronRight />
        </button>
      </div>
    </div>
  );
}

export default FlashcardPlayer;
