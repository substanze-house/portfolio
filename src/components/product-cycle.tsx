import Link from 'next/link';

export function ProductCycle({id}:{id?:string}){return <section id={id} className="wrap public-section product-cycle">
  <div className="band-heading"><div><p className="section-kicker">El ciclo de trabajo de la app</p><h2>De crear un agente<br/>a saber cómo mejorarlo.</h2></div><p>Substanze Studio reúne este trabajo en la app: desarrollar agentes de voz y chat, preparar su comportamiento y revisar sus ensayos. Esta web ofrece una muestra de ese recorrido; cada capacidad indica su estado actual.</p></div>
  <div className="product-cycle-grid">{[
    ['Crear agentes de voz y chat','Define el propósito, las instrucciones, los límites y el perfil de voz del agente.','Base actual: configuración de agentes'],
    ['Preparar y entrenar su comportamiento','Trabaja las instrucciones, los ejemplos, el conocimiento y las correcciones que necesita para responder mejor.','Actual: instrucciones. Conocimiento y entrenamiento ampliado: previstos'],
    ['Realizar ensayos','Prueba escenarios, recorre la conversación y conserva el resultado para revisarlo.','Actual: ensayos de demostración con reglas fijas'],
    ['Detectar errores y alucinaciones','Busca respuestas sin respaldo, promesas incorrectas, pérdida de contexto y acciones que no se han confirmado.','Laboratorio de evaluación automática: en desarrollo'],
    ['Corregir y volver a validar','Relaciona el fallo con una causa, ajusta el agente y repite el escenario para comprobar el cambio.','Comparación automática entre versiones: prevista'],
  ].map(([title,body,state],i)=><article id={id?`${id}-${['crear','entrenar','ensayar','detectar','mejorar'][i]}`:undefined} key={title}><h3>{title}</h3><p>{body}</p><small>{state}</small></article>)}</div>
  <details className="training-explainer"><summary>¿Qué significa «entrenar» un agente en Studio?</summary><p>Preparar su comportamiento mediante instrucciones, ejemplos, fuentes de conocimiento y feedback. El ajuste de los pesos de un modelo, también llamado fine-tuning, es un proceso específico que todavía no está incorporado a Studio. La demo de esta página muestra configuración y ensayos con respuestas de ejemplo.</p></details>
  <Link href="/demo" className="text-link">Ver los ensayos de ejemplo en la demo</Link>
</section>}
