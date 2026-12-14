/* result.js — 결과 화면, 결 카드·배경화면·영상 저장, 소감 기록, SNS 공유 */
'use strict';
/* ---------- result ---------- */
function colorName(p){
  if(p.sat<.17)return '잿빛';
  const h=p.hue;
  if(p.sat<.42&&h>=175&&h<265)return '안개빛';
  if(h<18||h>=345)return '붉은빛';
  if(h<45)return '노을빛';
  if(h<72)return '볕살빛';
  if(h<98)return '풀빛';
  if(h<150)return '이끼빛';
  if(h<190)return '청록빛';
  if(h<232)return '물빛';
  if(h<268)return '새벽빛';
  if(h<308)return '라일락빛';
  return '자두빛';
}
function formName(p){
  const s=p.formO+p.formL+p.formS;
  const o=p.formO/s,l=p.formL/s,c=p.formS/s;
  const m=Math.max(o,l,c);
  if(m<.45)return '섞인 형태';
  return m===o?'둥근 알갱이':m===l?'흐르는 선':'날카로운 조각';
}
const AXES=[['sat','차분','선명','색감'],
  ['bgDark','밝음','어둠','분위기'],['soft','또렷','번짐','분위기'],['grain','매끈','거침','분위기'],
  ['density','여백','빽빽','구도'],['scale','섬세','대담','구도'],['focus','흩어짐','모임','구도'],
  ['flow','잔잔','격렬','표현 방식'],['trail','금방','오래','표현 방식']];

