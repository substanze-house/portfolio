'use client';
import {useEffect,useId,useRef,useState} from 'react';
import {Icon} from './icon';
import {AgentButton} from './agent-entry';
import {ContinuousVoiceSession,type VoiceMessage,type VoiceResult,type VoiceState} from '@/lib/continuous-voice.mjs';
import {BrowserVoiceAudio} from '@/lib/browser-voice-audio.mjs';

type Voice={id:string;label:string};
type VoiceProps={disabled?:boolean;embedded?:boolean;messages?:VoiceMessage[];onResult?:(result:VoiceResult)=>void;onBusyChange?:(busy:boolean)=>void};

export function VoiceDemo(props:VoiceProps={}){
 if(props.embedded)return <ContinuousVoice {...props}/>;
 return <div className="voice-demo unified-voice-entry"><div className="voice-demo-top"><span><Icon name="voice" size={18}/> Una misma conversación, por texto y voz</span></div><div className="voice-controls"><h3>Activa la voz y conversa.</h3><p>Háblale con naturalidad. Detecta tus pausas, responde en voz alta y vuelve a escucharte, manteniendo el contexto del chat.</p><div className="actions"><AgentButton mode="voice" label="Hablar con el agente"/><AgentButton label="Prefiero escribir" className="button secondary"/></div><p className="voice-privacy">Activas el micrófono una vez. Puedes pausar o terminar cuando quieras.</p></div></div>;
}

function ContinuousVoice({disabled=false,messages=[],onResult,onBusyChange}:VoiceProps){
 const profileId=useId();const session=useRef<ContinuousVoiceSession|null>(null);const statusAbort=useRef<AbortController|null>(null);const mounted=useRef(false);
 const latest=useRef({messages,onResult,onBusyChange});latest.current={messages,onResult,onBusyChange};
 const [voices,setVoices]=useState<Voice[]>([]);const [voice,setVoice]=useState('');const [ready,setReady]=useState(false);const [checking,setChecking]=useState(true);const [level,setLevel]=useState(0);
 const [state,setState]=useState<VoiceState>({phase:'idle',message:'Comprobando la voz local…',active:false});
 useEffect(()=>{
  mounted.current=true;
  const controller=new ContinuousVoiceSession({
   createAudio:onInputEnded=>new BrowserVoiceAudio({onInputEnded}),
   onState:next=>{if(!mounted.current)return;setState(next);latest.current.onBusyChange?.(next.active);},
   onLevel:value=>{if(mounted.current)setLevel(value);},
   onResult:result=>latest.current.onResult?.(result),
  });session.current=controller;
  const hidden=()=>{if(document.hidden&&controller.active)controller.pause('Conversación en pausa al salir de la pestaña. El micrófono está cerrado.');};
  const pageHide=()=>{if(controller.active)controller.pause('Conversación en pausa. El micrófono está cerrado.');};
  document.addEventListener('visibilitychange',hidden);window.addEventListener('pagehide',pageHide);
  void check();
  return()=>{mounted.current=false;statusAbort.current?.abort();controller.destroy();latest.current.onBusyChange?.(false);document.removeEventListener('visibilitychange',hidden);window.removeEventListener('pagehide',pageHide);};
 },[]);
 async function check(){
  statusAbort.current?.abort();const c=new AbortController();statusAbort.current=c;setChecking(true);setReady(false);
  try{
   const r=await fetch('/api/assistant/status',{signal:c.signal});const data=await r.json();if(!r.ok)throw Error();if(c.signal.aborted||!mounted.current)return;
   const available:Voice[]=Array.isArray(data.voices)?data.voices:[];const connected=Boolean(data.voice&&available.length);
   setVoices(available);setVoice(current=>available.some(v=>v.id===current)?current:available[0]?.id||'');setReady(connected);
   setState({phase:'idle',active:false,message:connected?'Activa la conversación una vez. Escucharé tus pausas y responderé automáticamente.':'La voz local no está conectada. Puedes continuar por chat.'});
  }catch{if(!c.signal.aborted&&mounted.current){setVoices([]);setState({phase:'error',active:false,message:'No se pudo comprobar la voz local. Reintenta o continúa por chat.'});}}
  finally{if(!c.signal.aborted&&mounted.current)setChecking(false);}
 }
 function start(){if(ready&&!disabled)void session.current?.start({voice,messages:latest.current.messages});}
 const phaseLabel={idle:'Voz continua',permission:'Preparando',resuming:'Un momento',listening:'Te escucho',hearing:'Escuchando',thinking:'Preparando respuesta',speaking:'Hablando',paused:'En pausa',error:'Voz pausada'}[state.phase];
 return <div className={`voice-demo voice-embedded continuous-voice phase-${state.phase}`}>
  <div className="voice-controls">
   <div className="voice-session-heading"><span><span className={`voice-session-dot ${state.active?'active':''}`}/>{phaseLabel}</span><span>Local · Automático</span></div>
   <label htmlFor={profileId}>Voz de la conversación</label><select id={profileId} value={voice} onChange={e=>setVoice(e.target.value)} disabled={!voices.length||state.active||checking}>{!voices.length&&<option>{checking?'Comprobando voces…':'Ninguna voz conectada'}</option>}{voices.map(v=><option key={v.id} value={v.id}>{v.label}</option>)}</select>
   <p role="status" className="voice-status">{state.message}</p>
   {state.active&&<div className="voice-input-meter" aria-hidden="true"><i style={{width:`${Math.round(level*100)}%`}}/></div>}
   <div className="actions">
    {state.active?<><button className="button secondary" onClick={()=>session.current?.pause()}>Pausar</button>{state.phase==='speaking'&&<button className="button primary" onClick={()=>session.current?.interrupt()}><Icon name="mic" size={16}/>Interrumpir y hablar</button>}<button className="text-button" onClick={()=>session.current?.stop()}>Terminar voz</button></>:<><button className="button primary" onClick={ready?start:check} disabled={checking||disabled}><Icon name="mic" size={17}/>{checking?'Comprobando…':!ready?'Comprobar voz local':['paused','error'].includes(state.phase)?'Reanudar conversación':'Iniciar conversación de voz'}</button>{ready&&<button className="text-button" onClick={check} disabled={checking||disabled}>Comprobar conexión</button>}</>}
   </div>
   <p className="voice-privacy">{state.active?'El micrófono escucha cuando indica «Te escucho». Se pausa mientras el agente responde.':'El micrófono se activa solo al iniciar o reanudar. Pausar, terminar o cerrar lo desconecta.'} Todo se procesa en este equipo.</p>
  </div>
 </div>;
}
