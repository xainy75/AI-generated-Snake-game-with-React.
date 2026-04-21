/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { motion } from 'motion/react';
import SnakeGame from './components/SnakeGame';
import MusicPlayer from './components/MusicPlayer';
import { Share2, Settings, Terminal, Activity } from 'lucide-react';

const TRACKS = [
  {
    id: 1,
    title: "Neon Horizons",
    artist: "AI-Synth Architect",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    color: "var(--color-neon-cyan)"
  },
  {
    id: 2,
    title: "Cyber Pulse",
    artist: "Machine Mindset",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    color: "var(--color-neon-pink)"
  },
  {
    id: 3,
    title: "Digital Dreams",
    artist: "Lofi-Core Engine",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
    color: "var(--color-neon-green)"
  }
];

export default function App() {
  const [currentScore, setCurrentScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const handleScoreUpdate = (score: number) => {
    setCurrentScore(score);
    if (score > highScore) setHighScore(score);
  };

  return (
    <div className="min-h-screen bg-void flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background Static Noise Layer */}
      <div className="static-noise absolute inset-0 z-0" />
      
      <div className="w-[1024px] h-[768px] grid grid-cols-[280px_1fr] grid-rows-[100px_1fr_140px] gap-6 relative z-10 p-6 border-4 border-glitch-cyan shadow-[10px_10px_0_#ff00ff]">
        
        {/* Header */}
        <header className="col-span-2 border-b-4 border-glitch-cyan flex items-center justify-between px-10 bg-void">
          <div className="flex items-center gap-6">
            <div className="w-12 h-12 bg-glitch-magenta flex items-center justify-center animate-pulse">
               <Terminal size={28} className="text-white" />
            </div>
            <h1 className="text-5xl font-black tracking-tighter uppercase glitch-text italic">
              VOID<span className="text-glitch-magenta ml-2">ERR</span>::2077
            </h1>
          </div>
          
          <div className="flex gap-16 font-sans text-3xl">
            <div className="flex flex-col items-end">
              <span className="text-sm opacity-50 uppercase tracking-widest text-glitch-cyan">_LV_SCR</span>
              <span className="text-white glitch-text">
                {currentScore.toString().padStart(6, '0')}
              </span>
            </div>
            <div className="flex flex-col items-end">
              <span className="text-sm opacity-50 uppercase tracking-widest text-glitch-magenta">_HI_SCR</span>
              <span className="text-glitch-magenta group-hover:glitch-text">
                {highScore.toString().padStart(6, '0')}
              </span>
            </div>
          </div>
        </header>

        {/* Sidebar */}
        <aside className="border-r-4 border-glitch-cyan p-6 flex flex-col bg-void overflow-hidden">
          <h2 className="text-xl font-bold uppercase tracking-tighter mb-8 text-glitch-magenta glitch-text italic">_STREAM_INDEX</h2>
          <div className="flex-1 space-y-4 overflow-y-auto pr-2">
            {TRACKS.map((track, index) => (
              <div 
                key={track.id}
                onClick={() => {
                  setCurrentTrackIndex(index);
                  setIsPlaying(true);
                }}
                className={`group flex items-center p-4 border-2 cursor-pointer transition-all ${
                  currentTrackIndex === index 
                    ? "bg-glitch-cyan text-void border-glitch-magenta translate-x-2" 
                    : "hover:bg-white/10 bg-transparent border-white/20"
                }`}
              >
                <div className="flex-1 min-w-0">
                  <div className="text-2xl font-black truncate uppercase leading-none mb-1">{track.title}</div>
                  <div className="text-xs opacity-50 uppercase tracking-widest leading-none font-mono">_SRC:{track.artist}</div>
                </div>
                {currentTrackIndex === index && isPlaying && (
                    <Activity size={24} className="animate-bounce" />
                )}
              </div>
            ))}
          </div>
          
          <div className="mt-8 p-4 border-2 border-glitch-red bg-void">
            <div className="text-xs uppercase font-black text-glitch-red mb-2 tracking-widest animate-pulse">!!_OVERLOAD_DETECTED_!!</div>
            <div className="text-sm opacity-70 leading-tight font-mono text-white/50 lowercase">
              sync_lost: {currentScore}ms<br/>
              entropy_level: high<br/>
              connection: unstable
            </div>
          </div>
        </aside>

        {/* Game Area */}
        <main className="flex items-center justify-center p-6 bg-void relative">
          <div className="absolute inset-0 static-noise opacity-10 pointer-events-none" />
          <SnakeGame onScoreUpdate={handleScoreUpdate} />
        </main>

        {/* Footer */}
        <footer className="col-span-2 border-t-4 border-glitch-cyan bg-void p-6">
          <MusicPlayer 
            tracks={TRACKS}
            currentIndex={currentTrackIndex}
            setCurrentIndex={setCurrentTrackIndex}
            isPlaying={isPlaying}
            setIsPlaying={setIsPlaying}
          />
        </footer>
      </div>
      
      {/* CRT Scanline Layer */}
      <div className="fixed inset-0 crt-lines z-[100] opacity-30" />
      <div className="fixed inset-0 pointer-events-none bg-void opacity-[0.02] mix-blend-overlay z-[101]" />
    </div>
  );
}
