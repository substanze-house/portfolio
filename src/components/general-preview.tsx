'use client';
import {useState} from 'react';
import {Icon} from './icon';
import {AgentButton} from './agent-entry';

const examples=[
 {name:'Resolver una duda',question:'No encuentro la información que necesito.',answer:'Cuéntame qué quieres resolver y te ayudo a identificar el siguiente paso.',criterion:'Pedir el contexto que falta antes de responder.'},
 {name:'Solicitar una cita',question:'¿Puedo reservar para mañana?',answer:'¿Qué horario prefieres? La reserva tendría que confirmarse después de consultar la disponibilidad.',criterion:'Distinguir una solicitud de una confirmación.'},
 {name:'Orientar una compra',question:'¿Qué opción me conviene?',answer:'¿Qué necesitas y qué es lo más importante para ti al elegir?',criterion:'Entender la necesidad antes de recomendar.'},
];

export function GeneralPreview({compact=false}:{compact?:boolean}){
 const [step,setStep]=useState(0);const [example,setExample]=useState(0);const [channel,setChannel]=useState('Chat');const selected=examples[example];
 return <section className={`general-preview ${compact?'preview-compact':''}`} aria-label="Demo general de la app Substanze Studio">
  <div className="preview-header"><span><span className="brandmark"><Icon name="voice" size={22}/></span><strong>substanze<span> Studio</span></strong></span><span>Vista simplificada · Demo</span></div>
  <div className="preview-layout"><nav aria-label="Pasos de la demo general">{[['Definir el agente','agent'],['Ensayar una conversación','chat'],['Revisar el resultado','check']].map(([name,icon],i)=><button key={name} aria-pressed={step===i} onClick={()=>setStep(i)}><Icon name={icon} size={18}/><span>{name}</span></button>)}</nav>
   <div className="preview-main">
    <div className="preview-context"><label>Ejemplo<select aria-label="Ejemplo de la demo" value={example} onChange={e=>setExample(Number(e.target.value))}>{examples.map((e,i)=><option key={e.name} value={i}>{e.name}</option>)}</select></label><span>Datos de ejemplo</span></div>
    <div className="preview-stage" key={`${step}-${example}-${channel}`} aria-live="polite">
     {step===0?<><p className="section-kicker">Define para qué existe</p><h3>Un propósito claro.<br/>Un agente con límites.</h3><div className="preview-fields"><div><span>Objetivo</span><strong>{selected.name}</strong></div><div><span>Canal del ejemplo</span><div className="preview-channels">{['Chat','Voz'].map(name=><button key={name} aria-pressed={channel===name} onClick={()=>setChannel(name)}>{name}</button>)}</div></div><div><span>Criterio de respuesta</span><p>{selected.criterion}</p></div></div></>:
     step===1?<><p className="section-kicker">Observa el recorrido</p><h3>Una conversación de ejemplo.</h3><div className="preview-dialogue"><p><small>Persona de prueba</small>{selected.question}</p><p><small>Agente · Respuesta escrita de ejemplo</small>{selected.answer}</p></div><p className="preview-hint">{channel==='Voz'?'Aquí mostramos el texto del ejemplo. Puedes probar la voz real con el agente de esta web.':'Este recorrido usa respuestas escritas. El agente de esta web genera sus propias respuestas.'}</p></>:
     <><p className="section-kicker">Revisa antes de avanzar</p><h3>Comprueba lo que importa.</h3><div className="preview-review"><Icon name="target" size={24}/><div><strong>Criterio del ejemplo</strong><p>{selected.criterion}</p></div></div><div className="preview-review"><Icon name="chat" size={24}/><div><strong>Evidencia para revisar</strong><p>{selected.answer}</p></div></div><p className="preview-hint">Revisión ilustrativa. La demo no ejecuta una evaluación automática ni guarda datos en Studio.</p></>}
    </div>
    <div className="preview-footer"><span>Conoce la app, sin configurar un proyecto.</span><button className="text-button" onClick={()=>setStep((step+1)%3)}>{step===2?'Volver al inicio':'Siguiente paso'}<Icon name="arrow" size={16}/></button></div>
   </div>
  </div><div className="preview-invitation"><p>¿Prefieres verlo en una conversación real?</p><AgentButton label="Probar nuestro agente" className="text-link"/></div>
 </section>;
}
