/* rounds.js — 14번의 선택지 정의. 문항을 바꾸려면 여기를 수정 */
'use strict';
/* ---------- rounds ---------- */
// el = 취향 요소(색감·분위기·구도·표현 방식), show = 한 번에 보여 줄 후보 수(후보 풀에서 무작위로 뽑는다)
const ROUNDS=[
  {key:'palette',el:'색감',label:'색의 기운',show:3,opts:[
    {name:'안개빛',set:{hue:208,sat:.34,light:.68,spread:30}},
    {name:'노을빛',set:{hue:14,sat:.84,light:.55,spread:60}},
    {name:'이끼빛',set:{hue:108,sat:.42,light:.38,spread:40}},
    {name:'먹빛',set:{hue:262,sat:.20,light:.30,spread:20}},
    {name:'바다빛',set:{hue:188,sat:.62,light:.46,spread:35}},
    {name:'복사꽃빛',set:{hue:338,sat:.52,light:.72,spread:40}},
    {name:'호박빛',set:{hue:38,sat:.78,light:.50,spread:25}}]},
  {key:'harmony',el:'색감',label:'색의 어울림',show:3,opts:[
    {name:'한 가지 색',set:{spread:8}},
    {name:'이웃한 색',set:{spread:70}},
    {name:'세 갈래 색',set:{spread:120}},
    {name:'맞은편 색',set:{spread:180}}]},
  {key:'sat',el:'색감',label:'채도',opts:[
    {name:'차분한 채도',set:{sat:.22}},
    {name:'은은한 채도',set:{sat:.55}},
    {name:'선명한 채도',set:{sat:.95}}]},
  {key:'mood',el:'분위기',label:'분위기',show:3,opts:[
    {name:'고요한',set:{bgDark:.15,soft:.8,flow:.1,grain:0}},
    {name:'몽환적인',set:{bgDark:.6,soft:.95,flow:.3,trail:.9}},
    {name:'팽팽한',set:{bgDark:.9,soft:.05,flow:.9,grain:.85}},
    {name:'포근한',set:{bgDark:.3,soft:.9,flow:.25,grain:.3}}]},
  {key:'tone',el:'분위기',label:'바탕의 명암',show:3,opts:[
    {name:'밝은 바탕',set:{bgDark:0}},
    {name:'옅은 바탕',set:{bgDark:.25}},
    {name:'어스름한 바탕',set:{bgDark:.55}},
    {name:'깊은 어둠',set:{bgDark:1}}]},
  {key:'form',el:'표현 방식',label:'형태',show:3,opts:[
    {name:'둥근 알갱이',set:{formO:.9,formL:.05,formS:.05}},
    {name:'흐르는 선',set:{formO:.05,formL:.9,formS:.05}},
    {name:'날카로운 조각',set:{formO:.05,formL:.05,formS:.9}},
    {name:'섞인 결',set:{formO:.34,formL:.33,formS:.33}}]},
  {key:'density',el:'구도',label:'밀도',opts:[
    {name:'성긴 여백',set:{density:.15}},
    {name:'알맞은 채움',set:{density:.5}},
    {name:'빽빽한 채움',set:{density:.95}}]},
  {key:'scale',el:'구도',label:'크기',opts:[
    {name:'작고 섬세한 것',set:{scale:.12}},
    {name:'알맞은 크기',set:{scale:.5}},
    {name:'크고 대담한 것',set:{scale:.95}}]},
  {key:'focus',el:'구도',label:'화면 배치',opts:[
    {name:'중심에 모인',set:{focus:.95}},
    {name:'고르게 흩어진',set:{focus:.5}},
    {name:'가장자리를 따라',set:{focus:.05}}]},
  {key:'flow',el:'표현 방식',label:'움직임',opts:[
    {name:'잔잔한 흐름',set:{flow:.1}},
    {name:'일렁이는 흐름',set:{flow:.5}},
    {name:'거센 소용돌이',set:{flow:.95}}]},
  {key:'edge',el:'분위기',label:'경계',opts:[
    {name:'번지는 경계',set:{soft:.95}},
    {name:'살짝 번지는 경계',set:{soft:.5}},
    {name:'또렷한 경계',set:{soft:.05}}]},
  {key:'grain',el:'분위기',label:'질감',opts:[
    {name:'매끈한 표면',set:{grain:0}},
    {name:'고운 결',set:{grain:.45}},
    {name:'거친 결',set:{grain:.9}}]},
  {key:'trail',el:'표현 방식',label:'여운',opts:[
    {name:'금세 사라지는 자취',set:{trail:.15}},
    {name:'머무는 자취',set:{trail:.6}},
    {name:'오래 남는 자취',set:{trail:.97}}]},
  {key:'last',el:'직관',label:'마지막 직관',opts:[
    {name:'지금 그대로',set:function(){return {};}},
    {name:'조금 더 대담하게',set:function(p){return {sat:Math.min(1,p.sat+.25),scale:Math.min(1,p.scale+.2),flow:Math.min(1,p.flow+.15)};}},
    {name:'조금 더 고요하게',set:function(p){return {sat:Math.max(0,p.sat-.2),flow:Math.max(0,p.flow-.2),density:Math.max(0,p.density-.2)};}}]}
];
function pickSome(arr,n){const a=arr.slice();for(let i=a.length-1;i>0;i--){const j=(Math.random()*(i+1))|0;const t=a[i];a[i]=a[j];a[j]=t;}return a.slice(0,n);}
