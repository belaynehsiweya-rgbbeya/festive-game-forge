import React from 'react';
import { motion } from 'framer-motion';
import { RotateCcw, Home, Trophy } from 'lucide-react';
import ReactConfetti from 'react-confetti';

interface OverlayProps {
  score: { player: number; ai: number };
  onRestart: () => void;
  onMenu: () => void;
}

const Overlay: React.FC<OverlayProps> = ({ score, onRestart, onMenu }) => {
  const isWinner = score.player > score.ai;
  const isDraw = score.player === score.ai;

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      {isWinner && <ReactConfetti width={window.innerWidth} height={window.innerHeight} recycle={false} />}
      
      <motion.div 
        initial={{ y: 50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="bg-stone-900 border-2 border-white/10 p-10 rounded-3xl text-center max-w-sm w-full"
      >
        <Trophy className={`mx-auto mb-4 ${isWinner ? 'text-yellow-400' : 'text-stone-500'}`} size={64} />
        
        <h2 className="text-4xl font-black mb-2">
          {isWinner ? 'እንኳን ደስ አላችሁ!' : isDraw ? 'DRAW!' : 'ጨዋታው አልቋል!'}
        </h2>
        <p className="text-stone-400 mb-8">
          {isWinner ? 'You won the match!' : isDraw ? 'Better luck next time!' : 'The AI beat you this time.'}
        </p>

        <div className="flex justify-center items-center gap-8 mb-10">
          <div className="text-center">
            <p className="text-xs uppercase tracking-widest text-stone-500 mb-1">YOU</p>
            <p className="text-5xl font-black">{score.player}</p>
          </div>
          <div className="text-2xl font-light text-stone-700">-</div>
          <div className="text-center">
            <p className="text-xs uppercase tracking-widest text-stone-500 mb-1">AI</p>
            <p className="text-5xl font-black">{score.ai}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={onRestart}
            className="flex items-center justify-center gap-2 bg-white text-black font-bold py-3 px-4 rounded-xl hover:bg-stone-200 transition-colors"
          >
            <RotateCcw size={18} /> REPLAY
          </button>
          <button
            onClick={onMenu}
            className="flex items-center justify-center gap-2 bg-stone-800 text-white font-bold py-3 px-4 rounded-xl hover:bg-stone-700 transition-colors"
          >
            <Home size={18} /> MENU
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default Overlay;