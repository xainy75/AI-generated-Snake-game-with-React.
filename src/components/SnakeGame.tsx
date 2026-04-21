import { useEffect, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy, Play, RotateCcw } from 'lucide-react';

const GRID_SIZE = 20;
const INITIAL_SNAKE = [
  { x: 10, y: 10 },
  { x: 10, y: 11 },
  { x: 10, y: 12 },
];
const INITIAL_DIRECTION = { x: 0, y: -1 };

export default function SnakeGame({ onScoreUpdate }: { onScoreUpdate: (score: number) => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [snake, setSnake] = useState(INITIAL_SNAKE);
  const [food, setFood] = useState({ x: 5, y: 5 });
  const [direction, setDirection] = useState(INITIAL_DIRECTION);
  const [isGameOver, setIsGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(true);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);

  const moveSnake = useCallback(() => {
    if (isPaused || isGameOver) return;

    const newSnake = [...snake];
    const head = { x: newSnake[0].x + direction.x, y: newSnake[0].y + direction.y };

    // Collision check
    if (
      head.x < 0 || head.x >= GRID_SIZE ||
      head.y < 0 || head.y >= GRID_SIZE ||
      newSnake.some(segment => segment.x === head.x && segment.y === head.y)
    ) {
      setIsGameOver(true);
      if (score > highScore) setHighScore(score);
      return;
    }

    newSnake.unshift(head);

    // Food check
    if (head.x === food.x && head.y === food.y) {
      const newScore = score + 10;
      setScore(newScore);
      onScoreUpdate(newScore);
      spawnFood(newSnake);
    } else {
      newSnake.pop();
    }

    setSnake(newSnake);
  }, [snake, direction, food, isPaused, isGameOver, score, highScore, onScoreUpdate]);

  const spawnFood = (currentSnake: {x: number, y: number}[]) => {
    let newFood;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      if (!currentSnake.some(segment => segment.x === newFood.x && segment.y === newFood.y)) {
        break;
      }
    }
    setFood(newFood);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowUp':
          if (direction.y === 0) setDirection({ x: 0, y: -1 });
          break;
        case 'ArrowDown':
          if (direction.y === 0) setDirection({ x: 0, y: 1 });
          break;
        case 'ArrowLeft':
          if (direction.x === 0) setDirection({ x: -1, y: 0 });
          break;
        case 'ArrowRight':
          if (direction.x === 0) setDirection({ x: 1, y: 0 });
          break;
        case ' ': // Space to pause
          setIsPaused(prev => !prev);
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [direction]);

  useEffect(() => {
    const gameLoop = setInterval(moveSnake, 150);
    return () => clearInterval(gameLoop);
  }, [moveSnake]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const scale = canvas.width / GRID_SIZE;

    // Clear
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw Static (Flashy)
    if (Math.random() > 0.95) {
      ctx.fillStyle = Math.random() > 0.5 ? '#ff00ff' : '#00ffff';
      ctx.globalAlpha = 0.1;
      ctx.fillRect(0, Math.random() * canvas.height, canvas.width, 2);
      ctx.globalAlpha = 1.0;
    }

    // Draw Snake
    snake.forEach((segment, index) => {
      ctx.fillStyle = index === 0 ? '#00ffff' : '#ff00ff';
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 2;
      
      const x = segment.x * scale;
      const y = segment.y * scale;
      const size = scale;

      ctx.fillRect(x, y, size, size);
      ctx.strokeRect(x, y, size, size);

      // Raw eyes for head
      if (index === 0) {
        ctx.fillStyle = '#000';
        ctx.fillRect(x + size * 0.2, y + size * 0.2, size * 0.2, size * 0.2);
        ctx.fillRect(x + size * 0.6, y + size * 0.2, size * 0.2, size * 0.2);
      }
    });

    // Draw Food (Pixelated Star)
    ctx.fillStyle = '#ff0000';
    const fx = food.x * scale;
    const fy = food.y * scale;
    ctx.fillRect(fx + scale/4, fy, scale/2, scale);
    ctx.fillRect(fx, fy + scale/4, scale, scale/2);

  }, [snake, food]);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    setScore(0);
    onScoreUpdate(0);
    setIsGameOver(false);
    setIsPaused(false);
    spawnFood(INITIAL_SNAKE);
  };

  return (
    <div className="flex flex-col items-center screen-tear">
      <div className="relative group">
        <canvas
          ref={canvasRef}
          width={500}
          height={500}
          className="border-4 border-glitch-cyan bg-void cursor-none shadow-[5px_5px_0_#ff00ff]"
        />

        <AnimatePresence>
          {(isPaused || isGameOver) && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-void/90 flex items-center justify-center z-20"
            >
              <div className="text-center p-12 border-4 border-glitch-magenta bg-void shadow-[8px_8px_0_#00ffff]">
                {isGameOver ? (
                  <motion.div
                    initial={{ scale: 0.8 }}
                    animate={{ scale: 1 }}
                  >
                    <h2 className="text-6xl font-black text-glitch-red glitch-text mb-4 uppercase italic">CORE_DUMP</h2>
                    <p className="text-glitch-cyan mb-8 font-mono text-xl uppercase tracking-widest">
                        FATAL_ERROR: CONTACT_VOID
                    </p>
                    <button
                      onClick={resetGame}
                      className="px-10 py-5 bg-glitch-cyan text-void font-black uppercase text-2xl hover:bg-glitch-magenta hover:text-white transition-all transform hover:-translate-y-1 active:translate-y-1 shadow-[4px_4px_0_#ff00ff] hover:shadow-[6px_6px_0_#ff0000]"
                    >
                      INITIALIZE_REBOOT
                    </button>
                  </motion.div>
                ) : (
                  <motion.div
                    initial={{ scale: 0.8 }}
                    animate={{ scale: 1 }}
                  >
                    <h2 className="text-6xl font-black text-glitch-cyan glitch-text mb-4 uppercase italic">VOID_STANDBY</h2>
                    <p className="text-glitch-magenta mb-8 font-mono text-xl uppercase tracking-widest">
                        AWAITING_INPUT_STREAM
                    </p>
                    <button
                      onClick={() => setIsPaused(false)}
                      className="px-10 py-5 bg-glitch-magenta text-white font-black uppercase text-2xl hover:bg-glitch-cyan hover:text-void transition-all transform hover:-translate-y-1 active:translate-y-1 shadow-[4px_4px_0_#00ffff] hover:shadow-[6px_6px_0_#ff0000]"
                    >
                      EXECUTE_PROCESS
                    </button>
                  </motion.div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="flex gap-8 text-xl font-mono text-glitch-cyan/50 mt-6 uppercase tracking-widest">
        <span className="animate-pulse">_MOVE:ARROW_KEYS</span>
        <span className="animate-pulse">_INTERRUPT:SPACE</span>
      </div>
    </div>
  );
}
