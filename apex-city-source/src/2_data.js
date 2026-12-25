import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';

const $=id=>document.getElementById(id), {PI,sin,cos,abs,min,max,sqrt,hypot,atan2,exp,floor,round,sign}=Math;
const clamp=(x,a,b)=>x<a?a:x>b?b:x, lerp=(a,b,t)=>a+(b-a)*t, smooth=t=>(t=clamp(t,0,1),t*t*(3-2*t));
const wrapA=a=>{while(a>PI)a-=2*PI;while(a<-PI)a+=2*PI;return a};
function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const mk=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c};
function tex(c,srgb=true,rep=true){const t=new THREE.CanvasTexture(c);if(srgb)t.colorSpace=THREE.SRGBColorSpace;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t}
const FONT='Saira,"Arial Narrow",sans-serif';

/* ---------- cars: six invented marques ---------- */
// top m/s, acc m/s2, grip m/s2, cyl = cylinders, z values are metres from the car centre (front is +)
const CARS=[
 {brand:'Corvani',model:'Fulgora V12',from:'Italian wedge, 6.5 litre V12',color:'#e87400',cal:'#111',stripe:null,top:97,acc:12.4,grip:24.5,nitro:.8,cyl:12,red:9000,
  L:4.78,W:1.03,ct:[[-2.4,.98],[-1.4,.98],[-.5,.92],[.75,.8],[1.4,.64],[2.4,.4]],roof:[[-1.75,.97],[-.75,1.12],[-.1,1.15],[.35,1.08],[1.25,.72]],fend:[.09,.08],wing:'low',lamp:'slash',rim:5},
 {brand:'Hallgren',model:'Vinter RS',from:'Swedish hypercar, twin-turbo V8',color:'#dfe4e8',cal:'#1470c8',stripe:'#1470c8',top:103,acc:12.8,grip:23,nitro:1,cyl:8,red:8400,
  L:4.55,W:1.02,ct:[[-2.3,.9],[-1.4,.96],[-.6,.9],[.8,.78],[1.35,.66],[2.3,.42]],roof:[[-2.1,.9],[-1,1.08],[0,1.14],[.45,1.08],[1.3,.7]],fend:[.12,.1],wing:'high',lamp:'round',rim:7},
 {brand:'Marchesi',model:'Notturna V8',from:'Italian mid-engine, flat-plane V8',color:'#c40d18',cal:'#f2c200',stripe:null,top:96,acc:12,grip:26,nitro:.75,cyl:8,red:9000,
  L:4.58,W:.99,ct:[[-2.3,.92],[-1.4,.97],[-.5,.9],[.8,.78],[1.35,.66],[2.3,.44]],roof:[[-1.85,.94],[-.8,1.12],[-.05,1.17],[.4,1.1],[1.2,.73]],fend:[.12,.1],wing:'duck',lamp:'long',rim:5},
 {brand:'Steinmark',model:'Eins GT3',from:'German rear-engine, flat six',color:'#2c7d4f',cal:'#f2c200',stripe:'#e8e8e2',top:93,acc:12.6,grip:27,nitro:.7,cyl:6,red:9200,
  L:4.5,W:.96,ct:[[-2.25,.78],[-1.4,.94],[-.5,.9],[.8,.82],[1.35,.72],[2.25,.5]],roof:[[-2,.84],[-.95,1.13],[-.1,1.24],[.4,1.17],[1.15,.8]],fend:[.12,.05],wing:'high',lamp:'round',rim:10},
 {brand:'Kazehara',model:'R9 Kaminari',from:'Japanese coupe, twin-turbo V6',color:'#4a2fae',cal:'#e5202b',stripe:null,top:95,acc:13.4,grip:25,nitro:.95,cyl:6,red:8000,
  L:4.66,W:.98,ct:[[-2.35,.96],[-1.4,.98],[-.8,.95],[.7,.86],[1.4,.76],[2.35,.52]],roof:[[-1.75,.97],[-.9,1.2],[-.1,1.28],[.3,1.22],[1.05,.84]],fend:[.05,.06],wing:'high',lamp:'slash',rim:7},
 {brand:'Ashcombe',model:'Regent GT',from:'British grand tourer, V10',color:'#1d2226',cal:'#c40d18',stripe:'#b9975b',top:99,acc:11.6,grip:24.5,nitro:.9,cyl:10,red:8600,
  L:4.75,W:1,ct:[[-2.4,.84],[-1.45,.94],[-.8,.9],[.6,.84],[1.4,.76],[2.4,.5]],roof:[[-2.05,.88],[-1.1,1.15],[-.35,1.24],[.1,1.18],[.95,.82]],fend:[.09,.1],wing:'duck',lamp:'long',rim:10}];