let titleText='',tagList=[];
function buildSummary(){
  const p=profile;
  const verb=p.soft>.62?'번지는':p.soft<.38?'새겨지는':'흐르는';
  const adv=p.flow<.35?'잔잔히':p.flow>.65?'거세게':'';
  const pre=p.bgDark>.66?'어둠 속, ':'';
  titleText=pre+[colorName(p)+'으로',adv,verb,'결'].filter(Boolean).join(' ');
  $('rTitle').textContent=titleText;

  const chips=tagList=[
    p.sat<.4?'차분한 색감':p.sat>.7?'선명한 색감':'적당한 채도',
    p.bgDark<.25?'밝은 바탕':p.bgDark>.7?'깊은 어둠':'어스름한 바탕',
    formName(p),
    p.density<.35?'여백을 남기는':p.density>.7?'빽빽하게 채우는':'적당한 밀도',
    p.grain>.55?'거친 질감':'매끈한 질감',
    p.trail>.6?'긴 여운':'짧은 여운'
  ];
  const chipsEl=$('chips');chipsEl.innerHTML='';
  chips.forEach(t=>{const s=document.createElement('span');s.textContent='#'+t;chipsEl.appendChild(s);});

  const barsEl=$('bars');barsEl.innerHTML='';
  let lastG='';
  AXES.forEach(a=>{
    if(a[3]!==lastG){lastG=a[3];const gh=document.createElement('div');gh.className='grp';gh.textContent=a[3];barsEl.appendChild(gh);}
    const v=clamp(profile[a[0]],0,1);
    const row=document.createElement('div');row.className='ax';
    const l=document.createElement('span');l.textContent=a[1];
    const tr=document.createElement('div');tr.className='tr';
    const dot=document.createElement('i');dot.style.left=(5+90*v)+'%';tr.appendChild(dot);
    const r=document.createElement('span');r.className='rt';r.textContent=a[2];
    const why=document.createElement('div');why.className='why';
    const from=picks.filter(p=>p.keys.indexOf(a[0])>=0).map(p=>p.label+' '+p.name);
    why.textContent=from.length?'← '+from.join(' · '):'← 이 축을 움직인 선택이 없어 기본값에 머물러요';
    row.appendChild(l);row.appendChild(tr);row.appendChild(r);row.appendChild(why);
    barsEl.appendChild(row);
  });

  if(picks.length){
    const slow=picks.reduce((a,b)=>a.sec>b.sec?a:b);
    $('note').textContent=(storyText()+' 가장 오래 머문 선택은 「'+slow.name+'」('+slow.sec.toFixed(1)+'초)이었어요.').trim();
  }
}
/* ---------- 나의 결 (선택으로 그리는 한 장) ---------- */
// 선택이 같으면 같은 그림이 나온다. 줄 수=밀도, 일렁임=움직임, 굵기=크기, 줄의 길이=여운, 쏠림=화면 배치.
function hashStr(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
function drawGyeol(cv,p,w,h,dpr){
  cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);
  const x=cv.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);
  const bg=bgOf(p);x.fillStyle='hsl('+bg.h+','+bg.s+'%,'+bg.l+'%)';x.fillRect(0,0,w,h);
  const seed=hashStr(picks.map(q=>q.name).join('|'))||7;
  const noise=makeNoise(seed),rnd=mulberry32(seed^0x9e3779b9);
  const pal=paletteOf(p);
  const rows=Math.round(lerp(8,34,p.density));
  const amp=lerp(.05,.36,p.flow)*h,fq=lerp(.8,2.4,p.flow);
  const lw=lerp(.9,5,p.scale);
  const ws=p.formO+p.formL+p.formS+1e-6,cO=p.formO/ws,cL=cO+p.formL/ws;
  const t=((p.focus==null?.5:p.focus)-.5)*2;
  x.lineCap='round';
  for(let r=0;r<rows;r++){
    let u=((r+.5)/rows)*2-1;
    u=t>=0?u*(1-.7*t):(u<0?-1:1)*Math.pow(Math.abs(u),1+.9*t);
    const y0=h/2+u*h*.46;
    const c=pal[r%pal.length];
    const len=lerp(.3,1,p.trail),st=rnd()*(1-len),x0=st*w,x1=(st+len)*w;
    const a=lerp(.9,.45,p.soft)*(.7+.3*rnd());
    const kind=rnd(),step=kind<cO?5:kind<cL?3:Math.max(10,w/28);
    const pts=[];
    for(let px=x0;px<=x1;px+=step){
      const n=noise(px/w*fq*2.2,r*.21,0)-.5;
      pts.push([px,y0+n*2*amp+(rnd()-.5)*p.grain*3]);
    }
    if(pts.length<2)continue;
    const lwr=lw*(.7+.6*rnd());
    if(kind<cO){
      for(let i=0;i<pts.length;i++){
        if(p.soft>.5){x.fillStyle=hsla(c,a*.2);x.beginPath();x.arc(pts[i][0],pts[i][1],lwr*1.9,0,TAU);x.fill();}
        x.fillStyle=hsla(c,a);x.beginPath();x.arc(pts[i][0],pts[i][1],lwr*.75,0,TAU);x.fill();
      }
    }else{
      x.lineJoin=kind<cL?'round':'miter';
      const path=function(){x.beginPath();x.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)x.lineTo(pts[i][0],pts[i][1]);};
      if(p.soft>.5){x.strokeStyle=hsla(c,a*.22);x.lineWidth=lwr*2.8;path();x.stroke();}
      x.strokeStyle=hsla(c,a);x.lineWidth=lwr*(kind<cL?1:.8);path();x.stroke();
    }
  }
}
function drawGyeolFit(){
  const cv=$('gyeol');
  drawGyeol(cv,profile,560,132,Math.min(window.devicePixelRatio||1,2));
}
function finish(){
  phase='result';
  panelEl.hidden=true;progEl.hidden=true;
  buildSummary();
  msgEl.textContent='';
  resultEl.hidden=false;
  burst=1.4;
  cardSeed=hashStr(picks.map(q=>q.name).join('|'))||7;
  $('more').open=false;

  const sv=$('survey');
  if(FORM_URL){sv.href=FORM_URL;sv.hidden=false;}else{sv.hidden=true;}

  $('noteState').textContent='';
  $('noteInput').value='';
  $('shareHelp').textContent='스토리용 이미지와 결과 요약을 바로 넘길 수 있어요.';
  renderNoteLog();

  requestAnimationFrame(function(){drawGyeolFit();renderPreview();});
  (document.fonts&&document.fonts.ready?document.fonts.ready:Promise.resolve()).then(armShare,armShare);
}

