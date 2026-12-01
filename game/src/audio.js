// Wisp Warden — audio. Tiny synthesized effects through WebAudio, no
// audio files and no network. Created lazily on the first user gesture
// so browsers allow it; silent until then.
export class AudioFX {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  unlock() {
    if (!this.ctx) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AC();
      } catch {
        this.ctx = null;
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  }

  blip(freq, dur, type, vol) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq * 0.5), t0 + dur);
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  shoot() { this.blip(720, 0.09, 'square', 0.05); }
  pop() { this.blip(520, 0.12, 'triangle', 0.09); }
  hurt() { this.blip(160, 0.3, 'sawtooth', 0.12); }
  waveClear() {
    this.blip(523, 0.12, 'sine', 0.08);
    setTimeout(() => this.blip(784, 0.16, 'sine', 0.08), 110);
  }
}
