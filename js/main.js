/* main.js — 버튼·키 연결 (마지막에 로드) */
'use strict';
/* ---------- buttons / keys ---------- */
function goHome(){
  phase='intro';
  flowTok++;
  round=-1;
  picks=[];
  snaps=[];
  locked=true;
  nickname='';
  profile=Object.assign({},DEFAULT);
  if(nameInputEl)nameInputEl.value='';
  nameEl.hidden=true;
  panelEl.hidden=true;
  resultEl.hidden=true;
  peekEl.hidden=true;
  progEl.hidden=true;
  introEl.hidden=false;
}
$('brand').addEventListener('click',goHome);
// 시작 → 은 곧바로 1단계가 아니라 닉네임 화면으로 (건너뛰기 허용)
$('start').addEventListener('click',askName);
// 닉네임 화면: 폼 제출(Enter 포함)로 1단계 진입
nameFormEl.addEventListener('submit',function(e){e.preventDefault();start();});
// 다시 해보기는 처음 화면으로 되돌린 뒤 다시 시작한다 (닉네임·선택 모두 초기화)
$('again').addEventListener('click',goHome);
backEl.addEventListener('click',back);
$('hide').addEventListener('click',function(){resultEl.hidden=true;peekEl.hidden=false;});
peekEl.addEventListener('click',function(){resultEl.hidden=false;peekEl.hidden=true;});
document.addEventListener('keydown',function(e){
  if(phase==='name'){
    if(e.key==='Escape'){e.preventDefault();goHome();}
    return;
  }
  if(phase!=='play')return;
  if(e.key==='ArrowLeft'||e.key==='Backspace'){
    if(round>0&&!locked){e.preventDefault();back();}
    return;
  }
  const n=parseInt(e.key,10);
  if(n>=1&&n<=optsEl.children.length)optsEl.children[n-1].click();
});