/* ---------- 결 카드 · 배경화면 · 영상 ---------- */
const SERIF='"Gowun Batang","Noto Serif KR","Noto Serif CJK KR","Apple Myungjo",serif';
const SANS='"Noto Sans KR","Noto Sans CJK KR","Apple SD Gothic Neo","Malgun Gothic",sans-serif';
let cardSeed=7;

function josa(w,a,b){const c=w.charCodeAt(w.length-1)-0xAC00;return (c>=0&&c<11172&&c%28!==0)?a:b;}
// "가장 망설임 없이 고른 두 선택"으로 결의 바탕을 한 문장으로 설명한다.
function storyText(){
  const pool=picks.filter(function(q){return q.key!=='last'&&q.keys.length;}).slice().sort(function(a,b){return a.sec-b.sec;});
  if(!pool.length)return '';
  const A=pool[0];let B=null;
  for(let i=1;i<pool.length;i++){if(pool[i].el!==A.el){B=pool[i];break;}}
  if(!B)B=pool[1]||null;
  if(!B)return '가장 망설임 없이 고른 「'+A.name+'」에서 이 결이 시작됐어요.';
  return '가장 망설임 없이 고른 「'+A.name+'」'+josa(A.name,'과','와')+' 「'+B.name+'」'+josa(B.name,'이','가')+' 이 결의 바탕이 됐어요.';
}
function wrapText(x,text,maxW,maxLines,balance){
  const words=text.split(' '),lines=[];let line='';
  words.forEach(function(w){
    const t=line?line+' '+w:w;
    if(x.measureText(t).width<=maxW){line=t;return;}
    if(line)lines.push(line);
    if(x.measureText(w).width<=maxW){line=w;return;}
    line='';
    for(const ch of w){const u=line+ch;if(x.measureText(u).width>maxW&&line){lines.push(line);line=ch;}else line=u;}
  });
  if(line)lines.push(line);
  if(lines.length===2&&balance){
    const ws=lines.join(' ').split(' ');let best=null,bw=1e9;
    for(let k=1;k<ws.length;k++){
      const l1=ws.slice(0,k).join(' '),l2=ws.slice(k).join(' ');
      const m=Math.max(x.measureText(l1).width,x.measureText(l2).width);
      if(m<=maxW&&m<bw){bw=m;best=[l1,l2];}
    }
    if(best)return best;
  }
  if(lines.length>maxLines){lines.length=maxLines;lines[maxLines-1]=lines[maxLines-1].replace(/.$/,'…');}
  return lines;
}
function roundRectPath(x,rx,ry,w,h,r){x.beginPath();x.moveTo(rx+r,ry);x.arcTo(rx+w,ry,rx+w,ry+h,r);x.arcTo(rx+w,ry+h,rx,ry+h,r);x.arcTo(rx,ry+h,rx,ry,r);x.arcTo(rx,ry,rx+w,ry,r);x.closePath();}

