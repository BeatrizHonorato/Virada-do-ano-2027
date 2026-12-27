"use strict";
// O instante é fixado no horário de Brasília (UTC−03:00), independentemente do fuso escolhido no Windows.
const REAL_TARGET = Date.parse("2027-01-01T00:00:00-03:00");
const first = document.getElementById("first"), second = document.getElementById("second"), badge = document.getElementById("test-badge");
const fields = ["days","hours","minutes","seconds"].map(id=>document.getElementById(id));
let testTarget=null, lastSecond=null, lastDone=null;
const param=new URLSearchParams(location.search).get("teste");
if(param!==null && Number.isFinite(Number(param)) && Number(param)>0) testTarget=Date.now()+Math.min(3600,Number(param))*1000;

// A cada minuto contado a partir da meia-noite, a cena recomeça.
// O modo de teste usa o mesmo relógio relativo e as mesmas etapas.
const LOOP_MS=60000, LAND_MS=3500, GREETING_MS=5000, FIREWORKS_MS=16000;
const cleanPatch=document.getElementById("cleanPatch");
const doveFlight=document.getElementById("doveFlight");
const doveBird=document.getElementById("doveBird");
const greeting=document.getElementById("greeting");
const verse=document.getElementById("verse");
const fireworks=document.getElementById("fireworks");
const ctx=fireworks.getContext?.("2d",{alpha:true});
let canvasW=0,canvasH=0,fwFrame=-1;
function rng(seed){return ()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296;};}
const bursts=[
 [0.05,.18,.27,0],[.23,.82,.25,1],[.80,.12,.44,2],[1.05,.88,.43,0],
 [1.83,.30,.16,1],[2.08,.72,.15,0],[2.80,.20,.36,0],[3.2,.79,.37,2],
 [4.15,.11,.22,1],[4.35,.89,.22,0],[5.15,.27,.12,2],[5.35,.73,.13,1],
 [6.30,.17,.40,0],[6.75,.83,.40,1],[7.75,.09,.20,2],[8.1,.90,.20,0],
 [9.1,.28,.24,1],[9.4,.72,.25,0],[10.4,.16,.32,0],[10.9,.84,.31,2],
 [11.8,.11,.19,1],[12.1,.89,.19,0],[13.0,.24,.12,0],[13.15,.76,.12,1]
].map((e,i)=>{
 const rand=rng(81107+i*1999), count=i<8?84:65;
 return {at:e[0],x:e[1],y:e[2],palette:e[3],duration:2.05+rand()*.75,
 particles:Array.from({length:count},(_,j)=>({a:j/count*Math.PI*2+(rand()-.5)*.09,
   speed:.065+rand()*.092,life:.62+rand()*.38,tw:rand()*6.28,size:.65+rand()*1.1}))};
});
const colors=[["#ffd469","#fff0bc","#f7a34a"],["#ccecff","#fffefa","#88c5ff"],["#ffb185","#ffe5b1","#ebb164"]];
function ensureCanvas(){
 if(!ctx)return false;
 const rect=fireworks.getBoundingClientRect(), dpr=Math.min(1.45,window.devicePixelRatio||1);
 const w=Math.max(1,Math.round(rect.width*dpr)),h=Math.max(1,Math.round(rect.height*dpr));
 if(w!==canvasW||h!==canvasH){fireworks.width=w;fireworks.height=h;canvasW=w;canvasH=h;fwFrame=-1;}
 return w>1&&h>1;
}
function drawFireworks(ms){
 if(!ensureCanvas())return;
 // Avoid rendering twice for nearby requestAnimationFrame/interval calls.
 const frame=Math.floor(ms/(1000/35));
 if(frame===fwFrame)return;
 fwFrame=frame;
 const t=ms/1000,w=canvasW,h=canvasH;
 ctx.clearRect(0,0,w,h);ctx.globalCompositeOperation="lighter";
 for(const b of bursts){
   const age=t-b.at;
   if(age<0||age>b.duration+.55)continue;
   const cx=b.x*w,cy=b.y*h;
   if(age<.42){
     const u=age/.42,sy=h*(.69-(.69-b.y)*u),sx=cx+w*(b.x<.5?-.045:.045)*(1-u);
     const tail=19*(h/540);
     ctx.strokeStyle="#fbd891";ctx.lineWidth=Math.max(1,h/540*1.5);ctx.globalAlpha=.72;
     ctx.beginPath();ctx.moveTo(sx,sy);ctx.lineTo(sx+(b.x<.5?-4:4),sy+tail);ctx.stroke();
     ctx.fillStyle="#fff7c8";ctx.globalAlpha=.9;ctx.beginPath();ctx.arc(sx,sy,2.1*h/540,0,Math.PI*2);ctx.fill();
     continue;
   }
   const a=age-.42;
   for(let j=0;j<b.particles.length;j++){
     const p=b.particles[j],life=b.duration*p.life, q=a/life;
     if(q>=1)continue;
     const drift=p.speed*h*1.62*(1-Math.exp(-a*1.6)), grav=h*.035*a*a;
     const dx=Math.cos(p.a)*drift,dy=Math.sin(p.a)*drift+grav;
     const older=Math.max(0,a-.045-.03*(1-q));
     const drift2=p.speed*h*1.62*(1-Math.exp(-older*1.6));
     const x=cx+dx,y=cy+dy;
     const alpha=Math.max(0,(1-q)**1.6)*(.75+.25*Math.sin(a*17+p.tw)**2);
     ctx.globalAlpha=alpha;ctx.strokeStyle=colors[b.palette][j%3];ctx.lineWidth=Math.max(.65,h/540*p.size);
     ctx.beginPath();ctx.moveTo(cx+Math.cos(p.a)*drift2,cy+Math.sin(p.a)*drift2+h*.035*older*older);ctx.lineTo(x,y);ctx.stroke();
     if(j%5===0){ctx.fillStyle="#fff6cb";ctx.globalAlpha=alpha*.75;ctx.beginPath();ctx.arc(x,y,Math.max(.65,h/540*.9),0,Math.PI*2);ctx.fill();}
   }
 }
 // Golden logo and caption remain readable. The soft central mask puts the
 // light visually behind, rather than over, the Jubilee emblem.
 ctx.globalAlpha=1;ctx.globalCompositeOperation="destination-out";
 ctx.save();ctx.translate(w*.5,h*.304);ctx.scale(w*.19,h*.40);
 const g=ctx.createRadialGradient(0,0,.57,0,0,1);
 g.addColorStop(0,"rgba(0,0,0,1)");g.addColorStop(.7,"rgba(0,0,0,.9)");g.addColorStop(1,"rgba(0,0,0,0)");
 ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore();
 const low=ctx.createLinearGradient(0,h*.60,0,h*.80);
 low.addColorStop(0,"rgba(0,0,0,0)");low.addColorStop(1,"rgba(0,0,0,1)");
 ctx.fillStyle=low;ctx.fillRect(0,h*.60,w,h*.40);
 ctx.globalCompositeOperation="source-over";ctx.globalAlpha=1;
}
const waypoints=[
 [0,-71,-32,.44,-16],[.20,-35,-20,.61,8],[.40,-10,-10,.79,-8],
 [.62,14,-12,.92,10],[.80,7,-5,1.04,-5],[1,0,0,1,0]
];
function fly(phase){
 const q=Math.min(1,phase/LAND_MS);
 let i=0;while(i<waypoints.length-2&&q>waypoints[i+1][0])i++;
 const a=waypoints[i],b=waypoints[i+1],u=(q-a[0])/(b[0]-a[0]),v=u*u*(3-2*u);
 const f=k=>a[k]+(b[k]-a[k])*v;
 doveFlight.style.transform="translate("+f(1)+"%, "+f(2)+"%) rotate("+f(4)+"deg) scale("+f(3)+")";
 const fade=Math.min(1,(1-q)*4), flap=1-.28*fade*(.5+.5*Math.sin(phase/1000*2*Math.PI*3.25));
 doveBird.style.transform="scaleY("+flap+")";
}
function renderCelebration(elapsed){
 const phase=((Math.max(0,elapsed)%LOOP_MS)+LOOP_MS)%LOOP_MS;
 const flying=phase<LAND_MS;
 cleanPatch.hidden=!flying;doveFlight.hidden=!flying;
 greeting.hidden=flying||phase>=LAND_MS+GREETING_MS;
 verse.hidden=phase<LAND_MS+GREETING_MS;
 const fire=phase>=LAND_MS&&phase<LAND_MS+FIREWORKS_MS;
 fireworks.hidden=!fire;
 second.dataset.phase=flying?"voo":!greeting.hidden?"feliz-ano-novo":"versiculo";
 if(flying){fly(phase);fwFrame=-1;}
 if(fire)drawFireworks(phase-LAND_MS);
}

