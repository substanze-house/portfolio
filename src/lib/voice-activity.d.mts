export type ActivityOptions={attackMs?:number;silenceMs?:number;minSpeechMs?:number;maxTurnMs?:number;preRollMs?:number;threshold?:number;releaseRatio?:number};
export const VOICE_DEFAULTS:Readonly<Required<ActivityOptions>>;
export class VoiceActivity {
  constructor(options?:ActivityOptions);
  reset():void;
  push(samples:Float32Array,sampleRate:number):{event:null|'start'|'end'|'discard'|'limit';rms:number;level:number};
}
export function encodeVoiceWav(chunks:Float32Array[],inputRate:number,outputRate?:number):Blob;