// 화면 비율에 맞춰 같은 엔진으로 그린 결(질감 포함)
function artCanvas(W,H,frames){
  const cv=document.createElement('canvas');
  const sc=makeScene(cv,cardSeed);
  sc.resize(W,H,1);
  for(let f=0;f<frames;f++)sc.frame(profile,{});
  const x=cv.getContext('2d');
  x.save();x.globalAlpha=clamp(profile.grain*0.6,0,1);x.globalCompositeOperation='overlay';
  x.fillStyle=x.createPattern(grainTile,'repeat');x.fillRect(0,0,W,H);x.restore();
  return cv;
}
// 공유용 결 카드 (4:5)
function buildCard(W,H,frames){
  const s=W/1080,c=document.createElement('canvas');c.width=W;c.height=H;
  const x=c.getContext('2d');
  x.drawImage(artCanvas(W,H,frames),0,0);
  const bg=bgOf(profile),dark=profile.bgDark>.5;
  const bgc=function(a){return 'hsla('+bg.h+','+bg.s+'%,'+bg.l+'%,'+a+')';};
  const gr=x.createLinearGradient(0,H*.40,0,H);
  gr.addColorStop(0,bgc(0));gr.addColorStop(.5,bgc(.80));gr.addColorStop(1,bgc(.95));
  x.fillStyle=gr;x.fillRect(0,H*.40,W,H*.60);
  const ink=dark?'rgba(255,255,255,.95)':'rgba(20,22,26,.93)';
  const ink2=dark?'rgba(255,255,255,.68)':'rgba(20,22,26,.64)';
  const edge=dark?'rgba(255,255,255,.38)':'rgba(20,22,26,.32)';
  const pad=Math.round(72*s),maxW=W-pad*2;
  x.textBaseline='alphabetic';
  let y=H-pad;
  x.font='400 '+Math.round(24*s)+'px '+SANS;x.fillStyle=ink2;
  x.fillText('겨를의 결 · Creative Capstone Project · '+MAKER,pad,y);
  y-=Math.round(64*s);
  x.font='400 '+Math.round(31*s)+'px '+SERIF;x.fillStyle=ink;
  const sl=wrapText(x,storyText(),maxW,2),lh=Math.round(46*s);
  for(let i=sl.length-1;i>=0;i--){x.fillText(sl[i],pad,y);y-=lh;}
  y-=Math.round(8*s);
  const chipH=Math.round(54*s),chipF=Math.round(27*s);
  x.font='500 '+chipF+'px '+SANS;
  let cx=pad;const cy=y-chipH;
  tagList.slice(0,3).forEach(function(t){
    const label='#'+t,w=Math.round(x.measureText(label).width+38*s);
    if(cx+w>W-pad)return;
    roundRectPath(x,cx,cy,w,chipH,chipH/2);x.strokeStyle=edge;x.lineWidth=Math.max(1,2*s);x.stroke();
    x.fillStyle=ink;x.fillText(label,cx+19*s,cy+chipH/2+chipF*.34);
    cx+=w+Math.round(12*s);
  });
  y=cy-Math.round(40*s);
  x.font='700 '+Math.round(80*s)+'px '+SERIF;x.fillStyle=ink;
  const tl=wrapText(x,titleText,maxW,2,true),tlh=Math.round(100*s);
  for(let i=tl.length-1;i>=0;i--){x.fillText(tl[i],pad,y);y-=tlh;}
  const firstBase=y+tlh;
  x.font='500 '+Math.round(26*s)+'px '+SANS;x.fillStyle=ink2;
  x.fillText('나의 결',pad,firstBase-Math.round(92*s));
  return c;
}
let previewToken=0;
function renderPreview(){
  const cv=$('card'),W=540,H=675,tok=++previewToken;
  msgEl.textContent='결 카드를 만드는 중…';
  const go=function(){setTimeout(function(){
    if(tok!==previewToken)return;
    const c=buildCard(W,H,110);
    cv.width=W;cv.height=H;cv.getContext('2d').drawImage(c,0,0);
    msgEl.textContent='';
  },30);};
  (document.fonts&&document.fonts.ready?document.fonts.ready:Promise.resolve()).then(go,go);
}

