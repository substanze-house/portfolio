import type {ActivityOptions} from './voice-activity.mjs';
export type VoiceMessage={role:'user'|'assistant';content:string};
export type VoiceResult={transcript:string;reply:string;audio:string};
export type VoicePhase='idle'|'permission'|'resuming'|'listening'|'hearing'|'thinking'|'speaking'|'paused'|'error';
export type VoiceState={phase:VoicePhase;message:string;active:boolean};
export interface VoiceAudioDriver {
  open(onFrame:(frame:Float32Array,rate:number)=>void):Promise<void>;
  setListening(enabled:boolean):void;
  play(base64:string,signal:AbortSignal):Promise<void>;
  stopPlayback():void;
  close():void;
}
export type TurnRequest={audio:Blob;voice:string;messages:VoiceMessage[];signal:AbortSignal;endpoint?:string};
export class VoiceRequestError extends Error {constructor(message:string,status:number);status:number;}
export function requestVoiceTurn(request:TurnRequest):Promise<VoiceResult>;
export class ContinuousVoiceSession {
  constructor(options:{createAudio:(onInputEnded:(message?:string)=>void)=>VoiceAudioDriver;request?:(request:TurnRequest)=>Promise<VoiceResult>;onState?:(state:VoiceState)=>void;onLevel?:(level:number)=>void;onResult?:(result:VoiceResult)=>void;now?:()=>number;schedule?:typeof setTimeout;unschedule?:typeof clearTimeout;options?:ActivityOptions&{cooldownMs?:number}});
  phase:VoicePhase;active:boolean;history:VoiceMessage[];
  start(options:{voice:string;messages?:VoiceMessage[]}):Promise<void>;
  interrupt():void;pause(message?:string):void;stop():void;destroy():void;
}
