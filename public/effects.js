/* ATOM 0.11: deterministic glyph art, numeric shockwaves. No runtime dependency. */
(() => {
  const root = document.documentElement, media = matchMedia('(prefers-reduced-motion: reduce)');
  if (document.querySelector('#main')?.dataset.page !== 'home') {
    document.addEventListener('visibilitychange',()=>document.body.classList.toggle('page-hidden',document.hidden));
    return;
  }
  const art = document.querySelector('.glyph-field');
  const ctx = art?.getContext('2d');
  const ripple = document.createElement('canvas'); ripple.className='number-wave'; ripple.setAttribute('aria-hidden','true'); document.body.append(ripple);
  const rc = ripple.getContext('2d');
  if (!rc) return;
  let aw=0, ah=0, rw=0, rh=0, scale=1, frame=0, last=0, elapsed=0, artVisible=true, waves=[];
  let colors={};
  const palette=()=>{const s=getComputedStyle(root); colors=Object.fromEntries(['paper','ink','accent','signal','muted'].map(k=>[k,s.getPropertyValue('--'+k).trim()]));};
  const paused=()=>media.matches||root.classList.contains('motion-off');
  const hash=(x,y)=>{const n=Math.sin(x*127.1+y*311.7)*43758.5453;return n-Math.floor(n);};
  function size(){scale=Math.min(2,devicePixelRatio||1);rw=innerWidth;rh=innerHeight;ripple.width=Math.round(rw*scale);ripple.height=Math.round(rh*scale);rc.setTransform(scale,0,0,scale,0,0);if(art&&ctx){const b=art.getBoundingClientRect();aw=b.width;ah=b.height;art.width=Math.max(1,Math.round(aw*scale));art.height=Math.max(1,Math.round(ah*scale));ctx.setTransform(scale,0,0,scale,0,0);} palette();renderArt(elapsed);}
  function renderArt(ms){if(!ctx||!aw||!ah)return;ctx.clearRect(0,0,aw,ah); const theme=root.dataset.theme, t=ms/1000, phase=t*Math.PI*2/13.6;
    const spacing=Math.max(7,Math.min(11,aw/66)), sx=spacing, sy=spacing*1.12, cols=Math.floor(aw/sx), rows=Math.floor(ah/sy), ox=(aw-cols*sx)/2, oy=(ah-rows*sy)/2;
    const u=Math.min(aw,ah), R=u*.255, cx=aw*.5,cy=ah*.49;
    // Smooth split, long drift, asymmetrical return; never a hard reset.
    const sep=(.5-.5*Math.cos(phase))*R*1.33, tilt=.28*Math.sin(phase*.999), dx=Math.cos(tilt)*sep, dy=Math.sin(tilt)*sep-R*.17*Math.sin(phase);
    const glyphs=' .:o+*x%#8'; const digits='0123456789';
    ctx.font=`${Math.floor(spacing*.82)}px ui-monospace, Consolas, monospace`;ctx.textAlign='center';ctx.textBaseline='middle';
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
      const x=ox+(i+.5)*sx,y=oy+(j+.5)*sy, px=x-cx,py=y-cy, n=hash(i,j);
      const a=Math.hypot((px+dx)/(R*1.04),(py+dy)/(R*.87)), b=Math.hypot((px-dx)/(R*.98),(py-dy)/(R*.92));
      const fa=Math.exp(-a*a*1.22), fb=Math.exp(-b*b*1.22), field=Math.max(fa,fb)+.42*Math.min(fa,fb), wobble=.06*Math.sin(px*.045+py*.038+t*1.7)+.035*(n-.5);
      const dist=Math.hypot(px,py), ang=Math.atan2(py,px), ring=Math.abs(dist-(R*1.63+R*.25*Math.sin(ang*2+phase)));
      const trail=ring<spacing*.65 && n>.38; const dust=n>.988&&dist<R*2.2;
      if(field+wobble<.34){if(trail||dust){ctx.globalAlpha=trail?.30:.15;ctx.fillStyle=colors.ink;ctx.fillText(trail?'·':digits[(i+j)%10],x,y);}continue;}
      const v=Math.max(0,Math.min(1,(field-.34)/.82));
      const band=Math.sin(px*.041+py*.027+t*.72)+Math.cos(py*.055-t*.6), highlight=(px+py)*-.0028;
      const hot=band+highlight+n*.65>0.42;
      const c=theme==='industrial'?(hot?colors.signal:colors.ink):hot?colors.accent:colors.ink;
      ctx.globalAlpha=.24+Math.pow(v,.62)*.72;ctx.fillStyle=c;ctx.fillRect(x-sx*.46,y-sy*.45,sx*.92,sy*.9);
      ctx.globalAlpha=.67+v*.28;ctx.fillStyle=hot?colors.paper:(theme==='analog'?colors.paper:colors.paper);
      let ch=glyphs[Math.min(glyphs.length-1,Math.floor(v*(glyphs.length-1)+n*1.4))];if(n>.82)ch=digits[(Math.floor(n*100)+Math.floor(t*1.6))%10];ctx.fillText(ch,x,y);
    }
    // Sparse orbit fragments, not a second continuous decorative loop.
    ctx.globalAlpha=.65;ctx.fillStyle=colors.signal;
    for(let i=0;i<5;i++){let a=phase*.9+i*1.61;let x=cx+Math.cos(a)*R*1.9,y=cy+Math.sin(a)*R*1.35;ctx.fillText(i%2?'0':'+',x,y);}
    ctx.globalAlpha=1;art.classList.add('ready');
  }
  function renderWaves(now){rc.clearRect(0,0,rw,rh);waves=waves.filter(w=>now-w.start<1250);const step=15;rc.font='11px ui-monospace, Consolas, monospace';rc.textAlign='center';rc.textBaseline='middle';rc.fillStyle=colors.signal;
    for(const w of waves){const age=now-w.start, radius=age*.40, fade=Math.pow(1-age/1250,1.45), band=26;
      for(let y=Math.max(0,Math.floor((w.y-radius-band)/step)*step);y<Math.min(rh,w.y+radius+band);y+=step)for(let x=Math.max(0,Math.floor((w.x-radius-band)/step)*step);x<Math.min(rw,w.x+radius+band);x+=step){const d=Math.hypot(x-w.x,y-w.y), offset=Math.abs(d-radius);if(offset>band)continue;const n=hash(x/step,y/step);if(n<.18)continue;rc.globalAlpha=fade*(1-offset/band)*.96;rc.fillText(String((Math.floor(n*99)+Math.floor(age/85))%10),x,y);}
    }rc.globalAlpha=1;
  }
  function tick(now){frame=0;if(paused()||document.hidden){last=0;waves=[];rc.clearRect(0,0,rw,rh);return;}
    if(!last||now-last>=40){elapsed+=last?Math.min(80,now-last):0;last=now;if(artVisible)renderArt(elapsed);renderWaves(now);}
    if((art&&artVisible)||waves.length)frame=requestAnimationFrame(tick);else last=0;
  }
  function start(){if(!frame&&!paused()&&!document.hidden&&((art&&artVisible)||waves.length))frame=requestAnimationFrame(tick);}
  function sync(){palette();renderArt(elapsed);if(paused()||document.hidden){if(frame)cancelAnimationFrame(frame);frame=0;last=0;waves=[];rc.clearRect(0,0,rw,rh);}else start();}
  document.addEventListener('click',e=>{if(paused()||e.button!==0||e.target.closest('a,button,input,select,textarea,label,summary,[role="button"]')||e.detail===0||getSelection()?.toString())return;waves.push({x:e.clientX,y:e.clientY,start:performance.now()});waves=waves.slice(-3);start();});
  new MutationObserver(sync).observe(root,{attributes:true,attributeFilter:['class','data-theme']});
  media.addEventListener('change',sync);document.addEventListener('visibilitychange',()=>{document.body.classList.toggle('page-hidden',document.hidden);sync()});addEventListener('resize',size,{passive:true});
  if(art){new ResizeObserver(size).observe(art);new IntersectionObserver(entries=>{artVisible=entries[0].isIntersecting;start();}).observe(art);}
  size();start();
})();