const DRIVERS=['Rossi AI','Lindqvist AI','Tanaka AI','Weber AI','Aziz AI','Clarke AI'];

function badge(ctx,b,s){ // simple heraldic mark per marque
 ctx.save();ctx.scale(s/128,s/128);ctx.lineJoin='round';const w='#fff';
 const P=(pts,f)=>{ctx.beginPath();pts.forEach((p,i)=>ctx[i?'lineTo':'moveTo'](p[0],p[1]));ctx.closePath();ctx.fillStyle=f;ctx.fill()};
 const C=(x,y,r,f)=>{ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fillStyle=f;ctx.fill()};
 if(b==='Corvani'){P([[64,4],[122,36],[104,100],[64,126],[24,100],[6,36]],'#17120c');P([[64,16],[100,62],[70,56],[88,108],[36,52],[62,58]],'#f08a1c')}
 if(b==='Hallgren'){C(64,64,60,'#1470c8');P([[30,24],[46,24],[46,56],[82,56],[82,24],[98,24],[98,104],[82,104],[82,72],[46,72],[46,104],[30,104]],w)}
 if(b==='Marchesi'){P([[14,8],[114,8],[114,72],[64,124],[14,72]],'#c40d18');P([[28,88],[28,28],[64,66],[100,28],[100,88],[84,100],[84,64],[64,86],[44,64],[44,100]],'#ffe48a')}
 if(b==='Steinmark'){ctx.fillStyle='#e8e8e2';ctx.beginPath();ctx.roundRect(6,14,116,100,16);ctx.fill();P([[14,96],[50,34],[68,64],[80,46],[114,96]],'#1f5c3a')}
 if(b==='Kazehara'){C(64,64,60,'#1a1430');for(let i=0;i<3;i++){ctx.save();ctx.translate(64,64);ctx.rotate(i*2*PI/3);ctx.beginPath();ctx.moveTo(0,-4);ctx.quadraticCurveTo(38,-20,24,-52);ctx.quadraticCurveTo(0,-46,0,-4);ctx.fillStyle='#e5202b';ctx.fill();ctx.restore()}}
 if(b==='Ashcombe'){P([[2,46],[50,38],[64,20],[78,38],[126,46],[84,66],[64,112],[44,66]],'#b9975b');C(64,56,17,'#1d2226');P([[64,44],[74,68],[54,68]],'#e9d7b0')}
 ctx.restore()}

