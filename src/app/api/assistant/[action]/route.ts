import {allowRequest,boundedBody,validMessages,validOrigin} from '@/lib/bridge.mjs';
export const runtime='nodejs';
export const dynamic='force-dynamic';
const headers={'Cache-Control':'no-store'};
const unavailable='El backend local no está conectado. Puedes explorar el ejemplo guiado o contactar con el equipo.';
function json(data:unknown,status=200){return Response.json(data,{status,headers});}
function connection(){const value=process.env.LOCAL_AI_URL;const token=process.env.LOCAL_AI_TOKEN;if(!value||!token)return null;const url=new URL(value);if(!['127.0.0.1','localhost','[::1]'].includes(url.hostname)||url.protocol!=='http:')throw Error('invalid_backend');return {base:url.origin,token};}
async function proxy(request:Request,action:string){
 if(!['status','chat','voice','speech'].includes(action))return json({error:'Ruta no disponible.'},404);
 // Next can normalize request.url to localhost even when the browser used 127.0.0.1.
 // Host is browser-controlled only by navigation, unlike a spoofable forwarded host.
 const expectedOrigin=process.env.ASSISTANT_ALLOWED_ORIGIN||`${new URL(request.url).protocol}//${request.headers.get('host')||new URL(request.url).host}`;
 if(!process.env.ASSISTANT_ALLOWED_ORIGIN&&!['localhost','127.0.0.1','[::1]'].includes(new URL(expectedOrigin).hostname))return json({error:'Host local no permitido.'},403);
 if(action!=='status'&&!validOrigin(request.headers.get('origin'),expectedOrigin))return json({error:'Origen no permitido.'},403);
 // Local-only bridge. A public deployment needs persistent rate limits and authentication.
 // Keep model turns, voice playback and availability checks in bounded buckets.
 const bucket=action==='status'?'local-status':action==='speech'?'local-speech':action==='voice'?'local-voice':'local-demo';
 if(!allowRequest(bucket,Date.now(),action==='voice'?24:12))return json({error:'Hay demasiadas solicitudes. Espera un minuto y vuelve a intentarlo.'},429);
 try{
 const config=connection();if(!config)return action==='status'?json({chat:false,voice:false,voices:[],mode:'disconnected'}):json({error:unavailable},503);
 let body:BodyInit|undefined;let contentType='application/json';
 if(action==='chat'){const bytes=await boundedBody(request,32_000);let payload;try{payload=JSON.parse(new TextDecoder().decode(bytes));}catch{return json({error:'El mensaje no es válido.'},400);}if(!validMessages(payload.messages))return json({error:'Envía de 1 a 12 mensajes de hasta 2.000 caracteres.'},400);body=JSON.stringify({messages:payload.messages});}
 if(action==='speech'){const bytes=await boundedBody(request,16_000);let payload;try{payload=JSON.parse(new TextDecoder().decode(bytes));}catch{return json({error:'El texto no es válido.'},400);}if(typeof payload.text!=='string'||!payload.text.trim()||payload.text.length>3000||typeof payload.voice!=='string'||payload.voice.length>50)return json({error:'Selecciona una voz y un texto de hasta 3.000 caracteres.'},400);body=JSON.stringify({text:payload.text,voice:payload.voice});}
 if(action==='voice'){contentType=request.headers.get('content-type')||'';if(!contentType.startsWith('multipart/form-data;'))return json({error:'Se esperaba una grabación.'},415);const bytes=await boundedBody(request,2_100_000);body=bytes.buffer;}
 const res=await fetch(config.base+(action==='status'?'/health':`/${action}`),{method:action==='status'?'GET':'POST',headers:{Authorization:`Bearer ${config.token}`,...(body?{'Content-Type':contentType}:{})},body,signal:AbortSignal.timeout(action==='status'?5000:120_000),cache:'no-store'});
 // Only forward controlled public fields, never upstream stack traces or paths.
 if(!res.ok)return json({error:res.status===422?'La grabación o el mensaje no son válidos.':res.status===429?'El motor está ocupado. Espera unos segundos.':'El motor local no pudo responder. Comprueba los modelos instalados o usa contacto.'},res.status===422?422:res.status===429?429:503);
 const data=await res.json();if(action==='status')return json({chat:data.chat===true,voice:data.voice===true,voices:Array.isArray(data.voices)?data.voices:[],mode:'local'});
 if(action==='chat'){if(typeof data.reply!=='string'||data.reply.length>20_000)throw Error('invalid_response');return json({reply:data.reply});}
 if(action==='speech'){if(typeof data.audio!=='string'||data.audio.length>12_000_000)throw Error('invalid_response');return json({audio:data.audio});}
 if(typeof data.audio!=='string'||data.audio.length>12_000_000||typeof data.transcript!=='string'||typeof data.reply!=='string')throw Error('invalid_response');
 return json({audio:data.audio,transcript:data.transcript,reply:data.reply});
 }catch(err){if(err instanceof Error&&err.message==='too_large')return json({error:'El archivo o mensaje supera el tamaño permitido.'},413);return action==='status'?json({chat:false,voice:false,voices:[],mode:'disconnected'}):json({error:'No se pudo completar la conexión local. Reintenta o continúa por contacto.'},503);}
}
export async function GET(request:Request,{params}:{params:Promise<{action:string}>}){const {action}=await params;if(action!=='status')return json({error:'Método no permitido.'},405);return proxy(request,action);}
export async function POST(request:Request,{params}:{params:Promise<{action:string}>}){const {action}=await params;if(action==='status')return json({error:'Método no permitido.'},405);return proxy(request,action);}
