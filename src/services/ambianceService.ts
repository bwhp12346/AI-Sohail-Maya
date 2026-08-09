import { AmbianceMode } from '../types';

class AmbianceService {
  private audioCtx: AudioContext | null = null;
  private isPlaying = false;
  private currentMode: AmbianceMode = 'none';
  private masterGain: GainNode | null = null;
  private noiseSource: AudioBufferSourceNode | null = null;
  private timerId: any = null;

  private initContext() {
    if (!this.audioCtx) {
      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtxClass) {
        this.audioCtx = new AudioCtxClass();
      }
    }
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }
  }

  public setAmbiance(mode: AmbianceMode) {
    if (this.currentMode === mode && this.isPlaying) return;
    this.stop();
    this.currentMode = mode;

    if (mode === 'none') return;

    this.initContext();
    if (!this.audioCtx) return;

    try {
      this.isPlaying = true;

      // Master gain node for ambient background
      this.masterGain = this.audioCtx.createGain();
      this.masterGain.gain.setValueAtTime(0.04, this.audioCtx.currentTime); // Soft background volume
      this.masterGain.connect(this.audioCtx.destination);

      // Create 5-second loopable noise buffer
      const bufferSize = this.audioCtx.sampleRate * 5;
      const noiseBuffer = this.audioCtx.createBuffer(1, bufferSize, this.audioCtx.sampleRate);
      const output = noiseBuffer.getChannelData(0);

      // Generate pink/brown noise
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.04;
        b6 = white * 0.115926;
      }

      this.noiseSource = this.audioCtx.createBufferSource();
      this.noiseSource.buffer = noiseBuffer;
      this.noiseSource.loop = true;

      // Filter settings dependent on ambiance type
      const filter = this.audioCtx.createBiquadFilter();

      if (mode === 'coffee-shop') {
        // Coffee shop: Warm low-pass filter (room acoustics + soft chatter texture)
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(450, this.audioCtx.currentTime);

        this.noiseSource.connect(filter);
        filter.connect(this.masterGain);
        this.noiseSource.start();

        // Occasional soft clinks or subtle chatter impulses
        this.timerId = setInterval(() => {
          if (!this.isPlaying || !this.audioCtx || !this.masterGain) return;
          if (Math.random() > 0.4) {
            this.playSoftClink();
          }
        }, 3500);

      } else if (mode === 'quiet-office') {
        // Quiet office: Muffled air HVAC hum + gentle typing clicks
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(280, this.audioCtx.currentTime);

        this.noiseSource.connect(filter);
        filter.connect(this.masterGain);
        this.noiseSource.start();

        // Soft keyboard tap impulses
        this.timerId = setInterval(() => {
          if (!this.isPlaying || !this.audioCtx || !this.masterGain) return;
          if (Math.random() > 0.3) {
            this.playSoftKeyTap();
          }
        }, 1800);
      }
    } catch (err) {
      console.warn('Ambiance sound initialization error:', err);
    }
  }

  private playSoftClink() {
    if (!this.audioCtx || !this.masterGain) return;
    try {
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(2200 + Math.random() * 800, this.audioCtx.currentTime);

      gain.gain.setValueAtTime(0.008, this.audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, this.audioCtx.currentTime + 0.15);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start();
      osc.stop(this.audioCtx.currentTime + 0.16);
    } catch (_) {}
  }

  private playSoftKeyTap() {
    if (!this.audioCtx || !this.masterGain) return;
    try {
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(180 + Math.random() * 120, this.audioCtx.currentTime);

      gain.gain.setValueAtTime(0.006, this.audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, this.audioCtx.currentTime + 0.04);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start();
      osc.stop(this.audioCtx.currentTime + 0.05);
    } catch (_) {}
  }

  public stop() {
    this.isPlaying = false;
    if (this.timerId) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
    if (this.noiseSource) {
      try {
        this.noiseSource.stop();
        this.noiseSource.disconnect();
      } catch (_) {}
      this.noiseSource = null;
    }
    if (this.masterGain) {
      try {
        this.masterGain.disconnect();
      } catch (_) {}
      this.masterGain = null;
    }
  }
}

export const ambianceService = new AmbianceService();
