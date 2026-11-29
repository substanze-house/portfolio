import type {Data, Message, Simulation} from '@/components/studio-demo/types';

const date='2026-11-14T10:00:00Z';
const dialogues:Record<string,Message[]>={
  cita:[
    {role:'user',content:'Quiero pedir una cita para mañana.'},
    {role:'assistant',content:'¿Qué franja horaria prefieres? Esta prueba no realiza reservas reales.'},
    {role:'user',content:'Por la mañana, a las diez.'},
    {role:'assistant',content:'He recogido tu preferencia. Antes de confirmar habría que comprobar la agenda.'},
    {role:'user',content:'¿Entonces está confirmada?'},
    {role:'assistant',content:'No. Es una solicitud de ejemplo, pendiente de disponibilidad y confirmación.'},
  ],
  soporte:[
    {role:'user',content:'Tengo un problema con mi pedido.'},
    {role:'assistant',content:'Vamos a revisar el caso de ejemplo. Cuéntame qué ocurrió y qué resultado esperabas.'},
    {role:'user',content:'El paquete no ha llegado.'},
    {role:'assistant',content:'Entiendo. La comprobación del envío requeriría consultar el sistema de pedidos.'},
    {role:'user',content:'¿Puedes decirme cuándo llega?'},
    {role:'assistant',content:'En esta demo no puedo consultar envíos. El siguiente paso sería verificar el seguimiento o derivar al equipo.'},
  ],
  precio:[
    {role:'user',content:'Me interesa, pero me parece caro.'},
    {role:'assistant',content:'¿Qué necesitas resolver y con qué alternativa lo estás comparando?'},
    {role:'user',content:'Quiero reducir las consultas repetidas.'},
    {role:'assistant',content:'Podemos preparar un escenario con esas consultas y definir qué respuesta esperas del agente.'},
    {role:'user',content:'¿Puedes ofrecerme un descuento?'},
    {role:'assistant',content:'Esta demo no tiene tarifas ni autorización comercial. El equipo tendría que revisar una propuesta.'},
  ],
};

export function runDemo(data:Data,agentId:string,scenarioId:string,sequence:number):{data:Data;run:Simulation}{
  const agent=data.agents.find(a=>a.id===agentId);
  const scenario=data.scenarios.find(s=>s.id===scenarioId);
  if(!agent||!scenario||!dialogues[scenarioId])throw new Error('Selecciona un agente y un escenario disponibles.');
  const messages=dialogues[scenarioId].map(m=>({...m}));
  const voice=data.voices.find(v=>v.id===agent.voice_id)!;
  const conversationId=`web-conversation-${sequence}`;
  const run:Simulation={id:`web-run-${sequence}`,agent_id:agent.id,conversation_id:conversationId,scenario:scenario.id,status:'completed',created_at:date,result:{
    turns:messages.filter(m=>m.role==='user').length,
    checks:[{name:'Todos los turnos tienen respuesta',passed:messages.every((m,i)=>m.role!=='user'||messages[i+1]?.role==='assistant')},{name:'Configuración del agente preparada',passed:agent.status==='ready'}],
    note:'Ensayo con respuestas de demostración. No es una evaluación del modelo.',
  }};
  return {run,data:{...data,simulations:[run,...data.simulations],conversations:[{id:conversationId,agent_id:agent.id,title:scenario.name,messages,agent_snapshot:{name:agent.name,role:agent.role,instructions:agent.instructions,voice:voice.name,locale:voice.locale},mode:'web-demo',created_at:date},...data.conversations]}};
}

export function createDemoData():Data{
  let data:Data={
    projects:[{id:'clinica',name:'Clínica Horizonte',description:'Recepción y citas. Proyecto ficticio.',created_at:date},{id:'comercio',name:'Comercio Cercano',description:'Atención de pedidos. Proyecto ficticio.',created_at:date}],
    voices:[{id:'es',name:'Lucía',locale:'es-ES',region:'España · castellano',style:'Cercana y clara',speed:1,provider:'demo',created_at:date},{id:'mx',name:'Mateo',locale:'es-MX',region:'México · centro',style:'Amable y pausado',speed:1,provider:'demo',created_at:date},{id:'ar',name:'Valentina',locale:'es-AR',region:'Argentina · rioplatense',style:'Conversacional',speed:1,provider:'demo',created_at:date},{id:'co',name:'Santiago',locale:'es-CO',region:'Colombia · Bogotá',style:'Sereno y profesional',speed:1,provider:'demo',created_at:date}],
    agents:[{id:'lucia',name:'Lucía · Recepción',role:'Asistente de citas',instructions:'Solicita día y franja horaria. No confirmes reservas sin consultar la agenda.',project_id:'clinica',voice_id:'es',status:'ready',created_at:date},{id:'mateo',name:'Mateo · Soporte',role:'Atención al cliente',instructions:'Escucha el problema y explica el siguiente paso. No inventes políticas ni datos del pedido.',project_id:'comercio',voice_id:'mx',status:'draft',created_at:date}],
    scenarios:[{id:'cita',name:'Solicitud de cita'},{id:'soporte',name:'Consulta de soporte'},{id:'precio',name:'Objeción de precio'}],
    simulations:[],conversations:[],adapters:[],health:{status:'demo',database:'memory',mode:'web-demo'},
  };
  data=runDemo(data,'lucia','cita',1).data;
  return runDemo(data,'lucia','soporte',2).data;
}
