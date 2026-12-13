// Polyphonic Web Audio API Synthesizer for Christmas Music & Sound Effects
// 100% original procedural synthesis — zero external copyrighted audio files required.

function midiToFreq(midi) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

// Note helpers (MIDI numbers)
const N = {
  C3: 48, D3: 50, E3: 52, F3: 53, G3: 55, A3: 57, B3: 59,
  C4: 60, D4: 62, E4: 64, F4: 65, Fs4: 66, G4: 67, Gs4: 68, A4: 69, Bb4: 70, B4: 71,
  C5: 72, D5: 74, E5: 76, F5: 77, Fs5: 78, G5: 79, A5: 81, B5: 83,
  C6: 84, D6: 86, E6: 88
};

const TRACKS = [
  {
    name: 'Peaceful Christmas Instrumental',
    tempo: 88,
    stepBeats: 0.5,
    voice: 'celesta',
    // Silent Night inspired peaceful 3/4 waltz (each item: [melodyMidi, bassMidi, durationSteps])
    sequence: [
      [N.G4, N.C3, 3], [N.A4, null, 1], [N.G4, null, 2], [N.E4, N.C3, 6],
      [N.G4, N.C3, 3], [N.A4, null, 1], [N.G4, null, 2], [N.E4, N.C3, 6],
      [N.D5, N.G3, 4], [N.D5, null, 2], [N.B4, N.G3, 6],
      [N.C5, N.C3, 4], [N.C5, null, 2], [N.G4, N.C3, 6],
      [N.A4, N.F3, 4], [N.A4, null, 2], [N.C5, N.F3, 3], [N.B4, null, 1], [N.A4, null, 2],
      [N.G4, N.C3, 3], [N.A4, null, 1], [N.G4, null, 2], [N.E4, N.C3, 6],
      [N.D5, N.G3, 4], [N.D5, null, 2], [N.F5, N.G3, 3], [N.D5, null, 1], [N.B4, null, 2],
      [N.C5, N.C3, 6], [N.E5, N.C3, 6],
      [N.C5, N.G3, 3], [N.G4, null, 1], [N.E4, null, 2], [N.G4, N.G3, 3], [N.F4, null, 1], [N.D4, null, 2],
      [N.C4, N.C3, 10]
    ]
  },
  {
    name: 'Jingle Bells Instrumental',
    tempo: 132,
    stepBeats: 0.5,
    voice: 'bells',
    sequence: [
      [N.E4, N.C3, 2], [N.E4, null, 2], [N.E4, N.G3, 4],
      [N.E4, N.C3, 2], [N.E4, null, 2], [N.E4, N.G3, 4],
      [N.E4, N.C3, 2], [N.G4, null, 2], [N.C4, N.G3, 3], [N.D4, null, 1],
      [N.E4, N.C3, 8],
      [N.F4, N.F3, 2], [N.F4, null, 2], [N.F4, N.F3, 3], [N.F4, null, 1],
      [N.F4, N.C3, 2], [N.E4, null, 2], [N.E4, N.C3, 2], [N.E4, null, 1], [N.E4, null, 1],
      [N.E4, N.G3, 2], [N.D4, null, 2], [N.D4, N.G3, 2], [N.E4, null, 2],
      [N.D4, N.G3, 4], [N.G4, N.G3, 4],
      [N.E4, N.C3, 2], [N.E4, null, 2], [N.E4, N.G3, 4],
      [N.E4, N.C3, 2], [N.E4, null, 2], [N.E4, N.G3, 4],
      [N.E4, N.C3, 2], [N.G4, null, 2], [N.C4, N.G3, 3], [N.D4, null, 1],
      [N.E4, N.C3, 8],
      [N.F4, N.F3, 2], [N.F4, null, 2], [N.F4, N.F3, 3], [N.F4, null, 1],
      [N.F4, N.C3, 2], [N.E4, null, 2], [N.E4, N.C3, 2], [N.E4, null, 2],
      [N.G4, N.G3, 2], [N.G4, null, 2], [N.F4, N.G3, 2], [N.D4, null, 2],
      [N.C4, N.C3, 8]
    ]
  },
  {
    name: 'Magical Winter Ambience',
    tempo: 74,
    stepBeats: 0.5,
    voice: 'ambient',
    sequence: [
      [N.G5, N.C3, 4], [N.B5, null, 4], [N.E5, N.A3, 4], [N.D5, null, 4],
      [N.C5, N.F3, 4], [N.G5, null, 4], [N.E5, N.C3, 6], [N.D5, null, 2],
      [N.A4, N.F3, 4], [N.C5, null, 4], [N.E5, N.G3, 4], [N.B4, null, 4],
      [N.D5, N.G3, 4], [N.G5, null, 4], [N.C5, N.C3, 8]
    ]
  },
  {
    name: 'Soft Piano Christmas Melody',
    tempo: 112,
    stepBeats: 0.5,
    voice: 'piano',
    // We Wish You a Merry Christmas / O Christmas Tree blend
    sequence: [
      [N.G4, N.C3, 2], [N.C5, N.C3, 2], [N.C5, null, 1], [N.D5, null, 1], [N.C5, null, 1], [N.B4, null, 1],
      [N.A4, N.F3, 2], [N.A4, null, 2], [N.A4, N.D3, 2],
      [N.D5, N.G3, 2], [N.D5, null, 1], [N.E5, null, 1], [N.D5, null, 1], [N.C5, null, 1],
      [N.B4, N.G3, 2], [N.G4, null, 2], [N.G4, N.E3, 2],
      [N.E5, N.A3, 2], [N.E5, null, 1], [N.F5, null, 1], [N.E5, null, 1], [N.D5, null, 1],
      [N.C5, N.F3, 2], [N.A4, null, 2], [N.G4, N.C3, 1], [N.G4, null, 1],
      [N.A4, N.F3, 2], [N.D5, N.G3, 2], [N.B4, null, 2],
      [N.C5, N.C3, 6]
    ]
  },
  {
    name: 'Festive Celebration Music',
    tempo: 126,
    stepBeats: 0.5,
    voice: 'festive',
    // Joy to the World inspired celebratory fanfare
    sequence: [
      [N.C5, N.C3, 4], [N.B4, N.G3, 3], [N.A4, null, 1],
      [N.G4, N.C3, 6], [N.F4, N.F3, 2],
      [N.E4, N.C3, 4], [N.D4, N.G3, 4],
      [N.C4, N.C3, 6], [N.G4, N.G3, 2],
      [N.A4, N.F3, 6], [N.A4, null, 2],
      [N.B4, N.G3, 6], [N.B4, null, 2],
      [N.C5, N.C3, 8],
      [N.C5, N.C3, 2], [N.C5, null, 2], [N.B4, N.G3, 2], [N.A4, null, 2],
      [N.G4, N.C3, 3], [N.F4, null, 1], [N.E4, N.C3, 2], [N.G4, null, 2],
      [N.C5, N.F3, 2], [N.G4, null, 2], [N.F4, N.G3, 2], [N.D4, null, 2],
      [N.C4, N.C3, 8]
    ]
  }
];

