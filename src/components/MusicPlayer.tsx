import { useRef, useEffect, ChangeEvent, useState } from 'react';
import { Play, Pause, SkipForward, SkipBack, Music2 } from 'lucide-react';

interface Track {
  id: number;
  title: string;
  artist: string;
  url: string;
  color: string;
}

interface MusicPlayerProps {
  tracks: Track[];
  currentIndex: number;
  setCurrentIndex: (index: number) => void;
  isPlaying: boolean;
  setIsPlaying: (val: boolean) => void;
}

export default function MusicPlayer({ tracks, currentIndex, setCurrentIndex, isPlaying, setIsPlaying }: MusicPlayerProps) {
  const [progress, setProgress] = useState(0);
  const audioRef = useRef<HTMLAudioElement>(null);
  const currentTrack = tracks[currentIndex];

  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(() => setIsPlaying(false));
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, currentIndex, setIsPlaying]);

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const p = (audioRef.current.currentTime / audioRef.current.duration) * 100;
      setProgress(p || 0);
    }
  };

  const handleNext = () => {
    setCurrentIndex((currentIndex + 1) % tracks.length);
    setIsPlaying(true);
  };

  const handlePrev = () => {
    setCurrentIndex((currentIndex - 1 + tracks.length) % tracks.length);
    setIsPlaying(true);
  };

  const handleSeek = (e: ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    if (audioRef.current) {
      audioRef.current.currentTime = (val / 100) * audioRef.current.duration;
      setProgress(val);
    }
  };

  const formatTime = (time: number) => {
    if (isNaN(time)) return "00:00";
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="w-full flex items-center gap-12 border-4 border-glitch-magenta p-6 bg-void shadow-[-6px_6px_0_#00ffff]">
      <audio
        ref={audioRef}
        src={currentTrack.url}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleNext}
      />

      {/* Controls */}
      <div className="flex items-center gap-6">
        <button 
          onClick={handlePrev}
          className="text-glitch-cyan hover:text-glitch-magenta transition-colors"
        >
          <SkipBack size={32} className="fill-current" />
        </button>
        <button 
          onClick={() => setIsPlaying(!isPlaying)}
          className="w-16 h-16 flex items-center justify-center border-4 border-glitch-cyan bg-void text-glitch-cyan hover:bg-glitch-magenta hover:text-white transition-all shadow-[4px_4px_0_#ff00ff] active:translate-x-1 active:translate-y-1"
        >
          {isPlaying ? <Pause size={32} className="fill-current" /> : <Play size={32} className="fill-current ml-1" />}
        </button>
        <button 
          onClick={handleNext}
          className="text-glitch-cyan hover:text-glitch-magenta transition-colors"
        >
          <SkipForward size={32} className="fill-current" />
        </button>
      </div>

      {/* Progress */}
      <div className="flex-1 flex flex-col gap-4">
        <div className="flex justify-between text-2xl font-sans uppercase italic tracking-tighter">
            <div className="flex items-center gap-3">
                <span className="text-glitch-magenta animate-pulse tracking-widest">SIGNAL_IN:</span>
                <span className="text-white">
                    {formatTime(audioRef.current?.currentTime || 0)}
                </span>
            </div>
            <div className="truncate text-glitch-cyan glitch-text max-w-[300px]">
                {currentTrack.title} :: {currentTrack.artist}
            </div>
            <span className="opacity-40">{formatTime(audioRef.current?.duration || 0)}</span>
        </div>
        <div className="relative h-6 bg-void border-2 border-white/20 overflow-hidden">
          <input
            type="range"
            min="0"
            max="100"
            step="0.1"
            value={progress}
            onChange={handleSeek}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
          />
          <div 
            className="absolute top-0 left-0 h-full bg-glitch-magenta shadow-[inset_0_0_10px_#000]"
            style={{ width: `${progress}%` }}
          />
          <div className="static-noise absolute inset-0 pointer-events-none" />
        </div>
      </div>

      {/* Info / Metadata */}
      <div className="hidden xl:flex flex-col gap-2 w-56 font-mono text-sm border-l-2 border-white/10 pl-6">
           <div className="text-glitch-cyan animate-pulse">_NEURAL_BITRATE:LOW</div>
           <div className="text-glitch-magenta">_ENCRYPTION:NULL</div>
           <div className="text-white/30 truncate">_REF:0x7F4A9B2</div>
      </div>
    </div>
  );
}
