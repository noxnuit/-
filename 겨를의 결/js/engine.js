/* engine.js — 유틸, 취향 프로필, 생성형 장면(파티클 흐름장) */
'use strict';
/* ---------- utils ---------- */
const TAU=Math.PI*2;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const lerp=(a,b,t)=>a+(b-a)*t;
const lerpHue=(a,b,t)=>{const d=((b-a+540)%360)-180;return (a+d*t+360)%360;};
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function makeNoise(seed){
  const N=256,vals=new Float32Array(N),perm=new Uint8Array(N*2);
  const r=mulberry32(seed);
  for(let i=0;i<N;i++)vals[i]=r();
  const pm=[];for(let i=0;i<N;i++)pm.push(i);
  for(let i=N-1;i>0;i--){const j=(r()*(i+1))|0;const t=pm[i];pm[i]=pm[j];pm[j]=t;}
  for(let i=0;i<N*2;i++)perm[i]=pm[i&255];
  const sm=t=>t*t*(3-2*t);
  const h=(x,y,z)=>vals[perm[perm[perm[x&255]+(y&255)]+(z&255)]];
  return function(x,y,z){
    const xi=Math.floor(x),yi=Math.floor(y),zi=Math.floor(z);
    const xf=sm(x-xi),yf=sm(y-yi),zf=sm(z-zi);
    const l0=lerp(lerp(h(xi,yi,zi),h(xi+1,yi,zi),xf),lerp(h(xi,yi+1,zi),h(xi+1,yi+1,zi),xf),yf);
    const l1=lerp(lerp(h(xi,yi,zi+1),h(xi+1,yi,zi+1),xf),lerp(h(xi,yi+1,zi+1),h(xi+1,yi+1,zi+1),xf),yf);
    return lerp(l0,l1,zf);
  };
}

/* ---------- taste profile ---------- */
// 아직 취향이 정해지지 않은 '모호한' 상태에서 시작한다.
const DEFAULT={hue:215,spread:16,sat:.10,light:.52,bgDark:.28,
  formO:.34,formL:.33,formS:.33,density:.34,scale:.42,flow:.34,soft:.8,grain:.22,trail:.62,focus:.5};
function mixP(a,b,t){const o={};for(const k in a)o[k]=(k==='hue')?lerpHue(a[k],b[k],t):lerp(a[k],b[k],t);return o;}

function bgOf(p){return {h:Math.round(p.hue),s:Math.round(5+25*p.sat),l:Math.round(lerp(93,8,p.bgDark))};}
function paletteOf(p){
  const n=5,out=[],base=lerp(0.30,0.70,p.bgDark);
  for(let i=0;i<n;i++){
    const u=i/(n-1)-0.5;
    const h=(p.hue+u*p.spread+360)%360;
    const l=clamp(base+(p.light-0.5)*0.45+u*0.22,0.14,0.88);
    const s=clamp(p.sat*(0.85+0.3*((i%3)/2)),0,1);
    out.push({h:Math.round(h),s:Math.round(s*100),l:Math.round(l*100)});
  }
  return out;
}
const hsla=(c,a)=>'hsla('+c.h+','+c.s+'%,'+c.l+'%,'+(a<0?0:a>1?1:(+a.toFixed(3)))+')';