function update(){
    const remaining=(testTarget??REAL_TARGET)-Date.now();
    const done=remaining<=0;
    if(done!==lastDone){
        first.hidden=done;
        second.hidden=!done;
        lastDone=done;
    }
    if(!done){
      const n=Math.max(0,Math.ceil(remaining/1000));
      if(n!==lastSecond){
        lastSecond=n;
        const values=[Math.floor(n/86400),Math.floor(n/3600)%24,Math.floor(n/60)%60,n%60];
        fields.forEach((el,i)=>{el.textContent=String(values[i]).padStart(2,"0");});
      }
    }
    if(done)renderCelebration(-remaining);
    badge.hidden=testTarget===null;
}
function setMode(target){testTarget=target;lastSecond=null;lastDone=null;update();}
document.addEventListener("keydown",event=>{
    if(event.repeat || event.ctrlKey || event.altKey || event.metaKey) return;
    if(event.key.toLowerCase()==="t" && confirm("Iniciar um TESTE de 10 segundos? A projeção ficará identificada como modo teste.")) setMode(Date.now()+10000);
    if(event.key.toLowerCase()==="r") {
      setMode(null);
      if(location.search) {try{history.replaceState(null,"",location.pathname+location.hash);}catch(_){}}
    }
    if(event.key.toLowerCase()==="f" && !document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(()=>{});
});
window.addEventListener("focus",update);
document.addEventListener("visibilitychange",update);
update();
setInterval(update,100);
function frame(){update();requestAnimationFrame(frame);}
requestAnimationFrame(frame);
const controls=document.getElementById("controls");
const stage=document.getElementById("stage");
const note=document.getElementById("control-note");
const fullscreenButton=document.getElementById("mobile-full");
let hideTimer, wakeLock;
function hideControls(){controls.hidden=true;clearTimeout(hideTimer);}
function showControls(){
  controls.hidden=false;
  clearTimeout(hideTimer);
  hideTimer=setTimeout(hideControls,9000);
}
function toggleControls(){if(controls.hidden)showControls();else hideControls();}
async function keepAwake(){
  if(wakeLock && !wakeLock.released)return;
  try{if(navigator.wakeLock)wakeLock=await navigator.wakeLock.request("screen");}catch(_){}
}
async function enterFullscreen(){
  try {
    if(!document.fullscreenElement){
      if(document.documentElement.requestFullscreen){
        await document.documentElement.requestFullscreen();
        try{await screen.orientation?.lock?.("landscape");}catch(_){}
      } else {
        note.textContent="Vire o aparelho na horizontal. Este visualizador não oferece tela cheia.";
      }
    }
  }catch(_){note.textContent="Vire o aparelho na horizontal. Este visualizador não oferece tela cheia.";}
  await keepAwake();
  if(document.fullscreenElement)hideControls();
}
// Os navegadores só permitem tela cheia após um toque ou clique do usuário.
// Por isso, qualquer toque fora da tela cheia entra nela novamente.
document.addEventListener("click",event=>{
  if(!document.fullscreenElement && (document.fullscreenEnabled || event.target===fullscreenButton)) enterFullscreen();
  else toggleControls();
});
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")keepAwake();});
document.addEventListener("fullscreenchange",()=>{fullscreenButton.textContent=document.fullscreenElement?"Tela cheia ativa":"Tela cheia";});
if(matchMedia("(pointer: coarse)").matches || navigator.maxTouchPoints>0) showControls();
