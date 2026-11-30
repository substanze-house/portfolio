import assert from 'node:assert/strict';

const base=process.env.VERIFY_URL||'http://127.0.0.1:3103';
const connected=process.env.VERIFY_AI_MODE==='connected';
const paths=['/','/plataforma','/deteccion-de-errores','/soluciones','/voz-y-acentos','/demo','/contacto','/estado-del-producto','/studio','/servicios'];
const localLinks=new Set();
for(const path of paths){
  const response=await fetch(base+path);
  assert.equal(response.status,200,path);
  const html=await response.text();
  assert.match(html,/<html[^>]*lang="es"/,path);
  assert.equal((html.match(/<h1[ >]/g)||[]).length,1,`${path}: one server-rendered h1`);
  assert.match(html,/<meta name="description" content="[^"]+"/,path);
  const canonical=html.match(/rel="canonical" href="([^"]+)"/);
  assert.ok(canonical,`${path}: canonical present`);
  assert.equal(new URL(canonical[1]).href,new URL(path,'https://substanze.ai').href,`${path}: canonical`);
  assert.ok(html.includes('id="contenido"'),path);
  for(const match of html.matchAll(/href="(\/[^"?#]*)[^\"]*"/g)){
    if(!match[1].startsWith('/_next/')&&!match[1].startsWith('//'))localLinks.add(match[1]);
  }
  console.log(`OK HTML, SEO and language: ${path}`);
}
for(const path of localLinks){assert.equal((await fetch(base+path)).status,200,`broken internal link: ${path}`);}
const voice=await fetch(base+'/voz',{redirect:'manual'});
assert.equal(voice.status,307);assert.equal(new URL(voice.headers.get('location'),base).href,new URL('/voz-y-acentos',base).href);
const status=await fetch(base+'/api/assistant/status');
assert.equal(status.status,200);
const state=await status.json();
if(connected){assert.equal(state.chat,true);assert.equal(state.voice,true);assert.ok(state.voices.length);assert.equal(state.mode,'local');}
else assert.deepEqual(state,{chat:false,voice:false,voices:[],mode:'disconnected'});
assert.equal(status.headers.get('cache-control'),'no-store');
const chat=await fetch(base+'/api/assistant/chat',{method:'POST',headers:{Origin:base,'Content-Type':'application/json'},body:JSON.stringify({messages:[{role:'user',content:'Prueba local'}]})});
if(connected){assert.equal(chat.status,200);assert.ok((await chat.json()).reply.trim());}
else{assert.equal(chat.status,503);assert.match((await chat.json()).error,/no está conectado/);}
const foreign=await fetch(base+'/api/assistant/chat',{method:'POST',headers:{Origin:'https://example.com'}});
assert.equal(foreign.status,403);
assert.equal((await fetch(base+'/api/assistant/chat')).status,405);
assert.equal((await fetch(base+'/pagina-inexistente')).status,404);
const sitemap=await (await fetch(base+'/sitemap.xml')).text();
for(const path of ['/plataforma','/deteccion-de-errores','/soluciones','/demo'])assert.ok(sitemap.includes(`https://substanze.ai${path}`));
assert.match(await (await fetch(base+'/robots.txt')).text(),/Disallow: \/api\//);
console.log(`OK ${localLinks.size} internal URLs, alias, 404, sitemap, robots and ${connected?'connected':'disconnected'} APIs.`);
