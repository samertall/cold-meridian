'use strict';
(() => {
  const $ = id => document.getElementById(id), canvas = $('world'), ctx = canvas.getContext('2d');
  const keys = new Set(), clamp = (v,min,max) => Math.max(min,Math.min(max,v));
  const TRACK = 2700, VIEW = 620, MAX_X = 1.08;
  const sectors = ['GLACIER RIDGE','FROZEN BASIN','POLAR PASS'];
  let W=1000,H=550,DPR=1, state='menu', dist=0,x=0,vel=43,score=0,combo=1,clock=75,count=0,jump=0, tilt=0, objects=[], toastTimer=0,last=performance.now(), sound=false,audio, best=0;
  try { best=Number(localStorage.getItem('frostline-best'))||0; } catch {}
  const fmt=n=>String(Math.round(n)).padStart(4,'0');
  $('best').textContent=fmt(best);
  function resize(){const r=canvas.getBoundingClientRect();DPR=Math.min(devicePixelRatio||1,2);W=r.width;H=r.height;canvas.width=Math.round(W*DPR);canvas.height=Math.round(H*DPR);ctx.setTransform(DPR,0,0,DPR,0,0);}
  new ResizeObserver(resize).observe(canvas);resize();
  function hash(n){let t=Math.sin(n*127.1+31.7)*43758.5453;return t-Math.floor(t);}
  function curve(z){return Math.sin(z/380)*.32+Math.sin(z/145)*.14;}
  function course(){
    const a=[];
    for(let i=0;i<18;i++){ const z=150+i*141; a.push({z,lane:[-.67,0,.67,.36,-.36,0][i%6],type:'beacon',hit:false}); }
    for(let i=0;i<31;i++){const z=225+i*78; const lane=(hash(i*7)-.5)*1.78; if(!a.some(o=>Math.abs(o.z-z)<37&&Math.abs(o.lane-lane)<.42))a.push({z,lane,type:'ice',hit:false});}
    return a.sort((a,b)=>a.z-b.z);
  }
  function reset(){dist=0;x=0;vel=43;score=0;combo=1;clock=75;count=0;jump=0;tilt=0;toastTimer=0;$('toast').textContent='';objects=course();keys.clear();hud();}
  function begin(){activateAudio();reset();state='running';$('overlay').classList.add('hidden');$('pause').textContent='Ⅱ';$('pause').setAttribute('aria-label','Pause game');}
  function headline(tag,title,copy,action,extra=''){ $('panel').innerHTML='<p class="tag"><span></span>'+tag+'</p><h2>'+title+'</h2><p>'+copy+'</p>'+extra+'<button class="primary" id="start">'+action+' <span>→</span></button><small class="hint">Arrow keys or A/D to carve · Space to jump</small>'; $('start').addEventListener('click',state==='paused'?resume:begin);$('overlay').classList.remove('hidden'); }
  function pause(){if(state==='running'){state='paused';keys.clear();headline('EXPEDITION PAUSED','Take a<br><em>breather.</em>','Your progress is frozen. Ready when you are.','Resume descent');$('pause').textContent='▶';$('pause').setAttribute('aria-label','Resume game');}else if(state==='paused')resume();}
  function resume(){state='running';$('overlay').classList.add('hidden');$('pause').textContent='Ⅱ';$('pause').setAttribute('aria-label','Pause game');}
  function finish(won){state='ended';if(score>best){best=score;try{localStorage.setItem('frostline-best',String(best));}catch{}$('best').textContent=fmt(best);}const title=won?'Trail<br><em>complete.</em>':'Time<br><em>expired.</em>';headline(won?'EXPEDITION COMPLETE':'EXPEDITION ENDED',title,won?'You reached the polar pass. Fine-tune your line and beat your personal best.':'The mountain wins this round. Keep moving and avoid ice hazards.','Ride again','<div class="brief"><span><b>'+fmt(score)+'</b> score</span><span><b>'+count+'/18</b> beacons</span><span><b>'+clock.toFixed(1)+'s</b> remaining</span></div>');playTone(won?720:200,.28);}
  function notify(message){$('toast').textContent=message;toastTimer=1.2;}
  function hud(){$('score').textContent=fmt(score);$('combo').textContent='×'+combo+' combo';$('speed').innerHTML=Math.round(vel*1.7)+' <small>KM/H</small>';$('time').textContent=clock.toFixed(1);$('beacons').textContent=count+' / 18 beacons';let s=clamp(Math.floor(dist/900),0,2);$('sector').textContent='SECTOR 0'+(s+1)+' / 03';$('surface').textContent=sectors[s]+' · '+(jump>0?'AIRBORNE':'DESCENT');$('progress').style.width=clamp(dist/TRACK*100,0,100)+'%';}
  function activateAudio(){if(sound&&!audio){try{audio=new (window.AudioContext||window.webkitAudioContext)();}catch{}}if(audio?.state==='suspended')audio.resume().catch(()=>{});}
  function playTone(f,d=.12){if(!sound||!audio)return;let o=audio.createOscillator(),g=audio.createGain();o.type='sine';o.frequency.setValueAtTime(f,audio.currentTime);g.gain.setValueAtTime(.075,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+d);o.connect(g).connect(audio.destination);o.start();o.stop(audio.currentTime+d);}
  function action(key,down){if(down){if(key==='jump'&&state==='running'&&jump<=0){jump=.78;playTone(380);}keys.add(key);}else keys.delete(key);}
  const mapper={ArrowLeft:'left',a:'left',ArrowRight:'right',d:'right',ArrowUp:'fast',w:'fast',ArrowDown:'brake',s:'brake',' ':'jump'};
  addEventListener('keydown',e=>{if(e.target.closest('button,a')&&e.key===' ')return;let k=e.key.length===1?e.key.toLowerCase():e.key;if(mapper[k]){e.preventDefault();if(!e.repeat)action(mapper[k],true);}else if(!e.repeat){if(k==='p'||k==='Escape')pause();if(k==='r')begin();if(k==='Enter'&&(state==='menu'||state==='ended')&&!e.target.closest('button,a'))begin();}});
  addEventListener('keyup',e=>{const key=e.key.length===1?e.key.toLowerCase():e.key;if(mapper[key])action(mapper[key],false);});
  addEventListener('blur',()=>{keys.clear();if(state==='running')pause();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&state==='running')pause();});
  document.querySelectorAll('[data-key]').forEach(b=>{const key=b.dataset.key;b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);action(key,true);});for(const ev of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,()=>action(key,false));});
  $('start').addEventListener('click',begin);$('pause').addEventListener('click',pause);$('sound').addEventListener('click',()=>{sound=!sound;activateAudio();$('sound').textContent=sound?'Sound on':'Sound off';$('sound').setAttribute('aria-label',sound?'Mute sound':'Enable sound');if(sound)playTone(540);});
  function step(dt){
    const steer=(keys.has('right')?1:0)-(keys.has('left')?1:0);x=clamp(x+steer*dt*1.58,-MAX_X,MAX_X);tilt+=(steer-tilt)*Math.min(1,dt*8);
    const goal=keys.has('brake')?28:keys.has('fast')?68:47;vel+=(goal-vel)*Math.min(1,dt*1.8);if(Math.abs(x)>.97)vel=Math.max(28,vel-dt*14);
    let prev=dist;dist+=vel*dt;clock=Math.max(0,clock-dt);jump=Math.max(0,jump-dt);
    for(const o of objects){if(o.hit||o.z>dist||o.z<=prev)continue;o.hit=true;const close=Math.abs(o.lane-x);
      if(o.type==='beacon'){if(close<.29){count++;score+=100*combo;notify('BEACON +'+100*combo);combo=Math.min(5,combo+1);playTone(480+combo*90);}else{combo=1;}}
      else if(close<.25&&jump<=0){clock=Math.max(0,clock-3);combo=1;vel=Math.max(25,vel*.62);notify('ICE IMPACT  −3s');playTone(135,.25);}
      else if(close<.25&&jump>0){score+=50;notify('CLEAN AIR +50');playTone(660);}
    }
    if(toastTimer>0){toastTimer-=dt;if(toastTimer<=0)$('toast').textContent='';}
    hud();if(dist>=TRACK){finish(true);}else if(clock<=0){finish(false);}
  }
  function poly(points,fill){ctx.fillStyle=fill;ctx.beginPath();points.forEach(([a,b],i)=>i?ctx.lineTo(a,b):ctx.moveTo(a,b));ctx.closePath();ctx.fill();}
  function line(x1,y1,x2,y2,color,width=1){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();}
  function ellipse(cx,cy,rx,ry,color){ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(cx,cy,Math.max(.1,rx),Math.max(.1,ry),0,0,Math.PI*2);ctx.fill();}
  function project(z,lane=0){const q=clamp(1-z/VIEW,0,1),p=q*q;const y=H*(.34+.60*p);const half=W*(.028+.48*p);const m=W/2+(curve(dist+z)-curve(dist))*W*.25 - x*W*.12*p;return {x:m+lane*half,y,half,p};}
  function mountain(y,amp,color,seed,detail){
    let p=[[0,H*.55]];for(let i=0;i<=detail;i++){let xx=i/detail*W;let yy=y-(.22+hash(seed+i)*.78)*amp;p.push([xx,yy]);}
    p.push([W,H*.55]);poly(p,color);
    if(seed===10){for(let i=1;i<detail;i+=2){let xx=i/detail*W,yy=y-(.22+hash(seed+i)*.78)*amp;poly([[xx,yy],[xx-W/detail*.52,yy+amp*.47],[xx+W/detail*.3,yy+amp*.35]],'#d5e9ef');}}
  }
  function tree(s,scale,side){let h=scale*1.7,w=scale*.65;ctx.fillStyle='#1c3441';ctx.fillRect(s.x-2,s.y-h*.15,4,h*.15);for(let i=0;i<3;i++){const y=s.y-h*(.45+i*.25),a=w*(1-i*.19);poly([[s.x,y-h*.35],[s.x-a,y+h*.27],[s.x+a,y+h*.27]],side?'#355e68':'#416e77');poly([[s.x,y-h*.35],[s.x-a*.2,y+h*.02],[s.x+a*.6,y+h*.18]],'#b6d1d6');}}
  function render(){
    const sky=ctx.createLinearGradient(0,0,0,H*.55);sky.addColorStop(0,'#4c7e95');sky.addColorStop(.72,'#b6d8df');sky.addColorStop(1,'#eff9f3');ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);
    ellipse(W*.76,H*.16,H*.065,H*.065,'#f6f0cd');
    // Original procedural layered alpine skyline.
    mountain(H*.39,H*.20,'#91b4c1',7,11);mountain(H*.44,H*.31,'#668c9e',10,10);mountain(H*.49,H*.18,'#83a2ad',18,14);
    const snow=ctx.createLinearGradient(0,H*.34,0,H);snow.addColorStop(0,'#b4d3dc');snow.addColorStop(1,'#e0eff0');ctx.fillStyle=snow;ctx.fillRect(0,H*.34,W,H*.66);
    const segments=72;
    for(let i=segments-1;i>=0;i--){const near=VIEW*i/segments,far=VIEW*(i+1)/segments;const a=project(near),b=project(far),idx=Math.floor((dist+near)/38);const tint=idx%2===0?'#f0f9f7':'#e8f4f5';
      poly([[a.x-a.half,a.y],[a.x+a.half,a.y],[b.x+b.half,b.y],[b.x-b.half,b.y]],tint);
      const edgeColor=idx%2===0?'#80b8c3':'#b3d3da';
      poly([[a.x-a.half*1.045,a.y],[a.x-a.half,a.y],[b.x-b.half,b.y],[b.x-b.half*1.045,b.y]],edgeColor);
      poly([[a.x+a.half,a.y],[a.x+a.half*1.045,a.y],[b.x+b.half*1.045,b.y],[b.x+b.half,b.y]],edgeColor);
      if(idx%2===0){for(const lane of [-.34,.34])poly([[a.x+a.half*(lane-.005),a.y],[a.x+a.half*(lane+.005),a.y],[b.x+b.half*(lane+.005),b.y],[b.x+b.half*(lane-.005),b.y]],'#c1dce033');}
    }
    // Snow texture and evergreen silhouettes, z-sorted for perspective.
    let scene=[];for(let z=Math.ceil(dist/35)*35;z<dist+VIEW;z+=35){const n=Math.round(z/35);for(let side of [-1,1])scene.push({z,type:'tree',lane:side*(1.18+hash(n+side)*.8),seed:n,side});}
    for(const o of objects){if(o.z>=dist&&o.z<dist+VIEW&&!o.hit)scene.push(o);}
    scene.sort((a,b)=>b.z-a.z);
    for(const o of scene){const p=project(o.z-dist,o.lane),s=(.08+p.p*.92)*Math.min(W,H)*.085;
      if(o.type==='tree'){tree(p,s*(.7+hash(o.seed)*.64),o.side===1);}
      else if(o.type==='beacon'){ellipse(p.x,p.y,s*.38,s*.11,'#74ac9a66');line(p.x,p.y,p.x,p.y-s*1.55,'#2c7869',Math.max(1,s*.06));ctx.shadowColor='#aefa8c';ctx.shadowBlur=s*.65;poly([[p.x,p.y-s*2.02],[p.x+s*.34,p.y-s*1.54],[p.x,p.y-s*1.06],[p.x-s*.34,p.y-s*1.54]],'#b2ff88');ctx.shadowBlur=0;poly([[p.x,p.y-s*2.02],[p.x,p.y-s*1.06],[p.x-s*.34,p.y-s*1.54]],'#e1ffc7');}
      else{ellipse(p.x,p.y,s*.5,s*.14,'#487d9c55');poly([[p.x-s*.44,p.y],[p.x-s*.29,p.y-s*.45],[p.x+s*.09,p.y-s*.58],[p.x+s*.48,p.y-s*.18],[p.x+s*.26,p.y]],'#7aa8dd');poly([[p.x-s*.29,p.y-s*.45],[p.x+s*.09,p.y-s*.58],[p.x+s*.48,p.y-s*.18],[p.x,p.y-s*.24]],'#d5f6ff');line(p.x,p.y-s*.24,p.x+s*.26,p.y,'#4d87b7',s*.05);}
    }
    // Rider: original geometric illustration in third-person view.
    let player=project(0,x),s=Math.min(W,H)*.083, lift=jump>0?Math.sin(jump/.78*Math.PI)*s*1.25:0;const rx=player.x,ry=player.y-s*.25-lift;
    ellipse(rx,player.y,s*.9,s*.18,'#46728e55');ctx.save();ctx.translate(rx,ry);ctx.rotate(tilt*.24);
    ctx.lineCap='round';line(-s*.88,s*.25,s*.84,s*.20,'#203950',s*.16);line(-s*.78,s*.21,s*.74,s*.16,'#b1f883',s*.055);line(-s*.30,s*.14,-s*.12,-s*.51,'#243b4c',s*.23);line(s*.30,s*.14,s*.12,-s*.51,'#243b4c',s*.23);
    poly([[-s*.36,-s*.52],[-s*.24,-s*1.10],[s*.27,-s*1.10],[s*.38,-s*.52]],'#d57442');poly([[-s*.24,-s*1.10],[s*.27,-s*1.10],[s*.14,-s*.61],[-s*.19,-s*.61]],'#ffb96d');line(-s*.25,-s*.96,-s*.65,-s*.62,'#d57442',s*.18);line(s*.25,-s*.96,s*.67,-s*.68,'#d57442',s*.18);ellipse(0,-s*1.26,s*.24,s*.27,'#233d50');ellipse(0,-s*1.30,s*.22,s*.16,'#425a65');line(-s*.19,-s*1.25,s*.19,-s*1.25,'#b4f4ec',s*.08);ctx.restore();ctx.lineCap='butt';
    if(state==='running'&&vel>55){for(let i=0;i<15;i++){let xx=hash(i+Math.floor(dist/9))*W,yy=H*.67+hash(i*13+7)*H*.3;line(xx,yy,xx+(xx-W/2)*.07,yy+18,'#ffffff9c',1.6);}}
  }
  function frame(now){const dt=Math.min(.05,(now-last)/1000);last=now;if(state==='running')step(dt);render();requestAnimationFrame(frame);}
  reset();requestAnimationFrame(frame);
})();