/* ---------- cities ---------- */
// pts: x, z, corner radius (metres). hills: centre, half width, height (fractions of the lap). tun: tunnel start and end.
const CITIES=[
 {id:'kl',name:'Kuala Lumpur',note:'Twin towers, palms, flyover',seed:11,
  pts:[[0,-320,60],[0,260,70],[-180,380,60],[-180,560,50],[-430,560,60],[-430,250,50],[-280,130,45],[-280,-120,50],[-480,-220,60],[-480,-420,60],[-150,-480,90]],
  hills:[[.56,.09,8]],tun:[.78,.85],tree:'palm',tints:['#dfe6ea','#c8d4d8','#efe6d4','#b9c8d2','#d9d2c4'],styles:[0,0,1,3],hmin:30,hmax:130,ground:'#6f7468',
  signs:['KLCC','Bukit Bintang','Jalan Ampang','Jalan Tun Razak'],signc:'#0a5a36',neon:['KOPITIAM','NASI LEMAK','MAMAK 24H','TEH TARIK','SATAY','PASAR MALAM','DURIAN','HOTEL'],neonN:46},
 {id:'tokyo',name:'Tokyo',note:'Narrow, technical, neon streets',seed:23,
  pts:[[0,-250,50],[0,250,40],[170,250,38],[170,420,45],[420,420,60],[420,180,42],[280,90,38],[280,-80,38],[450,-180,50],[450,-380,60],[180,-420,80]],
  hills:[[.42,.09,7]],tun:[.7,.77],tree:'blossom',tints:['#e4e2de','#cfd2d6','#d8cfc4','#bfc4cc','#eceae6'],styles:[1,3,0,2],hmin:18,hmax:85,ground:'#66666a',
  signs:['渋谷 Shibuya','銀座 Ginza','新宿 Shinjuku','六本木 Roppongi'],signc:'#0b4fa0',neon:['ラーメン','カラオケ','居酒屋','寿司','ゲーム','ホテル','薬局','RAMEN'],neonN:130},
 {id:'dubai',name:'Dubai',note:'Wide, very fast desert highway',seed:37,
  pts:[[0,-450,120],[0,450,110],[-300,640,140],[-620,480,120],[-560,180,100],[-300,60,90],[-330,-200,110],[-620,-330,100],[-560,-600,120],[-200,-640,150]],
  hills:[[.3,.06,9],[.68,.07,8]],tun:[.47,.52],tree:'palm',tints:['#e9dcc2','#cfe0e8','#f1e8d6','#a9c6d6','#dcc9a6'],styles:[0,0,3,1],hmin:40,hmax:210,ground:'#c9ad7c',
  signs:['Sheikh Zayed Rd','Downtown Dubai','Dubai Marina','Al Wasl Rd'],signc:'#0b4fa0',neon:['HOTEL','GOLD SOUK','SHAWARMA','MARINA CAFE','KARAK','PERFUME','MALL','SPA'],neonN:26},
 {id:'ny',name:'New York',note:'Right-angle avenues, tall canyons',seed:53,
  pts:[[0,-380,45],[0,420,45],[220,420,45],[220,160,42],[420,160,42],[420,480,50],[640,480,55],[640,-60,45],[430,-60,42],[430,-380,55]],
  hills:[[.6,.08,8]],tun:[.82,.88],tree:'round',tints:['#b98a6c','#a8785e','#d8cbb4','#c9c2b8','#8f9aa3'],styles:[2,2,1,0],hmin:35,hmax:170,ground:'#6b6a68',
  signs:['Broadway','5 Av','Times Sq','FDR Drive'],signc:'#0a5a36',neon:['PIZZA','DELI','BAGELS','THEATRE','DINER','JAZZ','HOTEL','COFFEE'],neonN:80}];

const CONDS={
 day:{name:'Day',top:'#2f74c4',hor:'#bcd9ee',sun:'#fff4de',dir:[.3,1.15,-.42],si:5.2,hemi:2.6,gr:'#b5a98f',fog:.00075,exp:1.02,lit:.05,star:0,cloud:.55,wet:0,env:1.1},
 sunset:{name:'Sunset',top:'#4b4f8e',hor:'#ffb27c',sun:'#ff9d55',dir:[.62,.36,.7],si:5.4,hemi:1.8,gr:'#a08478',fog:.0008,exp:1.0,lit:.75,star:0,cloud:.7,wet:0,env:1.1},
 night:{name:'Night',top:'#070a1c',hor:'#3a2f4e',sun:'#a9bcff',dir:[-.4,.7,.3],si:1.1,hemi:1.15,gr:'#544a58',fog:.0010,exp:1.25,lit:1.5,star:1,cloud:.25,wet:.35,env:.8},
 rain:{name:'Rain',top:'#39414c',hor:'#7d868f',sun:'#cfd9e6',dir:[.3,.8,.3],si:1.3,hemi:1.9,gr:'#4a4b4c',fog:.0026,exp:.95,lit:1.0,star:0,cloud:1,wet:1,env:.9}};
