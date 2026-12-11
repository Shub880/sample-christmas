export interface AudioMetrics {
  bass: number;
  mid: number;
  treble: number;
  bars: [number, number, number, number];
}

interface PlaylistTrack {
  title: string;
  sub: string;
  url: string;
  localFirst?: string;
  localTitle?: string;
  localSub?: string;
}

const PLAYLIST: PlaylistTrack[] = [
  {
    title: 'Christmas Sanctuary (Custom #1)',
    sub: 'Drop public/music/christmas-1.mp3',
    localFirst: './music/christmas-1.mp3',
    localTitle: 'Snowman',
    localSub: 'Sia',
    url: 'https://upload.wikimedia.org/wikipedia/commons/transcoded/a/a0/Silent_Night_%28choral%29.ogg/Silent_Night_%28choral%29.ogg.mp3'
  },
  {
    title: 'We Wish You a Merry Christmas',
    sub: 'Grand Holiday Orchestra',
    localFirst: './music/christmas-2.mp3',
    url: 'https://upload.wikimedia.org/wikipedia/commons/transcoded/b/b7/We_Wish_you_a_Merry_Christmas_%28Kevin_MacLeod_%29_%28ISRC_USUAN1100369%29.oga/We_Wish_you_a_Merry_Christmas_%28Kevin_MacLeod_%29_%28ISRC_USUAN1100369%29.oga.mp3'
  },
  {
    title: 'Deck the Halls',
    sub: 'Concert Band & Choir',
    url: 'https://upload.wikimedia.org/wikipedia/commons/transcoded/5/53/Deck_the_Halls_%28USAFB_Concert_Band%29.ogg/Deck_the_Halls_%28USAFB_Concert_Band%29.ogg.mp3'
  },
  {
    title: 'Jingle Bells (Dreamy)',
    sub: 'Celesta & Strings',
    url: 'https://upload.wikimedia.org/wikipedia/commons/8/8a/Jingle_Bells_%28Calm%29_%28ISRC_USUAN1100188%29.mp3'
  }
];

const FALLBACK_LABELS = [
  { title: 'Silent Night', sub: 'Choral Sanctuary' },
  { title: 'We Wish You a Merry Christmas', sub: 'Grand Holiday Orchestra' },
  { title: 'Deck the Halls', sub: 'Concert Band & Choir' },
  { title: 'Jingle Bells (Dreamy)', sub: 'Celesta & Strings' }
];

class SolsticeAudioEngine {
  private ctx: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private freqData: Parameters<AnalyserNode['getByteFrequencyData']>[0] | null = null;
  private masterGain: GainNode | null = null;
  private audioEl: HTMLAudioElement | null = null;
  private mediaSrc: MediaElementAudioSourceNode | null = null;

  // Ambient Soundscape Mixer Nodes
  private hearthGain: GainNode | null = null;
  private windGain: GainNode | null = null;
  private ambienceStarted = false;

  private musicVol = 0.80;
  private hearthUserMult = 0.75;
  private windUserMult = 0.35;
  private chapterHearthTarget = 0;

