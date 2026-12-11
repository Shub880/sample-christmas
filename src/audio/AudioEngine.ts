export interface AudioMetrics {
  bass: number;
  mid: number;
  treble: number;
  bars: [number, number, number, number];
}

interface TrackItem {
  title: string;
  artist: string;
  localFirst?: string;
  localTitle?: string;
  localArtist?: string;
  url: string;
}

const PLAYLIST: TrackItem[] = [
  {
    title: 'Silent Night',
    artist: 'Choral Sanctuary',
    localFirst: './music/christmas-1.mp3',
    localTitle: 'Snowman',
    localArtist: 'Sia',
    url: 'https://upload.wikimedia.org/wikipedia/commons/transcoded/a/a0/Silent_Night_%28choral%29.ogg/Silent_Night_%28choral%29.ogg.mp3'
  },
  {
    title: 'We Wish You a Merry Christmas',
    artist: 'Holiday Orchestra',
    localFirst: './music/christmas-2.mp3',
    url: 'https://upload.wikimedia.org/wikipedia/commons/transcoded/b/b7/We_Wish_you_a_Merry_Christmas_%28Kevin_MacLeod_%29_%28ISRC_USUAN1100369%29.oga/We_Wish_you_a_Merry_Christmas_%28Kevin_MacLeod_%29_%28ISRC_USUAN1100369%29.oga.mp3'
  },
  {
    title: 'Deck the Halls',
    artist: 'Concert Band & Choir',
    url: 'https://upload.wikimedia.org/wikipedia/commons/transcoded/5/53/Deck_the_Halls_%28USAFB_Concert_Band%29.ogg/Deck_the_Halls_%28USAFB_Concert_Band%29.ogg.mp3'
  },
  {
    title: 'Jingle Bells (Calm)',
    artist: 'Celesta & Strings',
    url: 'https://upload.wikimedia.org/wikipedia/commons/8/8a/Jingle_Bells_%28Calm%29_%28ISRC_USUAN1100188%29.mp3'
  }
];

class WintervaleAudioEngine {
  private ctx: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private freqData: Parameters<AnalyserNode['getByteFrequencyData']>[0] | null = null;
  private masterGain: GainNode | null = null;
  private audioEl: HTMLAudioElement | null = null;
  private mediaSrc: MediaElementAudioSourceNode | null = null;

  private hearthGain: GainNode | null = null;
  private windGain: GainNode | null = null;
  private ambienceStarted = false;

  private musicVol = 0.78;
  private hearthVol = 0.45;
  private windVol = 0.32;

