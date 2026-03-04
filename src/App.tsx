import React, { useState, useEffect } from 'react';
import GenaGame from './components/GenaGame';
import Menu from './components/Menu';
import Overlay from './components/Overlay';
import { Volume2, VolumeX } from 'lucide-react';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<'menu' | 'playing' | 'gameover'>('menu');
  const [score, setScore] = useState({ player: 0, ai: 0 });
  const [isMuted, setIsMuted] = useState(() => {
    return localStorage.getItem('gena_muted') === 'true';
  });

  useEffect(() => {
    localStorage.setItem('gena_muted', isMuted.toString());
  }, [isMuted]);

  const startGame = () => {
    setScore({ player: 0, ai: 0 });
    setGameState('playing');
  };

  const handleGameOver = (finalScore: { player: number, ai: number }) => {
    setScore(finalScore);
    setGameState('gameover');
  };

  return (
    <div className="relative w-full h-screen bg-stone-900 flex items-center justify-center overflow-hidden font-sans text-white">
      {/* Background Decoration */}
      <div className="absolute inset-0 opacity-10 pointer-events-none">
        <div className="absolute top-0 left-0 w-full h-2 bg-green-600"></div>
        <div className="absolute top-2 left-0 w-full h-2 bg-yellow-400"></div>
        <div className="absolute top-4 left-0 w-full h-2 bg-red-600"></div>
      </div>

      {gameState === 'menu' && (
        <Menu onStart={startGame} />
      )}

      {gameState === 'playing' && (
        <GenaGame 
          isMuted={isMuted} 
          onGameOver={handleGameOver} 
        />
      )}

      {gameState === 'gameover' && (
        <Overlay 
          score={score} 
          onRestart={startGame} 
          onMenu={() => setGameState('menu')}
        />
      )}

      {/* Global Controls */}
      <div className="absolute top-4 right-4 z-50 flex gap-2">
        <button
          onClick={() => setIsMuted(!isMuted)}
          className="p-3 bg-white/10 hover:bg-white/20 backdrop-blur-md rounded-full transition-all border border-white/20"
        >
          {isMuted ? <VolumeX size={24} /> : <Volume2 size={24} />}
        </button>
      </div>
      
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-white/40 text-xs tracking-widest uppercase">
        የገና ጨዋታ - Ethiopian Traditional Game
      </div>
    </div>
  );
};

export default App;