#!/usr/bin/env node
import {readFile,writeFile,readdir,mkdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const dir=path.dirname(fileURLToPath(import.meta.url));
const target=path.join(dir, 'public/archive');
const sources=JSON.parse(await readFile(path.join(dir,'artwork-sources.json'),'utf8'));
await mkdir(target,{recursive:true});
const download=process.argv.includes('--download');
const type=b=>b[0]===255&&b[1]===216&&b[2]===255?'jpg':b.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))?'png':b.toString('ascii',0,4)==='RIFF'&&b.toString('ascii',8,12)==='WEBP'?'webp':null;
async function scan(){const result={};for(const e of sources){for(const name of [e.id+'.webp',e.id+'.jpg',e.id+'.png']){try{const b=await readFile(path.join(target,name));if(type(b)===name.split('.').pop()){result[e.id]=name;break;}}catch{}}}return result;}
let installed=await scan();
async function fetchImage(url){const r=await fetch(url,{signal:AbortSignal.timeout(15000)});if(!r.ok)throw Error('HTTP '+r.status);const b=Buffer.from(await r.arrayBuffer());if(b.length>15000000||!type(b))throw Error('Not a supported image or >15 MB');return b;}
if(download){await Promise.all(sources.filter(e=>!installed[e.id]).map(async e=>{let urls=[];if(e.appleId){try{const r=await fetch('https://itunes.apple.com/lookup?id='+e.appleId+'&country=us',{signal:AbortSignal.timeout(10000)});if(r.ok){const j=await r.json();const a=j.results?.find(x=>x.collectionId===e.appleId)?.artworkUrl100;if(a)urls.push(a.replace(/100x100[^/]*\.jpg$/,'600x600bb.jpg'));}}catch{}}if(e.url)urls.push(e.url);for(const url of urls){try{const b=await fetchImage(url);await writeFile(path.join(target,e.id+'.'+type(b)),b);console.log('Installed '+e.id);return;}catch(err){console.log(e.id+': '+err.message);}}console.log('Skipped '+e.id+' — add an authorized local image manually.');}));}
installed=await scan();await writeFile(path.join(target,'assets.js'),'window.ATOM_ARTWORK = '+JSON.stringify(installed,null,2)+';\n');console.log(`${Object.keys(installed).length}/${sources.length} images installed. Missing assets use offline fallbacks.`);
