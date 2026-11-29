// AudioContext playback is unlocked by the single explicit start/resume gesture.
export class BrowserVoiceAudio {
  constructor({inputFactory, workletUrl = '/voice/input-worklet.js', onInputEnded = () => {}} = {}) {
    this.inputFactory = inputFactory; this.workletUrl = workletUrl; this.onInputEnded = onInputEnded;
    this.closed = false; this.enabled = false; this.player = null;
  }
  async open(onFrame) {
    const Context = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!Context || (!this.inputFactory && !navigator.mediaDevices?.getUserMedia)) throw Error('Este navegador no permite la conversación de voz. Usa localhost o HTTPS, o continúa por chat.');
    this.context = new Context();
    await this.context.resume();
    if (this.closed) throw new DOMException('Cancelled', 'AbortError');
    const context = this.context;
    if (!context.audioWorklet) throw Error('Este navegador no permite detectar la voz localmente. Puedes continuar por chat.');
    const stream = await (this.inputFactory ? this.inputFactory(context) : navigator.mediaDevices.getUserMedia({audio: {channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true}}));
    if (this.closed) { stream.getTracks().forEach(track => track.stop()); throw new DOMException('Cancelled', 'AbortError'); }
    this.stream = stream; this.setListening(false);
    stream.getAudioTracks().forEach(track => { track.onended = () => { if (!this.closed) this.onInputEnded(); }; });
    await context.audioWorklet.addModule(this.workletUrl);
    if (this.closed) throw new DOMException('Cancelled', 'AbortError');
    this.source = context.createMediaStreamSource(stream);
    this.worklet = new AudioWorkletNode(context, 'substanze-input', {numberOfInputs: 1, numberOfOutputs: 1, outputChannelCount: [1]});
    this.worklet.port.onmessage = event => { if (!this.closed && this.enabled) onFrame(event.data, context.sampleRate); };
    this.source.connect(this.worklet); this.worklet.connect(context.destination);
    context.onstatechange = () => { if (!this.closed && context.state !== 'running') this.onInputEnded('El navegador ha pausado el audio. Reanuda la conversación para volver a escucharte.'); };
  }
  setListening(enabled) {
    this.enabled = enabled;
    this.stream?.getAudioTracks().forEach(track => { track.enabled = enabled; });
  }
  async play(base64, signal) {
    this.stopPlayback();
    if (signal.aborted || this.closed) throw new DOMException('Cancelled', 'AbortError');
    const bytes = Uint8Array.from(atob(base64), value => value.charCodeAt(0));
    const buffer = await this.context.decodeAudioData(bytes.buffer);
    if (signal.aborted || this.closed) throw new DOMException('Cancelled', 'AbortError');
    if (this.context.state !== 'running') throw Error('El navegador ha pausado el sonido. Pulsa Reanudar conversación para activarlo.');
    const source = this.context.createBufferSource(); source.buffer = buffer; source.connect(this.context.destination);
    return new Promise((resolve, reject) => {
      const cleanup = () => { signal.removeEventListener('abort', abort); source.onended = null; source.disconnect(); if (this.player === source) this.player = null; };
      const abort = () => { try { source.stop(); } catch {} cleanup(); reject(new DOMException('Cancelled', 'AbortError')); };
      source.onended = () => { cleanup(); resolve(); };
      signal.addEventListener('abort', abort, {once: true}); this.player = source; source.start();
    });
  }
  stopPlayback() { if (this.player) { try { this.player.stop(); } catch {} this.player = null; } }
  close() {
    if (this.closed) return;
    this.closed = true; this.enabled = false; this.stopPlayback();
    this.stream?.getTracks().forEach(track => { track.onended = null; track.stop(); });
    this.source?.disconnect();
    if (this.worklet) { this.worklet.port.onmessage = null; this.worklet.port.close(); this.worklet.disconnect(); }
    if (this.context) { this.context.onstatechange = null; if (this.context.state !== 'closed') void this.context.close().catch(() => {}); }
  }
}
