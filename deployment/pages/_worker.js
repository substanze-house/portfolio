// Stateless public endpoints. The private local AI bridge is not deployed.
const json=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
export default {
 async fetch(request,env){
  const url=new URL(request.url);
  if(url.pathname==='/voz')return Response.redirect(new URL('/voz-y-acentos',url),307);
  if(url.pathname.startsWith('/api/assistant/')){
   const action=url.pathname.slice('/api/assistant/'.length);
   if(!['status','chat','voice','speech'].includes(action))return json({error:'Ruta no disponible.'},404);
   if(action==='status')return request.method==='GET'?json({chat:false,voice:false,voices:[],mode:'disconnected'}):json({error:'Método no permitido.'},405);
   if(request.method!=='POST')return json({error:'Método no permitido.'},405);
   if(request.headers.get('Origin')!==url.origin)return json({error:'Origen no permitido.'},403);
   return json({error:'El backend local no está conectado. Puedes explorar el ejemplo guiado o contactar por correo.'},503);
  }
  return env.ASSETS.fetch(request);
 }
};