/* ---------- 스토리(9:16) 이미지 ---------- */
// 인스타그램 스토리·카카오톡으로 그대로 넘기는 세로 이미지
function buildStory(W,H){
  W=W||1080;H=H||1920;
  const s=W/1080,c=document.createElement('canvas');c.width=W;c.height=H;
  const x=c.getContext('2d');
  x.drawImage(artCanvas(W,H,205),0,0);
  const bg=bgOf(profile),dark=profile.bgDark>.5;
  const bgc=function(a){return 'hsla('+bg.h+','+bg.s+'%,'+bg.l+'%,'+a+')';};
  const ink=dark?'rgba(255,255,255,.95)':'rgba(20,22,26,.93)';
  const ink2=dark?'rgba(255,255,255,.72)':'rgba(20,22,26,.66)';
  const edge=dark?'rgba(255,255,255,.38)':'rgba(20,22,26,.30)';
  let g=x.createLinearGradient(0,0,0,H*.42);
  g.addColorStop(0,bgc(.86));g.addColorStop(.45,bgc(.34));g.addColorStop(1,bgc(0));
  x.fillStyle=g;x.fillRect(0,0,W,H*.42);
  g=x.createLinearGradient(0,H*.66,0,H);
  g.addColorStop(0,bgc(0));g.addColorStop(.45,bgc(.82));g.addColorStop(1,bgc(.96));
  x.fillStyle=g;x.fillRect(0,H*.66,W,H*.34);

  const pad=Math.round(80*s),maxW=W-pad*2;
  x.textBaseline='alphabetic';
  x.font='500 '+Math.round(25*s)+'px '+SANS;x.fillStyle=ink2;
  x.fillText('겨를의 결 · 나의 결',pad,Math.round(300*s));

  x.font='700 '+Math.round(94*s)+'px '+SERIF;x.fillStyle=ink;
  const tl=wrapText(x,titleText,maxW,2,true),tlh=Math.round(116*s);
  const ty=Math.round(432*s);
  tl.forEach(function(l,i){x.fillText(l,pad,ty+i*tlh);});

  x.font='400 '+Math.round(34*s)+'px '+SERIF;x.fillStyle=ink2;
  const sl=wrapText(x,storyText(),maxW,3),slh=Math.round(52*s);
  const sy=ty+tl.length*tlh+Math.round(26*s);
  sl.forEach(function(l,i){x.fillText(l,pad,sy+i*slh);});

  // 아래부터 위로: 주소 · 해시태그 · 소감
  let by=H-Math.round(320*s);
  x.font='400 '+Math.round(24*s)+'px '+SANS;x.fillStyle=ink2;
  x.fillText(String(SITE_URL).replace(/^https?:\/\//,'').replace(/\/$/,''),pad,by);
  by-=Math.round(56*s);

  const chipH=Math.round(52*s),chipF=Math.round(26*s);
  x.font='500 '+chipF+'px '+SANS;
  let cx=pad;const cy=by-chipH;
  tagList.slice(0,3).forEach(function(t){
    const label='#'+t,w=Math.round(x.measureText(label).width+38*s);
    if(cx+w>W-pad)return;
    roundRectPath(x,cx,cy,w,chipH,chipH/2);x.strokeStyle=edge;x.lineWidth=Math.max(1,2*s);x.stroke();
    x.fillStyle=ink;x.fillText(label,cx+19*s,cy+chipH/2+chipF*.34);
    cx+=w+Math.round(12*s);
  });
  by=cy-Math.round(34*s);

  const note=($('noteInput')&&$('noteInput').value||'').trim();
  if(note){
    x.font='400 '+Math.round(32*s)+'px '+SERIF;x.fillStyle=ink;
    const nl=wrapText(x,'“'+note+'”',maxW,2),nlh=Math.round(46*s);
    for(let i=nl.length-1;i>=0;i--){x.fillText(nl[i],pad,by);by-=nlh;}
  }
  return c;
}

/* ---------- 저장 ---------- */
function localSave(blob,name){return new Promise(function(res){const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u);},4000);res();});}
function saveBlob(blob,name){return localSave(blob,name);}
function busy(btn,on){btn.disabled=on;}
function failMsg(err){return (err&&err.code==='declined')?'저장하지 않았어요.':'저장하지 못했어요. 잠시 후 다시 시도해 주세요.';}
function doSave(btn,label,make,name){
  msgEl.textContent=label+josa(label,'을','를')+' 만드는 중…';busy(btn,true);
  setTimeout(function(){
    Promise.resolve().then(make).then(function(cv){return new Promise(function(r){cv.toBlob(r,'image/png');});}).then(function(b){
      if(!b)throw new Error('blob');
      return saveBlob(b,name);
    }).then(function(){msgEl.textContent=label+josa(label,'을','를')+' 저장했어요.';})
    .catch(function(err){msgEl.textContent=failMsg(err);})
    .then(function(){busy(btn,false);});
  },30);
}
function saveVideo(btn){
  if(!window.MediaRecorder||!HTMLCanvasElement.prototype.captureStream){msgEl.textContent='이 브라우저에서는 영상 저장을 지원하지 않아요. 크롬이나 사파리 최신 버전에서 열어 주세요.';return;}
  const W=540,H=960,FPS=30,DUR=7000,FADE=1000;
  const out=document.createElement('canvas');out.width=W;out.height=H;
  const ox=out.getContext('2d');
  const sCv=document.createElement('canvas');
  const sc=makeScene(sCv,cardSeed);sc.resize(W,H,1);
  for(let f=0;f<90;f++)sc.frame(profile,{});
  const bg=bgOf(profile),bgs='hsl('+bg.h+','+bg.s+'%,'+bg.l+'%)';
  const types=['video/mp4;codecs=avc1','video/mp4','video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm'];
  let mime='';for(let i=0;i<types.length;i++){if(MediaRecorder.isTypeSupported(types[i])){mime=types[i];break;}}
  const ext=mime.indexOf('mp4')>=0?'mp4':'webm';
  let rec;
  try{rec=new MediaRecorder(out.captureStream(FPS),mime?{mimeType:mime,videoBitsPerSecond:4000000}:{});}
  catch(e){msgEl.textContent='영상 저장을 시작하지 못했어요.';return;}
  const chunks=[];
  rec.ondataavailable=function(e){if(e.data&&e.data.size)chunks.push(e.data);};
  rec.onstop=function(){
    const blob=new Blob(chunks,{type:mime||'video/webm'});
    saveBlob(blob,'gyeol-wallpaper-phone.'+ext)
      .then(function(){msgEl.textContent='움직이는 영상을 저장했어요. (7초, '+ext.toUpperCase()+')';})
      .catch(function(err){msgEl.textContent=failMsg(err);})
      .then(function(){busy(btn,false);});
  };
  busy(btn,true);msgEl.textContent='움직이는 영상을 녹화하는 중이에요 (약 7초). 이 탭을 그대로 두세요.';
  const t0=performance.now();
  rec.start();
  (function tick(){
    const t=performance.now()-t0;
    sc.frame(profile,{});
    ox.globalAlpha=1;ox.drawImage(sCv,0,0);
    let a=0;if(t<FADE)a=1-t/FADE;else if(t>DUR-FADE)a=(t-(DUR-FADE))/FADE;
    if(a>0){ox.fillStyle=bgs;ox.globalAlpha=clamp(a,0,1);ox.fillRect(0,0,W,H);ox.globalAlpha=1;}
    if(t<DUR)requestAnimationFrame(tick);else rec.stop();
  })();
}
$('saveCard').addEventListener('click',function(){doSave(this,'결 카드',function(){return buildCard(1080,1350,150);},'gyeol-card.png');});
$('savePhone').addEventListener('click',function(){doSave(this,'폰 배경화면',function(){return artCanvas(1080,2340,140);},'gyeol-wallpaper-phone.png');});
$('savePc').addEventListener('click',function(){doSave(this,'PC 배경화면',function(){return artCanvas(1920,1080,150);},'gyeol-wallpaper-pc.png');});
$('saveVideo').addEventListener('click',function(){saveVideo(this);});

