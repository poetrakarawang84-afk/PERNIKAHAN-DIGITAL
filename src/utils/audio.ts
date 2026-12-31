import { resolveMediaUrl } from './mediaStorage';

// Audio utility providing both Web Audio API melodic synthesizer and HTMLAudioElement playback
class WeddingSoundtrack {
  private audioCtx: AudioContext | null = null;
  private isPlaying = false;
  private timerId: number | null = null;
  private audioEl: HTMLAudioElement | null = null;
  private currentCustomRef = '';
  private currentResolvedSrc = '';
  private listeners: ((playing: boolean) => void)[] = [];

  // Romantic Pentatonic Canon chord progression notes (Hz)
  private readonly notes = [
    { freq: 261.63, dur: 0.8 }, // C4
    { freq: 329.63, dur: 0.8 }, // E4
    { freq: 392.00, dur: 0.8 }, // G4
    { freq: 523.25, dur: 1.2 }, // C5
    { freq: 440.00, dur: 0.8 }, // A4
    { freq: 349.23, dur: 0.8 }, // F4
    { freq: 392.00, dur: 1.4 }, // G4
    { freq: 329.63, dur: 0.8 }, // E4
    { freq: 261.63, dur: 0.8 }, // C4
    { freq: 293.66, dur: 0.8 }, // D4
    { freq: 392.00, dur: 1.2 }, // G4
    { freq: 493.88, dur: 0.8 }, // B4
    { freq: 523.25, dur: 1.6 }, // C5
  ];
  private noteIndex = 0;

  constructor() {
    // Initialized lazily upon user interaction
  }

  public subscribe(cb: (playing: boolean) => void) {
    this.listeners.push(cb);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== cb);
    };
  }

  private notify() {
    this.listeners.forEach((cb) => cb(this.isPlaying));
  }

  public getIsPlaying(): boolean {
    return this.isPlaying;
  }

  private stopSynthTimer() {
    if (this.timerId) {
      clearTimeout(this.timerId);
      this.timerId = null;
    }
  }

  public async playCustomAudio(urlRef: string) {
    this.stopSynthTimer();
    const resolved = await resolveMediaUrl(urlRef);
    if (!resolved) {
      this.startSynth();
      return;
    }

    if (!this.audioEl) {
      this.audioEl = new Audio(resolved);
      this.audioEl.loop = true;
      this.currentCustomRef = urlRef;
      this.currentResolvedSrc = resolved;
    } else if (this.currentCustomRef !== urlRef || this.currentResolvedSrc !== resolved) {
      this.audioEl.pause();
      this.audioEl.src = resolved;
      this.audioEl.currentTime = 0;
      this.currentCustomRef = urlRef;
      this.currentResolvedSrc = resolved;
    }

    this.audioEl
      .play()
      .then(() => {
        this.isPlaying = true;
        this.notify();
      })
      .catch(() => {
        // Fallback to synth if custom audio cannot play
        this.startSynth();
      });
  }

  public start(customUrl?: string) {
    if (customUrl && customUrl.trim().length > 5) {
      void this.playCustomAudio(customUrl.trim());
      return;
    }
    if (this.audioEl) {
      this.audioEl.pause();
      this.currentCustomRef = '';
      this.currentResolvedSrc = '';
    }
    this.startSynth();
  }

  private startSynth() {
    try {
      this.stopSynthTimer();
      if (!this.audioCtx) {
        const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        this.audioCtx = new AudioContextClass();
      }
      if (this.audioCtx.state === 'suspended') {
        this.audioCtx.resume();
      }
      this.isPlaying = true;
      this.notify();
      this.scheduleNextNote();
    } catch {
      // Audio might be prevented by browser policy if no user click yet
    }
  }

  private playChime(freq: number, duration: number) {
    if (!this.audioCtx || !this.isPlaying) return;

    const osc = this.audioCtx.createOscillator();
    const gain = this.audioCtx.createGain();

    // Gentle warm triangle wave (like a soft acoustic music box / glockenspiel)
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, this.audioCtx.currentTime);

    const now = this.audioCtx.currentTime;
    // Envelope: quick gentle attack, soft exponential decay
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.08, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration + 0.4);

    osc.connect(gain);
    gain.connect(this.audioCtx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.5);
  }

  private scheduleNextNote() {
    if (!this.isPlaying) return;

    const note = this.notes[this.noteIndex];
    this.playChime(note.freq, note.dur);

    this.noteIndex = (this.noteIndex + 1) % this.notes.length;
    const intervalMs = note.dur * 900;

    this.timerId = window.setTimeout(() => {
      this.scheduleNextNote();
    }, intervalMs);
  }

  public pause() {
    this.isPlaying = false;
    this.stopSynthTimer();
    if (this.audioEl) {
      this.audioEl.pause();
    }
    this.notify();
  }

  public toggle(customUrl?: string) {
    if (this.isPlaying) {
      this.pause();
    } else {
      this.start(customUrl);
    }
  }
}

export const weddingAudio = new WeddingSoundtrack();
