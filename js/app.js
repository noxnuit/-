/* app.js — DOM 참조, 메인 무대, 게임 진행 */
'use strict';
/* ---------- DOM ---------- */
const $=id=>document.getElementById(id);
const stage=$('stage'),grainEl=$('grain'),introEl=$('intro'),panelEl=$('panel'),resultEl=$('result'),
  optsEl=$('opts'),progEl=$('prog'),ticksEl=$('ticks'),stepNumEl=$('stepNum'),
  timerEl=panelEl.querySelector('.timer'),peekEl=$('peek'),msgEl=$('msg'),
  askEl=panelEl.querySelector('.ask'),backEl=$('back'),
  nameEl=$('name'),nameInputEl=$('nickname'),nameFormEl=$('nameForm');
const reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// 노이즈 타일 (질감용)
const grainTile=(function(){
  const c=document.createElement('canvas');c.width=c.height=160;
  const x=c.getContext('2d'),id=x.createImageData(160,160),r=mulberry32(99);
  for(let i=0;i<id.data.length;i+=4){const v=Math.round(128+(r()-0.5)*220);id.data[i]=id.data[i+1]=id.data[i+2]=v;id.data[i+3]=255;}
  x.putImageData(id,0,0);return c;
})();
try{document.documentElement.style.setProperty('--grain','url('+grainTile.toDataURL('image/png')+')');}catch(e){}

/* ---------- main stage ---------- */
const main=makeScene(stage,20260911);
let lastW=0,lastH=0;
function fit(force){
  const w=window.innerWidth,h=window.innerHeight;
  if(!force&&w===lastW&&Math.abs(h-lastH)<150)return;
  lastW=w;lastH=h;
  main.resize(w,h,Math.min(window.devicePixelRatio||1,1.5));
}
fit(true);
window.addEventListener('resize',()=>fit(false));

let profile=Object.assign({},DEFAULT);
let cur=Object.assign({},DEFAULT);
let burst=0,lastTs=0;
function loop(ts){
  requestAnimationFrame(loop);
  if(ts-lastTs<15)return;
  lastTs=ts;
  cur=mixP(cur,profile,0.04);
  burst*=0.955;
  main.frame(cur,{fadeMul:1+burst*3,speed:(reduce?0.5:1)*(1+burst*2.4)});
  grainEl.style.opacity=(cur.grain*0.6).toFixed(3);
}
requestAnimationFrame(loop);

/* ---------- game flow ---------- */
let phase='intro',round=-1,picks=[],snaps=[],t0=0,locked=true,deck=ROUNDS,flowTok=0;
// 첫 화면에서 입력한 닉네임 — 결과 카드·스토리 이미지·결과 화면에만 쓰인다.
let nickname='';
const NAME_MAX=12;
function cleanName(v){
  const s=String(v==null?'':v)
    .replace(/[\u0000-\u001f\u007f]/g,' ')
    .replace(/\s+/g,' ')
    .trim();
  return Array.from(s).slice(0,NAME_MAX).join('');   // 이모지가 중간에 잘리지 않도록 글자 단위로 자른다
}

function setSet(o,p){return typeof o.set==='function'?o.set(p):o.set;}
function optParams(o){return Object.assign({},profile,setSet(o,profile));}

function buildProg(){
  ticksEl.innerHTML='';
  ROUNDS.forEach(()=>ticksEl.appendChild(document.createElement('i')));
}
function setProg(i){
  Array.prototype.forEach.call(ticksEl.children,(el,k)=>el.classList.toggle('on',k<=i));
  stepNumEl.textContent=(i+1)+' / '+ROUNDS.length;
  progEl.setAttribute('aria-label','선택 '+(i+1)+' / '+ROUNDS.length);
}

