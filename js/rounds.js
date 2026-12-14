/* rounds.js — 일곱 번의 선택지 정의. 문항을 바꾸려면 여기를 수정 */
'use strict';
/* ---------- rounds ---------- */
// el = 취향 요소(색감·분위기·구도·표현 방식), show = 한 번에 보여 줄 후보 수(후보 풀에서 무작위로 뽑는다)
// hint = 첫 단계 이후 선택지 위에 아주 작게 남는 시적 키워드 (2~3단어)
const ROUNDS=[
  {key:'palette',el:'색감',label:'색의 기운',hint:'색감',show:3,opts:[
    {name:'안개빛',set:{hue:208,sat:.34,light:.68,spread:30}},
    {name:'노을빛',set:{hue:14,sat:.84,light:.55,spread:60}},
    {name:'이끼빛',set:{hue:108,sat:.42,light:.38,spread:40}},
    {name:'먹빛',set:{hue:262,sat:.20,light:.30,spread:20}},
    {name:'바다빛',set:{hue:188,sat:.62,light:.46,spread:35}},
    {name:'복사꽃빛',set:{hue:338,sat:.52,light:.72,spread:40}},
    {name:'호박빛',set:{hue:38,sat:.78,light:.50,spread:25}}]},
  {key:'mood',el:'분위기',label:'분위기',hint:'번짐 / 경계의 깊이',show:3,opts:[
    {name:'고요한',set:{bgDark:.15,soft:.78,flow:.10,grain:.12}},
    {name:'몽환적인',set:{bgDark:.52,soft:.95,flow:.34,grain:.26}},
    {name:'팽팽한',set:{bgDark:.90,soft:.06,flow:.88,grain:.85}},
    {name:'포근한',set:{bgDark:.30,soft:.90,flow:.24,grain:.38}},
    {name:'담담한',set:{bgDark:.40,soft:.44,flow:.52,grain:.52}}]},
  {key:'form',el:'표현 방식',label:'형태',hint:'형태 / 결의 윤곽',show:3,opts:[
    {name:'둥근 알갱이',set:{formO:.9,formL:.05,formS:.05}},
    {name:'흐르는 선',set:{formO:.05,formL:.9,formS:.05}},
    {name:'날카로운 조각',set:{formO:.05,formL:.05,formS:.9}},
    {name:'섞인 결',set:{formO:.34,formL:.33,formS:.33}}]},
  {key:'density',el:'구도',label:'밀도와 크기',hint:'밀도 / 결의 촘촘함',show:3,opts:[
    {name:'성긴 여백, 작은 것',set:{density:.16,scale:.18}},
    {name:'고른 채움, 알맞은 크기',set:{density:.50,scale:.50}},
    {name:'빽빽한 채움, 대담한 것',set:{density:.92,scale:.90}}]},
  {key:'focus',el:'구도',label:'시선이 머무는 자리',hint:'시선 / 머무는 자리',show:3,opts:[
    {name:'중심에 모인',set:{focus:.95}},
    {name:'고르게 흩어진',set:{focus:.50}},
    {name:'가장자리를 따라',set:{focus:.05}}]},
  {key:'trail',el:'표현 방식',label:'여운과 질감',hint:'여운 / 남는 자취',show:3,opts:[
    {name:'금세 사라지는, 매끈한 자취',set:{trail:.15,grain:.05}},
    {name:'머무는, 고운 자취',set:{trail:.58,grain:.42}},
    {name:'오래 남는, 거친 자취',set:{trail:.97,grain:.88}}]},
  {key:'last',el:'직관',label:'마지막 직관',hint:'직관 / 마지막 결',show:3,opts:[
    {name:'지금 그대로',set:function(){return {};}},
    {name:'조금 더 대담하게',set:function(p){return {sat:Math.min(1,p.sat+.25),scale:Math.min(1,p.scale+.2),flow:Math.min(1,p.flow+.15)};}},
    {name:'조금 더 고요하게',set:function(p){return {sat:Math.max(0,p.sat-.2),flow:Math.max(0,p.flow-.2),density:Math.max(0,p.density-.2)};}}]}
];
function pickSome(arr,n){const a=arr.slice();for(let i=a.length-1;i>0;i--){const j=(Math.random()*(i+1))|0;const t=a[i];a[i]=a[j];a[j]=t;}return a.slice(0,n);}
