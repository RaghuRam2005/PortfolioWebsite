
import { animate, stagger, createTimeline } from 'animejs';

const root = document.documentElement;
const media = matchMedia('(prefers-reduced-motion: reduce)');
const stopped = () => media.matches || root.classList.contains('motion-off') || document.hidden;
const clamp = (n:number,a=0,b=1) => Math.max(a,Math.min(b,n));
const mix = (a:number,b:number,t:number) => a+(b-a)*t;
const tau = Math.PI*2;
type Driver = {play:()=>unknown;pause:()=>unknown};
type Region = {element:Element;driver:Driver;visible:boolean;render:(t:number)=>void;still:number;active:boolean};

export function setupEdition(){
 const regions:Region[]=[];
 function register(element:Element,duration:number,render:(t:number)=>void,still=0){
   const clock={phase:0};render(still);
   const driver=animate(clock,{phase:1,duration,loop:true,autoplay:false,ease:'linear',frameRate:30,onUpdate:()=>render(clock.phase)});
   regions.push({element,driver,visible:false,render,still,active:false});
 }
 const canvas=document.querySelector<HTMLCanvasElement>('#receipt-canvas');
 if(canvas){const ctx=canvas.getContext('2d');if(ctx){
   const w=480,h=540;const dpr=Math.min(devicePixelRatio||1,2);canvas.width=w*dpr;canvas.height=h*dpr;ctx.scale(dpr,dpr);
   const rows=[
    'PERSONAL INDEX / ATOM', 'RAGHU RAM SAI LINGUTLA', 'INDIA              VOL. 02',
    '----------------------------------','ROLE          DATA ENGINEER','ORG            PSIOG DIGITAL','CLIENT            GOTOFOODS',
    '----------------------------------','01 / DATA PIPELINES','     SSIS / SQL SERVER','     AZURE DATA FACTORY','     DATABRICKS / AIRFLOW',
    '02 / MACHINE LEARNING','     YOLO / FEDERATED LEARNING','     SENTIMENT ANALYSIS',
    '03 / EXPERIMENTAL SOFTWARE','     BUILD / BREAK / REPEAT','----------------------------------',
    'STATUS              IN MOTION','THANK YOU FOR STOPPING BY.','ATOM                       002'
   ];
   const letters=rows.flatMap((row,j)=>Array.from(row,(ch,i)=>({ch,x:28+i*12,y:68+j*20,i,j}))).filter(o=>o.ch!==' ');
   let colors={paper:'#10182c',ink:'#f7f5ef',accent:'#ff398e',signal:'#ff8dc0'};
   function palette(){const style=getComputedStyle(root);colors={paper:style.getPropertyValue('--paper').trim(),ink:style.getPropertyValue('--ink').trim(),accent:style.getPropertyValue('--accent').trim(),signal:style.getPropertyValue('--signal').trim()};}
   const pos=(t:number)=>({x:240+154*Math.cos(t*tau+.65),y:260+193*Math.sin(t*tau+.65)+18*Math.sin(t*tau*2)});
   function drawFish(x:number,y:number,a:number,t:number){
     ctx!.save();ctx!.translate(x,y);ctx!.rotate(a);
     const wiggle=Math.sin(t*tau*7)*13;
     const c=ctx!;const g=c.createLinearGradient(0,-33,0,33);g.addColorStop(0,'#fdf7f5');g.addColorStop(.4,colors.signal);g.addColorStop(.62,'#f5f4fb');g.addColorStop(1,'#a9aabc');
     c.fillStyle=g;c.strokeStyle=colors.ink;c.lineWidth=.6;
     c.beginPath();c.moveTo(49,0);c.bezierCurveTo(45,-24,14,-29,-17,-13);c.bezierCurveTo(-38,-7,-51,-5,-65,wiggle);c.bezierCurveTo(-84,-6+wiggle,-94,-31+wiggle,-101,-27+wiggle);c.quadraticCurveTo(-88,wiggle,-101,27+wiggle);c.bezierCurveTo(-89,30+wiggle,-77,12+wiggle,-65,wiggle);c.bezierCurveTo(-39,7,-26,17,-9,22);c.bezierCurveTo(18,32,46,22,49,0);c.closePath();c.fill();c.stroke();
     c.save();c.clip();c.fillStyle=colors.accent;
     [[25,-13,19,12],[-8,8,22,13],[-39,-5,13,8],[43,4,9,10]].forEach(([px,py,rx,ry])=>{c.beginPath();c.ellipse(px,py,rx,ry,.34,0,tau);c.fill();});
     c.globalAlpha=.22;c.fillStyle=colors.ink;for(let xx=-52;xx<44;xx+=4)for(let yy=-24;yy<25;yy+=4)if((xx+yy)%12===0)c.fillRect(xx,yy,1.3,1.3);c.restore();
     c.fillStyle='#fdf7f5';c.beginPath();c.moveTo(5,-14);c.quadraticCurveTo(-12,-43,-28,-33);c.quadraticCurveTo(-18,-17,5,-14);c.fill();c.beginPath();c.moveTo(5,15);c.quadraticCurveTo(-12,43,-28,33);c.quadraticCurveTo(-18,17,5,15);c.fill();
     c.fillStyle='#171624';c.beginPath();c.arc(34,-12,2.3,0,tau);c.arc(34,12,2.3,0,tau);c.fill();c.restore();
   }
   function paint(t:number){
     const c=ctx!;c.clearRect(0,0,w,h);const p=pos(t),next=pos(t+.001);const trail=Array.from({length:20},(_,i)=>pos(t-i*.009));
     c.font='12px ui-monospace, SFMono-Regular, monospace';c.textBaseline='middle';
     for(const l of letters){let best=999,closest=trail[0];for(const q of trail){const d=Math.hypot(l.x-q.x,l.y-q.y);if(d<best){best=d;closest=q;}}
      const force=clamp(1-best/49);const dx=l.x-closest.x,dy=l.y-closest.y;const len=Math.max(1,Math.hypot(dx,dy));const hash=(l.i*47+l.j*19)%17;
      c.globalAlpha=.54+force*.44;c.fillStyle=force>.12&&hash%3===0?colors.accent:colors.ink;
      c.fillText(force>.42&&hash%2===0?String((hash+Math.floor(t*60))%10):l.ch,l.x+dx/len*force*27,l.y+dy/len*force*27);
     }
     c.globalAlpha=.66;c.fillStyle=colors.signal;trail.forEach((q,i)=>{if(i%3===0)c.fillRect(q.x+Math.sin(i*3)*18,q.y+Math.cos(i*4)*12,2,2)});c.globalAlpha=1;
     drawFish(p.x,p.y,Math.atan2(next.y-p.y,next.x-p.x),t);
   }
   palette();canvas.closest('.receipt-art')?.classList.add('ready');
   register(canvas,13500,paint,.76);
   new MutationObserver(()=>{palette();if(stopped())paint(.76)}).observe(root,{attributes:true,attributeFilter:['data-theme']});
 }}
 const entrance=document.querySelector('.edition-hero');
 let intro:ReturnType<typeof createTimeline>|undefined;
 if(entrance&&!stopped()){
  intro=createTimeline({defaults:{ease:'outExpo'}})
    .add('[data-type-reveal]',{translateY:['105%','0%'],duration:900,delay:stagger(100)},0)
    .add('[data-hero-enter]',{opacity:[0,1],translateY:[14,0],duration:620,delay:stagger(100)},320);
 }
 document.querySelectorAll<SVGSVGElement>('[data-diagram]').forEach(svg=>{
   const boxes=Array.from(svg.querySelectorAll('[data-node-box]')),flow=svg.querySelector('[data-flow]'),signal=svg.querySelector('[data-signal]'),status=svg.querySelector('[data-diagram-status]');
   register(svg,4800,t=>{
     const u=clamp((t-.09)/.76);const step=Math.min(2,Math.floor(u*3));const x=mix(76,284,u);
     flow?.setAttribute('stroke-dashoffset',String(208*(1-u)));signal?.setAttribute('cx',String(x));signal?.setAttribute('opacity',String(Math.sin(Math.PI*u)*.95));
     boxes.forEach((b,i)=>{b.setAttribute('stroke',i===step?'var(--signal)':'var(--ink)');b.setAttribute('stroke-width',i===step?'2':'1')});
     if(status)status.textContent=['01 / INPUT','02 / PROCESS','03 / OUTPUT'][step]+'  ·  CONCEPTUAL';
   },1);
 });
 const motif=document.querySelector('.motif-window');
 if(motif){const petals=Array.from(motif.querySelectorAll<SVGGElement>('.flower-rotor'));register(motif,12000,t=>{
   petals.forEach((el,i)=>{const wave=Math.sin(t*tau+i)*.5+.5;el.style.transform='rotate('+((t*360+(i*33))%360)+'deg) scale('+(.91+wave*.09)+')'});
   motif.querySelectorAll<SVGElement>('.orbit-ring,.grid-tile').forEach((el,i)=>{el.style.opacity=String(.45+.55*(.5+.5*Math.sin(t*tau+i*.6)));});
 },.2);}
 const nav=document.querySelectorAll<HTMLAnchorElement>('.nav-key');
 nav.forEach((a,i)=>{
   const label=a.querySelector('span:not(.key-index)');if(!label)return;
   const name=label.textContent||'';label.setAttribute('aria-hidden','true');a.setAttribute('aria-label',name);
   label.replaceChildren(...Array.from(name,(ch)=>{const span=document.createElement('span');span.className='nav-letter';span.textContent=ch;return span;}));
   const letters=label.querySelectorAll('.nav-letter');let motion:ReturnType<typeof createTimeline>|undefined;
   const bounce=()=>{if(stopped())return;motion?.cancel();motion=createTimeline().add(letters,{translateY:[0,-5,0],rotate:[0,(i%2?1:-1)*10,0],duration:460,delay:stagger(28),ease:'outBack'});};
   a.addEventListener('pointerenter',bounce);a.addEventListener('focus',bounce);
   new MutationObserver(()=>{if(stopped()){motion?.cancel();letters.forEach(el=>(el as HTMLElement).style.transform='none');}}).observe(root,{attributes:true,attributeFilter:['class']});
 });
 function sync(){
   const blocked=stopped();if(blocked&&intro){intro.cancel();intro=undefined;document.querySelectorAll<HTMLElement>('[data-type-reveal],[data-hero-enter]').forEach(el=>{el.style.opacity='1';el.style.transform='none'})}
   regions.forEach(r=>{const active=!blocked&&r.visible;if(active!==r.active){r.active=active;active?r.driver.play():r.driver.pause()}if(blocked)r.render(r.still);});
 }
 if('IntersectionObserver' in window){const observer=new IntersectionObserver(entries=>{entries.forEach(e=>regions.filter(r=>r.element===e.target).forEach(r=>r.visible=e.isIntersecting));sync()},{threshold:.05});regions.forEach(r=>observer.observe(r.element));}else{regions.forEach(r=>r.visible=true);sync();}
 new MutationObserver(sync).observe(root,{attributes:true,attributeFilter:['class']});media.addEventListener('change',sync);document.addEventListener('visibilitychange',sync);addEventListener('pagehide',()=>regions.forEach(r=>{r.driver.pause();r.active=false}));addEventListener('pageshow',sync);
 setupRadio();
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
