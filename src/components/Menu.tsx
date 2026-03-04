import React from 'react';
import { motion } from 'framer-motion';
import { Play, BookOpen } from 'lucide-react';

interface MenuProps {
  onStart: () => void;
}

const Menu: React.FC<MenuProps> = ({ onStart }) => {
  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="z-10 bg-black/60 backdrop-blur-xl p-12 rounded-3xl border-2 border-yellow-400/30 text-center max-w-md w-full shadow-[0_0_50px_rgba(0,0,0,0.5)]"
    >
      <div className="mb-8">
        <h1 className="text-6xl font-black mb-2 tracking-tighter text-transparent bg-clip-text bg-gradient-to-b from-yellow-300 via-yellow-500 to-yellow-700">
          የገና ጨዋታ
        </h1>
        <p className="text-yellow-100/60 font-medium text-lg italic">
          Gena Chewata: Ethiopian Hockey
        </p>
      </div>

      <div className="space-y-4">
        <button
          onClick={onStart}
          className="w-full flex items-center justify-center gap-3 bg-yellow-500 hover:bg-yellow-400 text-black font-black py-4 rounded-xl transition-all transform hover:scale-105 active:scale-95 shadow-lg shadow-yellow-500/20"
        >
          <Play fill="black" /> START GAME
        </button>

        <div className="p-6 bg-white/5 rounded-2xl border border-white/10 text-left">
          <h3 className="flex items-center gap-2 font-bold mb-3 text-yellow-500">
            <BookOpen size={18} /> HOW TO PLAY
          </h3>
          <ul className="text-sm text-stone-300 space-y-2 leading-relaxed">
            <li className="flex gap-2">
              <span className="text-yellow-500 font-bold">•</span>
              Use Arrow Keys or WASD to move your player.
            </li>
            <li className="flex gap-2">
              <span className="text-yellow-500 font-bold">•</span>
              Hit the ball (Enkur) into the right goal to score.
            </li>
            <li className="flex gap-2">
              <span className="text-yellow-500 font-bold">•</span>
              Defend your goal (left) from the AI opponent.
            </li>
            <li className="flex gap-2">
              <span className="text-yellow-500 font-bold">•</span>
              Match lasts 60 seconds.
            </li>
          </ul>
        </div>
      </div>

      <div className="mt-8 flex justify-center gap-2">
        <div className="w-3 h-3 rounded-full bg-green-600 shadow-glow" />
        <div className="w-3 h-3 rounded-full bg-yellow-400 shadow-glow" />
        <div className="w-3 h-3 rounded-full bg-red-600 shadow-glow" />
      </div>
    </motion.div>
  );
};

export default Menu;