// Microphone samples stay on this device until the session sends a completed turn.
class SubstanzeInput extends AudioWorkletProcessor {
  constructor() { super(); this.buffer = new Float32Array(2048); this.offset = 0; }
  process(inputs) {
    const channel = inputs[0]?.[0];
    if (channel) for (const value of channel) {
      this.buffer[this.offset++] = value;
      if (this.offset === this.buffer.length) {
        this.port.postMessage(this.buffer, [this.buffer.buffer]);
        this.buffer = new Float32Array(2048); this.offset = 0;
      }
    }
    return true; // Outputs remain silent: the microphone is never routed to the speakers.
  }
}
registerProcessor('substanze-input', SubstanzeInput);
