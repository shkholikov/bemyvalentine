'use client';

import { useState, useRef } from 'react';
import confetti from 'canvas-confetti';

export default function Home() {
  const [isAccepted, setIsAccepted] = useState(false);
  const noButtonRef = useRef<HTMLButtonElement>(null);

  const handleYesClick = () => {
    setIsAccepted(true);
    
    // Confetti effect
    const duration = 3000;
    const end = Date.now() + duration;

    const colors = ['#ff006e', '#fb5607', '#ffbe0b', '#8338ec', '#3a86ff'];

    (function frame() {
      confetti({
        particleCount: 3,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: colors,
      });
      confetti({
        particleCount: 3,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: colors,
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    }());

    // Additional burst
    setTimeout(() => {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: colors,
      });
    }, 250);
  };

  const handleNoHover = () => {
    if (noButtonRef.current && !isAccepted) {
      const button = noButtonRef.current;
      const padding = 20;
      const maxX = window.innerWidth - button.offsetWidth - padding;
      const maxY = window.innerHeight - button.offsetHeight - padding;
      
      const randomX = Math.max(padding, Math.min(maxX, Math.random() * maxX));
      const randomY = Math.max(padding, Math.min(maxY, Math.random() * maxY));
      
      button.style.position = 'fixed';
      button.style.left = `${randomX}px`;
      button.style.top = `${randomY}px`;
      button.style.transition = 'all 0.3s ease-out';
    }
  };

  const handleNoClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    handleNoHover();
  };

  if (isAccepted) {
    return (
      <div className="flex h-screen overflow-hidden items-center justify-center bg-gradient-to-br from-pink-100 via-red-100 to-purple-100">
        <div className="text-center px-4 animate-fade-in">
          <div className="text-8xl mb-6 animate-bounce">🎉</div>
          <h1 className="text-6xl md:text-7xl font-bold text-pink-600 mb-4 animate-pulse">
            ♥️YAHOOOOOO♥️
          </h1>
          <p className="text-3xl md:text-4xl text-red-500 mb-6 font-semibold">
            Best decision ever!😍
          </p>
          <p className="text-4xl md:text-5xl text-pink-700 font-bold mb-8">
            I LOVE YOU!
          </p>
          <div className="text-9xl animate-spin-slow">💕</div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden items-center justify-center bg-gradient-to-br from-pink-100 via-red-100 to-purple-100">
      <div className="text-center px-4 relative w-full">
        <h1 className="text-4xl md:text-6xl font-bold text-pink-700 mb-12 animate-fade-in">
          Ezoza, Will you be my valentine?
        </h1>
        
        <div className="flex flex-col sm:flex-row gap-6 justify-center items-center relative">
          <button
            onClick={handleYesClick}
            className="px-12 py-6 text-2xl md:text-3xl font-bold text-white bg-gradient-to-r from-pink-500 to-red-500 rounded-full shadow-lg hover:shadow-xl hover:scale-110 transition-all duration-300 transform hover:from-pink-600 hover:to-red-600 z-10"
          >
            YES
          </button>
          
          <button
            ref={noButtonRef}
            onMouseEnter={handleNoHover}
            onClick={handleNoClick}
            className="px-12 py-6 text-2xl md:text-3xl font-bold text-white bg-gradient-to-r from-gray-400 to-gray-600 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 transform z-10"
          >
            NO
          </button>
        </div>
      </div>
    </div>
  );
}
