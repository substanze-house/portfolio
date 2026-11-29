// Ephemeral loopback-only QA surface; never part of the public Next.js routes.
import http from 'node:http';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const base='http://127.0.0.1:3160';const web='http://127.0.0.1:3100';
const files={
  '/':['scripts/voice-browser-check.html','text/html; charset=utf-8'],
  '/modules/continuous-voice.mjs':['src/lib/continuous-voice.mjs','text/javascript'],
  '/modules/voice-activity.mjs':['src/lib/voice-activity.mjs','text/javascript'],
  '/modules/browser-voice-audio.mjs':['src/lib/browser-voice-audio.mjs','text/javascript'],
  '/voice/input-worklet.js':['public/voice/input-worklet.js','text/javascript'],
  '/turn-one.wav':['.local/continuous-voice-check/turn-one.wav','audio/wav'],
  '/turn-two.wav':['.local/continuous-voice-check/turn-two.wav','audio/wav'],
};
const server=http.createServer(async(req,res)=>{
  try{
    const url=new URL(req.url,base);res.setHeader('Cache-Control','no-store');
    if(req.method==='POST'&&req.headers.origin!==base){res.writeHead(403);res.end();return;}
    if(req.method==='GET'&&files[url.pathname]){
      const [name,type]=files[url.pathname];res.setHeader('Content-Type',type);res.end(await readFile(path.join(root,name)));return;
    }
    if(req.method==='POST'&&url.pathname==='/result'){
      const chunks=[];let size=0;for await(const chunk of req){size+=chunk.length;if(size>100_000)throw Error('too_large');chunks.push(chunk);}
      const report=JSON.parse(Buffer.concat(chunks).toString('utf8'));
      await mkdir(path.join(root,'.local/continuous-voice-check'),{recursive:true});
      await writeFile(path.join(root,'.local/continuous-voice-check/report.json'),JSON.stringify(report,null,2));res.end('ok');return;
    }
    if(['/api/assistant/voice','/api/assistant/status'].includes(url.pathname)){
      const chunks=[];let size=0;for await(const chunk of req){size+=chunk.length;if(size>2_100_000)throw Error('too_large');chunks.push(chunk);}
      const upstream=await fetch(web+url.pathname,{method:req.method,headers:{Origin:web,...(req.headers['content-type']?{'Content-Type':req.headers['content-type']}:{})},body:req.method==='POST'?Buffer.concat(chunks):undefined});
      res.writeHead(upstream.status,{'Content-Type':'application/json'});res.end(Buffer.from(await upstream.arrayBuffer()));return;
    }
    res.writeHead(404);res.end();
  }catch(error){res.writeHead(500,{'Content-Type':'application/json'});res.end(JSON.stringify({error:error.message}));}
});
server.listen(3160,'127.0.0.1',()=>console.log(`Browser check ready: ${base}. Synthetic input only; no microphone permission.`));
