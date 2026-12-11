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
    localTitle: 'Christmas Track #2',
    localArtist: 'Local Playlist',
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
  private audioEl: HTMLAudioElement | null = null;

  private hearthGain: GainNode | null = null;
  private windGain: GainNode | null = null;
  private windFilter: BiquadFilterNode | null = null;
  private ambienceStarted = false;

  private musicVol = 0.82;
  private hearthVol = 0.45;
  private windVol = 0.32;

  private isPlaying = false;
  private trackIdx = 0;
  private usingLocal = false;
  private activeTitle = PLAYLIST[0].localTitle ?? PLAYLIST[0].title;
  private activeArtist = PLAYLIST[0].localArtist ?? PLAYLIST[0].artist;
  private customTitle: string | null = null;
  private customUrl: string | null = null;
  private chimeIdx = 0;
  private scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];
  private onMeta: ((playing: boolean, title: string, artist: string, isCustom: boolean) => void) | null = null;

  setListener(fn: (playing: boolean, title: string, artist: string, isCustom: boolean) => void) {
    this.onMeta = fn;
    this.emit();
  }

  private ensureContext() {
    if (!this.ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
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

    // 2. Soft alpine winter wind (also swells gently on fast anime whip-scrolls)
    const wBuf = this.ctx.createBuffer(1, this.ctx.sampleRate * 3, this.ctx.sampleRate);
    const wData = wBuf.getChannelData(0);
    let b0 = 0,
      b1 = 0,
      b2 = 0;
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
    this.windFilter = this.ctx.createBiquadFilter();
    this.windFilter.type = 'bandpass';
    this.windFilter.frequency.value = 340;
    this.windFilter.Q.value = 1.6;
    this.windGain = this.ctx.createGain();
    this.windGain.gain.value = this.windVol * 0.14;
    wSrc.connect(this.windFilter);
    this.windFilter.connect(this.windGain);
    this.windGain.connect(this.ctx.destination);
    wSrc.start();
  }

  private ensureAudioEl() {
    if (!this.audioEl) {
      this.audioEl = new Audio();
      this.audioEl.preload = 'auto';
      this.audioEl.volume = this.musicVol;

      this.audioEl.addEventListener('playing', () => {
        this.isPlaying = true;
        this.emit();
      });

      this.audioEl.addEventListener('pause', () => {
        this.isPlaying = false;
        this.emit();
      });

      this.audioEl.addEventListener('ended', () => {
        if (!this.customUrl) {
          this.nextTrack();
        } else {
          this.audioEl?.play().catch(() => {});
        }
      });

      this.audioEl.addEventListener('error', () => {
        if (!this.audioEl || this.customUrl) return;
        const item = PLAYLIST[this.trackIdx % PLAYLIST.length];
        if (this.usingLocal && item.url) {
          this.usingLocal = false;
          this.activeTitle = item.title;
          this.activeArtist = item.artist;
          this.audioEl.src = item.url;
          this.audioEl.load();
          this.audioEl
            .play()
            .then(() => {
              this.isPlaying = true;
              this.emit();
            })
            .catch(() => {
              this.isPlaying = false;
              this.emit();
            });
          this.emit();
        }
      });
    }
    this.audioEl.volume = this.musicVol;
  }

  private selectTrackSync(idx: number) {
    if (!this.audioEl) return;
    const item = PLAYLIST[idx % PLAYLIST.length];
    if (item.localFirst) {
      this.usingLocal = true;
      this.activeTitle = item.localTitle ?? item.title;
      this.activeArtist = item.localArtist ?? item.artist;
      this.audioEl.src = item.localFirst;
    } else {
      this.usingLocal = false;
      this.activeTitle = item.title;
      this.activeArtist = item.artist;
      this.audioEl.src = item.url;
    }
    this.audioEl.loop = false;
    this.audioEl.volume = this.musicVol;
    this.emit();
  }

  private emit() {
    if (!this.onMeta) return;
    if (this.customTitle) {
      this.onMeta(this.isPlaying, this.customTitle, 'Your Custom Track', true);
    } else {
      this.onMeta(this.isPlaying, this.activeTitle, this.activeArtist, false);
    }
  }

  start() {
    this.ensureContext();
    this.ensureAudioEl();
    if (!this.audioEl) return;

    if (!this.audioEl.src) {
      this.selectTrackSync(this.trackIdx);
    }
    this.audioEl.volume = this.musicVol;
    const playPromise = this.audioEl.play();
    if (playPromise) {
      playPromise
        .then(() => {
          this.isPlaying = true;
          this.emit();
        })
        .catch(() => {
          this.isPlaying = false;
          this.emit();
        });
    }
  }

  togglePlay() {
    this.ensureContext();
    this.ensureAudioEl();
    if (!this.audioEl) return;

    if (!this.audioEl.paused) {
      this.audioEl.pause();
      this.isPlaying = false;
      this.emit();
    } else {
      if (!this.audioEl.src) {
        this.selectTrackSync(this.trackIdx);
      }
      this.audioEl.volume = this.musicVol;
      const playPromise = this.audioEl.play();
      if (playPromise) {
        playPromise
          .then(() => {
            this.isPlaying = true;
            this.emit();
          })
          .catch(() => {
            this.isPlaying = false;
            this.emit();
          });
      }
    }
  }

  nextTrack() {
    this.ensureContext();
    this.ensureAudioEl();
    this.customTitle = null;
    this.customUrl = null;
    this.trackIdx = (this.trackIdx + 1) % PLAYLIST.length;
    this.selectTrackSync(this.trackIdx);
    if (this.audioEl) {
      const playPromise = this.audioEl.play();
      if (playPromise) {
        playPromise
          .then(() => {
            this.isPlaying = true;
            this.emit();
          })
          .catch(() => {
            this.isPlaying = false;
            this.emit();
          });
      }
    }
  }

  loadCustomFile(file: File) {
    this.ensureContext();
    this.ensureAudioEl();
    if (!this.audioEl) return;
    if (this.customUrl) URL.revokeObjectURL(this.customUrl);
    this.customUrl = URL.createObjectURL(file);
    this.customTitle = file.name.replace(/\.[^.]+$/, '');
    this.usingLocal = false;
    this.audioEl.src = this.customUrl;
    this.audioEl.loop = true;
    this.audioEl.volume = this.musicVol;
    const playPromise = this.audioEl.play();
    if (playPromise) {
      playPromise
        .then(() => {
          this.isPlaying = true;
          this.emit();
        })
        .catch(() => {
          this.isPlaying = false;
          this.emit();
        });
    }
    this.emit();
  }

  setMusicVolume(v: number) {
    this.musicVol = Math.max(0, Math.min(1, v));
    if (this.audioEl) {
      this.audioEl.volume = this.musicVol;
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

  /** Softly swells alpine wind filter & volume during fast anime whip-scrolls */
  setScrollWhoosh(absVelocity: number) {
    if (!this.ctx || !this.windGain || !this.windFilter || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const boost = Math.max(0, Math.min(1, absVelocity));
    this.windFilter.frequency.setTargetAtTime(340 + boost * 520, now, 0.08);
    this.windGain.gain.setTargetAtTime(this.windVol * (0.14 + boost * 0.22), now, 0.08);
  }

  /** Delicate glass micro-tick for Awwwards UI hover/chapter selection */
  playUiTick() {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1480, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.045);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.032, now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.06);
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
    if (!this.isPlaying || !this.audioEl || this.audioEl.paused) {
      return { bass: 0, mid: 0, treble: 0, bars: [0.14, 0.2, 0.16, 0.12] };
    }
    const t = this.audioEl.currentTime || performance.now() * 0.001;
    const vol = Math.max(0.25, this.musicVol);
    const bass = (0.42 + 0.36 * Math.sin(t * 5.2) * Math.sin(t * 2.6)) * vol;
    const mid = (0.38 + 0.34 * Math.sin(t * 7.8 + 1.1)) * vol;
    const treble = (0.34 + 0.32 * Math.cos(t * 11.4 + 0.6)) * vol;
    return {
      bass: Math.max(0.08, bass),
      mid: Math.max(0.08, mid),
      treble: Math.max(0.08, treble),
      bars: [
        Math.min(1, Math.max(0.18, bass * 1.18)),
        Math.min(1, Math.max(0.18, mid * 1.24)),
        Math.min(1, Math.max(0.18, (mid + treble) * 0.72)),
        Math.min(1, Math.max(0.18, treble * 1.28))
      ]
    };
  }
}

export const audioEngine = new WintervaleAudioEngine();