  private isPlaying = false;
  private trackIdx = 0;
  private customTitle: string | null = null;
  private activeTitle: string | null = null;
  private activeSub: string | null = null;
  private activeIsCustom = false;
  private customObjectUrl: string | null = null;
  private chimeIdx = 0;
  private chimeScale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];
  private onMetaChange: ((playing: boolean, title: string, sub: string, isCustom: boolean) => void) | null = null;

  setListener(fn: (playing: boolean, title: string, sub: string, isCustom: boolean) => void) {
    this.onMetaChange = fn;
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

    // 1. Fireplace Crackle Layer
    const len = this.ctx.sampleRate * 2;
    const fBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const fData = fBuf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      fData[i] = (last + 0.02 * w) / 1.02;
      last = fData[i];
      fData[i] *= 2.3;
      if (Math.random() < 0.00055) fData[i] += (Math.random() - 0.5) * 0.95;
    }
    const fSrc = this.ctx.createBufferSource();
    fSrc.buffer = fBuf;
    fSrc.loop = true;
    const fFilter = this.ctx.createBiquadFilter();
    fFilter.type = 'lowpass';
    fFilter.frequency.value = 460;
    this.hearthGain = this.ctx.createGain();
    this.hearthGain.gain.value = 0.0001;
    fSrc.connect(fFilter);
    fFilter.connect(this.hearthGain);
    this.hearthGain.connect(this.ctx.destination);
    fSrc.start();

    // 2. Soft Alpine Winter Wind Layer
    const wBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const wData = wBuf.getChannelData(0);
    for (let i = 0; i < len; i++) wData[i] = Math.random() * 2 - 1;
    const wSrc = this.ctx.createBufferSource();
    wSrc.buffer = wBuf;
    wSrc.loop = true;
    const wFilter = this.ctx.createBiquadFilter();
    wFilter.type = 'bandpass';
    wFilter.frequency.value = 340;
    wFilter.Q.value = 2.8;
    this.windGain = this.ctx.createGain();
    this.windGain.gain.value = this.windUserMult * 0.035;
    wSrc.connect(wFilter);
    wFilter.connect(this.windGain);
    this.windGain.connect(this.ctx.destination);
    wSrc.start();
  }

  setMusicVolume(v: number) {
    this.musicVol = Math.max(0, Math.min(1, v));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.musicVol, this.ctx.currentTime, 0.05);
    }
  }

  setHearthUserLevel(v: number) {
    this.hearthUserMult = Math.max(0, Math.min(1, v));
    this.applyHearthGain();
  }

  setWindUserLevel(v: number) {
    this.windUserMult = Math.max(0, Math.min(1, v));
    if (this.windGain && this.ctx) {
      this.windGain.gain.setTargetAtTime(this.windUserMult * 0.045, this.ctx.currentTime, 0.15);
    }
  }

  setHearthPresence(amount: number) {
    this.chapterHearthTarget = Math.max(0, Math.min(1, amount));
    this.applyHearthGain();
  }

  private applyHearthGain() {
    if (!this.hearthGain || !this.ctx) return;
    const effective = Math.max(this.chapterHearthTarget, this.hearthUserMult * 0.35) * this.hearthUserMult;
    this.hearthGain.gain.setTargetAtTime(effective * 0.16, this.ctx.currentTime, 0.3);
  }

  private ensureAudioEl() {
    if (!this.audioEl) {
      this.audioEl = new Audio();
      this.audioEl.crossOrigin = 'anonymous';
      this.audioEl.loop = true;
      this.audioEl.preload = 'auto';
      try {
        this.ensureContext();
        if (this.ctx && this.masterGain) {
          this.mediaSrc = this.ctx.createMediaElementSource(this.audioEl);
          this.mediaSrc.connect(this.masterGain);
        }
      } catch {
        // Ignore
      }
    }
  }

  private async tryLocalExists(path: string): Promise<boolean> {
    try {
      const res = await fetch(path, { method: 'HEAD' });
      const ct = res.headers.get('content-type') || '';
      return res.ok && !ct.includes('text/html');
    } catch {
      return false;
    }
  }

  async playTrack(index: number) {
    this.trackIdx = ((index % PLAYLIST.length) + PLAYLIST.length) % PLAYLIST.length;
    this.customTitle = null;
    this.ensureContext();
    this.ensureAudioEl();
    if (!this.audioEl) return;

    const entry = PLAYLIST[this.trackIdx];
    const fallbackLabel = FALLBACK_LABELS[this.trackIdx];

    let chosenUrl = entry.url;
    let title = fallbackLabel.title;
    let sub = fallbackLabel.sub;
    let isCustom = false;

    if (entry.localFirst) {
      const hasLocal = await this.tryLocalExists(entry.localFirst);
      if (hasLocal) {
        chosenUrl = entry.localFirst;
        title = entry.localTitle || `Your Christmas Track #${this.trackIdx + 1}`;
        sub = entry.localSub || 'Local Studio Audio';
        isCustom = true;
      }
    }

    this.activeTitle = title;
    this.activeSub = sub;
    this.activeIsCustom = isCustom;
    this.audioEl.src = chosenUrl;
    this.isPlaying = true;
    this.emit(title, sub, isCustom);

    try {
      await this.audioEl.play();
    } catch {
      // Handled gracefully
    }
  }

  async loadUserAudioFile(file: File) {
    this.ensureContext();
    this.ensureAudioEl();
    if (!this.audioEl) return;

    if (this.customObjectUrl) URL.revokeObjectURL(this.customObjectUrl);
    this.customObjectUrl = URL.createObjectURL(file);
    this.customTitle = file.name.replace(/\.[^/.]+$/, '');
    this.activeTitle = this.customTitle;
    this.activeSub = 'Your Christmas Track';
    this.activeIsCustom = true;
    this.audioEl.src = this.customObjectUrl;
    this.isPlaying = true;
    this.emit(this.customTitle, 'Your Christmas Track · Live FFT', true);
    try {
      await this.audioEl.play();
    } catch {
      // Handled
    }
  }

  togglePlay() {
    if (this.isPlaying) {
      this.isPlaying = false;
      this.audioEl?.pause();
    } else if (!this.audioEl || !this.audioEl.src) {
      this.playTrack(this.trackIdx);
      return;
    } else {
      this.ensureContext();
      this.isPlaying = true;
      this.audioEl.play().catch(() => {});
    }

    this.emit(
      this.activeTitle || FALLBACK_LABELS[this.trackIdx].title,
      this.activeSub || FALLBACK_LABELS[this.trackIdx].sub,
      this.activeIsCustom
    );
  }

  nextTrack() {
    this.playTrack(this.trackIdx + 1);
  }

  private emit(title: string, sub: string, isCustom: boolean) {
    this.onMetaChange?.(this.isPlaying, title, sub, isCustom);
  }

  playChime(pitchMultiplier = 1) {
    this.ensureContext();
    if (!this.ctx || !this.masterGain) return;
    const freq = this.chimeScale[this.chimeIdx % this.chimeScale.length] * pitchMultiplier;
    this.chimeIdx++;
    this._triggerBell(freq, 0.22, 1.6);
  }

  playConstellationChord() {
    this.ensureContext();
    [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98].forEach((f, i) => {
      setTimeout(() => this._triggerBell(f, 0.14, 2.0), i * 75);
    });
  }

  private _triggerBell(freq: number, peak: number, dur: number) {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const o1 = this.ctx.createOscillator();
    const o2 = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    const sub = this.ctx.createGain();

    o1.type = 'sine';
    o2.type = 'triangle';
    o1.frequency.setValueAtTime(freq, now);
    o2.frequency.setValueAtTime(freq * 2, now);
    sub.gain.value = 0.22;

    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(peak, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    o1.connect(g);
    o2.connect(sub);
    sub.connect(g);
    g.connect(this.masterGain);

    o1.start(now);
    o2.start(now);
    o1.stop(now + dur + 0.05);
    o2.stop(now + dur + 0.05);
  }

  getMetrics(): AudioMetrics {
    if (!this.analyser || !this.freqData || !this.isPlaying) {
      return { bass: 0, mid: 0, treble: 0, bars: [0.15, 0.22, 0.18, 0.24] };
    }
    this.analyser.getByteFrequencyData(this.freqData);
    let b = 0, m = 0, t = 0;
    for (let i = 0; i < 8; i++) b += this.freqData[i];
    for (let i = 8; i < 20; i++) m += this.freqData[i];
    for (let i = 20; i < 42; i++) t += this.freqData[i];

    return {
      bass: b / (8 * 255),
      mid: m / (12 * 255),
      treble: t / (22 * 255),
      bars: [
        Math.max(0.14, this.freqData[2] / 255),
        Math.max(0.14, this.freqData[8] / 255),
        Math.max(0.14, this.freqData[16] / 255),
        Math.max(0.14, this.freqData[26] / 255)
      ]
    };
  }
}

export const audioEngine = new SolsticeAudioEngine();
