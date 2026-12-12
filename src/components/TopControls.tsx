import { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Camera,
  CloudSnow,
  Compass,
  Film,
  Flame,
  Music,
  Pause,
  Play,
  Share2,
  SkipForward,
  SlidersHorizontal,
  Sparkles,
  Upload,
  Wind
} from 'lucide-react';
import { useValleyStore } from '../store/useValleyStore';
import { audioEngine } from '../audio/AudioEngine';

export function TopControls() {
  const freeRoam = useValleyStore((s) => s.freeRoam);
  const setFreeRoam = useValleyStore((s) => s.setFreeRoam);
  const discoveredIds = useValleyStore((s) => s.discoveredIds);
  const setComposerOpen = useValleyStore((s) => s.setComposerOpen);
  const journalOpen = useValleyStore((s) => s.journalOpen);
  const setJournalOpen = useValleyStore((s) => s.setJournalOpen);
  const atmosphereOpen = useValleyStore((s) => s.atmosphereOpen);
  const setAtmosphereOpen = useValleyStore((s) => s.setAtmosphereOpen);
  const shareOpen = useValleyStore((s) => s.shareOpen);
  const setShareOpen = useValleyStore((s) => s.setShareOpen);
  const setPhotoMode = useValleyStore((s) => s.setPhotoMode);

  const [playing, setPlaying] = useState(false);
  const [title, setTitle] = useState('Silent Night');
  const [artist, setArtist] = useState('Choral Sanctuary');
  const [mixerOpen, setMixerOpen] = useState(false);
  const [musicVol, setMusicVol] = useState(78);
  const [hearthVol, setHearthVol] = useState(45);
  const [windVol, setWindVol] = useState(32);
  const [bars, setBars] = useState<[number, number, number, number]>([0.2, 0.3, 0.25, 0.18]);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    audioEngine.setListener((p, t, a) => {
      setPlaying(p);
      setTitle(t);
      setArtist(a);
    });
    const id = window.setInterval(() => {
      setBars(audioEngine.getMetrics().bars);
    }, 110);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="fixed top-3 right-3 left-3 sm:left-auto sm:top-4 sm:right-4 z-30 flex flex-col items-end gap-2.5" style={{ paddingTop: "env(safe-area-inset-top)" }}>
      <div className="flex items-center gap-2 flex-wrap justify-end">
        {/* Toggle between Scroll Cinema Edit and Free Roam */}
        <button
          onClick={() => setFreeRoam(!freeRoam)}
          title={freeRoam ? 'Return to Scroll Cinema Edit' : 'Detach camera to explore freely'}
          className={`liquid-pill rounded-full px-3 py-2 text-xs font-medium flex items-center gap-1.5 cursor-pointer ${
            freeRoam ? 'text-[#ffe6a8] border-[#ffd684]/45' : 'text-[#d9e7f8]'
          }`}
        >
          {freeRoam ? <Film className="w-3.5 h-3.5" /> : <Compass className="w-3.5 h-3.5 text-[#9fd4ff]" />}
          <span className="hidden sm:inline">{freeRoam ? 'Scroll Edit' : 'Free Roam'}</span>
        </button>

        <button
          onClick={() => setComposerOpen(true)}
          className="liquid-warm rounded-full px-3.5 py-2 text-xs font-medium text-[#fff6e0] flex items-center gap-1.5 hover:scale-[1.03] transition-transform cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5 text-[#ffd985]" />
          <span className="hidden xs:inline sm:inline">Release Wish</span><span className="sm:hidden">Wish</span>
        </button>

        <button
          onClick={() => {
            setMixerOpen(false);
            setAtmosphereOpen(!atmosphereOpen);
          }}
          title="Sky, Snow & Aurora Atmosphere"
          className={`liquid-pill rounded-full px-3 py-2 text-xs font-medium flex items-center gap-1.5 cursor-pointer ${
            atmosphereOpen ? 'text-white border-white/40' : 'text-[#d9e7f8]'
          }`}
        >
          <CloudSnow className="w-3.5 h-3.5 text-[#9fd4ff]" />
          <span className="hidden md:inline">Atmosphere</span>
        </button>

        <button
          onClick={() => {
            setMixerOpen(false);
            setJournalOpen(!journalOpen);
          }}
          title="Collected Keepsakes & Letters"
          className={`liquid-pill rounded-full px-3 py-2 text-xs font-medium flex items-center gap-1.5 cursor-pointer ${
            journalOpen ? 'text-white border-white/40' : 'text-[#d9e7f8]'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5 text-[#ffd985]" />
          <span>{discoveredIds.length}/16</span>
        </button>

        <button
          onClick={() => {
            setMixerOpen(false);
            audioEngine.playChime(3);
            setShareOpen(!shareOpen);
          }}
          title="Capture Postcard PNG & Personalize Link"
          className={`liquid-pill rounded-full p-2 cursor-pointer ${
            shareOpen ? 'text-[#ffd985] border-[#ffd684]/45' : 'text-[#d9e7f8] hover:text-white'
          }`}
        >
          <Share2 className="w-3.5 h-3.5" />
        </button>

        <button
          onClick={() => setPhotoMode(true)}
          title="Hide HUD for clean view (Press H)"
          className="liquid-pill rounded-full p-2 text-[#d9e7f8] hover:text-white cursor-pointer"
        >
          <Camera className="w-3.5 h-3.5" />
        </button>

        {/* Sound & Equalizer Pill */}
        <div className="liquid-pill rounded-full pl-1.5 pr-2 py-1 flex items-center gap-2">
          <button
            onClick={() => audioEngine.togglePlay()}
            className="w-7 h-7 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white transition-colors cursor-pointer"
            title={playing ? 'Pause music' : 'Play music'}
          >
            {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 ml-0.5" />}
          </button>

          <div className="hidden lg:flex flex-col leading-tight max-w-[125px] pr-1">
            <span className="text-[11px] font-medium text-white truncate">{title}</span>
            <span className="text-[10px] text-[#b4cae6]/80 truncate">{artist}</span>
          </div>

          <div className="flex items-end gap-[2px] h-3.5 px-0.5">
            {bars.map((b, i) => (
              <span
                key={i}
                className="w-[2.5px] rounded-full bg-[#ffd684] transition-all duration-100"
                style={{ height: `${Math.max(22, Math.min(100, b * 100))}%` }}
              />
            ))}
          </div>

          <button
            onClick={() => audioEngine.nextTrack()}
            title="Next Christmas track"
            className="p-1 text-[#c9ddf5]/85 hover:text-white cursor-pointer"
          >
            <SkipForward className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={() => {
              setAtmosphereOpen(false);
              setMixerOpen((v) => !v);
            }}
            title="Audio Mixer & Custom MP3"
            className={`p-1 rounded-full cursor-pointer ${
              mixerOpen ? 'text-[#ffd684]' : 'text-[#c9ddf5]/85 hover:text-white'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Expandable Sound Mixer Popover */}
      {mixerOpen && (
        <div className="liquid-glass rounded-3xl p-4 w-72 text-xs">
          <div className="flex items-center justify-between mb-3">
            <span className="font-medium text-white">Soundscape Mixer</span>
            <button
              onClick={() => fileRef.current?.click()}
              className="px-2.5 py-1 rounded-full bg-white/12 hover:bg-white/20 text-[#ffe4a8] flex items-center gap-1 transition-colors cursor-pointer"
            >
              <Upload className="w-3 h-3" />
              <span>Load MP3</span>
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="audio/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) audioEngine.loadCustomFile(file);
              }}
            />
          </div>

          <div className="space-y-3">
            <label className="block">
              <div className="flex items-center justify-between text-[#cfe0f5]/90 mb-1">
                <span className="flex items-center gap-1.5">
                  <Music className="w-3.5 h-3.5 text-[#ffd684]" /> Music
                </span>
                <span>{musicVol}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={musicVol}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  setMusicVol(v);
                  audioEngine.setMusicVolume(v / 100);
                }}
                className="w-full glass-slider"
              />
            </label>

            <label className="block">
              <div className="flex items-center justify-between text-[#cfe0f5]/90 mb-1">
                <span className="flex items-center gap-1.5">
                  <Flame className="w-3.5 h-3.5 text-[#ff9f4d]" /> Fireplace Crackle
                </span>
                <span>{hearthVol}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={hearthVol}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  setHearthVol(v);
                  audioEngine.setHearthVolume(v / 100);
                }}
                className="w-full glass-slider"
              />
            </label>

            <label className="block">
              <div className="flex items-center justify-between text-[#cfe0f5]/90 mb-1">
                <span className="flex items-center gap-1.5">
                  <Wind className="w-3.5 h-3.5 text-[#8ccfff]" /> Alpine Wind
                </span>
                <span>{windVol}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={windVol}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  setWindVol(v);
                  audioEngine.setWindVolume(v / 100);
                }}
                className="w-full glass-slider"
              />
            </label>
          </div>
        </div>
      )}
    </div>
  );
}
