/** Short, independent loops. The renderer is shared by Astro and the offline preview. */
type Clock = {phase:number};
type Driver = {play():unknown; pause():unknown; cancel():unknown};
type Factory = (clock:Clock, duration:number, paint:(phase:number)=>void)=>Driver;
const frac=(x:number)=>((x%1)+1)%1;
const clamp=(x:number)=>Math.min(1,Math.max(0,x));
const fade=(x:number)=>Math.sin(Math.PI*clamp(x));
const attr=(el:Element,name:string,value:number|string)=>el.setAttribute(name,typeof value==='number'?value.toFixed(3):value);
function nativeDriver(clock:Clock,duration:number,paint:(phase:number)=>void):Driver {
  let frame=0,previous=0,time=0,drawn=0,running=false;
  const tick=(now:number)=>{if(!running)return; if(previous)time+=Math.min(now-previous,100);previous=now;
    if(now-drawn>=32){clock.phase=(time%duration)/duration;paint(clock.phase);drawn=now;}
    frame=requestAnimationFrame(tick);};
  const pause=()=>{running=false;cancelAnimationFrame(frame);frame=0;previous=0;};
  return {play(){if(running)return;running=true;frame=requestAnimationFrame(tick)},pause,cancel:pause};
}
export function setupAmbient(factory:Factory=nativeDriver){
  const root=document.documentElement, media=matchMedia('(prefers-reduced-motion: reduce)');
  const regions:{el:Element,driver:Driver,visible:boolean,active:boolean,paint:(phase:number)=>void,still:number}[]=[];
  function register(el:Element|null,duration:number,paint:(phase:number)=>void,still=0){
    if(!el)return;const clock={phase:0};paint(still);const driver=factory(clock,duration,paint);
    regions.push({el,driver,visible:false,active:false,paint,still});
  }
  const pipeline=document.querySelector('.ambient-pipeline');
  if(pipeline&&!pipeline.closest('figure')?.querySelector('[data-diagram-play]')){const packets=Array.from(pipeline.querySelectorAll('.pipeline-packet')),halos=Array.from(pipeline.querySelectorAll('.pipeline-halo'));
    register(pipeline.closest('figure'),5900,t=>{
      packets.forEach((el,i)=>{const u=clamp((t-[.04,.43][i])/[.37,.43][i]);const x=115+170*i+170*u;
        const startY=86+15*i, y=startY+15*u-56*4*u*(1-u)*.5;
        attr(el,'transform',`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${(u*90).toFixed(1)})`);
        attr(el,'opacity',fade(u));});
      halos.forEach((el,i)=>{const pulse=Math.max(0,1-Math.abs(t-[.05,.43,.87][i])*11);attr(el,'r',7+5*pulse);attr(el,'opacity',.18+.72*pulse);});
    });
  }
  const cloud=document.querySelector('.ambient-cloud');
  if(cloud&&!cloud.closest('figure')?.querySelector('[data-diagram-play]')){const layers=Array.from(cloud.closest('svg')?.querySelectorAll('.cloud-layer')||[]),packets=Array.from(cloud.querySelectorAll('.cloud-packet'));
    register(cloud.closest('figure'),6800,t=>{
      const breath=Math.sin(Math.PI*t)**2;
      layers.forEach((el,i)=>{const drift=(i-1)*11*breath+Math.sin(2*Math.PI*t+i*.65)*1.4*breath;attr(el,'transform',`translate(0 ${drift.toFixed(2)})`);});
      packets.forEach((el,i)=>{const u=clamp((t-[.06,.53][i])/[.43,.36][i]);const y=i?222-138*u:84+138*u;attr(el,'transform',`translate(451 ${y.toFixed(2)}) rotate(${(u*90).toFixed(1)})`);attr(el,'opacity',fade(u)*.95);});
    });
  }
  const snow=document.querySelector('.ambient-snow');
  if(snow){const flakes=Array.from(snow.querySelectorAll('.snow-speck'));
    register(snow.closest('figure'),9800,t=>flakes.forEach((el,i)=>{const p=frac(t+i*.173);attr(el,'transform',`translate(${(Math.sin(p*2*Math.PI+i)*3).toFixed(2)} ${(p*50).toFixed(2)})`);attr(el,'opacity',fade(p)*(.24+(i%3)*.12));}),.33);
  }
  const comet=document.querySelector('.ambient-comet');
  if(comet)register(comet.closest('figure'),11500,t=>{const p=clamp((t-.31)/.21);attr(comet,'transform',`translate(${(45+230*p).toFixed(2)} ${(53-45*p).toFixed(2)})`);attr(comet,'opacity',fade(p)*.8);});
  const traveler=document.querySelector('.margin-traveler');const path=document.querySelector<SVGPathElement>('.scene-margin svg path');
  if(traveler&&path){const length=path.getTotalLength();register(traveler.closest('aside'),8400,t=>{const p=path.getPointAtLength(length*(.5-.5*Math.cos(t*Math.PI*2)));attr(traveler,'cx',p.x);attr(traveler,'cy',p.y);});}
  document.querySelectorAll<HTMLElement>('.record-spinner').forEach((el,i)=>register(el.closest('figure'),7900+i*680,t=>{el.style.transform=`rotate(${(t*360+i*37).toFixed(1)}deg)`;},0));
  if(!regions.length)return;
  function sync(){const blocked=media.matches||root.classList.contains('motion-off');regions.forEach(r=>{const active=!blocked&&!document.hidden&&r.visible;if(active!==r.active){r.active=active;if(active)r.driver.play();else r.driver.pause();}if(blocked)r.paint(r.still);});}
  if('IntersectionObserver' in window){const observer=new IntersectionObserver(entries=>{entries.forEach(e=>{regions.filter(r=>r.el===e.target).forEach(r=>r.visible=e.isIntersecting)});sync();},{threshold:0.01});regions.forEach(r=>observer.observe(r.el));}
  else {regions.forEach(r=>r.visible=true);sync();}
  new MutationObserver(sync).observe(root,{attributes:true,attributeFilter:['class']});
  media.addEventListener('change',sync);document.addEventListener('visibilitychange',sync);
  // Pagehide can be a bfcache transition; pause, don't permanently dispose the clocks.
  addEventListener('pagehide',()=>regions.forEach(r=>{r.driver.pause();r.active=false}));addEventListener('pageshow',sync);
}
