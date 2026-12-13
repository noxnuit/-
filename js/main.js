/* main.js — 버튼·키 연결 (마지막에 로드) */
'use strict';
/* ---------- buttons / keys ---------- */
function goHome(){
  phase='intro';
  round=-1;
  picks=[];
  locked=true;
  profile=Object.assign({},DEFAULT);
  panelEl.hidden=true;
  resultEl.hidden=true;
  peekEl.hidden=true;
  progEl.hidden=true;
  introEl.hidden=false;
}
$('brand').addEventListener('click',goHome);
$('start').addEventListener('click',start);
$('again').addEventListener('click',start);
$('hide').addEventListener('click',function(){resultEl.hidden=true;peekEl.hidden=false;});
peekEl.addEventListener('click',function(){resultEl.hidden=false;peekEl.hidden=true;});
document.addEventListener('keydown',function(e){
  if(phase!=='play')return;
  const n=parseInt(e.key,10);
  if(n>=1&&n<=optsEl.children.length)optsEl.children[n-1].click();
});
