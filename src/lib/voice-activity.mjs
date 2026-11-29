// Local energy-based endpointing. No network, browser recognition or model download.
export const VOICE_DEFAULTS = Object.freeze({
  attackMs: 100, silenceMs: 950, minSpeechMs: 140, maxTurnMs: 20_000,
  preRollMs: 350, threshold: .012, releaseRatio: .65,
});

export class VoiceActivity {
  constructor(options = {}) { this.options = {...VOICE_DEFAULTS, ...options}; this.reset(); }
  reset() { this.started = false; this.attack = 0; this.voiced = 0; this.silence = 0; this.elapsed = 0; this.noise = .002; }
  push(samples, sampleRate) {
    const ms = samples.length / sampleRate * 1000;
    let energy = 0;
    for (const value of samples) energy += Number.isFinite(value) ? value * value : 0;
    const rms = Math.sqrt(energy / Math.max(1, samples.length));
    const gate = Math.max(this.options.threshold, Math.min(.065, this.noise * 3));
    const voiced = rms >= gate * (this.started ? this.options.releaseRatio : 1);
    let event = null;
    if (!this.started) {
      if (voiced) this.attack += ms;
      else { this.attack = 0; this.noise = this.noise * .98 + Math.min(rms, gate) * .02; }
      if (this.attack >= this.options.attackMs) {
        this.started = true; this.voiced = this.attack; this.elapsed = this.attack; event = 'start';
      }
    } else {
      this.elapsed += ms;
      if (voiced) { this.voiced += ms; this.silence = 0; }
      else this.silence += ms;
      if (this.elapsed >= this.options.maxTurnMs) event = 'limit';
      else if (this.silence >= this.options.silenceMs) event = this.voiced >= this.options.minSpeechMs ? 'end' : 'discard';
    }
    return {event, rms, level: Math.min(1, rms / .12)};
  }
}

export function encodeVoiceWav(chunks, inputRate, outputRate = 16_000) {
  if (!Number.isFinite(inputRate) || inputRate < 8000 || inputRate > 192_000) throw Error('Frecuencia de audio no válida.');
  const length = chunks.reduce((n, chunk) => n + chunk.length, 0);
  if (!length || length / inputRate > 22) throw Error('La intervención es demasiado larga.');
  const input = new Float32Array(length);
  let offset = 0;
  for (const chunk of chunks) { input.set(chunk, offset); offset += chunk.length; }
  const count = Math.max(1, Math.floor(length * outputRate / inputRate));
  const bytes = new ArrayBuffer(44 + count * 2); const view = new DataView(bytes);
  const write = (at, word) => { for (let i = 0; i < word.length; i++) view.setUint8(at + i, word.charCodeAt(i)); };
  write(0, 'RIFF'); view.setUint32(4, 36 + count * 2, true); write(8, 'WAVE'); write(12, 'fmt ');
  view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true);
  view.setUint32(24, outputRate, true); view.setUint32(28, outputRate * 2, true); view.setUint16(32, 2, true); view.setUint16(34, 16, true);
  write(36, 'data'); view.setUint32(40, count * 2, true);
  // Area averaging preserves the speech envelope while reducing high-rate microphone PCM.
  const ratio = inputRate / outputRate;
  for (let i = 0; i < count; i++) {
    const start = i * ratio, end = Math.min(length, (i + 1) * ratio);
    let sum = 0, weight = 0;
    for (let j = Math.floor(start); j < Math.ceil(end); j++) {
      const part = Math.min(end, j + 1) - Math.max(start, j);
      if (part > 0) { sum += (Number.isFinite(input[j]) ? input[j] : 0) * part; weight += part; }
    }
    const value = Math.max(-1, Math.min(1, weight ? sum / weight : 0));
    view.setInt16(44 + i * 2, Math.round(value * (value < 0 ? 32768 : 32767)), true);
  }
  return new Blob([bytes], {type: 'audio/wav'});
}
