'use client';
import {FormEvent,useEffect,useRef,useState} from 'react';
import Link from 'next/link';
import {Icon} from './icon';
import {customerServicePrompt,businessDiscoveryPrompt} from '@/lib/agent-prompts';
import {VoiceDemo} from './voice-demo';
import {SpeechReply} from './speech-reply';

type Message={role:'user'|'assistant';content:string;source?:'voice';audio?:string};
type Mode='text'|'voice';
type Launch={mode?:Mode;prompt?:string};
const starters=[
 ['Conocer Studio','¿Qué problemas me ayuda a resolver Substanze Studio?'],
 ['Aplicarlo a mi negocio',businessDiscoveryPrompt],
 ['Demo de atención al cliente',customerServicePrompt],
];

export function Assistant(){
 const dialog=useRef<HTMLDialogElement>(null);const trigger=useRef<HTMLButtonElement>(null);const input=useRef<HTMLInputElement>(null);const bottom=useRef<HTMLDivElement>(null);
 const requestAbort=useRef<AbortController|null>(null);const statusAbort=useRef<AbortController|null>(null);const generation=useRef(0);const audioUrls=useRef<string[]>([]);
 const [messages,setMessages]=useState<Message[]>([]);const [draft,setDraft]=useState('');const [busy,setBusy]=useState(false);const [voiceBusy,setVoiceBusy]=useState(false);const [mode,setMode]=useState<Mode>('text');const [isOpen,setIsOpen]=useState(false);
 const [status,setStatus]=useState('Sin comprobar');const [voices,setVoices]=useState<{id:string;label:string}[]>([]);const [error,setError]=useState('');
 useEffect(()=>{
  const listener=(e:Event)=>{void open((e as CustomEvent<Launch>).detail||{});};
  window.addEventListener('substanze:open-chat',listener);
  return()=>{requestAbort.current?.abort();statusAbort.current?.abort();audioUrls.current.forEach(u=>URL.revokeObjectURL(u));window.removeEventListener('substanze:open-chat',listener);};
 },[]);
 useEffect(()=>{if(isOpen&&mode==='text')input.current?.focus();},[mode,isOpen]);
 useEffect(()=>{if(voiceBusy)dialog.current?.querySelectorAll('audio').forEach(a=>a.pause());},[voiceBusy]);
 useEffect(()=>{bottom.current?.scrollIntoView({block:'nearest'});},[messages,busy]);
 async function open(launch:Launch={}){
  setMode(launch.mode||'text');setIsOpen(true);if(launch.prompt)setDraft(launch.prompt);
  if(!dialog.current?.open)dialog.current?.showModal();
  setStatus('Comprobando disponibilidad…');statusAbort.current?.abort();const c=new AbortController();statusAbort.current=c;
  try{const r=await fetch('/api/assistant/status',{signal:c.signal});const data=await r.json();if(!r.ok)throw Error();if(c.signal.aborted)return;setVoices(Array.isArray(data.voices)?data.voices:[]);setStatus(data.chat?'Agente disponible':'Agente sin conectar');}catch{if(!c.signal.aborted){setVoices([]);setStatus('No se pudo comprobar la conexión');}}
 }
 function close(){generation.current++;requestAbort.current?.abort();statusAbort.current?.abort();dialog.current?.querySelectorAll('audio').forEach(a=>a.pause());setBusy(false);setVoiceBusy(false);setIsOpen(false);dialog.current?.close();trigger.current?.focus();}
 function reset(){generation.current++;requestAbort.current?.abort();audioUrls.current.forEach(u=>URL.revokeObjectURL(u));audioUrls.current=[];setMessages([]);setDraft('');setError('');setBusy(false);}
 const history=messages.slice(-10).map(({role,content})=>({role,content:content.slice(0,2000)}));
 async function sendText(value:string){
  const content=value.trim();if(!content||busy||voiceBusy)return;
  const next=[...messages,{role:'user' as const,content}];setMessages(next);setDraft('');setBusy(true);setError('');
  const token=++generation.current;const c=new AbortController();requestAbort.current=c;
  try{
   const r=await fetch('/api/assistant/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:[...history,{role:'user',content}]}),signal:c.signal});
   const data=await r.json();if(!r.ok)throw Error(data.error||'No se pudo completar la respuesta.');if(typeof data.reply!=='string'||!data.reply.trim())throw Error('El agente no devolvió una respuesta.');
   if(token!==generation.current||c.signal.aborted)return;
   setMessages([...next,{role:'assistant',content:data.reply}]);setStatus('Respuesta del agente local');
  }catch(err){if(!c.signal.aborted&&token===generation.current)setError(err instanceof Error?err.message:'No se pudo conectar.');}
  finally{if(token===generation.current)setBusy(false);}
 }
 function receiveVoice(result:{transcript:string;reply:string;audio:string}){
  const bytes=Uint8Array.from(atob(result.audio),x=>x.charCodeAt(0));const url=URL.createObjectURL(new Blob([bytes],{type:'audio/wav'}));audioUrls.current.push(url);
  setMessages(current=>[...current,{role:'user',content:result.transcript,source:'voice'},{role:'assistant',content:result.reply,audio:url}]);setError('');setStatus('Respuesta de voz del agente local');
 }
 function send(e:FormEvent){e.preventDefault();void sendText(draft);}
 const occupied=busy||voiceBusy;
 return <>
  <button ref={trigger} className="chat-launch" onClick={()=>open()}><Icon name="chat"/>Habla con Substanze <Icon name="mic" size={15}/></button>
  <dialog ref={dialog} className="assistant-dialog agent-dialog" onCancel={close} onClick={e=>{if(e.target===dialog.current)close();}} aria-labelledby="chat-title">
   <div className="assistant-header"><div><h2 id="chat-title">Agente Substanze</h2><p role="status"><span className="status-dot"/>{status}</p></div><button className="icon-button" onClick={close} aria-label="Cerrar conversación"><Icon name="close"/></button></div>
   <div className="agent-mode-bar"><div aria-label="Modo de conversación"><button onClick={()=>setMode('text')} aria-pressed={mode==='text'} disabled={busy}><Icon name="chat" size={16}/>Escribir</button><button onClick={()=>setMode('voice')} aria-pressed={mode==='voice'} disabled={busy}><Icon name="mic" size={16}/>Hablar</button></div><button className="agent-reset" onClick={reset} disabled={occupied||!messages.length}>Nueva conversación</button></div>
   <div className="chat-scroll">
    {!messages.length&&<div className="chat-intro"><span className="brandmark"><Icon name="voice" size={24}/></span><h3>Cuéntame qué quieres resolver.</h3><p>Cuéntame a qué se dedica tu negocio y qué suelen preguntar tus clientes. Prepararemos una demo para tu caso, por chat o voz.</p><div className="agent-starters">{starters.map(([label,prompt])=><button key={label} onClick={()=>{void sendText(prompt);}} disabled={occupied}>{label}<Icon name="arrow" size={15}/></button>)}</div></div>}
    <div role="log" aria-label="Conversación con el agente">{messages.map((m,i)=><div key={i} className={`chat-message ${m.role}`}><small>{m.role==='user'?m.source==='voice'?'Tú · Voz':'Tú':'Agente Substanze'}</small><p>{m.content}</p>{m.role==='assistant'&&(m.audio?<audio controls={!voiceBusy} onPlay={e=>{if(voiceBusy)e.currentTarget.pause();}} src={m.audio} aria-label="Respuesta hablada del agente"/>:isOpen&&!voiceBusy&&voices.length>0&&<SpeechReply text={m.content} voice={voices[0].id}/>)}</div>)}</div>
    {busy&&<p role="status" className="loading-text">El agente está preparando la respuesta…</p>}
    {error&&<div role="alert" className="error-box">{error}<Link href="/contacto" onClick={close}>Contactar con el equipo</Link></div>}<div ref={bottom}/>
   </div>
   {mode==='text'?<form onSubmit={send} className="chat-form"><label className="sr-only" htmlFor="chat-input">Tu mensaje al agente</label><input ref={input} id="chat-input" value={draft} onChange={e=>setDraft(e.target.value)} maxLength={2000} placeholder="Cuéntame tu caso o haz una pregunta…" autoComplete="off" disabled={occupied}/><button className="button primary" disabled={occupied||!draft.trim()} aria-label="Enviar mensaje"><Icon name="arrow"/></button></form>:isOpen&&<VoiceDemo embedded messages={history} onResult={receiveVoice} onBusyChange={setVoiceBusy} disabled={busy}/>}
   <p className="chat-privacy">Agente de demostración · La IA puede equivocarse. Evita datos personales.<br/>Tu conversación no crea agentes ni modifica proyectos de la app.</p>
  </dialog>
 </>;
}