function showRound(i){
  flowTok++;
  round=i;locked=true;
  snaps[i]=Object.assign({},profile);   // 이 단계에 들어올 때의 상태 (뒤로 가기용)
  const R=deck[i];
  optsEl.innerHTML='';optsEl.classList.remove('done');
  optsEl.style.setProperty('--n',R.opts.length);
  optsEl.setAttribute('data-n',R.opts.length);
  timerEl.classList.add('wait');
  // 1단계에서만 "지금, 더 끌리는 쪽"을 띄우고, 이후에는 시적 키워드만 작게 남긴다
  if(i===0){
    askEl.textContent='지금, 더 끌리는 쪽  ·  '+R.el;
  }else{
    askEl.textContent=R.hint||R.el;
  }
  askEl.classList.toggle('hint',i>0);
  backEl.disabled=(i===0);
  setProg(i);
  const seed=101+i*17;
  const tk=flowTok;
  let ready=0;
  R.opts.forEach((o,k)=>{
    const b=document.createElement('button');
    b.type='button';b.className='opt';b.setAttribute('aria-label',o.name);
    const cv=document.createElement('canvas');
    const g=document.createElement('span');g.className='g';
    b.appendChild(cv);b.appendChild(g);optsEl.appendChild(b);
    const prm=optParams(o);
    g.style.opacity=(prm.grain*0.55).toFixed(3);
    b.addEventListener('click',()=>choose(k,b));
    setTimeout(()=>{
      if(tk!==flowTok)return;
      const r=b.getBoundingClientRect();
      const sc=makeScene(cv,seed);
      sc.resize(Math.max(60,r.width),Math.max(60,r.height),Math.min(window.devicePixelRatio||1,2));
      for(let f=0;f<90;f++)sc.frame(prm,{});
      b.classList.add('ready');
      ready++;
      if(ready===R.opts.length){
        locked=false;t0=performance.now();
        void timerEl.offsetWidth;
        timerEl.classList.remove('wait');
      }
    },30+k*45);
  });
}

function choose(k,b){
  if(locked||phase!=='play')return;
  locked=true;
  const R=deck[round],o=R.opts[k];
  const sec=(performance.now()-t0)/1000;
  // 망설임 없이 고를수록 그 선택이 조금 더 강하게 반영된다
  const w=clamp(1.15-sec/9,0.45,1);
  const kk=0.64+0.36*w;
  const set=setSet(o,profile);
  for(const key in set){
    profile[key]=(key==='hue')?lerpHue(profile[key],set[key],kk):lerp(profile[key],set[key],kk);
  }
  picks.push({key:R.key,el:R.el,label:R.label,name:o.name,sec:sec,keys:Object.keys(set)});
  burst=1;
  b.classList.add('picked');optsEl.classList.add('done');
  const tk=flowTok;
  setTimeout(()=>{
    if(tk!==flowTok)return;
    if(round+1<ROUNDS.length)showRound(round+1);else finish();
  },520);
}

// 최소한의 뒤로 가기 — 직전 선택을 점수·히스토리에서 깨끗이 되돌린다
function back(){
  if(phase!=='play'||round<=0)return;
  const r=round;
  profile=Object.assign({},snaps[r-1]);
  picks.length=r-1;
  snaps.length=r-1;
  showRound(r-1);
}

// 시작 → 을 누르면 1단계 전에 닉네임을 한 번 묻는다 (건너뛰어도 진행).
function askName(){
  phase='name';
  flowTok++;
  round=-1;locked=true;
  introEl.hidden=true;resultEl.hidden=true;peekEl.hidden=true;panelEl.hidden=true;progEl.hidden=true;
  nameInputEl.value=nickname||'';
  nameEl.hidden=false;
  if(!reduce){requestAnimationFrame(function(){try{nameInputEl.focus({preventScroll:true});}catch(e){}});}
}

function start(){
  nickname=cleanName(nameInputEl?nameInputEl.value:nickname);
  if(nameInputEl)nameInputEl.value=nickname;
  nameEl.hidden=true;
  phase='play';
  profile=Object.assign({},DEFAULT);
  picks=[];
  snaps=[];
  deck=ROUNDS.map(function(R){return Object.assign({},R,{opts:pickSome(R.opts,R.show||R.opts.length)});});
  introEl.hidden=true;resultEl.hidden=true;peekEl.hidden=true;
  panelEl.hidden=false;progEl.hidden=false;
  buildProg();
  showRound(0);
}