export class ChristmasAudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.musicGain = null;
    this.sfxGain = null;
    this.reverbNode = null;
    this.analyser = null;
    this.freqData = null;

    this.isPlaying = false;
    this.isMuted = false;
    this.volume = 0.7;
    this.currentTrackIndex = 0;

    this._seqIndex = 0;
    this._timerId = null;
    this.onStateChange = null;
  }

  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
      return;
    }

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();

    // Master chain: music/sfx -> compressor -> masterGain -> analyser -> destination
    const compressor = this.ctx.createDynamicsCompressor();
    compressor.threshold.value = -16;
    compressor.ratio.value = 4;

    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = this.isMuted ? 0 : this.volume;

    this.analyser = this.ctx.createAnalyser();
    this.analyser.fftSize = 64;
    this.freqData = new Uint8Array(this.analyser.frequencyBinCount);

    this.musicGain = this.ctx.createGain();
    this.musicGain.gain.value = 0.55;

    this.sfxGain = this.ctx.createGain();
    this.sfxGain.gain.value = 0.75;

    this.reverbNode = this._createReverb(2.4, 2.8);
    const reverbWet = this.ctx.createGain();
    reverbWet.gain.value = 0.28;

    this.musicGain.connect(compressor);
    this.musicGain.connect(this.reverbNode);
    this.reverbNode.connect(reverbWet);
    reverbWet.connect(compressor);

    this.sfxGain.connect(compressor);
    this.sfxGain.connect(this.reverbNode);

    compressor.connect(this.masterGain);
    this.masterGain.connect(this.analyser);
    this.analyser.connect(this.ctx.destination);
  }

  _createReverb(duration = 2.2, decay = 2.5) {
    const rate = this.ctx.sampleRate;
    const length = Math.floor(rate * duration);
    const impulse = this.ctx.createBuffer(2, length, rate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, decay);
      }
    }
    const convolver = this.ctx.createConvolver();
    convolver.buffer = impulse;
    return convolver;
  }

  getTracks() {
    return TRACKS.map((t, i) => ({ index: i, name: t.name }));
  }

  getCurrentTrack() {
    return TRACKS[this.currentTrackIndex];
  }

  setVolume(val) {
    this.volume = Math.max(0, Math.min(1, val));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.isMuted ? 0 : this.volume, this.ctx.currentTime, 0.04);
    }
  }

  toggleMute() {
    this.init();
    this.isMuted = !this.isMuted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.isMuted ? 0 : this.volume, this.ctx.currentTime, 0.04);
    }
    this._emit();
    return this.isMuted;
  }

  play() {
    this.init();
    if (!this.ctx) return;
    if (this.isPlaying) return;
    this.isPlaying = true;
    this._scheduleNextStep();
    this._emit();
  }

  pause() {
    this.isPlaying = false;
    if (this._timerId) {
      clearTimeout(this._timerId);
      this._timerId = null;
    }
    this._emit();
  }

  togglePlay() {
    if (this.isPlaying) {
      this.pause();
    } else {
      this.play();
    }
    return this.isPlaying;
  }

  selectTrack(index, autoPlay = true) {
    this.currentTrackIndex = ((index % TRACKS.length) + TRACKS.length) % TRACKS.length;
    this._seqIndex = 0;
    if (this._timerId) {
      clearTimeout(this._timerId);
      this._timerId = null;
    }
    if (autoPlay) {
      this.init();
      this.isPlaying = true;
      this._scheduleNextStep();
    }
    this._emit();
  }

  nextTrack() {
    this.selectTrack(this.currentTrackIndex + 1, true);
  }

  _emit() {
    if (typeof this.onStateChange === 'function') {
      this.onStateChange({
        isPlaying: this.isPlaying,
        isMuted: this.isMuted,
        trackIndex: this.currentTrackIndex,
        trackName: TRACKS[this.currentTrackIndex].name
      });
    }
  }

  _scheduleNextStep() {
    if (!this.isPlaying || !this.ctx) return;
    const track = TRACKS[this.currentTrackIndex];
    const [melody, bass, steps] = track.sequence[this._seqIndex];
    const secPerBeat = 60 / track.tempo;
    const durationSec = steps * track.stepBeats * secPerBeat;

    if (melody) {
      this._playVoice(midiToFreq(melody), durationSec * 1.15, track.voice);
    }
    if (bass) {
      this._playWarmPad(midiToFreq(bass), durationSec * 2.2);
      // Add fifth harmony softly
      this._playWarmPad(midiToFreq(bass + 7), durationSec * 2.0, 0.055);
    }

    this._seqIndex = (this._seqIndex + 1) % track.sequence.length;
    this._timerId = setTimeout(() => this._scheduleNextStep(), durationSec * 1000);
  }

  _playVoice(freq, dur, style) {
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    filter.type = 'lowpass';

    if (style === 'bells' || style === 'celesta') {
      osc.type = 'sine';
      osc2.type = 'triangle';
      osc2.frequency.value = freq * 2;
      filter.frequency.value = 3400;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.18, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(0.45, dur));
    } else if (style === 'ambient') {
      osc.type = 'sine';
      osc2.type = 'sine';
      osc2.frequency.value = freq * 1.5;
      filter.frequency.value = 2200;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.12, now + 0.14);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur * 1.4);
    } else if (style === 'festive') {
      osc.type = 'triangle';
      osc2.type = 'sawtooth';
      osc2.frequency.value = freq;
      filter.frequency.value = 2100;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.16, now + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur * 1.05);
    } else {
      // Soft felt piano
      osc.type = 'triangle';
      osc2.type = 'sine';
      osc2.frequency.value = freq * 2;
      filter.frequency.value = 1800;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.2, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(0.55, dur * 1.2));
    }

    osc.frequency.value = freq;
    const subGain = this.ctx.createGain();
    subGain.gain.value = 0.25;

    osc.connect(filter);
    osc2.connect(subGain);
    subGain.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicGain);

    const stopAt = now + Math.max(0.6, dur * 1.5);
    osc.start(now);
    osc2.start(now);
    osc.stop(stopAt);
    osc2.stop(stopAt);
  }

  _playWarmPad(freq, dur, level = 0.09) {
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.value = freq;
    filter.type = 'lowpass';
    filter.frequency.value = 650;

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(level, now + 0.18);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(0.9, dur));

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicGain);

    osc.start(now);
    osc.stop(now + Math.max(1.0, dur + 0.1));
  }

  // Returns normalized [0, 1] music energy for Musical Synchronization lighting
  getEnergy() {
    if (!this.analyser || !this.isPlaying || this.isMuted) return 0;
    this.analyser.getByteFrequencyData(this.freqData);
    let sum = 0;
    const bins = Math.min(16, this.freqData.length);
    for (let i = 0; i < bins; i++) sum += this.freqData[i];
    return Math.min(1, (sum / (bins * 255)) * 2.1);
  }

  // ================= SOUND EFFECTS =================

  playClick() {
    this.init();
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(980, now);
    osc.frequency.exponentialRampToValueAtTime(640, now + 0.045);
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.06);
  }

  playLightSwitch(on = true) {
    this.init();
    if (!this.ctx || this.isMuted) return;
    const notes = on ? [N.C5, N.E5, N.G5, N.C6] : [N.G5, N.E5, N.C5];
    notes.forEach((n, idx) => {
      const t = this.ctx.currentTime + idx * 0.055;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = midiToFreq(n);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.14, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.4);
    });
  }

  playSleighBells() {
    this.init();
    if (!this.ctx || this.isMuted) return;
    const bursts = [0, 0.14, 0.28, 0.48, 0.62];
    bursts.forEach((offset) => {
      const t = this.ctx.currentTime + offset;
      [2450, 3180, 4090, 5240].forEach((freq) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq + (Math.random() - 0.5) * 90;
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.exponentialRampToValueAtTime(0.045, t + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(t);
        osc.stop(t + 0.25);
      });
    });
  }

  playGiftOpen() {
    this.init();
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    // Playful pop
    const pop = this.ctx.createOscillator();
    const popGain = this.ctx.createGain();
    pop.type = 'triangle';
    pop.frequency.setValueAtTime(220, now);
    pop.frequency.exponentialRampToValueAtTime(520, now + 0.09);
    popGain.gain.setValueAtTime(0.18, now);
    popGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
    pop.connect(popGain);
    popGain.connect(this.sfxGain);
    pop.start(now);
    pop.stop(now + 0.13);

    // Shimmering glissando
    [N.C5, N.E5, N.G5, N.B5, N.C6, N.E6].forEach((m, i) => {
      const t = now + 0.07 + i * 0.055;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = midiToFreq(m);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.12, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.42);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.45);
    });
  }

  playSparkle() {
    this.init();
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    for (let i = 0; i < 6; i++) {
      const t = now + i * 0.045;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = 1100 + Math.random() * 1800;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.07, t + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.3);
    }
  }

  playCountdownTick(isFinal = false) {
    this.init();
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    const notes = isFinal ? [N.C4, N.E4, N.G4, N.C5, N.E5, N.G5] : [N.G4, N.D5];
    notes.forEach((m, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = isFinal ? 'triangle' : 'sine';
      osc.frequency.value = midiToFreq(m);
      const t = now + idx * (isFinal ? 0.03 : 0);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(isFinal ? 0.14 : 0.15, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + (isFinal ? 1.4 : 0.45));
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 1.5);
    });
  }

  playFireworkBurst() {
    this.init();
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    const bufferSize = Math.floor(this.ctx.sampleRate * 0.45);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 2.4);
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1600, now);
    filter.frequency.exponentialRampToValueAtTime(220, now + 0.42);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.44);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    noise.start(now);
    noise.stop(now + 0.45);
  }
}
