'use client';
import {Icon} from './icon';
import {customerServicePrompt,businessDiscoveryPrompt} from '@/lib/agent-prompts';

export function AgentButton({mode='text',prompt,label,className='button primary'}:{mode?:'text'|'voice';prompt?:string;label:string;className?:string}){
  return <button className={className} onClick={()=>window.dispatchEvent(new CustomEvent('substanze:open-chat',{detail:{mode,prompt}}))}><Icon name={mode==='voice'?'mic':'chat'} size={18}/>{label}</button>;
}

export function AgentEntry(){return <div className="agent-entry" aria-label="Prueba del agente conversacional de Substanze">
  <div className="agent-entry-top"><span className="agent-emblem"><Icon name="voice" size={27}/></span><div><strong>Conoce Substanze conversando</strong><span>Escríbele o háblale</span></div><span className="agent-demo-tag">Demo</span></div>
  <div className="agent-entry-body"><h2>Tu caso puede empezar<br/>con una pregunta.</h2><p>Cuéntale a qué te dedicas y qué necesitan tus clientes. El agente preparará contigo una demo para tu negocio.</p><div className="agent-entry-suggestions">{[
    ['Entender la app','¿Qué problemas me ayuda a resolver Substanze Studio?'],
    ['Aplicarlo a mi negocio',businessDiscoveryPrompt],
    ['Demo de atención al cliente',customerServicePrompt],
  ].map(([label,prompt])=><AgentButton key={label} label={label} prompt={prompt} className="agent-prompt-link"/>)}</div></div>
  <div className="agent-entry-actions"><AgentButton label="Escribir al agente"/><AgentButton mode="voice" label="Hablar con el agente" className="button secondary"/></div>
  <p className="agent-entry-note">Texto y voz en una misma conversación. Cada modo comprueba su disponibilidad al abrirlo.</p>
</div>}
