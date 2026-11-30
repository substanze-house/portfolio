import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawn} from 'node:child_process';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const build=path.join(root,'.pages-build');
const dependencies=path.resolve(process.env.PAGES_NODE_MODULES||path.join(root,'node_modules'));
const exists=async file=>{try{await fs.access(file);return true}catch{return false}};
if(!await exists(path.join(dependencies,'next/dist/bin/next')))throw Error('Install dependencies with npm ci, or set PAGES_NODE_MODULES to the installed dependency directory.');
if(path.dirname(build)!==root||path.basename(build)!=='.pages-build')throw Error('Unexpected build path');
await fs.mkdir(build,{recursive:true});
for(const name of ['src','public']){
 const generated=path.resolve(build,name);
 if(path.dirname(generated)!==build)throw Error('Unexpected generated path');
 await fs.rm(generated,{recursive:true,force:true});
}
await fs.cp(path.join(root,'src'),path.join(build,'src'),{recursive:true,filter:from=>from!==path.join(root,'src/app/api')});
await fs.cp(path.join(root,'public'),path.join(build,'public'),{recursive:true});
for(const file of ['robots.ts','sitemap.ts','opengraph-image.tsx']){
 const target=path.join(build,'src/app',file);if(await exists(target))await fs.writeFile(target,"export const dynamic = 'force-static';\n"+await fs.readFile(target,'utf8'));
}
for(const file of ['package.json','package-lock.json','tsconfig.json','next-env.d.ts'])if(await exists(path.join(root,file)))await fs.copyFile(path.join(root,file),path.join(build,file));
if(!await exists(path.join(build,'node_modules')))await fs.symlink(dependencies,path.join(build,'node_modules'),process.platform==='win32'?'junction':'dir');
let common=build;
while(path.relative(common,dependencies).startsWith('..')||path.isAbsolute(path.relative(common,dependencies))){const parent=path.dirname(common);if(parent===common)throw Error('Dependencies must be on the same filesystem');common=parent}
await fs.writeFile(path.join(build,'next.config.mjs'),`export default ${JSON.stringify({output:'export',poweredByHeader:false,images:{unoptimized:true},turbopack:{root:common}})};\n`);
await new Promise((resolve,reject)=>{
 const child=spawn(process.execPath,[path.join(dependencies,'next/dist/bin/next'),'build'],{cwd:build,stdio:'inherit',windowsHide:true,env:{...process.env,NEXT_PUBLIC_SITE_URL:'https://substanze.ai',NEXT_TELEMETRY_DISABLED:'1',LOCAL_AI_URL:'',LOCAL_AI_TOKEN:''}});
 child.once('error',reject);child.once('exit',code=>code===0?resolve():reject(Error('Static build failed: '+code)));
});
const out=path.join(build,'out');
// Windows can export RSC segment filenames as nested folders (Next.js #85374).
// Retain those files and also emit the flat names requested by the client router.
async function normalizeSegments(dir){
 for(const entry of await fs.readdir(dir,{withFileTypes:true})){
  const file=path.join(dir,entry.name);
  if(entry.isDirectory())await normalizeSegments(file);
  else if(entry.name.endsWith('.txt')){
   const parts=path.relative(out,file).split(path.sep);
   const segment=parts.findIndex(part=>part.startsWith('__next.'));
   if(segment>=0&&segment<parts.length-1){
    const flat=path.join(out,...parts.slice(0,segment),parts.slice(segment).join('.'));
    await fs.copyFile(file,flat);
   }
  }
 }
}
await normalizeSegments(out);
for(const file of ['_headers','_worker.js','_routes.json'])await fs.copyFile(path.join(root,'deployment/pages',file),path.join(out,file));
let files=0,bytes=0;async function count(dir){for(const entry of await fs.readdir(dir,{withFileTypes:true})){const file=path.join(dir,entry.name);if(entry.isDirectory())await count(file);else{files++;bytes+=(await fs.stat(file)).size}}}await count(out);
if(!await exists(path.join(out,'index.html'))||!await exists(path.join(out,'404.html')))throw Error('Missing static pages');
if(files>1000)throw Error('Cloudflare dashboard upload supports at most 1000 files; use Wrangler for this build.');
console.log(JSON.stringify({output:out,files,bytes,privateBackendIncluded:false}));
