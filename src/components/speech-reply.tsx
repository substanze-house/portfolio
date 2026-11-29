'use client';
import {useEffect,useRef,useState} from 'react';
import {Icon} from './icon';

export function SpeechReply({text,voice}:{text:string;voice:string}){
  const [audio,setAudio]=useState('');const [busy,setBusy]=useState(false);const [error,setError]=useState('');
  const abort=useRef<AbortController|null>(null);const url=useRef('');
  useEffect(()=>()=>{abort.current?.abort();if(url.current)URL.revokeObjectURL(url.current);},[]);
  async function listen(){
    setBusy(true);setError('');const c=new AbortController();abort.current=c;
    try{
      const r=await fetch('/api/assistant/speech',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text,voice}),signal:c.signal});
      const data=await r.json();if(!r.ok)throw Error(data.error||'No se pudo preparar la voz.');
      const bytes=Uint8Array.from(atob(data.audio),x=>x.charCodeAt(0));
      url.current=URL.createObjectURL(new Blob([bytes],{type:'audio/wav'}));setAudio(url.current);
    }catch(err){if(!c.signal.aborted)setError(err instanceof Error?err.message:'La voz no está disponible.');}
    finally{if(!c.signal.aborted)setBusy(false);}
  }
  return <div className="speech-reply">{!audio&&<button className="text-button" onClick={listen} disabled={busy}><Icon name="voice" size={15}/>{busy?'Preparando audio…':'Escuchar respuesta'}</button>}{audio&&<audio controls autoPlay src={audio} aria-label="Respuesta hablada del agente"/>}{error&&<p role="alert">{error}</p>}</div>;
}
