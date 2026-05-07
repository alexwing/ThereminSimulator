/**
 * Theremin voice built on Web Audio:
 *   OscillatorNode -> GainNode (envelope) -> BiquadFilterNode (lowpass) ->
 *     [ctx.destination, AnalyserNode (visualization), MediaStreamAudioDestinationNode (recording)]
 *
 * Frequency and gain are smoothed with `setTargetAtTime` to avoid clicks.
 */
export class ThereminSynth {
  constructor() {
    this.ctx = null;
    this.osc = null;
    this.gain = null;
    this.filter = null;
    this.analyser = null;
    this.recorderDest = null;
    this.smoothing = 0.04;
    this.started = false;
  }

  start() {
    if (this.started) return;
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 2048;
    analyser.smoothingTimeConstant = 0.6;
    const recorderDest = ctx.createMediaStreamDestination();

    osc.type = 'sine';
    osc.frequency.value = 220;
    gain.gain.value = 0;
    filter.type = 'lowpass';
    filter.frequency.value = 6000;
    filter.Q.value = 0.7;

    osc.connect(gain);
    gain.connect(filter);
    filter.connect(ctx.destination);
    filter.connect(analyser);
    filter.connect(recorderDest);

    osc.start();

    this.ctx = ctx;
    this.osc = osc;
    this.gain = gain;
    this.filter = filter;
    this.analyser = analyser;
    this.recorderDest = recorderDest;
    this.started = true;
  }

  async resume() {
    if (this.ctx && this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }
  }

  stop() {
    if (!this.started) return;
    try { this.osc.stop(); } catch {}
    try { this.ctx.close(); } catch {}
    this.ctx = null;
    this.osc = null;
    this.gain = null;
    this.filter = null;
    this.analyser = null;
    this.recorderDest = null;
    this.started = false;
  }

  setFrequency(hz) {
    if (!this.started) return;
    const t = this.ctx.currentTime;
    this.osc.frequency.setTargetAtTime(hz, t, this.smoothing);
  }

  setGain(g) {
    if (!this.started) return;
    const t = this.ctx.currentTime;
    this.gain.gain.setTargetAtTime(g, t, this.smoothing);
  }

  setWaveform(type) {
    if (!this.started) return;
    if (['sine', 'triangle', 'sawtooth', 'square'].includes(type)) {
      this.osc.type = type;
    }
  }

  setSmoothing(seconds) {
    this.smoothing = Math.max(0.005, seconds);
  }

  setFilterCutoff(hz) {
    if (!this.started) return;
    const t = this.ctx.currentTime;
    this.filter.frequency.setTargetAtTime(hz, t, 0.05);
  }

  getRecorderStream() {
    return this.recorderDest?.stream || null;
  }

  getAnalyser() {
    return this.analyser || null;
  }
}
