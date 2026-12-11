import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play, SkipForward, Upload } from 'lucide-react';
import { audioEngine } from '../audio/AudioEngine';
import { useSanctuaryStore } from '../store/useSanctuaryStore';

export function SoundPill() {
  const audioPlaying = useSanctuaryStore((s) => s.audioPlaying);
  const trackTitle = useSanctuaryStore((s) => s.trackTitle);
  const trackSub = useSanctuaryStore((s) => s.trackSub);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [bars, setBars] = useState<[number, number, number, number]>([0.16, 0.24, 0.18, 0.28]);

  useEffect(() => {
    let raf = 0;
    const loop = () => {
      if (audioPlaying) {
        setBars(audioEngine.getMetrics().bars);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [audioPlaying]);

  const handleFilePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) audioEngine.loadUserAudioFile(file);
  };

  return (
    <div className="fixed bottom-5 right-5 sm:bottom-6 sm:right-7 z-20">
      <div className="liquid-pill rounded-full pl-2 pr-2.5 py-1.5 flex items-center gap-2.5">
        <button
          type="button"
          onClick={() => audioEngine.togglePlay()}
          className="w-8 h-8 rounded-full bg-amber-200/20 hover:bg-amber-200/30 border border-amber-200/45 flex items-center justify-center text-amber-100 transition"
          aria-label={audioPlaying ? 'Pause music' : 'Play music'}
        >
          {audioPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
        </button>

        <div className="max-w-[136px] sm:max-w-[180px]">
          <div className="text-xs font-semibold text-white truncate">{trackTitle}</div>
          <div className="text-[10px] text-slate-300 truncate">{trackSub}</div>
        </div>

        <div className="flex items-end gap-[2.5px] h-4 px-0.5" aria-hidden="true">
          {bars.map((val, i) => (
            <span
              key={i}
              className="w-[2.5px] rounded-full bg-gradient-to-b from-amber-100 to-amber-400 transition-all duration-75"
              style={{ height: `${Math.round((audioPlaying ? val : 0.15) * 14) + 3}px` }}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={() => audioEngine.nextTrack()}
          className="w-7 h-7 rounded-full hover:bg-white/10 flex items-center justify-center text-slate-200 hover:text-white transition"
          title="Next Christmas Carol"
          aria-label="Next track"
        >
          <SkipForward className="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="w-7 h-7 rounded-full hover:bg-white/10 flex items-center justify-center text-amber-200 hover:text-amber-100 transition"
          title="Load your own Christmas MP3"
          aria-label="Load custom MP3"
        >
          <Upload className="w-3.5 h-3.5" />
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept="audio/*"
          onChange={handleFilePick}
          className="hidden"
        />
      </div>
    </div>
  );
}
