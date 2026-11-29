'use client';
import {FormEvent,useId,useRef,useState} from 'react';
import Link from 'next/link';
import {createDemoData,runDemo} from '@/lib/studio-demo-model';
import ResultsDashboard from './results-dashboard';
import {Badge,Icon,Empty} from './ui';

const navigation=[['Dashboard','home'],['Agentes','agent'],['Voces regionales','voice'],['Proyectos','folder'],['Simulaciones','play'],['Conversaciones','chat'],['Conectores','plug']];

export default function StudioDemo({compact=false}:{compact?:boolean}){
  const [data,setData]=useState(createDemoData);
  const [project,setProject]=useState('');
  const [view,setView]=useState('Dashboard');
  const [focused,setFocused]=useState('web-run-2');
  const [conversationId,setConversationId]=useState('web-conversation-2');
  const [scenario,setScenario]=useState('cita');
  const [agent,setAgent]=useState('lucia');
  const [notice,setNotice]=useState('');
  const sequence=useRef(3);
  const dialog=useRef<HTMLDialogElement>(null);
  const prefix=useId();
  const agents=data.agents.filter(a=>!project||a.project_id===project);
  const ids=new Set(agents.map(a=>a.id));
  const runs=data.simulations.filter(s=>ids.has(s.agent_id));
  const conversations=data.conversations.filter(c=>ids.has(c.agent_id));
  const selected=conversations.find(c=>c.id===conversationId)||conversations[0];
  function navigate(name:string){setView(name);setNotice(`Vista ${name}.`);}
  function prepare(id?:string){setScenario(id||'cita');setAgent(agents.find(a=>a.status==='ready')?.id||agents[0].id);dialog.current?.showModal();}
  function simulate(e:FormEvent){
    e.preventDefault();
    const result=runDemo(data,agent,scenario,sequence.current++);
    setData(result.data);setFocused(result.run.id);setConversationId(result.run.conversation_id);
    setView('Dashboard');dialog.current?.close();
    setNotice(`Ensayo demo completado: ${data.scenarios.find(s=>s.id===scenario)?.name}. Conversación, actividad y cobertura actualizadas.`);
  }
  function reset(){setData(createDemoData());setProject('');setView('Dashboard');setFocused('web-run-2');setConversationId('web-conversation-2');sequence.current=3;setNotice('Demo reiniciada: dos ensayos y dos de tres escenarios explorados.');}
  function chooseProject(value:string){setProject(value);setFocused('');setConversationId('');setNotice(value?'Proyecto seleccionado. Los resultados muestran solo sus agentes y ensayos.':'Mostrando todos los proyectos.');}
  return <section className={`studio-demo-host ${compact?'studio-demo-compact':''}`} aria-label="Demo interactiva de Substanze Studio">
    <div className="studio-demo-intro"><p><span/>Demo web de la app · Datos de ejemplo</p><button onClick={reset}>Reiniciar demo <Icon name="arrow" size={14}/></button></div>
    <div className="studio-demo">
      <aside className="sidebar">
        <button className="brand" onClick={()=>navigate('Dashboard')} aria-label="Inicio de la demo de Studio"><span className="brand-mark"><Icon name="voice" size={24}/></span><span>substanze<span className="brand-dot">.</span><small>Studio</small></span></button>
        <div className="product-intro"><span className="product-icon"><Icon name="agent" size={28}/></span><h3>Agent Studio<br/>&amp; Simulator</h3><p>Diseña, prueba y da forma a tus agentes de voz en español.</p></div>
        <div className="workspace-label">Tu espacio de trabajo <span>Demo web</span></div>
        <nav aria-label="Módulos de la demo de Studio">{navigation.map(([name,icon])=><button key={name} onClick={()=>navigate(name)} className={view===name?'active':''} aria-current={view===name?'page':undefined}><Icon name={icon}/>{name}{name==='Agentes'&&<span className="nav-count">{data.agents.length}</span>}</button>)}</nav>
        <div className="sidebar-bottom"><div className="studio-promise"><Icon name="sparkles" size={21}/><strong>Las buenas conversaciones<br/>se diseñan aquí.</strong><span>Tu laboratorio. Tus agentes.<br/>Todo en tu equipo.</span><div className="promise-orbit" aria-hidden="true"/></div><div className="local-box"><span className="local-symbol">◎</span><div><strong>Entorno de demostración</strong><small>Independiente de tu Studio</small></div><i className="online"/></div></div>
      </aside>
      <div className="demo-main">
        <header className="topbar"><label className="project-switcher"><span>Proyecto</span><select aria-label="Proyecto de la demo" value={project} onChange={e=>chooseProject(e.target.value)}><option value="">Todos los proyectos</option>{data.projects.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label><div className="topbar-right"><span className="version-indicator"><i className="online"/><strong>Fase 01</strong><span className="version-mode">Demo web</span></span><button className="button primary new-simulation" onClick={()=>prepare()}><Icon name="play" size={18}/>Nueva simulación</button></div></header>
        <div className="page">
          {view==='Dashboard'&&<ResultsDashboard data={data} project={project} focusedId={focused} onFocus={setFocused} onInspect={id=>{setConversationId(id);navigate('Conversaciones');}} onNewSimulation={prepare} onAgents={()=>navigate('Agentes')} onVoices={()=>navigate('Voces regionales')} onConnectors={()=>navigate('Conectores')}/>}
          {view==='Agentes'&&<><div className="page-heading"><div><h2>Da una intención a cada agente</h2><p>Configuración de ejemplo. Los cambios solo afectan a esta demo.</p></div></div><div className="cards agents-grid">{agents.map((a,i)=><article className="agent-card" key={a.id}><div className="card-top"><span className={`avatar tone-${i%3}`}><Icon name="agent" size={26}/></span><Badge muted={a.status!=='ready'}>{a.status==='ready'?'Preparado':'Borrador'}</Badge></div><h3>{a.name}</h3><p>{a.role}</p><p className="instructions-preview">{a.instructions}</p><p>{data.voices.find(v=>v.id===a.voice_id)?.name} / {data.voices.find(v=>v.id===a.voice_id)?.locale}</p><div className="card-actions"><button className="button secondary" onClick={()=>{setData({...data,agents:data.agents.map(item=>item.id===a.id?{...item,status:item.status==='ready'?'draft':'ready'}:item)});setNotice('Estado del agente actualizado en la demo.');}}>{a.status==='ready'?'Pasar a borrador':'Preparar agente'}</button><button className="button primary" onClick={()=>{setScenario('cita');setAgent(a.id);dialog.current?.showModal();}}>Probar agente</button></div></article>)}</div></>}
          {view==='Voces regionales'&&<><div className="page-heading"><div><h2>Perfiles de voz en español</h2><p>Como en Studio Fase 01, son perfiles de configuración. Esta vista no genera audio.</p></div></div><div className="cards voice-grid">{data.voices.filter(v=>!project||agents.some(a=>a.voice_id===v.id)).map(v=><article className="voice-card" key={v.id}><div className="voice-top"><span className="locale">{v.locale}</span><span className="quiet">Perfil demo</span></div><div className="demo-voice-shape" aria-hidden="true">{[18,34,22,48,65,32,44,23,60,41,27,50,20].map((h,i)=><i key={i} style={{height:h}}/>)}</div><h3>{v.name}</h3><p>{v.region}</p><div className="voice-details"><span>{v.style}</span><span>{v.speed}×</span></div></article>)}</div><p className="info-line">La prueba de voz con Piper está disponible en el laboratorio de voz, fuera de esta demo de Studio.</p><Link href="/demo#voz-local" className="button secondary">Ir a la prueba de voz local</Link></>}
          {view==='Proyectos'&&<><div className="page-heading"><div><h2>Organiza tus agentes</h2><p>Selecciona un proyecto para explorar sus resultados.</p></div></div><div className="project-list">{data.projects.map(p=><article className="project-row" key={p.id}><span className="project-icon"><Icon name="folder" size={25}/></span><div><h3>{p.name}</h3><p>{p.description}</p></div><div className="project-actions"><button className="button secondary" onClick={()=>{chooseProject(p.id);setView('Dashboard');}}>Ver resultados de {p.name}</button></div></article>)}</div></>}
          {view==='Simulaciones'&&<><div className="page-heading"><div><h2>Tus ensayos, por escenario</h2><p>{runs.length} ensayos de demostración en el proyecto seleccionado.</p></div></div>{runs.length?<div className="demo-run-list">{runs.map((run,i)=><article key={run.id}><div><h3>{data.scenarios.find(s=>s.id===run.scenario)?.name}</h3><p>{data.agents.find(a=>a.id===run.agent_id)?.name} · {run.result.turns} turnos · ensayo {runs.length-i}</p></div><button className="button secondary" onClick={()=>{setFocused(run.id);setView('Dashboard');setNotice('Resultado del ensayo seleccionado.');}}>Ver resultado</button></article>)}</div>:<Empty text="Este proyecto todavía no tiene ensayos. Usa Nueva simulación para preparar el primero."/>}</>}
          {view==='Conversaciones'&&<><div className="page-heading"><div><h2>Vuelve a cada conversación</h2><p>Historial de ejemplo de esta página. No se consulta tu Studio.</p></div></div>{selected?<section className="surface demo-conversation"><label>Conversación del ensayo<select aria-label="Conversación de la demo" value={selected.id} onChange={e=>setConversationId(e.target.value)}>{conversations.map((c,i)=><option key={c.id} value={c.id}>{c.title} · ensayo {conversations.length-i}</option>)}</select></label><div className="demo-conversation-turns">{selected.messages.map((m,i)=><div className={`transcript-turn ${m.role}`} key={`${selected.id}-${i}`}><div><span className="turn-label">{m.role==='user'?'Cliente de prueba':selected.agent_snapshot.name}</span><p>{m.content}</p></div></div>)}</div></section>:<Empty text="No hay conversaciones en este proyecto. Prepara un ensayo para ver sus turnos."/>}</>}
          {view==='Conectores'&&<><div className="page-heading"><div><h2>Prepara la conexión local</h2><p>Esta demo reproduce Studio Fase 01 con respuestas escritas.</p></div></div><div className="adapter-list">{[['Ollama · Qwen3','Razonamiento'],['faster-whisper','Audio a texto'],['Piper','Texto a voz']].map(([name,detail])=><article className="adapter-row" key={name}><span className="adapter-icon"><Icon name="plug"/></span><div><h3>{name}</h3><p>{detail}</p></div><Badge muted>Fuera de esta demo</Badge></article>)}</div><p className="info-line">El chat y la voz de la web tienen un backend independiente y comprueban su disponibilidad real al abrir la prueba.</p><Link className="button primary" href="/demo#voz-local">Probar los motores locales</Link></>}
          <p className="demo-notice" role="status" aria-live="polite">{notice||'Selecciona un escenario o prepara una nueva simulación para explorar la demo.'}</p>
        </div>
      </div>
      <dialog ref={dialog} className="editor-dialog demo-simulation-dialog" aria-labelledby={`${prefix}-title`}><form onSubmit={simulate}><div className="dialog-heading"><h2 id={`${prefix}-title`}>Prepara un ensayo demo</h2><button type="button" className="close-button" aria-label="Cerrar preparación del ensayo" onClick={()=>dialog.current?.close()}>×</button></div><div className="simulation-explainer"><p>Selecciona un agente y un escenario. El ensayo usa respuestas de ejemplo; actualizará solo los resultados de esta página.</p></div><label htmlFor={`${prefix}-agent`}>Agente</label><select id={`${prefix}-agent`} value={agent} onChange={e=>setAgent(e.target.value)}>{agents.map(a=><option key={a.id} value={a.id}>{a.name}{a.status==='draft'?' · Borrador':''}</option>)}</select><label htmlFor={`${prefix}-scenario`}>Escenario</label><select id={`${prefix}-scenario`} value={scenario} onChange={e=>setScenario(e.target.value)}>{data.scenarios.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select><div className="dialog-actions"><button type="button" className="button secondary" onClick={()=>dialog.current?.close()}>Cancelar</button><button className="button primary">Ejecutar ensayo demo <Icon name="play" size={17}/></button></div></form></dialog>
    </div>
    <p className="studio-demo-caption">Demo web construida con el dashboard, los iconos y el tema de Studio. Escenarios y respuestas de ejemplo; los cambios se reinician al recargar y no modifican la aplicación.</p>
    <noscript><p>Activa JavaScript para cambiar escenarios y ejecutar ensayos. Puedes seguir leyendo las páginas de la plataforma.</p></noscript>
  </section>;
}