/* ---------- generative scene ---------- */
function makeScene(cvs,seed){
  const ctx=cvs.getContext('2d');
  const noise=makeNoise(seed);
  const rnd=mulberry32(seed*31+7);
  const MAXN=640;
  let W=1,H=1,M=1,parts=[],fc=0,time=0,dirty=true,fo=.5;

  function spawn(pt,init){
    pt.x=rnd()*W;pt.y=rnd()*H;
    const ft=(fo-.5)*2;
    if(ft>0){pt.x=W/2+(pt.x-W/2)*(1-.78*ft);pt.y=H/2+(pt.y-H/2)*(1-.78*ft);}
    else if(ft<0&&rnd()<-ft){const sd=(rnd()*4)|0,bb=rnd()*.14;if(sd===0)pt.x=W*bb;else if(sd===1)pt.x=W*(1-bb);else if(sd===2)pt.y=H*bb;else pt.y=H*(1-bb);}
    pt.px=pt.x;pt.py=pt.y;
    pt.life=init?rnd()*300:0;pt.max=180+rnd()*300;
  }
  function resize(w,h,dpr){
    W=w;H=h;M=Math.min(w,h);
    cvs.width=Math.max(1,Math.round(w*dpr));cvs.height=Math.max(1,Math.round(h*dpr));
    ctx.setTransform(dpr,0,0,dpr,0,0);
    parts=[];
    for(let i=0;i<MAXN;i++){const pt={ci:rnd(),r:rnd(),form:rnd(),v:0.6+rnd()*0.8};spawn(pt,true);parts.push(pt);}
    dirty=true;
  }
  function frame(p,o){
    o=o||{};
    fo=p.focus==null?.5:p.focus;
    if(fc===0){for(let q=0;q<parts.length;q++)spawn(parts[q],true);}
    const bg=bgOf(p);
    const bgs='hsl('+bg.h+','+bg.s+'%,'+bg.l+'%)';
    if(dirty){ctx.fillStyle=bgs;ctx.fillRect(0,0,W,H);dirty=false;}
    else if(fc%4===0){
      // 잔상이 남지 않도록 4프레임마다 몰아서 지운다
      const a=clamp(lerp(0.30,0.022,p.trail)*(o.fadeMul||1),0,0.9);
      const aK=1-Math.pow(1-a,4);
      ctx.fillStyle='hsla('+bg.h+','+bg.s+'%,'+bg.l+'%,'+aK.toFixed(3)+')';
      ctx.fillRect(0,0,W,H);
    }
    fc++;time++;

    const pal=paletteOf(p);
    const ws=p.formO+p.formL+p.formS+1e-6;
    const cO=p.formO/ws,cL=cO+p.formL/ws;
    const freq=lerp(1.1,4.2,p.flow);
    const twist=lerp(1.2,3.4,p.flow);
    const spd=lerp(0.0014,0.0075,p.flow)*M*(o.speed||1);
    const base=lerp(0.006,0.05,p.scale)*M;
    const tt=time*lerp(0.0006,0.003,p.flow);
    const soft=p.soft;
    const ratio=(W*H)/(M*M);
    const n=Math.min(MAXN,Math.round(lerp(38,300,p.density)*ratio));
    const layers=1+Math.round(soft*3);
    const aBase=lerp(0.95,0.38,soft);
    ctx.lineCap='round';ctx.lineJoin='round';

    for(let i=0;i<n;i++){
      const pt=parts[i];
      const ang=noise(pt.x/M*freq,pt.y/M*freq,tt)*TAU*twist;
      pt.px=pt.x;pt.py=pt.y;
      const sp=spd*pt.v;
      pt.x+=Math.cos(ang)*sp;pt.y+=Math.sin(ang)*sp;
      pt.life++;
      if(pt.life>pt.max||pt.x<-24||pt.x>W+24||pt.y<-24||pt.y>H+24){spawn(pt,false);continue;}
      const env=Math.sin(Math.PI*pt.life/pt.max);
      const a=env*aBase;
      if(a<0.02)continue;
      const c=pal[Math.min(pal.length-1,Math.floor(pt.ci*pal.length))];
      const r=Math.max(0.8,base*(0.45+pt.r*1.1));

      if(pt.form<cO){
        for(let k=layers-1;k>=0;k--){
          const rr=r*(1+k*0.9*soft);
          ctx.fillStyle=hsla(c,k===0?a:a*0.28/(k+0.4));
          ctx.beginPath();ctx.arc(pt.x,pt.y,rr,0,TAU);ctx.fill();
        }
      }else if(pt.form<cL){
        ctx.strokeStyle=hsla(c,a*0.85);
        ctx.lineWidth=Math.max(0.6,r*lerp(0.22,0.6,soft));
        ctx.beginPath();ctx.moveTo(pt.px,pt.py);ctx.lineTo(pt.x,pt.y);ctx.stroke();
      }else{
        const s=r*1.5;
        ctx.fillStyle=hsla(c,a*lerp(0.9,0.55,soft));
        ctx.beginPath();
        ctx.moveTo(pt.x+Math.cos(ang)*s*1.7,pt.y+Math.sin(ang)*s*1.7);
        ctx.lineTo(pt.x+Math.cos(ang+2.4)*s,pt.y+Math.sin(ang+2.4)*s);
        ctx.lineTo(pt.x+Math.cos(ang-2.4)*s,pt.y+Math.sin(ang-2.4)*s);
        ctx.closePath();ctx.fill();
      }
    }
  }
  return {resize,frame,touch:()=>{dirty=true;}};
}
