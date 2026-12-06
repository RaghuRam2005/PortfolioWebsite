
import { animate, stagger } from 'animejs';
const root=document.documentElement,media=matchMedia('(prefers-reduced-motion: reduce)');
const blocked=()=>media.matches||root.classList.contains('motion-off')||document.hidden;
const clamp=(v:number,a=0,b=1)=>Math.max(a,Math.min(b,v));
const lerp=(a:number,b:number,t:number)=>a+(b-a)*t;
const tau=Math.PI*2;
type Anim=ReturnType<typeof animate>;
const attr=(e:Element|undefined|null,k:string,v:number|string)=>e?.setAttribute(k,String(v));
export function setupEdition(){
 setupInstrument();setupDiagrams();setupCinema();setupRadio();
 const hero=document.querySelectorAll<HTMLElement>('[data-hero-line]');
 let reveal:Anim|undefined;
 if(hero.length&&!blocked())reveal=animate(hero,{translateY:['100%','0%'],duration:850,delay:stagger(95),ease:'outExpo'});
 const motif=document.querySelector('.motif-window');let floral:Anim|undefined;let motifVisible=false;
 const sync=()=>{if(blocked()){reveal?.cancel();hero.forEach(e=>e.style.transform='none');floral?.pause();}else if(motifVisible)floral?.play();};
 if(motif){const clock={phase:0};floral=animate(clock,{phase:1,duration:22000,loop:true,autoplay:false,ease:'linear',frameRate:24,onUpdate:()=>{motif.querySelectorAll<SVGElement>('.flower-rotor').forEach((e,i)=>e.style.transform='rotate('+((clock.phase*360+i*33)%360)+'deg)');motif.querySelectorAll<SVGElement>('.orbit-ring,.grid-tile').forEach((e,i)=>e.style.opacity=String(.6+.4*Math.sin(tau*clock.phase+i*.5)**2));}});if('IntersectionObserver'in window)new IntersectionObserver(es=>{motifVisible=es[0].isIntersecting;motifVisible&&!blocked()?floral?.play():floral?.pause()}).observe(motif);else{motifVisible=true;sync();}}
 new MutationObserver(sync).observe(root,{attributes:true,attributeFilter:['class']});media.addEventListener('change',sync);document.addEventListener('visibilitychange',sync);
}
function setupInstrument(){
 const stage=document.querySelector<HTMLElement>('.atom-instrument');if(!stage)return;
 const svg=stage.querySelector('svg')!,dots=Array.from(stage.querySelectorAll<SVGCircleElement>('[data-atom-points] circle')),links=Array.from(stage.querySelectorAll<SVGLineElement>('[data-atom-links] line')),buttons=Array.from(stage.querySelectorAll<HTMLButtonElement>('[data-atom-mode]'));
 const n=dots.length;type Point={x:number;y:number;r:number};let mode=0;let current:Point[]=[];let transition:Anim|undefined;let idle:Anim|undefined;let visible=false;const pointer={x:240,y:215,active:false};const phase={v:0};
 function target(i:number,m:number,t=0):Point{
  const col=i%9,row=Math.floor(i/9);
  if(m===0)return{x:128+col*28,y:117+row*28,r:i%9===4?4:2.5};
  if(m===1){const ring=i%3,angle=Math.floor(i/3)*tau/24+ring*.28+t*tau*(ring===1?-1:1);const r=66+ring*38;return{x:240+Math.cos(angle)*r,y:215+Math.sin(angle)*r*.82,r:i%7===0?4:2.5};}
  return{x:90+col*37.5,y:129+row*24+Math.sin(col*.85+row*.35+t*tau)*24,r:i%9===4?3.8:2.5};
 }
 function render(points:Point[]){current=points;const drawn=points.map(p=>{const dx=p.x-pointer.x,dy=p.y-pointer.y,d=Math.hypot(dx,dy),f=pointer.active&&!blocked()?Math.max(0,1-d/70)*12:0;return{x:p.x+dx/Math.max(d,1)*f,y:p.y+dy/Math.max(d,1)*f,r:p.r+f*.055}});dots.forEach((el,i)=>{const p=drawn[i];attr(el,'cx',p.x);attr(el,'cy',p.y);attr(el,'r',p.r)});links.forEach((el,i)=>{const a=drawn[i*3],b=drawn[(i*3+(mode===0?1:3))%n];attr(el,'x1',a.x);attr(el,'y1',a.y);attr(el,'x2',b.x);attr(el,'y2',b.y)});}
 function drawIdle(){render(dots.map((_,i)=>target(i,mode,phase.v)));}
 function startIdle(){if(visible&&!blocked()&&mode!==0&&!transition)idle?.play();}
 function select(m:number,replay=false){
  idle?.pause();transition?.cancel();transition=undefined;mode=m;buttons.forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.atomMode)===m)));
  const from=replay?current.map(p=>({x:240+(p.x-240)*.2,y:215+(p.y-215)*.2,r:1})):current.slice(),to=dots.map((_,i)=>target(i,m,phase.v));if(blocked()){render(to);return;}
  const state={p:0};transition=animate(state,{p:1,duration:1150,ease:'outExpo',onUpdate:()=>render(to.map((p,i)=>{const f=from[i]||p;const u=clamp((state.p-i%9*.025)/.8);return{x:lerp(f.x,p.x,u),y:lerp(f.y,p.y,u),r:lerp(f.r,p.r,u)}})),onComplete:()=>{transition=undefined;render(to);startIdle()}});
 }
 render(dots.map((_,i)=>target(i,0)));idle=animate(phase,{v:1,duration:30000,loop:true,ease:'linear',autoplay:false,frameRate:30,onUpdate:drawIdle});
 buttons.forEach(b=>b.addEventListener('click',()=>select(Number(b.dataset.atomMode))));stage.querySelector('[data-atom-replay]')?.addEventListener('click',()=>select(mode,true));
 svg.addEventListener('pointermove',e=>{if(e.pointerType==='touch'||blocked())return;const matrix=svg.getScreenCTM();if(!matrix)return;const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(matrix.inverse());pointer.x=p.x;pointer.y=p.y;pointer.active=true;if(!transition)drawIdle()});svg.addEventListener('pointerleave',()=>{pointer.active=false;if(!transition)drawIdle()});
 const sync=()=>{if(blocked()||!visible){idle?.pause();if(transition){transition.cancel();transition=undefined;drawIdle()}}else startIdle()};
 if('IntersectionObserver'in window)new IntersectionObserver(es=>{visible=es[0].isIntersecting;sync()},{threshold:.05}).observe(stage);else{visible=true;sync();}
 new MutationObserver(sync).observe(root,{attributes:true,attributeFilter:['class']});media.addEventListener('change',sync);document.addEventListener('visibilitychange',sync);
}
function setupDiagrams(){
 document.querySelectorAll<HTMLElement>('.figure-controls').forEach(controls=>{
  const figure=controls.closest('figure')!;const svg=figure.querySelector('svg')!;const play=controls.querySelector<HTMLButtonElement>('[data-diagram-play]')!,step=controls.querySelector<HTMLButtonElement>('[data-diagram-step]')!,live=controls.querySelector('[data-diagram-live]')!;
  const clock={p:0};let run:Anim|undefined;let visible=false;let introduced=false;let stepIndex=-1;let labels:string[];let paint:(p:number)=>void;
  svg.classList.add('controlled-art');
  const pipeline=svg.querySelector('.ambient-pipeline'),cloud=svg.querySelector('.ambient-cloud');
  if(pipeline){labels=['Read source data','Validate and transform','Deliver to warehouse'];const packets=Array.from(pipeline.querySelectorAll('.pipeline-packet')),halos=Array.from(pipeline.querySelectorAll('.pipeline-halo'));
   paint=p=>{packets.forEach((el,i)=>{const u=clamp((p-[.04,.43][i])/[.37,.43][i]);attr(el,'transform','translate('+(115+170*i+170*u)+' '+(86+15*i+15*u-112*u*(1-u))+') rotate('+u*90+')');attr(el,'opacity',Math.sin(Math.PI*u));});halos.forEach((el,i)=>{const pulse=Math.max(0,1-Math.abs(p-[.05,.43,.87][i])*8);attr(el,'r',7+6*pulse);attr(el,'opacity',.2+.8*pulse)});};
  }else if(cloud){labels=['React interface','C# service','AWS deployment'];const layers=Array.from(svg.querySelectorAll('.cloud-layer')),packets=Array.from(cloud.querySelectorAll('.cloud-packet'));
   paint=p=>{layers.forEach((el,i)=>{const pulse=Math.max(0,1-Math.abs(p-[.15,.5,.85][i])*4);attr(el,'transform','translate(0 '+((i-1)*12*Math.sin(Math.PI*p)**2)+')');attr(el,'opacity',.65+.35*pulse)});packets.forEach((el,i)=>{const u=clamp((p-[.07,.53][i])/[.43,.36][i]);attr(el,'transform','translate(451 '+(i?222-138*u:84+138*u)+')');attr(el,'opacity',Math.sin(Math.PI*u))});};
  }else if(svg.classList.contains('fed-cover')){labels=['Local model training','Send and aggregate updates','Return global model'];const packets=Array.from(svg.querySelectorAll<SVGElement>('.packet')),server=svg.querySelector<SVGElement>('.fed-server'),boxes=Array.from(svg.querySelectorAll<SVGElement>('.det-box'));
   paint=p=>{packets.forEach((e,i)=>{const q=clamp((p-.15-i*.025)/.63);const u=q<.55?q/.55:(1-q)/.45;e.style.transform='translate('+([115,0,-115][i]*u)+'px,'+(-78*u)+'px)';e.style.opacity=String(q>0&&q<1?Math.sin(Math.PI*q)**.4:0)});boxes.forEach((e,i)=>e.style.opacity=String(.6+.4*Math.max(0,1-Math.abs(p-.12-i*.06)*5)));if(server)server.style.transform='scale('+(1+.08*Math.max(0,1-Math.abs(p-.52)*8))+')';};
  }else{labels=['Read review text','Classify the text','Output sentiment'];const scan=svg.querySelector<SVGElement>('.text-scan'),packet=svg.querySelector<SVGElement>('.sent-packet'),tags=Array.from(svg.querySelectorAll<SVGElement>('.sentiment-tag rect'));
   paint=p=>{const u=clamp(p/.4);if(scan){scan.style.transform='translateY('+u*88+'px)';scan.style.opacity=String(p<.45?.55:0)}const v=clamp((p-.4)/.42);if(packet){packet.style.transform='translate('+Math.min(v*2,1)*50+'px,'+(-59*clamp((v-.5)*2))+'px)';packet.style.opacity=String(v>0&&v<1?1:0)}tags.forEach((e,i)=>e.style.fill=p>.78&&i===0?'color-mix(in srgb,var(--accent) 38%,var(--paper))':'var(--paper)');};
  }
  const render=(p:number)=>{paint(p);controls.style.setProperty('--progress',String(p));};
  const stop=()=>{run?.cancel();run=undefined;play.textContent='▶';play.setAttribute('aria-label','Play illustration');};
  const start=()=>{stop();if(blocked()){render(.86);return;}clock.p=0;render(0);play.textContent='Ⅱ';play.setAttribute('aria-label','Pause illustration');run=animate(clock,{p:1,duration:4200,ease:'linear',onUpdate:()=>render(clock.p),onComplete:()=>{run=undefined;play.textContent='↺';play.setAttribute('aria-label','Replay illustration');}});};
  play.addEventListener('click',()=>{if(run){run.pause();run=undefined;play.textContent='▶';play.setAttribute('aria-label','Replay illustration')}else start()});
  step.addEventListener('click',()=>{stop();stepIndex=(stepIndex+1)%3;const p=[.12,.52,.88][stepIndex];if(blocked()){clock.p=p;render(p)}else run=animate(clock,{p,duration:620,ease:'outQuad',onUpdate:()=>render(clock.p),onComplete:()=>{run=undefined}});live.textContent=labels[stepIndex];});
  const sync=()=>{if(blocked()||!visible){stop();render(blocked()?.86:clock.p)}else if(!introduced){introduced=true;start();}};
  render(0);if('IntersectionObserver'in window)new IntersectionObserver(es=>{visible=es[0].isIntersecting;sync()},{threshold:.35}).observe(figure);else{visible=true;sync();}
  new MutationObserver(sync).observe(root,{attributes:true,attributeFilter:['class']});media.addEventListener('change',sync);document.addEventListener('visibilitychange',sync);
 });
}
function setupCinema(){
 const scenes=Array.from(document.querySelectorAll<HTMLElement>('[data-cinema]'));if(!scenes.length)return;
 const button=document.querySelector<HTMLButtonElement>('#cinema-listen')!,panel=document.querySelector<HTMLElement>('#cinema-player')!,label=document.querySelector('#cinema-current')!;
 const sources:Record<string,{url:string;embed?:string}>={
 'first-frost':{url:'https://www.cpophome.com/song/86/'},
 dune:{url:'https://music.apple.com/us/song/1732118726',embed:'https://embed.music.apple.com/us/song/1732118726'},
 'your-name':{url:'https://music.apple.com/us/song/1523038166',embed:'https://embed.music.apple.com/us/song/1523038166'},
 summer:{url:'https://music.apple.com/us/song/1606355851',embed:'https://embed.music.apple.com/us/song/1606355851'},
 jersey:{url:'https://music.apple.com/us/song/1529547800',embed:'https://embed.music.apple.com/us/song/1529547800'},
 viva:{url:'https://chonawrites.com/viva-la-vida-the-most-pragmatic-marriage-deal-for-the-most-emotional-eternal-promise/'}
 };
 let active=-1;let shot:Anim|undefined;let opened=false;let scheduled=0;
 function loadPlayer(){panel.replaceChildren();panel.hidden=!opened;if(!opened||active<0)return;const scene=scenes[active],source=sources[scene.dataset.cinema||''];if(!source)return;if(source.embed){const f=document.createElement('iframe');f.src=source.embed;f.title='Soundtrack player';f.allow='encrypted-media';f.loading='lazy';panel.append(f);}else{const a=document.createElement('a');a.href=source.url;a.target='_blank';a.rel='noopener noreferrer';a.textContent='Find soundtrack ↗';panel.append(a)}}
 function choose(i:number){if(i===active||i<0)return;shot?.cancel();if(active>=0){scenes[active].style.setProperty('--cinema-scale','1');scenes[active].style.setProperty('--cinema-opacity','1')};active=i;const scene=scenes[i];label.textContent=scene.querySelector('figcaption strong')?.textContent||'';loadPlayer();if(!blocked()){const state={p:0};shot=animate(state,{p:1,duration:1600,ease:'outQuad',onUpdate:()=>{scene.style.setProperty('--cinema-scale',String(1+.045*(1-state.p)));scene.style.setProperty('--cinema-opacity',String(.72+.28*state.p))}})}}
 function update(){scheduled=0;const y=innerHeight*.48;let best=-1,min=Infinity;scenes.forEach((s,i)=>{const r=s.querySelector('.scene-window')!.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;const d=Math.abs((r.top+r.bottom)/2-y);if(d<min){best=i;min=d}});if(best>=0)choose(best);else if(opened){opened=false;button.setAttribute('aria-expanded','false');loadPlayer();}}
 const schedule=()=>{if(!scheduled)scheduled=requestAnimationFrame(update);};
 button.addEventListener('click',()=>{opened=!opened;button.setAttribute('aria-expanded',String(opened));loadPlayer()});
 scenes.forEach(s=>{const im=s.querySelector<HTMLImageElement>('.cinema-image');im?.addEventListener('error',()=>im.remove())});
 addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule,{passive:true});document.addEventListener('visibilitychange',()=>{if(document.hidden){shot?.cancel();opened=false;button.setAttribute('aria-expanded','false');loadPlayer()}else schedule()});new MutationObserver(()=>{if(blocked()){shot?.cancel();scenes.forEach(s=>{s.style.setProperty('--cinema-scale','1');s.style.setProperty('--cinema-opacity','1')})}schedule()}).observe(root,{attributes:true,attributeFilter:['class']});media.addEventListener('change',schedule);schedule();
}
function setupRadio(){
 const open=document.querySelector<HTMLButtonElement>('#track-open'),embed=document.querySelector<HTMLElement>('#music-embed'),name=document.querySelector('#track-name'),note=document.querySelector('#track-note'),link=document.querySelector<HTMLAnchorElement>('#track-link'),cover=document.querySelector<HTMLImageElement>('.music-cover img');
 if(!open||!embed||!name||!note||!link||!cover)return;
 const tracks=[
 {name:'Robbers — The 1975',url:'https://music.apple.com/us/song/1440819287',embed:'https://embed.music.apple.com/us/song/1440819287',art:'robbers.jpg'},
 {name:'Sienna — The Marías',url:'https://music.apple.com/us/song/1733731168',embed:'https://embed.music.apple.com/us/song/1733731168',art:'sienna.jpg'},
 {name:'Lovers Rock — TV Girl',url:'https://tvgirl.bandcamp.com/track/lovers-rock',embed:'',art:'lovers-rock.jpg'},
 {name:'love. — wave to earth',url:'https://music.apple.com/us/album/0-1-flaws-and-all/1770274106',embed:'https://embed.music.apple.com/us/album/0-1-flaws-and-all/1770274106',art:'love.jpg'}
 ];let index=0;const base=import.meta.env.BASE_URL.replace(/\/$/,'');
 const close=()=>{embed.replaceChildren();embed.hidden=true;open.setAttribute('aria-expanded','false');open.textContent=tracks[index].embed?'Listen ▶':'Open ↗'};
 const update=()=>{const t=tracks[index];name.textContent=t.name;link.href=t.url;cover.src=base+'/archive/'+t.art;close();note.textContent=t.embed?'Playback provided by Apple Music.':'Listen on Bandcamp.'};
 document.querySelector('#track-prev')?.addEventListener('click',()=>{index=(index+tracks.length-1)%tracks.length;update()});document.querySelector('#track-next')?.addEventListener('click',()=>{index=(index+1)%tracks.length;update()});
 open.addEventListener('click',()=>{const t=tracks[index];if(!t.embed){window.open(t.url,'_blank','noopener,noreferrer');return;}if(!embed.hidden){close();return;}const frame=document.createElement('iframe');frame.title=t.name+' — Apple Music player';frame.src=t.embed;frame.allow='autoplay; encrypted-media';frame.referrerPolicy='strict-origin-when-cross-origin';embed.append(frame);embed.hidden=false;open.textContent='Close player';open.setAttribute('aria-expanded','true')});
 update();
}
