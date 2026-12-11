import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Flame, Music, Pause, Play, SkipForward, SlidersHorizontal, Upload, Wind } from 'lucide-react';
import { audioEngine } from '../audio/AudioEngine';
import { useSanctuaryStore } from '../store/useSanctuaryStore';

export function SoundPill() {
  const audioPlaying = useSanctuaryStore((s) => s.audioPlaying);
  const trackTitle = useSanctuaryStore((s) => s.trackTitle);
  const trackSub = useSanctuaryStore((s) => s.trackSub);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [bars, setBars] = useState<[number, number, number, number]>([0.16, 0.24, 0.18, 0.28]);
  const [mixerOpen, setMixerOpen] = useState(false);
  const [musicVol, setMusicVol] = useState(0.8);
  const [hearthVol, setHearthVol] = useState(0.75);
  const [windVol, setWindVol] = useState(0.35);

  useEffect(() => {
    let raf = 0;
    const loop = () => {
      if (audioPlaying) setBars(audioEngine.getMetrics().bars);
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
    <div className="fixed bottom-5 right-5 sm:bottom-6 sm:right-7 z-20 flex flex-col items-end gap-2.5">
      {/* Expandable Liquid Glass Soundscape Mixer */}
      <AnimatePresence>
        {mixerOpen && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            transition={{ duration: 0.25 }}
            className="liquid-glass rounded-[26px] w-72 p-4 space-y-3"
          >
            <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-amber-200">
              Atmosphere Mixer
            </div>

            <div className="space-y-2.5 text-xs text-slate-100">
              <div className="flex items-center gap-2.5">
                <Music className="w-3.5 h-3.5 text-amber-200 shrink-0" />
                <span className="w-16">Music</span>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.02}
                  value={musicVol}
                  onChange={(e) => {
                    const v = parseFloat(e.target.value);
                    setMusicVol(v);
                    audioEngine.setMusicVolume(v);
                  }}
                  className="glass-slider flex-1"
                />
              </div>

              <div className="flex items-center gap-2.5">
                <Flame className="w-3.5 h-3.5 text-orange-300 shrink-0" />
                <span className="w-16">Fireplace</span>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.02}
                  value={hearthVol}
                  onChange={(e) => {
                    const v = parseFloat(e.target.value);
                    setHearthVol(v);
                    audioEngine.setHearthUserLevel(v);
                  }}
                  className="glass-slider flex-1"
                />
              </div>

              <div className="flex items-center gap-2.5">
                <Wind className="w-3.5 h-3.5 text-sky-200 shrink-0" />
                <span className="w-16">Snow Wind</span>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.02}
                  value={windVol}
                  onChange={(e) => {
                    const v = parseFloat(e.target.value);
                    setWindVol(v);
                    audioEngine.setWindUserLevel(v);
                  }}
                  className="glass-slider flex-1"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="liquid-pill liquid-gold w-full rounded-xl py-2 text-xs font-semibold text-amber-50 flex items-center justify-center gap-1.5"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Load Your Own Christmas MP3</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Compact Liquid Glass Sound Pill */}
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
          <div className="text-[10px] text-slate-200 truncate">{trackSub}</div>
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
          className="w-7 h-7 rounded-full hover:bg-white/15 flex items-center justify-center text-slate-200 hover:text-white transition"
          title="Next Christmas Carol"
          aria-label="Next track"
        >
          <SkipForward className="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          onClick={() => setMixerOpen((v) => !v)}
          className={`w-7 h-7 rounded-full flex items-center justify-center transition ${
            mixerOpen ? 'bg-amber-300/25 text-amber-100' : 'hover:bg-white/15 text-amber-200'
          }`}
          title="Atmosphere Mixer & Custom MP3"
          aria-label="Toggle atmosphere mixer"
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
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
