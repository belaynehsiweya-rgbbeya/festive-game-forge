import React, { useEffect, useRef } from 'react';
import Phaser from 'phaser';
import { MainScene } from '../scenes/MainScene';

interface GenaGameProps {
  isMuted: boolean;
  onGameOver: (score: { player: number; ai: number }) => void;
}

const GenaGame: React.FC<GenaGameProps> = ({ isMuted, onGameOver }) => {
  const gameContainerRef = useRef<HTMLDivElement>(null);
  const gameRef = useRef<Phaser.Game | null>(null);

  useEffect(() => {
    if (!gameContainerRef.current) return;

    const config: Phaser.Types.Core.GameConfig = {
      type: Phaser.AUTO,
      parent: gameContainerRef.current,
      width: 800,
      height: 600,
      physics: {
        default: 'arcade',
        arcade: {
          gravity: { x: 0, y: 0 },
          debug: false,
        },
      },
      scene: [MainScene],
      scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
      },
      backgroundColor: '#2d5a27', // Grass green
    };

    const game = new Phaser.Game(config);
    gameRef.current = game;

    // Pass event handlers
    game.events.on('gameOver', (score: { player: number; ai: number }) => {
      onGameOver(score);
    });

    return () => {
      game.destroy(true);
      gameRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (gameRef.current) {
      gameRef.current.events.emit('updateMute', isMuted);
    }
  }, [isMuted]);

  return (
    <div className="w-full h-full flex items-center justify-center bg-stone-900">
      <div ref={gameContainerRef} className="rounded-lg overflow-hidden shadow-2xl border-4 border-white/10" />
    </div>
  );
};

export default GenaGame;