/* ---------- 소감 기록 ---------- */
const NOTE_KEY='gyeol.notes.v1';
function readNotes(){
  try{const a=JSON.parse(localStorage.getItem(NOTE_KEY)||'[]');return Array.isArray(a)?a:[];}catch(e){return [];}
}
function writeNotes(a){try{localStorage.setItem(NOTE_KEY,JSON.stringify(a.slice(0,12)));}catch(e){}}
function fmtDate(iso){
  const d=new Date(iso);
  if(isNaN(d.getTime()))return '';
  return (d.getMonth()+1)+'월 '+d.getDate()+'일';
}
function renderNoteLog(){
  const log=$('noteLog');
  if(!log)return;
  const arr=readNotes();
  log.innerHTML='';
  if(!arr.length){log.hidden=true;return;}
  log.hidden=false;
  arr.slice(0,3).forEach(function(n){
    const li=document.createElement('li');
    li.textContent=(fmtDate(n.date)?fmtDate(n.date)+' · ':'')+'“'+n.text+'”';
    log.appendChild(li);
  });
}
$('saveNote').addEventListener('click',function(){
  const t=$('noteInput').value.trim();
  if(!t){$('noteState').textContent='한 줄 소감을 먼저 적어 주세요.';return;}
  const arr=readNotes();
  arr.unshift({date:new Date().toISOString(),text:t,title:titleText});
  writeNotes(arr);renderNoteLog();
  $('noteState').textContent='기록했어요. 이 기기에 남아 있어요.';
  armShare();
});
$('copyNote').addEventListener('click',function(){
  const t=$('noteInput').value.trim();
  if(!t){$('noteState').textContent='한 줄 소감을 먼저 적어 주세요.';return;}
  copyText(t).then(function(ok){
    $('noteState').textContent=ok?'소감을 복사했어요.':'복사하지 못했어요. 직접 선택해 복사해 주세요.';
  });
});
/* ---------- 공유 (인스타그램 스토리 · 카카오톡) ---------- */
let shareFile=null,shareBuilding=null;
function shareText(){
  const note=($('noteInput').value||'').trim();
  return '겨를의 결 · '+titleText+'\n'+storyText()+(note?'\n“'+note+'”':'');
}
function shareClip(){return shareText()+'\n'+SITE_URL;}
function copyText(t){
  const fallback=function(){
    try{
      const ta=document.createElement('textarea');
      ta.value=t;ta.setAttribute('readonly','');
      ta.style.position='fixed';ta.style.top='-1000px';ta.style.opacity='0';
      document.body.appendChild(ta);ta.select();
      const ok=document.execCommand('copy');
      ta.remove();return ok;
    }catch(e){return false;}
  };
  if(navigator.clipboard&&navigator.clipboard.writeText){
    return navigator.clipboard.writeText(t).then(function(){return true;},fallback);
  }
  return Promise.resolve(fallback());
}
function buildShareFile(){
  return new Promise(function(res){
    try{
      const cv=buildStory(1080,1920);
      if(!cv.toBlob){res(null);return;}
      cv.toBlob(function(b){
        res(b?new File([b],'gyeol-story.png',{type:'image/png'}):null);
      },'image/png');
    }catch(e){res(null);}
  });
}
function armShare(){
  shareBuilding=buildShareFile().then(function(f){shareFile=f;return f;},function(){shareFile=null;return null;});
  return shareBuilding;
}
function setHelp(t){$('shareHelp').textContent=t;}
async function shareTo(kind){
  if(kind==='story'){
    if(!shareFile)await (shareBuilding||armShare());
    let canFile=false;
    if(shareFile&&navigator.canShare){
      try{canFile=navigator.canShare({files:[shareFile]});}catch(e){canFile=false;}
    }
    if(canFile&&navigator.share){
      try{
        await navigator.share({files:[shareFile],title:'겨를의 결',text:shareText()});
        setHelp('공유 창에서 인스타그램을 골라 스토리에 올려 주세요.');
        return;
      }catch(err){
        if(err&&err.name==='AbortError')return;
      }
    }
    // PC·미지원 브라우저: 이미지를 저장하고 스토리 업로드 방법을 안내
    if(shareFile){
      try{
        await saveBlob(shareFile,'gyeol-story.png');
        setHelp('스토리용 이미지를 저장했어요. 인스타그램 스토리에서 사진을 불러와 올려 주세요.');
      }catch(err){setHelp('이미지를 저장하지 못했어요. 잠시 후 다시 눌러 주세요.');}
    }else{
      setHelp('이미지를 준비하지 못했어요. 잠시 후 다시 눌러 주세요.');
    }
    return;
  }
  // 카카오톡: 공유 시트(모바일) → 결과 요약·링크 복사(PC)
  if(navigator.share){
    try{
      await navigator.share({title:'겨를의 결',text:shareText(),url:SITE_URL});
      setHelp('공유 창에서 카카오톡을 골라 보내 주세요.');
      return;
    }catch(err){
      if(err&&err.name==='AbortError')return;
    }
  }
  const ok=await copyText(shareClip());
  setHelp(ok?'결과 요약과 링크를 복사했어요. 카카오톡 대화창에 붙여넣어 보내 주세요.':'복사하지 못했어요. 결과 화면을 캡처해 보내 주세요.');
}
$('shareStory').addEventListener('click',function(){shareTo('story');});
$('shareKakao').addEventListener('click',function(){shareTo('kakao');});
// 소감을 고치면 스토리 이미지에도 그 문장이 들어가도록 다시 만든다
(function(){
  let timer=null;
  $('noteInput').addEventListener('input',function(){
    clearTimeout(timer);
    timer=setTimeout(function(){if(phase==='result')armShare();},700);
  });
})();
