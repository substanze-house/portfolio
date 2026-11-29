import {VoiceActivity, VOICE_DEFAULTS, encodeVoiceWav} from './voice-activity.mjs';

export class VoiceRequestError extends Error {
  constructor(message, status) { super(message); this.status = status; }
}

export async function requestVoiceTurn({audio, voice, messages, signal, endpoint = '/api/assistant/voice'}) {
  const form = new FormData(); form.append('audio', audio, 'intervencion.wav'); form.append('voice', voice);
  form.append('messages', JSON.stringify(messages.slice(-10)));
  const response = await fetch(endpoint, {method: 'POST', body: form, signal});
  const data = await response.json();
  if (!response.ok) throw new VoiceRequestError(data.error || 'No se pudo completar la respuesta de voz.', response.status);
  if (typeof data.transcript !== 'string' || !data.transcript.trim() || typeof data.reply !== 'string' || !data.reply.trim() || typeof data.audio !== 'string' || !data.audio) throw Error('La respuesta de voz está incompleta. Puedes continuar por chat.');
  return data;
}

// Session owns capture, one in-flight turn, automatic playback, and cleanup.
// Hardware and transport are injectable so the exact controller can be tested without a real mic.
export class ContinuousVoiceSession {
  constructor({createAudio, request = requestVoiceTurn, onState = () => {}, onLevel = () => {}, onResult = () => {}, now = () => performance.now(), schedule = (fn, ms) => setTimeout(fn, ms), unschedule = id => clearTimeout(id), options = {}}) {
    Object.assign(this, {createAudio, request, onState, onLevel, onResult, now, schedule, unschedule});
    this.options = {...VOICE_DEFAULTS, cooldownMs: 300, ...options}; this.phase = 'idle'; this.epoch = 0; this.active = false; this.history = []; this.timer = null; this.failures = 0;
  }
  emit(phase, message) { this.phase = phase; this.onState({phase, message, active: this.active}); }
  resetCapture() { this.vad = new VoiceActivity(this.options); this.ring = []; this.ringMs = 0; this.segment = null; this.segmentMs = 0; this.onLevel(0); }
  async start({voice, messages = []}) {
    if (this.active) return;
    this.stopResources(); const token = ++this.epoch; this.active = true; this.voice = voice;
    this.history = messages.slice(-10).map(({role, content}) => ({role, content: content.slice(0, 2000)})); this.failures = 0;
    this.emit('permission', 'Preparando el micrófono y el sonido…');
    const audio = this.createAudio(message => { if (this.audio === audio && this.active) this.fail(message || 'Se ha desconectado el micrófono. Compruébalo y reanuda la conversación.'); });
    this.audio = audio;
    try {
      await audio.open((frame, rate) => { if (this.audio === audio) this.receive(frame, rate); });
      if (token !== this.epoch || !this.active) { audio.close(); return; }
      this.listenAfter(token);
    } catch (error) {
      audio.close();
      if (token === this.epoch && this.active) this.fail(error?.name === 'NotAllowedError' ? 'No has permitido el micrófono. Puedes autorizarlo en el navegador o continuar por chat.' : error?.message || 'No se pudo abrir el micrófono.');
    }
  }
  listenAfter(token, message = 'Te escucho. Habla con naturalidad; responderé cuando termines.') {
    if (!this.active || token !== this.epoch) return;
    this.audio.setListening(false); this.resetCapture();
    this.emit('resuming', 'Volviendo a escucharte…');
    this.timer = this.schedule(() => {
      this.timer = null;
      if (!this.active || token !== this.epoch) return;
      this.audio.setListening(true); this.emit('listening', message);
    }, this.options.cooldownMs);
  }
  receive(frame, rate, token = this.epoch) {
    if (!this.active || token !== this.epoch || !['listening', 'hearing'].includes(this.phase)) return;
    const samples = new Float32Array(frame); const ms = samples.length / rate * 1000;
    const state = this.vad.push(samples, rate);
    if (!this.lastLevel || this.now() - this.lastLevel >= 100) { this.lastLevel = this.now(); this.onLevel(state.level); }
    if (!this.segment) {
      this.ring.push(samples); this.ringMs += ms;
      while (this.ring.length > 1 && this.ringMs - this.ring[0].length / rate * 1000 >= this.options.preRollMs) this.ringMs -= this.ring.shift().length / rate * 1000;
      if (state.event === 'start') { this.segment = this.ring; this.segmentMs = this.ringMs; this.ring = []; this.ringMs = 0; this.emit('hearing', 'Te estoy escuchando…'); }
    } else { this.segment.push(samples); this.segmentMs += ms; }
    if (state.event === 'discard') { this.resetCapture(); this.emit('listening', 'Te escucho. Puedes continuar.'); }
    else if (this.segment && (state.event === 'end' || state.event === 'limit' || this.segmentMs >= this.options.maxTurnMs)) {
      const chunks = this.segment; this.segment = null;
      this.audio.setListening(false); this.onLevel(0); this.emit('thinking', 'Estoy preparando la respuesta…');
      void this.finish(chunks, rate, token);
    }
  }
  async finish(chunks, rate, token) {
    const controller = new AbortController(); this.requestAbort = controller;
    try {
      const audio = encodeVoiceWav(chunks, rate);
      const result = await this.request({audio, voice: this.voice, messages: this.history.slice(-10), signal: controller.signal});
      if (!this.active || token !== this.epoch || controller.signal.aborted) return;
      this.history = [...this.history, {role: 'user', content: result.transcript.slice(0, 2000)}, {role: 'assistant', content: result.reply.slice(0, 2000)}].slice(-10);
      this.onResult(result); this.failures = 0;
      this.playAbort = new AbortController(); this.emit('speaking', 'El agente está hablando. Después volveré a escucharte.');
      await this.audio.play(result.audio, this.playAbort.signal);
      if (this.active && token === this.epoch) this.listenAfter(token);
    } catch (error) {
      if (!this.active || token !== this.epoch || controller.signal.aborted) return;
      if (error?.status === 422 && ++this.failures < 3) {
        this.listenAfter(token, 'No he distinguido bien lo que has dicho. Te escucho de nuevo.');
        // The next listening state remains live; no empty turn is added to the history.
      } else this.fail(error?.status === 422 ? 'No distingo bien la voz. Reduce el ruido o acércate al micrófono y reanuda.' : error?.message || 'No se pudo completar la respuesta. Puedes reanudar o continuar por chat.');
    }
  }
  interrupt() {
    if (!this.active || this.phase !== 'speaking') return;
    // Increment token to invalidate the old playback continuation, but keep the same input session.
    const token = ++this.epoch; this.playAbort?.abort(); this.audio.stopPlayback();
    this.listenAfter(token);
  }
  pause(message = 'Conversación en pausa. El micrófono está cerrado.') {
    this.epoch++; this.active = false; this.stopResources(); this.emit('paused', message);
  }
  fail(message) { this.epoch++; this.active = false; this.stopResources(); this.emit('error', message); }
  stop() { this.epoch++; this.active = false; this.stopResources(); this.emit('idle', 'Voz terminada. Puedes seguir escribiendo o iniciar otra conversación de voz.'); }
  stopResources() {
    if (this.timer !== null) this.unschedule(this.timer); this.timer = null;
    this.requestAbort?.abort(); this.playAbort?.abort(); this.audio?.close(); this.audio = null;
    this.resetCapture();
  }
  destroy() { this.epoch++; this.active = false; this.stopResources(); }
}
