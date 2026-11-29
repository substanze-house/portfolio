import type {VoiceAudioDriver} from './continuous-voice.mjs';
export class BrowserVoiceAudio implements VoiceAudioDriver {
  constructor(options?:{inputFactory?:(context:AudioContext)=>Promise<MediaStream>;workletUrl?:string;onInputEnded?:(message?:string)=>void});
  open(onFrame:(frame:Float32Array,rate:number)=>void):Promise<void>;
  setListening(enabled:boolean):void;
  play(base64:string,signal:AbortSignal):Promise<void>;
  stopPlayback():void;close():void;
}
