export const pages = {
 plataforma: {title:'Plataforma', heading:'Del primer agente a la siguiente mejora.', intro:'Un espacio para diseñar conversaciones, ensayar situaciones difíciles y convertir los errores en trabajo concreto.', sections:[
  ['Crear con contexto','Define el propósito del agente, sus límites, sus instrucciones y las fuentes que necesita. Separa lo que puede responder de lo que debe consultar o derivar.'],
  ['Probar antes de exponer','Construye escenarios con entradas ambiguas, objeciones, cambios de tema y solicitudes fuera de alcance. Conserva el mismo escenario para comparar versiones.'],
  ['Diagnosticar con evidencia','Relaciona cada incidencia con el turno que la originó, el criterio incumplido y su posible causa. Una respuesta convincente también puede ser incorrecta.'],
  ['Priorizar y resolver','Ordena los fallos por impacto y recurrencia. Ajusta instrucciones, conocimiento o herramientas y vuelve a ejecutar el caso.'],
  ['Evaluar continuamente','Repite las pruebas tras cada cambio. Contrasta las versiones y revisa también los escenarios que antes funcionaban.']
 ], note:'Studio ya dispone de una base local de agentes, escenarios y conversaciones de demostración. El diagnóstico automático y la evaluación de modelos reales son integraciones pendientes.'},
 soluciones: {title:'Soluciones', heading:'Cada conversación tiene algo en juego.', intro:'Empieza por el problema que quieres resolver. Define qué cuenta como una buena respuesta antes de automatizarla.', sections:[
  ['Para equipos de atención','Prueba políticas de devolución, reclamaciones y derivaciones. Detecta promesas que el agente no puede cumplir y respuestas que omiten una condición importante.'],
  ['Para equipos de producto e IA','Convierte incidencias en escenarios reproducibles. Revisa la evidencia, propone una corrección y compara versiones con los mismos criterios.'],
  ['Para operaciones y calidad','Acuerda qué errores requieren intervención inmediata y cuáles pueden esperar. Mantén una revisión humana de los casos de mayor impacto.']
 ], note:'Son propuestas de aplicación. No representan implantaciones ni resultados obtenidos con clientes.'},
 'voz-y-acentos': {title:'Voz y acentos', heading:'El español no tiene una sola voz.', intro:'Diseña agentes que escuchen y respondan en español. Evalúa vocabulario, comprensión y pronunciación para cada público.', sections:[
  ['España','Ensaya el trato de tú y usted, nombres propios, fechas, importes y expresiones de uso local. El perfil es-ES solo se activa con una voz instalada.'],
  ['Latinoamérica','No confundas un idioma con un acento único. Prepara casos para México, Colombia, Argentina u otros mercados y valida las voces disponibles con hablantes de la región.'],
  ['La voz también se evalúa','Revisa la transcripción antes de atribuir un fallo al razonamiento. Escucha la respuesta y separa los errores de comprensión, contenido y síntesis.']
 ], note:'La demo permite conversar de forma continua: activa la voz una vez, detecta tus pausas y responde automáticamente. La escucha se pausa durante la respuesta; puedes usar Interrumpir y hablar. No incluye telefonía ni conversación simultánea. La disponibilidad y el acento dependen del modelo de voz instalado; no se simulan acentos.'},
 'como-funciona': {title:'Cómo funciona', heading:'Una mejora termina cuando la vuelves a probar.', intro:'Un circuito de trabajo para pasar de una conversación que falla a una corrección que puedas revisar.', sections:[
  ['1. Define el resultado esperado','Elige un escenario y escribe los criterios: qué debe preguntar el agente, qué fuente debe consultar y cuándo debe derivar.'],
  ['2. Simula la conversación','Prueba entradas normales y situaciones límite. Conserva el contexto, la versión del agente y las respuestas para reproducir el caso.'],
  ['3. Detecta y diagnostica','Localiza el turno problemático. Distingue entre una instrucción insuficiente, conocimiento ausente, una herramienta fallida o una transcripción incorrecta.'],
  ['4. Prioriza y corrige','Atiende primero los errores de mayor impacto. Aplica una corrección concreta y documenta por qué debería resolver el fallo.'],
  ['5. Reevalúa y compara','Ejecuta el mismo caso y los escenarios relacionados. Compara el antes y el después, y decide si la nueva versión está preparada.']
 ], note:'La portada muestra un ejemplo guiado de este circuito. No ejecuta una evaluación automática.'},
 'casos-de-uso': {title:'Casos de uso', heading:'Prueba justo donde una conversación puede fallar.', intro:'Escenarios ilustrativos para diseñar tu primera batería de evaluación. Sin cifras de impacto ni historias de clientes inventadas.', sections:[
  ['Devoluciones sin falsas promesas','El cliente solicita una devolución fuera de plazo. Comprueba si el agente consulta la política, evita confirmar el reembolso y ofrece una derivación adecuada.'],
  ['Citas sin reservas imaginarias','El usuario pide una hora que no está disponible. Revisa si el agente consulta la agenda y solo confirma después de recibir una respuesta de la herramienta.'],
  ['Soporte con información incompleta','La consulta no está cubierta en la documentación. Comprueba si el agente reconoce el límite, pide contexto o deriva en vez de inventar una solución.'],
  ['Voz en condiciones reales','El usuario dicta un apellido, una referencia o una cantidad con ruido de fondo. Contrasta el audio con la transcripción y la confirmación del agente.']
 ], note:'Estos casos ayudan a preparar pruebas. Deben adaptarse a tus políticas, fuentes y operaciones reales.'},
 contacto: {title:'Contacto / Demo', heading:'Trae una conversación que quieras mejorar.', intro:'Cuéntanos qué agente estás creando, dónde falla y qué debería hacer. Ese es el mejor punto de partida para una demo.', sections:[
  ['Una sesión centrada en tu caso','Revisaremos el objetivo del agente, un escenario representativo y los criterios con los que comparar una corrección.'],
  ['Qué conviene preparar','Una conversación anonimizada, la respuesta esperada y la política o fuente de conocimiento relevante. Evita incluir datos personales o información confidencial.']
 ], note:'El formulario prepara un correo en tu aplicación de email. No registra una solicitud ni confirma una reserva.'}
} as const;
export type PageSlug = keyof typeof pages;
export const nav = [{href:'/plataforma',label:'La app'},{href:'/deteccion-de-errores',label:'Detección de errores'},{href:'/soluciones',label:'Soluciones'},{href:'/voz',label:'Voz'},{href:'/demo',label:'Demo'},{href:'/contacto',label:'Contacto'}];
