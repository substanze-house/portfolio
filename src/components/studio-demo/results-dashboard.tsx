'use client';

import {useId} from 'react';
import type { Data, Simulation } from './types';
import { Badge, Empty, Icon } from './ui';

type Props = {
  data: Data;
  project: string;
  focusedId: string;
  onFocus: (id: string) => void;
  onInspect: (id: string) => void;
  onNewSimulation: (scenarioId?: string) => void;
  onAgents: () => void;
  onVoices: () => void;
  onConnectors: () => void;
};

const format = (value: number) => new Intl.NumberFormat('es-ES').format(value);

export default function ResultsDashboard({ data, project, focusedId, onFocus, onInspect, onNewSimulation, onAgents, onVoices, onConnectors }: Props) {
  const gradientId = useId();
  const agents = data.agents.filter(a => !project || a.project_id === project);
  const ids = new Set(agents.map(a => a.id));
  const simulations = data.simulations.filter(s => ids.has(s.agent_id));
  const current = simulations.find(s => s.id === focusedId) || simulations[0];
  const conversation = data.conversations.find(c => c.id === current?.conversation_id);
  const completed = simulations.filter(s => s.status === 'completed').length;
  const ready = agents.filter(a => a.status === 'ready').length;
  const covered = data.scenarios.filter(s => simulations.some(run => run.scenario === s.id)).length;
  const coverage = data.scenarios.length ? Math.round(covered / data.scenarios.length * 100) : 0;
  const voices = project ? data.voices.filter(v => agents.some(a => a.voice_id === v.id)) : data.voices;
  const checkCount = current?.result.checks.filter(c => c.passed).length || 0;
  const metrics = [
    { label: 'Agentes preparados', value: `${ready}`, unit: `/ ${agents.length}`, detail: 'Listos para una prueba de texto', icon: 'agent', tone: 'violet' },
    { label: 'Escenarios explorados', value: `${covered}`, unit: `/ ${data.scenarios.length}`, detail: `${coverage} % de cobertura del catálogo`, icon: 'target', tone: 'lilac' },
    { label: 'Ensayos completados', value: format(completed), unit: '', detail: 'Conversaciones demo guardadas', icon: 'shield', tone: 'mint' },
    { label: 'Perfiles regionales', value: format(voices.length), unit: '', detail: 'Configuración de voz en español', icon: 'voice', tone: 'rose' },
  ];
  const byScenario = data.scenarios.map(s => ({ name: s.name, runs: simulations.filter(run => run.scenario === s.id).length, turns: simulations.filter(run => run.scenario === s.id).reduce((sum, run) => sum + run.result.turns, 0) }));
  const max = Math.ceil(Math.max(4, ...byScenario.map(s => s.turns)) / 2) * 2;
  const scenarioName = (run: Simulation) => data.scenarios.find(s => s.id === run.scenario)?.name || run.scenario;

  return <div className="results-dashboard">
    <div className="dashboard-heading">
      <div><div className="dashboard-eyebrow"><span className="live-dot"/>Tu espacio de evaluación · demo web</div><h2>Resultados de simulación</h2><p>{format(simulations.length)} {simulations.length === 1 ? 'ensayo guardado' : 'ensayos guardados'} <span>·</span> {data.scenarios.length} escenarios disponibles <span>·</span> {project ? data.projects.find(p => p.id === project)?.name : 'Todos los proyectos'}</p></div>
      <div className="demo-context"><Icon name="flask" size={16}/><span>Demo de texto<small>Sin inferencia ni audio</small></span></div>
    </div>

    <section className="metric-grid" aria-label="Resumen del estudio">
      {metrics.map(m => <article className={`metric-card ${m.tone}`} key={m.label}><span className="metric-icon"><Icon name={m.icon} size={24}/></span><div className="metric-body"><h3>{m.label}</h3><div className="metric-value">{m.value}<span>{m.unit}</span></div><p>{m.detail}</p></div><span className="metric-spark" aria-hidden="true"><Icon name="arrow" size={15}/></span></article>)}
    </section>

    <div className="evaluation-grid">
      <section className="surface scenario-panel">
        <div className="surface-heading"><Icon name="layers"/><h3>Escenarios</h3><span className="count-label">{data.scenarios.length}</span></div>
        <div className="scenario-options">{data.scenarios.map(s => {
          const runs = simulations.filter(run => run.scenario === s.id);
          const active = current?.scenario === s.id;
          return <button key={s.id} className={`scenario-option ${active ? 'is-selected' : ''}`} aria-pressed={active} onClick={() => { if (runs[0]) onFocus(runs[0].id); else onNewSimulation(s.id); }}>
            <span><strong>{s.name}</strong><small>{runs.length ? `${runs.length} ${runs.length === 1 ? 'ensayo completado' : 'ensayos completados'}` : 'Pendiente de probar'}</small></span><span className={`scenario-indicator ${runs.length ? 'done' : ''}`}><Icon name={runs.length ? 'check' : 'plus'} size={13}/></span>
          </button>;
        })}</div>
        <div className="scenario-total"><div><strong>Total de ensayos</strong><span>{simulations.length} {simulations.length === 1 ? 'conversación demo' : 'conversaciones demo'}</span></div><Icon name="check-circle" size={21}/></div>
        <div className="scenario-tip"><Icon name="flask" size={18}/><p>Prueba cada escenario para conocer el recorrido completo de tu agente.</p></div>
        <button className="button secondary full" onClick={() => onNewSimulation()}><Icon name="plus" size={16}/>Preparar un ensayo</button>
      </section>

      <section className="surface transcript-panel">
        <div className="surface-heading"><Icon name="chat"/><h3>Conversación simulada</h3>{current && <span className="subtle-chip">Demo</span>}</div>
        {current && conversation ? <>
          <div className="transcript-controls"><span className="transcript-avatar"><Icon name="agent" size={17}/></span><div><strong>{conversation.agent_snapshot.name}</strong><small>{scenarioName(current)}</small></div><select aria-label="Ensayo mostrado" value={current.id} onChange={e => onFocus(e.target.value)}>{simulations.map((s, i) => <option value={s.id} key={s.id}>{scenarioName(s)} · ensayo {simulations.length - i}</option>)}</select></div>
          <div className="dashboard-transcript" role="log" aria-label="Turnos del ensayo">{conversation.messages.map((m, index) => <div className={`transcript-turn ${m.role}`} key={`${conversation.id}-${index}`}>
            {m.role === 'assistant' && <span className="turn-avatar"><Icon name="agent" size={18}/></span>}
            <div><span className="turn-label">{m.role === 'user' ? 'Cliente de prueba' : conversation.agent_snapshot.name}</span><p>{m.content}<small>{String(index + 1).padStart(2, '0')}</small></p></div>
          </div>)}</div>
          <div className="transcript-footer"><Badge>Ensayo guardado</Badge><button className="text-button" onClick={() => onInspect(conversation.id)}>Abrir conversación <Icon name="arrow" size={14}/></button></div>
        </> : <div className="transcript-empty"><span><Icon name="chat" size={32}/></span><h4>La primera conversación empieza aquí</h4><p>Elige un agente y un escenario. Podrás revisar cada turno de tu ensayo en este espacio.</p><button className="button primary" onClick={() => onNewSimulation()}><Icon name="play" size={16}/>Crear primera simulación</button></div>}
      </section>

      <div className="insights-column">
        <section className="surface chart-panel"><div className="surface-heading"><Icon name="chart"/><h3>Actividad por escenario</h3></div><div className="chart-legend"><span><i/>Ensayos</span><span><i/>Turnos demo</span></div>
          <div className="activity-chart" role="img" aria-label={byScenario.map(s => `${s.name}: ${s.runs} ensayos, ${s.turns} turnos demo`).join('. ')}>
            <div className="chart-axis">{[max, Math.round(max / 2), 0].map((n, i) => <span key={i}>{n}</span>)}</div>
            <div className="chart-plot"><div className="chart-gridlines" aria-hidden="true"><i/><i/><i/></div>{byScenario.map((s, i) => <div className="chart-group" key={s.name}><div className="bar-pair"><div className="bar-track"><span style={{ bottom: `calc(${s.runs / max * 100}% + 5px)` }}>{s.runs}</span><i className="chart-bar pale" style={{ height: `${s.runs / max * 100}%` }}/></div><div className="bar-track"><span style={{ bottom: `calc(${s.turns / max * 100}% + 5px)` }}>{s.turns}</span><i className="chart-bar" style={{ height: `${s.turns / max * 100}%` }}/></div></div><span className="chart-category">{['Citas', 'Soporte', 'Precio'][i] || s.name}</span></div>)}</div>
          </div><p className="chart-footnote">Actividad guardada en el proyecto seleccionado.</p>
        </section>
        <section className="surface checks-panel"><div className="surface-heading"><Icon name="shield"/><h3>Comprobaciones del ensayo</h3><span className="count-label">{current ? `${checkCount}/${current.result.checks.length}` : '—'}</span></div>
          {current ? <div className="dashboard-checks">{current.result.checks.map(c => <div key={c.name}><Icon name={c.passed ? 'check-circle' : 'alert'} size={18}/><span>{c.name}</span><small className={c.passed ? 'passed' : 'pending'}>{c.passed ? 'Correcto' : 'Revisar'}</small></div>)}<div className="check-note"><Icon name="info" size={17}/><span>Se verifica el flujo. La calidad de IA se evaluará al conectar los modelos.</span></div></div> : <Empty text="Ejecuta una simulación para ver sus comprobaciones."/>}
        </section>
      </div>
    </div>

    <div className="dashboard-bottom">
      <section className="surface coverage-panel"><div className="surface-heading"><Icon name="target"/><h3>Cobertura de escenarios</h3></div><div className="coverage-body"><div className="coverage-gauge"><svg viewBox="0 0 220 128" aria-hidden="true"><defs><linearGradient id={gradientId} x1="0" x2="1"><stop stopColor="#d576ea"/><stop offset="1" stopColor="#6231ca"/></linearGradient></defs><path className="gauge-track" d="M30 108 A80 80 0 0 1 190 108"/><path className="gauge-value" style={{stroke:`url(#${gradientId})`}} d="M30 108 A80 80 0 0 1 190 108" pathLength="100" strokeDasharray={`${coverage} 100`}/></svg><strong>{coverage}<span> %</span></strong></div><div className="coverage-caption"><span className="coverage-fraction">{covered} de {data.scenarios.length}</span><p>escenarios con al menos<br/>un ensayo guardado</p></div></div><small className="coverage-note">Cobertura del catálogo demo, no una puntuación de calidad.</small></section>
      <section className="surface next-actions-panel"><div className="surface-heading"><Icon name="sparkles"/><h3>El siguiente paso de tu estudio</h3><span className="subtle-chip">Fase 01</span></div><div className="next-actions"><button onClick={onAgents}><span className="action-icon"><Icon name="agent" size={18}/></span><span><strong>Da una intención a cada agente</strong><small>{agents.length - ready} {agents.length - ready === 1 ? 'borrador pendiente' : 'borradores pendientes'} de preparar</small></span><span className="action-pill">Configurar</span><Icon name="arrow" size={16}/></button><button onClick={onVoices}><span className="action-icon"><Icon name="voice" size={18}/></span><span><strong>Define una voz con identidad propia</strong><small>{voices.length} perfiles regionales en este espacio</small></span><span className="action-pill soft">Personalizar</span><Icon name="arrow" size={16}/></button><button onClick={onConnectors}><span className="action-icon"><Icon name="plug" size={18}/></span><span><strong>Prepara la conexión con tus modelos locales</strong><small>Integración independiente de esta demo</small></span><span className="action-pill neutral">Siguiente fase</span><Icon name="arrow" size={16}/></button></div></section>
    </div>
    <div className="dashboard-disclaimer"><Icon name="info" size={14}/><span>Los indicadores se calculan con los ensayos de esta demo. Datos ficticios, solo en esta página; sin modificar Studio.</span></div>
  </div>;
}
