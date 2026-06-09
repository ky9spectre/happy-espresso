(function(){
'use strict';

/* ── CURSOR ─────────────────────────────────────────────────── */
const cur=document.getElementById('cur'),crr=document.getElementById('cur-r');
document.addEventListener('mousemove',e=>{
  cur.style.left=e.clientX+'px'; cur.style.top=e.clientY+'px';
  crr.style.left=e.clientX+'px'; crr.style.top=e.clientY+'px';
});

/* ── NAV ────────────────────────────────────────────────────── */
const nav=document.getElementById('nav'),nl=document.getElementById('nl');
window.addEventListener('scroll',()=>nav.classList.toggle('scrolled',scrollY>60),{passive:true});
window.tnm=()=>nl.classList.toggle('open');
window.cnm=()=>nl.classList.remove('open');

/* ── HERO PARALLAX ──────────────────────────────────────────── */
const hbg=document.getElementById('hbg');
window.addEventListener('scroll',()=>{
  if(hbg) hbg.style.transform='scale(1.1) translateY('+(scrollY*.28)+'px)';
},{passive:true});

/* ── SCROLL REVEAL ──────────────────────────────────────────── */
const rvEls=document.querySelectorAll('.rv');
new IntersectionObserver((ents)=>{
  ents.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');}});
},{threshold:.1,rootMargin:'0px 0px -40px 0px'}).observe||(()=>{})();
const io=new IntersectionObserver((ents)=>{
  ents.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');}});
},{threshold:.1,rootMargin:'0px 0px -40px 0px'});
rvEls.forEach(el=>io.observe(el));

/* ── MENU CARD 3D TILT + SHINE ──────────────────────────────── */
document.querySelectorAll('.mn-c').forEach(c=>{
  const sh=c.querySelector('.mn-sh');
  c.addEventListener('mousemove',e=>{
    const r=c.getBoundingClientRect();
    const dx=(e.clientX-r.left-r.width/2)/(r.width/2);
    const dy=(e.clientY-r.top-r.height/2)/(r.height/2);
    c.style.setProperty('--ry',(dx*8)+'deg');
    c.style.setProperty('--rx',(-dy*6)+'deg');
    if(sh){
      const px=((e.clientX-r.left)/r.width*100).toFixed(1);
      const py=((e.clientY-r.top)/r.height*100).toFixed(1);
      sh.style.background=`radial-gradient(circle at ${px}% ${py}%,rgba(245,236,215,.07) 0%,transparent 55%)`;
    }
  });
  c.addEventListener('mouseleave',()=>{
    c.style.setProperty('--ry','0deg');
    c.style.setProperty('--rx','0deg');
  });
});

/* ── ANTI-GRAVITY PARTICLE SYSTEM ───────────────────────────── */
const canvas=document.getElementById('ag-canvas');
const ctx=canvas.getContext('2d');
let W,H,particles=[],mouse={x:-9999,y:-9999};

function resize(){W=canvas.width=innerWidth;H=canvas.height=innerHeight;}
resize();
window.addEventListener('resize',resize,{passive:true});
document.addEventListener('mousemove',e=>{mouse.x=e.clientX;mouse.y=e.clientY;});

class P{
  constructor(x,y,burst){
    this.x=x!=null?x:Math.random()*W;
    this.y=y!=null?y:H+Math.random()*160;
    this.sz=burst?5+Math.random()*10:7+Math.random()*17;
    this.vx=burst?(Math.random()-.5)*5.5:(Math.random()-.5)*.44;
    this.vy=burst?-(2.5+Math.random()*4):(-.18-.48*Math.random());
    this.alpha=burst?.9:.1+Math.random()*.32;
    this.decay=burst?.016:0;
    this.phase=Math.random()*Math.PI*2;
    this.pSpd=.005+Math.random()*.013;
    this.rot=Math.random()*Math.PI*2;
    this.rSpd=(Math.random()-.5)*.022;
    this.layer=Math.random();
    this.type=Math.floor(Math.random()*3);
    this.burst=!!burst;
    this.dead=false;
    const h=28+Math.floor(Math.random()*16);
    const l=38+Math.floor(Math.random()*22);
    this.col=burst?`hsl(${h},76%,${l}%)`:
      `rgba(${196+Math.random()*34|0},${103+Math.random()*36|0},${33+Math.random()*22|0},1)`;
  }
  update(){
    const s=.68+this.layer*.66;
    this.phase+=this.pSpd;
    this.x+=this.vx+Math.sin(this.phase)*.42*s;
    this.y+=this.vy*s;
    this.rot+=this.rSpd;
    const dx=this.x-mouse.x,dy=this.y-mouse.y,d=Math.hypot(dx,dy),R=145*s;
    if(d<R&&d>.1){const f=(R-d)/R;this.x+=dx/d*f*2.8;this.y+=dy/d*f*2.8;}
    if(this.burst){this.alpha-=this.decay;if(this.alpha<=0)this.dead=true;}
    else{
      if(this.y<-120)this.y=H+65;
      if(this.x<-95)this.x=W+65;
      if(this.x>W+95)this.x=-65;
    }
  }
  draw(){
    ctx.save();
    ctx.globalAlpha=Math.max(0,this.alpha);
    ctx.translate(this.x,this.y);ctx.rotate(this.rot);
    ctx.strokeStyle=this.col;ctx.fillStyle=this.col;
    if(this.type===0)this._bean();
    else if(this.type===1)this._leaf();
    else this._dot();
    ctx.restore();
  }
  _bean(){
    const s=this.sz;ctx.lineWidth=1.1;
    ctx.beginPath();ctx.ellipse(0,0,s*.52,s,0,0,Math.PI*2);ctx.stroke();
    ctx.beginPath();ctx.moveTo(0,-s);ctx.bezierCurveTo(-s*.28,-s*.3,-s*.28,s*.3,0,s);
    ctx.lineWidth=.65;ctx.stroke();
  }
  _leaf(){
    const s=this.sz*.78;ctx.lineWidth=.9;
    ctx.beginPath();
    ctx.moveTo(0,-s);ctx.bezierCurveTo(s*.82,-s*.35,s*.82,s*.35,0,s);
    ctx.bezierCurveTo(-s*.82,s*.35,-s*.82,-s*.35,0,-s);ctx.stroke();
    ctx.beginPath();ctx.moveTo(0,-s*.8);ctx.lineTo(0,s*.8);ctx.lineWidth=.45;ctx.stroke();
  }
  _dot(){
    const r=this.sz*.38;
    const g=ctx.createRadialGradient(0,0,0,0,0,r*2.8);
    g.addColorStop(0,this.col);g.addColorStop(.5,this.col);g.addColorStop(1,'transparent');
    ctx.fillStyle=g;
    ctx.beginPath();ctx.arc(0,0,r*2.8,0,Math.PI*2);ctx.fill();
    ctx.globalAlpha=this.alpha*.45;
    ctx.fillStyle='rgba(255,255,255,.9)';
    ctx.beginPath();ctx.arc(0,0,r*.36,0,Math.PI*2);ctx.fill();
  }
}

function seed(n){
  for(let i=0;i<n;i++){
    const p=new P();
    p.y=Math.random()*(H+220)-220;
    particles.push(p);
  }
}
seed(72);

document.addEventListener('click',e=>{
  for(let i=0;i<16;i++) particles.push(new P(e.clientX,e.clientY,true));
  domBurst(e.clientX,e.clientY);
});

function domBurst(x,y){
  const cols=['#c8742a','#e8943a','#d4a96a','#f5ecd7','#9a5218','#e8c99a'];
  for(let i=0;i<12;i++){
    const el=document.createElement('div');
    el.className='cp';
    const sz=3+Math.random()*10;
    const ang=(Math.PI*2/12)*i+(Math.random()-.5)*.7;
    const sp=50+Math.random()*90;
    el.style.cssText=`left:${x}px;top:${y}px;width:${sz}px;height:${sz}px;background:${cols[i%6]};transform:translate(-50%,-50%)`;
    document.body.appendChild(el);
    el.animate([
      {transform:'translate(-50%,-50%) translate(0,0) scale(1)',opacity:1},
      {transform:`translate(-50%,-50%) translate(${Math.cos(ang)*sp}px,${Math.sin(ang)*sp-48}px) scale(0)`,opacity:0}
    ],{duration:500+Math.random()*320,easing:'cubic-bezier(0,0,.2,1)',fill:'forwards'})
    .addEventListener('finish',()=>el.remove());
  }
}

(function tick(){
  ctx.clearRect(0,0,W,H);
  particles=particles.filter(p=>!p.dead);
  const amb=particles.filter(p=>!p.burst).length;
  if(amb<68){seed(5);}
  particles.sort((a,b)=>a.layer-b.layer);
  particles.forEach(p=>{p.update();p.draw();});
  requestAnimationFrame(tick);
})();

})();