  private isPlaying = false;
  private trackIdx = 0;
  private customTitle: string | null = null;
  private customUrl: string | null = null;
  private activeTitle: string | null = null;
  private activeArtist: string | null = null;
  private activeIsCustom = false;
  private chimeIdx = 0;
  private scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];
  private onMeta: ((playing: boolean, title: string, artist: string, isCustom: boolean) => void) | null = null;

  setListener(fn: (playing: boolean, title: string, artist: string, isCustom: boolean) => void) {
    this.onMeta = fn;
    if (this.activeTitle || this.customTitle) {
      this.emit();
    }
  }

  private ensureContext() {
    if (!this.ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AC();
      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 128;
      this.analyser.smoothingTimeConstant = 0.84;
      this.freqData = new Uint8Array(new ArrayBuffer(this.analyser.frequencyBinCount));

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.musicVol;
      this.masterGain.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);

      this.initAmbience();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  private initAmbience() {
    if (!this.ctx || this.ambienceStarted) return;
    this.ambienceStarted = true;

    // 1. Warm fireplace crackle
    const len = this.ctx.sampleRate * 2;
    const fBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const fData = fBuf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      fData[i] = (last + 0.02 * w) / 1.02;
      last = fData[i];
      fData[i] *= 2.1;
      if (Math.random() < 0.00055) fData[i] += (Math.random() - 0.5) * 0.9;
    }
    const fSrc = this.ctx.createBufferSource();
    fSrc.buffer = fBuf;
    fSrc.loop = true;
    const fFilter = this.ctx.createBiquadFilter();
    fFilter.type = 'lowpass';
    fFilter.frequency.value = 460;
    this.hearthGain = this.ctx.createGain();
    this.hearthGain.gain.value = this.hearthVol * 0.16;
    fSrc.connect(fFilter);
    fFilter.connect(this.hearthGain);
    this.hearthGain.connect(this.ctx.destination);
    fSrc.start();

    // 2. Soft alpine winter wind
    const wBuf = this.ctx.createBuffer(1, this.ctx.sampleRate * 3, this.ctx.sampleRate);
    const wData = wBuf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < wData.length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.95 * b2 + white * 0.048;
      wData[i] = (b0 + b1 + b2) * 0.35;
    }
    const wSrc = this.ctx.createBufferSource();
    wSrc.buffer = wBuf;
    wSrc.loop = true;
    const wFilter = this.ctx.createBiquadFilter();
    wFilter.type = 'bandpass';
    wFilter.frequency.value = 340;
    wFilter.Q.value = 1.6;
    this.windGain = this.ctx.createGain();
    this.windGain.gain.value = this.windVol * 0.14;
    wSrc.connect(wFilter);
    wFilter.connect(this.windGain);
    this.windGain.connect(this.ctx.destination);
    wSrc.start();
  }

  private ensureAudioEl() {
    if (!this.audioEl) {
      this.audioEl = new Audio();
      this.audioEl.crossOrigin = 'anonymous';
      this.audioEl.preload = 'auto';
      this.audioEl.addEventListener('ended', () => {
        if (!this.customUrl) this.nextTrack();
        else this.audioEl?.play().catch(() => {});
      });
    }
    if (this.ctx && this.masterGain && !this.mediaSrc) {
      this.mediaSrc = this.ctx.createMediaElementSource(this.audioEl);
      this.mediaSrc.connect(this.masterGain);
    }
  }

  private emit() {
    if (!this.onMeta) return;
    if (this.customTitle) {
      this.onMeta(this.isPlaying, this.customTitle, 'Your Custom Track', true);
    } else {
      const t = PLAYLIST[this.trackIdx % PLAYLIST.length];
      this.onMeta(
        this.isPlaying,
        this.activeTitle || t.title,
        this.activeArtist || t.artist,
        this.activeIsCustom
      );
    }
  }

  async start() {
    this.ensureContext();
    this.ensureAudioEl();
    if (!this.audioEl) return;

    if (!this.audioEl.src) {
      await this.loadTrack(this.trackIdx);
    }
    try {
      await this.audioEl.play();
      this.isPlaying = true;
    } catch {
      this.isPlaying = false;
    }
    this.emit();
  }

  private async loadTrack(idx: number) {
    if (!this.audioEl) return;
    const item = PLAYLIST[idx % PLAYLIST.length];
    let chosenUrl = item.url;
    let labelTitle = item.title;
    let labelArtist = item.artist;
    let isCustom = false;

    if (item.localFirst) {
      try {
        const res = await fetch(item.localFirst, { method: 'HEAD' });
        const ct = res.headers.get('content-type') || '';
        if (res.ok && !ct.includes('text/html')) {
          chosenUrl = item.localFirst;
          labelTitle = item.localTitle || (idx === 0 ? 'Christmas Track #1' : 'Christmas Track #2');
          labelArtist = item.localArtist || 'Local Playlist';
          isCustom = true;
        }
      } catch {
        // use Wikimedia fallback
      }
    }

    this.activeTitle = labelTitle;
    this.activeArtist = labelArtist;
    this.activeIsCustom = isCustom;
    this.audioEl.src = chosenUrl;
    this.audioEl.load();
    this.emit();
  }

  async togglePlay() {
    this.ensureContext();
    this.ensureAudioEl();
    if (!this.audioEl) return;
    if (this.isPlaying) {
      this.audioEl.pause();
      this.isPlaying = false;
      this.emit();
    } else {
      if (!this.audioEl.src) await this.loadTrack(this.trackIdx);
      try {
        await this.audioEl.play();
        this.isPlaying = true;
      } catch {
        this.isPlaying = false;
      }
      this.emit();
    }
  }

  async nextTrack() {
    this.ensureContext();
    this.ensureAudioEl();
    this.customTitle = null;
    this.customUrl = null;
    this.trackIdx = (this.trackIdx + 1) % PLAYLIST.length;
    await this.loadTrack(this.trackIdx);
    if (this.audioEl) {
      try {
        await this.audioEl.play();
        this.isPlaying = true;
      } catch {
        this.isPlaying = false;
      }
    }
    this.emit();
  }

  async loadCustomFile(file: File) {
    this.ensureContext();
    this.ensureAudioEl();
    if (!this.audioEl) return;
    if (this.customUrl) URL.revokeObjectURL(this.customUrl);
    this.customUrl = URL.createObjectURL(file);
    this.customTitle = file.name.replace(/\.[^.]+$/, '');
    this.audioEl.src = this.customUrl;
    this.audioEl.loop = true;
    this.audioEl.load();
    try {
      await this.audioEl.play();
      this.isPlaying = true;
    } catch {
      this.isPlaying = false;
    }
    this.emit();
  }

  setMusicVolume(v: number) {
    this.musicVol = Math.max(0, Math.min(1, v));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.musicVol, this.ctx.currentTime, 0.06);
    }
  }

  setHearthVolume(v: number) {
    this.hearthVol = Math.max(0, Math.min(1, v));
    if (this.hearthGain && this.ctx) {
      this.hearthGain.gain.setTargetAtTime(this.hearthVol * 0.2, this.ctx.currentTime, 0.08);
    }
  }

  setWindVolume(v: number) {
    this.windVol = Math.max(0, Math.min(1, v));
    if (this.windGain && this.ctx) {
      this.windGain.gain.setTargetAtTime(this.windVol * 0.16, this.ctx.currentTime, 0.08);
    }
  }

  playChime(noteOffset?: number) {
    this.ensureContext();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const idx = noteOffset !== undefined ? noteOffset % this.scale.length : this.chimeIdx++ % this.scale.length;
    const freq = this.scale[idx];

    const osc = this.ctx.createOscillator();
    const harmonic = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    harmonic.type = 'triangle';
    harmonic.frequency.setValueAtTime(freq * 2.0, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.11, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.65);

    const hGain = this.ctx.createGain();
    hGain.gain.value = 0.24;

    osc.connect(gain);
    harmonic.connect(hGain);
    hGain.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    harmonic.start(now);
    osc.stop(now + 1.7);
    harmonic.stop(now + 1.7);
  }

  getMetrics(): AudioMetrics {
    if (!this.analyser || !this.freqData || !this.isPlaying) {
      return { bass: 0, mid: 0, treble: 0, bars: [0.12, 0.18, 0.15, 0.1] };
    }
    this.analyser.getByteFrequencyData(this.freqData);
    const avg = (start: number, end: number) => {
      let sum = 0;
      for (let i = start; i < end; i++) sum += this.freqData![i];
      return sum / ((end - start) * 255);
    };
    const bass = avg(0, 6);
    const mid = avg(6, 18);
    const treble = avg(18, 36);
    return {
      bass,
      mid,
      treble,
      bars: [
        Math.max(0.14, bass * 1.15),
        Math.max(0.14, mid * 1.25),
        Math.max(0.14, (mid + treble) * 0.7),
        Math.max(0.14, treble * 1.35)
      ]
    };
  }
}

export const audioEngine = new WintervaleAudioEngine();
