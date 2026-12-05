type Entrance = (target: string, options: Record<string, unknown>) => {cancel:()=>void};
export function setup(entrance?: Entrance) {
  const root=document.documentElement;
  const media=window.matchMedia('(prefers-reduced-motion: reduce)');
  const motion=document.querySelector<HTMLButtonElement>('#motion');
  const themes=['analog','midnight','industrial'];
  const params=new URLSearchParams(location.search);
  const offline=location.protocol==='file:' || /\.html$/.test(location.pathname);
  let paused=media.matches;
  try {paused=paused || localStorage.getItem('atom-motion')==='paused'} catch {}
  if(offline && params.has('motion')) paused=media.matches||params.get('motion')==='paused';
  let entranceAnimation: {cancel:()=>void}|undefined;
  const themeButtons = document.querySelectorAll<HTMLButtonElement>('.theme-option');
  const applyTheme = (value: string) => {
    const theme = themes.includes(value) ? value : 'midnight';
    root.dataset.theme = theme;
    themeButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.theme === theme)));
  };
  applyTheme((offline ? params.get('ink') : null) || root.dataset.theme || 'midnight');
  themeButtons.forEach(button => button.addEventListener('click', () => {
    applyTheme(button.dataset.theme || 'midnight');
    try { localStorage.setItem('atom-theme-choice', root.dataset.theme || 'midnight'); } catch {}
  }));
  const stages=Array.from(document.querySelectorAll<HTMLElement>('.fission-stage,.neuron-stage'));
  const play=(stage:HTMLElement)=>{if(paused||media.matches||document.hidden)return;stage.classList.remove('is-playing');void stage.offsetWidth;stage.classList.add('is-playing');};
  const stop=()=>{stages.forEach(s=>s.classList.remove('is-playing'));entranceAnimation?.cancel();entranceAnimation=undefined;};
  const update=()=>{root.classList.toggle('motion-off',paused||media.matches);if(motion){motion.textContent=paused||media.matches?'▶':'Ⅱ';motion.title=media.matches?'Motion disabled by system preference':paused?'Resume motion':'Pause motion';motion.setAttribute('aria-label',motion.title);motion.setAttribute('aria-pressed',String(paused||media.matches));}if(paused||media.matches)stop();};
  update();
  if(!paused&&!media.matches){stages.forEach(play);if(entrance&&document.querySelector('.hero-copy'))entranceAnimation=entrance('.hero-copy',{opacity:[.75,1],translateY:[3,0],duration:420,ease:'outQuad'});}
  stages.forEach(stage=>stage.querySelector<HTMLButtonElement>('[data-replay]')?.addEventListener('click',()=>play(stage)));
  motion?.addEventListener('click',()=>{if(media.matches)return;paused=!paused;try{localStorage.setItem('atom-motion',paused?'paused':'running')}catch{};update()});
  media.addEventListener('change',()=>update());document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
  const stage=document.querySelector<HTMLElement>('#art-stage');
  stage?.addEventListener('pointermove',e=>{if(paused||media.matches||e.pointerType==='touch')return;const r=stage.getBoundingClientRect();stage.style.setProperty('--mx',`${(e.clientX-r.left)/r.width*100}%`);stage.style.setProperty('--my',`${(e.clientY-r.top)/r.height*100}%`)});
  stage?.addEventListener('pointerleave',()=>{stage.style.removeProperty('--mx');stage.style.removeProperty('--my')});
  if(offline)document.addEventListener('click',e=>{const a=(e.target as Element)?.closest<HTMLAnchorElement>('a[data-route]');if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;const u=new URL(a.href,location.href);u.searchParams.set('ink',root.dataset.theme||'midnight');u.searchParams.set('motion',paused?'paused':'running');a.href=u.href;});
  setupScenes(offline);
  const trace=document.querySelector<HTMLButtonElement>('#trace-round'),status=document.querySelector('#round-status'),study=document.querySelector<HTMLElement>('.case-study');let round=0;
  trace?.addEventListener('click',()=>{if(!study||!status)return;round=round%4+1;study.dataset.round=String(round);status.textContent=['','1 / Each client trains on its own local data.','2 / Clients send model updates, not raw data.','3 / The server aggregates the updates.','4 / The updated global model is returned for the next round.'][round];trace.textContent=round===4?'Trace again ↺':'Next step →';});
}
function setupScenes(offline:boolean){
 const assets=(window as Window & {ATOM_ARTWORK?:Record<string,string>}).ATOM_ARTWORK||{};
 function imageFor(key:string,alt:string,cls:string){const file=assets[key];if(typeof file!=='string'||!/^[-a-z0-9]+\.(jpg|png|webp)$/.test(file))return null;const img=document.createElement('img');img.className=cls;img.alt=alt;img.loading='lazy';img.decoding='async';return {img,src:(offline?'archive/':import.meta.env.BASE_URL.replace(/\/$/, '')+'/archive/')+file};}
 document.querySelectorAll<HTMLElement>('.scene').forEach(scene=>{const slot=scene.querySelector('.source-frame-slot'),btn=scene.querySelector<HTMLButtonElement>('.scene-toggle'),win=scene.querySelector<HTMLElement>('.scene-window');if(!slot||!btn||!win)return;const item=imageFor(scene.dataset.asset||'',slot.getAttribute('data-alt')||'Original scene','source-frame');const sync=()=>{const loaded=scene.dataset.loaded==='true',still=loaded&&scene.dataset.view==='still';btn.hidden=!loaded;btn.disabled=!loaded;btn.textContent=still?'View sketch':'View still';btn.setAttribute('aria-pressed',String(still));};if(item){item.img.addEventListener('load',()=>{scene.dataset.loaded='true';sync()});item.img.addEventListener('error',()=>{scene.dataset.loaded='false';item.img.remove();sync()});slot.replaceWith(item.img);item.img.src=item.src;}btn.addEventListener('click',()=>{scene.dataset.view=scene.dataset.view==='still'?'study':'still';sync()});win.addEventListener('pointermove',e=>{if(document.documentElement.classList.contains('motion-off')||e.pointerType==='touch')return;const r=win.getBoundingClientRect();win.style.setProperty('--sx',`${(e.clientX-r.left)/r.width*100}%`);win.style.setProperty('--sy',`${(e.clientY-r.top)/r.height*100}%`)});sync();});
 document.querySelectorAll<HTMLElement>('.record[data-asset]').forEach(record=>{const art=record.querySelector('.record-art');if(!art)return;const item=imageFor(record.dataset.asset||'',(record.querySelector('figcaption small')?.textContent||'Album')+' cover','record-cover');if(!item)return;item.img.addEventListener('load',()=>{record.dataset.cover='true'});item.img.addEventListener('error',()=>{item.img.remove();delete record.dataset.cover});art.prepend(item.img);item.img.src=item.src;});
}
