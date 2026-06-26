import { createContext, useContext, useState, useEffect, useRef, ReactNode } from 'react';

export interface Episode {
  id: string;
  number: number;
  title: string;
  duration: string; // "24:15"
  durationSeconds: number;
}

interface PlayerState {
  episode: Episode | null;
  isPlaying: boolean;
  progress: number; // 0-100
  speed: 1 | 1.5 | 2;
  play: (ep: Episode) => void;
  pause: () => void;
  resume: () => void;
  setSpeed: (s: 1 | 1.5 | 2) => void;
  close: () => void;
}

const PlayerContext = createContext<PlayerState | null>(null);

export function PlayerProvider({ children }: { children: ReactNode }) {
  const [episode, setEpisode] = useState<Episode | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [speed, setSpeedState] = useState<1 | 1.5 | 2>(1);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Simulate progress tick
  useEffect(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    if (isPlaying && episode) {
      const totalMs = episode.durationSeconds * 1000;
      const tickMs = 500;
      const incrementPerTick = (tickMs / totalMs) * 100 * speed;
      intervalRef.current = setInterval(() => {
        setProgress((p) => {
          if (p >= 100) {
            clearInterval(intervalRef.current!);
            setIsPlaying(false);
            return 100;
          }
          return Math.min(p + incrementPerTick, 100);
        });
      }, tickMs);
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [isPlaying, episode, speed]);

  function play(ep: Episode) {
    setEpisode(ep);
    setProgress(0);
    setIsPlaying(true);
  }

  function pause() { setIsPlaying(false); }
  function resume() { if (episode) setIsPlaying(true); }
  function setSpeed(s: 1 | 1.5 | 2) { setSpeedState(s); }
  function close() {
    setIsPlaying(false);
    setEpisode(null);
    setProgress(0);
  }

  return (
    <PlayerContext.Provider value={{ episode, isPlaying, progress, speed, play, pause, resume, setSpeed, close }}>
      {children}
    </PlayerContext.Provider>
  );
}

export function usePlayer() {
  const ctx = useContext(PlayerContext);
  if (!ctx) throw new Error('usePlayer must be used within PlayerProvider');
  return ctx;
}
