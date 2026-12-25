
/* ---------- renderer ---------- */
{
const canvas=$('view'),reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
const store={get(k,d){try{return JSON.parse(localStorage.getItem('apex.'+k))??d}catch(e){return d}},set(k,v){try{localStorage.setItem('apex.'+k,JSON.stringify(v))}catch(e){}}};
const opt=Object.assign({car:0,city:'kl',cond:'sunset',laps:3,level:'Medium',gfx:'High'},store.get('opt',{}));
if(!CARS[opt.car])opt.car=0;if(!CITIES.some(c=>c.id===opt.city))opt.city='kl';if(!CONDS[opt.cond])opt.cond='sunset';
const LEVEL={Easy:.86,Medium:.93,Hard:1},GFX={Low:{px:.8,sh:1024,post:0},Medium:{px:1,sh:2048,post:1},High:{px:1.6,sh:4096,post:1}};
let renderer;try{renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})}catch(e){$('loadmsg').textContent='This browser could not start 3D graphics (WebGL). Turn on hardware acceleration or try another browser.';throw e}
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.toneMapping=THREE.ACESFilmicToneMapping;
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(60,1,.12,2600);
let composer,bloom,grade;
function setGfx(){const g=GFX[opt.gfx],W=innerWidth||800,H=innerHeight||600;renderer.setPixelRatio(min(devicePixelRatio||1,g.px));renderer.setSize(W,H,false);cam.aspect=W/H;
 composer?.dispose?.();composer=null;if(g.post){const rt=new THREE.WebGLRenderTarget(W,H,{type:THREE.HalfFloatType,samples:opt.gfx==='High'?4:2});composer=new EffectComposer(renderer,rt);composer.setPixelRatio(renderer.getPixelRatio());composer.setSize(W,H);composer.addPass(new RenderPass(scene,cam));bloom=new UnrealBloomPass(new THREE.Vector2(W/2,H/2),.35,.5,1);composer.addPass(bloom);composer.addPass(new OutputPass);
  grade=new ShaderPass({uniforms:{tDiffuse:{value:null},blur:{value:0},wet:{value:0},time:{value:0}},vertexShader:`varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}`,
   fragmentShader:`varying vec2 u;uniform sampler2D tDiffuse;uniform float blur;void main(){vec2 d=u-vec2(.5,.52);float r=dot(d,d);vec3 c=vec3(0.);float w=0.;for(int i=0;i<8;i++){float k=1.-float(i)*blur*r*.022;c+=texture2D(tDiffuse,vec2(.5,.52)+d*k).rgb;w+=1.;}c/=w;float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.1);c=mix(c,c*c*(3.-2.*c),.22);c*=1.-r*.62;gl_FragColor=vec4(c,1.);}`});composer.addPass(grade)}
 if(world){const s=world.sun.shadow;s.mapSize.set(g.sh,g.sh);s.map?.dispose();s.map=null;sizeShadow()}cam.updateProjectionMatrix();view()}
const sizeShadow=()=>{const c=world.sun.shadow.camera,s=70;c.left=c.bottom=-s;c.right=c.top=s;c.updateProjectionMatrix()};

/* ---------- state ---------- */
let world=null,cars=[],me=null,state='load',clock=0,raceT=0,count=0,camMode=0,shake=0,garageCar=null,finishOrder=[],slowFrames=0,frames=0,wrong=0;
const V=new THREE.Vector3(),W2=new THREE.Vector3(),camP=new THREE.Vector3(),camL=new THREE.Vector3(),key={},fmt=t=>t==null||!isFinite(t)?'--':`${floor(t/60)}:${(t%60).toFixed(3).padStart(6,'0')}`,num=n=>round(n).toLocaleString('en-US');

/* ---------- particles, skid marks, rain ---------- */
const PN=700,pp=new Float32Array(PN*3),pc=new Float32Array(PN*4),ps=new Float32Array(PN),pv=[],pg=new THREE.BufferGeometry();let pi=0;
for(let i=0;i<PN;i++)pv.push({l:0,m:1,vx:0,vy:0,vz:0,k:0});
pg.setAttribute('position',new THREE.BufferAttribute(pp,3));pg.setAttribute('col',new THREE.BufferAttribute(pc,4));pg.setAttribute('size',new THREE.BufferAttribute(ps,1));
const pm=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{map:{value:tex(glow,false,false)},h:{value:800}},vertexShader:`attribute vec4 col;attribute float size;varying vec4 c;uniform float h;void main(){c=col;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=min(size*h/max(-p.z,.5),400.);}`,fragmentShader:`varying vec4 c;uniform sampler2D map;void main(){float a=texture2D(map,gl_PointCoord).a*c.a;if(a<.004)discard;gl_FragColor=vec4(c.rgb,a);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`});
const parts=new THREE.Points(pg,pm);parts.frustumCulled=false;scene.add(parts);
function puff(x,y,z,kind,vx=0,vz=0){const i=pi++%PN,p=pv[i],r=()=>Math.random()-.5;p.k=kind;p.l=p.m=[1.1,.5,.8][kind];p.vx=vx+r()*[1.6,9,2][kind];p.vy=[.9,3+r()*4,1.6][kind];p.vz=vz+r()*[1.6,9,2][kind];pp.set([x+r()*.3,y,z+r()*.3],i*3)}
function stepParts(dt){const C=world.C,b=C.lit>.6?.16:.72;for(let i=0;i<PN;i++){const p=pv[i];if(p.l<=0){ps[i]=0;continue}p.l-=dt;const t=1-p.l/p.m;pp[i*3]+=p.vx*dt;pp[i*3+1]+=p.vy*dt;pp[i*3+2]+=p.vz*dt;if(p.k===1)p.vy-=14*dt;
  if(p.k===0){ps[i]=.9+t*3.4;pc.set([b,b,b*1.03,.2*(1-t)],i*4)}else if(p.k===1){ps[i]=.11;pc.set([5,2.6,.8,1-t*.6],i*4)}else{ps[i]=.6+t*2.2;pc.set([b*.9,b*.95,b,.16*(1-t)],i*4)}if(p.l<=0)ps[i]=0}
 for(const a of['position','col','size'])pg.attributes[a].needsUpdate=true}
const KN=1400,kp=new Float32Array(KN*12),kc=new Float32Array(KN*16),kg=new THREE.BufferGeometry();{const ix=[];for(let i=0;i<KN;i++){const a=i*4;ix.push(a,a+1,a+2,a+1,a+3,a+2)}kg.setIndex(ix)}
kg.setAttribute('position',new THREE.BufferAttribute(kp,3));kg.setAttribute('color',new THREE.BufferAttribute(kc,4));let ki=0;const skids=new THREE.Mesh(kg,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3}));skids.frustumCulled=false;scene.add(skids);
function skid(c,w,x,y,z,on){const o=c.sk[w];if(on&&o&&hypot(x-o[0],z-o[2])>.35&&hypot(x-o[0],z-o[2])<4){const lx=cos(c.h)*.13,lz=-sin(c.h)*.13,i=ki++%KN;kp.set([o[0]+lx,o[1],o[2]+lz,o[0]-lx,o[1],o[2]-lz,x+lx,y,z+lz,x-lx,y,z-lz],i*12);const a=.5*on;for(let k=0;k<4;k++)kc.set([.02,.02,.022,a],i*16+k*4);kg.attributes.position.needsUpdate=kg.attributes.color.needsUpdate=true;c.sk[w]=[x,y,z]}else if(!on||!o||hypot(x-o[0],z-o[2])>=4)c.sk[w]=on?[x,y,z]:null}
const RN=2600,rp=new Float32Array(RN*6);for(let i=0;i<RN;i++){const x=(Math.random()-.5)*50,y=Math.random()*24,z=(Math.random()-.5)*50;rp.set([x,y,z,x,y+.55,z],i*6)}
const rg=new THREE.BufferGeometry();rg.setAttribute('position',new THREE.BufferAttribute(rp,3));const rainM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:{value:0},c:{value:new THREE.Vector3},v:{value:new THREE.Vector3}},vertexShader:`uniform float t;uniform vec3 c,v;void main(){float e=mod(float(gl_VertexID),2.);vec3 p=position-vec3(0.,e*.55,0.);p.y=mod(p.y-t*24.,24.);p.xz=mod(p.xz-c.xz+25.,50.)-25.+c.xz;p.y+=c.y-9.;p+=(vec3(.05,.7,.0)-v*.014)*e;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,fragmentShader:`void main(){gl_FragColor=vec4(.78,.84,.9,.3);}`});
const rain=new THREE.LineSegments(rg,rainM);rain.frustumCulled=false;scene.add(rain);
const beam=new THREE.SpotLight('#eef3ff',0,95,.5,.6,1.1);scene.add(beam,beam.target);

/* ---------- loading a city ---------- */
let built='';
function free(o){const seen=new Set;o.traverse(m=>{m.geometry?.dispose();for(const q of[].concat(m.material||[]))if(!seen.has(q)&&!Object.values(carMats.c||{}).includes(q)){seen.add(q);for(const k in q)if(q[k]?.isTexture)q[k].dispose();q.dispose()}m.shadow?.map?.dispose()})}
function loadWorld(){const k=opt.city+opt.cond;if(k===built)return;built=k;if(world){scene.remove(world.G);world.env.dispose();free(world.G)}
 world=buildWorld(CITIES.find(c=>c.id===opt.city),opt.cond,renderer);scene.add(world.G);const C=world.C;scene.environment=world.env.texture;scene.fog=new THREE.FogExp2(C.hor,C.fog);renderer.toneMappingExposure=C.exp;rain.visible=C.wet===1;kc.fill(0);kg.attributes.color.needsUpdate=true;for(const p of pv)p.l=0;setGfx();drawMapBase()}
const envi=()=>scene.traverse(o=>{for(const m of[].concat(o.material||[]))if(m.isMeshStandardMaterial&&m._e===undefined){m._e=m.envMapIntensity}for(const m of[].concat(o.material||[]))if(m._e!==undefined)m.envMapIntensity=m._e*world.C.env});
function busy(msg,f){$('loadmsg').textContent=msg;$('load').hidden=false;const b=$('bar').firstChild;b.style.width='70%';setTimeout(()=>{f();b.style.width='100%';$('load').hidden=true},40)}

/* ---------- cars ---------- */
function newCar(k,ai,skill,name,n){const S=CARS[k],m=buildCar(S,n);scene.add(m.G);return{S,m,ai,skill,name,n,x:0,z:0,y:0,h:0,vx:0,vz:0,idx:0,prog:0,d:0,st:0,rpm:1100,gear:1,load:0,slip:0,nit:ai?.6:.5,boosting:false,laps:[],lapStart:0,clean:true,driftPts:0,pts:0,done:null,sk:[null,null],roll:0,pit:0,av:0,stuck:0,shiftT:0,in:{t:0,b:0,s:0,h:0,n:0},hitT:0}}
function place(c,prog,d){const T=world.T,i=T.I(floor(prog));T.at(i,d,V);c.x=V.x;c.z=V.z;c.y=V.y;c.h=atan2(T.tx[i],T.tz[i]);c.vx=c.vz=0;c.idx=i;c.prog=prog;c.d=d;c.sk=[null,null]}
function clearCars(){for(const c of cars){scene.remove(c.m.G);free(c.m.G)}cars=[];me=null}
function setupRace(){clearCars();if(garageCar){scene.remove(garageCar.G);free(garageCar.G);garageCar=null}
 const lv=LEVEL[opt.level],others=CARS.map((_,i)=>i).filter(i=>i!==opt.car);others.forEach((k,i)=>cars.push(newCar(k,true,lv*(1.015-i*.013),DRIVERS[k],[11,27,63,88,5,32][k])));
 me=newCar(opt.car,false,1,'You',7);cars.push(me);cars.forEach((c,i)=>place(c,-6-i*4.5,i%2?-3.6:3.6));
 finishOrder=[];raceT=0;count=0;state='grid';clock=0;camMode=0;wrong=0;envi();Snd.setup(me,cars.filter(c=>c.ai));
 $('menu').hidden=true;$('hud').hidden=false;$('result').hidden=true;$('pause').hidden=true;$('msg').textContent='';$('touch').hidden=!document.body.classList.contains('touch');canvas.focus?.();toastT=0;snapCam()}

const ratio=[0,.2,.32,.45,.59,.74,.88,1.03];
function physics(c,dt){
 const S=c.S,T=world.T,I=c.in,wet=world.C.wet===1?.84:1;
 c.st+=clamp(I.s-c.st,-dt*(abs(I.s)<.05?7:4.6),dt*(abs(I.s)<.05?7:4.6));
 const fx=sin(c.h),fz=cos(c.h);let vl=c.vx*fx+c.vz*fz,la=c.vx*fz-c.vz*fx;const sp=hypot(vl,la);
 // engine
 c.boosting=I.n&&c.nit>.01&&I.t>.1&&vl>6;if(c.boosting)c.nit=max(0,c.nit-dt*.3/S.nitro);else c.nit=min(1,c.nit+dt*(.018+(c.slip>.35&&sp>14?.11:0)));
 const vt=S.top*(c.boosting?1.14:1)*(c.rub||1),ac=S.acc*(c.boosting?1.5:1)*(.62+.38*wet);
 if(c.shiftT>0)c.shiftT-=dt;
 let a=I.t*ac*max(-.4,1-(max(0,vl)/vt)**2.2)*(c.shiftT>0?.35:1);if(vl<9&&vl>=0)a*=.72+.03*vl;
 if(I.b){if(vl>.6)a-=I.b*23*wet;else a-=I.b*7*max(0,1+vl/11)}
 a-=sign(vl)*(.5+(I.t?0:1.6))*min(1,abs(vl))+vl*abs(vl)*.00022;
 {const i=c.idx,n=T.I(i+2),g=(T.y[n]-T.y[i])/(2*T.ds);a-=g*9.8*(fx*T.tx[i]+fz*T.tz[i])}
 vl+=a*dt;if(I.h&&vl>0)vl-=min(vl,6*dt);
 // steering: tight at low speed, limited by grip at high speed
 const gr=S.grip*wet,av=abs(vl);let yr=c.st*min(av/6.5,gr*1.06/max(av,1),2.3)*sign(vl);if(I.h&&av>8)yr*=1.55;else if(c.slip>.4)yr*=1.12;
 c.av+=(yr-c.av)*min(1,dt*(I.h?9:12));c.h=wrapA(c.h+c.av*dt);
 const nx=sin(c.h),nz=cos(c.h),wx=fx*vl+fz*la,wz=fz*vl-fx*la;vl=wx*nx+wz*nz;la=wx*nz-wz*nx;
 const k=(I.h?1.5:abs(la)>4.5&&I.t>.3?3.1:8.5)*(wet<1?.72:1),l0=abs(la);la*=exp(-k*dt);vl+=(l0-abs(la))*.42*sign(vl);
 c.vx=nx*vl+nz*la;c.vz=nz*vl-nx*la;c.x+=c.vx*dt;c.z+=c.vz*dt;c.vl=vl;c.la=la;
 const sl=av>6?abs(la)/(2.5+av*.13):0;c.slip+=(clamp(max(sl-.18,I.h&&av>6?.45:0,I.b>.8&&av>14?.28:0,!c.ai&&I.t>.9&&av<7&&av>.5?.5:0),0,1)-c.slip)*min(1,dt*10);
 locate(c);
 // walls
 const lim=HW+.28;c.kerb=abs(c.d)>HW-1.4&&abs(T.k[c.idx])>.006&&av>8;
 if(abs(c.d)>lim){const i=c.idx,s=sign(c.d),lx=T.tz[i]*s,lz=-T.tx[i]*s,vn=c.vx*lx+c.vz*lz,o=abs(c.d)-lim;c.x-=lx*o;c.z-=lz*o;c.d=s*lim;
  if(vn>0){c.vx-=lx*vn*1.25;c.vz-=lz*vn*1.25;const f=1-min(.45,vn*.028);c.vx*=f;c.vz*=f;
   const dh=wrapA(atan2(T.tx[i],T.tz[i])-c.h);if(abs(dh)<1.3)c.h+=dh*min(1,.05+vn*.03);
   if(vn>2.2){c.clean=false;if(c===me&&clock-c.hitT>.16){c.hitT=clock;Snd.crash(vn);shake=max(shake,min(1,vn/14))}for(let q=0;q<min(16,vn*1.4);q++)puff(c.x+lx*1.05,c.y+.5,c.z+lz*1.05,1,c.vx*.5,c.vz*.5)}
   else if(av>12&&c===me&&clock-c.hitT>.13){c.hitT=clock;Snd.scrape();puff(c.x+lx,c.y+.5,c.z+lz,1,c.vx*.6,c.vz*.6)}}}
 // gearbox
 const g=ratio[c.gear]*S.top;let r=1000+(S.red-1000)*max(0,av)/g;if(c.gear===1)r=max(r,1000+I.t*3800*(1-min(1,av/14)));
 if(r>S.red*.985&&c.gear<7){c.gear++;c.shiftT=.11;if(c===me)Snd.shift(1);if(c===me&&S.cyl<=8)Snd.blow()}else if(c.gear>1&&av<ratio[c.gear-1]*S.top*.7){c.gear--;if(c===me&&I.b)Snd.shift(0)}
 const lm=I.t>0?1:0;if(c===me&&c.load>.75&&!lm&&r>S.red*.6)c.pops=4+floor(Math.random()*4);if(c===me&&c.pops>0&&Math.random()<dt*14){c.pops--;Snd.pop();c.flash=.05}
 if(c.flash>0)c.flash-=dt;c.load+=(I.t*(c.shiftT>0?.3:1)-c.load)*min(1,dt*14);c.rpm+=(min(r,S.red)-c.rpm)*min(1,dt*16)}
function locate(c){const T=world.T;let i=c.idx,b=(T.x[i]-c.x)**2+(T.z[i]-c.z)**2;const o=i;for(const s of[1,-1])for(;;){const j=T.I(i+s),d=(T.x[j]-c.x)**2+(T.z[j]-c.z)**2;if(d<b){b=d;i=j}else break}
 let q=i-o;if(q>T.N/2)q-=T.N;if(q<-T.N/2)q+=T.N;c.prog+=q;c.idx=i;const ex=c.x-T.x[i],ez=c.z-T.z[i],f=(ex*T.tx[i]+ez*T.tz[i])/T.ds;c.d=ex*T.tz[i]-ez*T.tx[i];c.fr=f;const n=T.I(i+(f>0?1:-1));c.y=lerp(T.y[i],T.y[n],clamp(abs(f),0,1));c.pit=atan2(T.y[T.I(i+2)]-T.y[T.I(i-2)],4*T.ds)}
function brain(c,dt){const T=world.T,sp=hypot(c.vx,c.vz),I=c.in,la=6+sp*.34,ti=T.I(c.idx+round(la/T.ds));let o=T.o[ti];
 // move aside for cars ahead
 let hold=1;for(const q of cars)if(q!==c){const g=(q.prog-c.prog)*T.ds;if(g>0&&g<8+sp*.35){const r=hypot(q.vx,q.vz);if(abs(q.d-c.d)<2.6&&r<sp+4){const side=q.d>0?-1:1;c.avoid=lerp(c.avoid||0,q.d+side*3.3-o,.12);c.avT=.7;if(g<7&&r<sp)hold=.55}}}
 c.avT=(c.avT||0)-dt;if(c.avT<0)c.avoid=(c.avoid||0)*(1-min(1,dt*1.6));o=clamp(o+(c.avoid||0),-HW+1.7,HW-1.7);
 T.at(ti,o,V);const dh=wrapA(atan2(V.x-c.x,V.z-c.z)-c.h);I.s=clamp(dh*3.4,-1,1);
 const sk=c.skill,wet=world.C.wet===1?.9:1,vt=T.vmax[T.I(c.idx+3)]*sk*wet*sqrt(c.S.grip/25);const over=sp-vt;I.t=over<-.5?1:over<1.2?.45:0;I.b=over>2?clamp(over/7,.2,1):0;if(hold<1&&!I.b)I.t*=hold;
 const gap=me?(me.prog-c.prog)*T.ds:0;c.rub=(.93+.07*sk)*(1+clamp(gap/4000,-.05,.05));if(c.demo)c.rub=1;
 I.n=c.nit>.55&&abs(dh)<.05&&T.vmax[T.I(c.idx+60)]>75?1:c.boosting&&c.nit>.1&&abs(dh)<.08?1:0;I.h=0;
 if(sp<2.5&&state==='race')c.stuck+=dt;else c.stuck=0;if(c.stuck>2.2){const p=c.prog;place(c,p,T.o[c.idx]);c.stuck=0}}
function human(){const I=me.in,p=[...(navigator.getGamepads?.()||[])].find(q=>q&&q.connected),b=i=>p?.buttons[i]?.value||0;
 I.s=(key.left?1:0)-(key.right?1:0);const ax=p?.axes[0]||0;if(abs(ax)>.12)I.s=-ax*abs(ax)**.4;I.t=max(key.up?1:0,b(7));I.b=max(key.down?1:0,b(6));I.h=key.hand||b(0)>.5?1:0;I.n=key.nitro||b(2)>.5||b(5)>.5?1:0}
function collide(){for(let i=0;i<cars.length;i++)for(let j=i+1;j<cars.length;j++){const a=cars[i],b=cars[j];if(abs(a.x-b.x)>6||abs(a.z-b.z)>6)continue;
 for(const p of[1.25,-1.25])for(const q of[1.25,-1.25]){const dx=b.x+sin(b.h)*q-a.x-sin(a.h)*p,dz=b.z+cos(b.h)*q-a.z-cos(a.h)*p,d=hypot(dx,dz)||.01;if(d<2.02){const nx=dx/d,nz=dz/d,o=(2.02-d)/2;a.x-=nx*o;a.z-=nz*o;b.x+=nx*o;b.z+=nz*o;const rv=(a.vx-b.vx)*nx+(a.vz-b.vz)*nz;if(rv>0){const J=rv*.62;a.vx-=nx*J;a.vz-=nz*J;b.vx+=nx*J;b.vz+=nz*J;
  if((a===me||b===me)&&rv>1&&clock-me.hitT>.2){me.hitT=clock;Snd.crash(rv);shake=max(shake,min(.8,rv/14));for(let k=0;k<8;k++)puff((a.x+b.x)/2,a.y+.5,(a.z+b.z)/2,1,a.vx*.6,a.vz*.6)}}}}}}
/* ---------- laps and score ---------- */
const rank=()=>[...cars].sort((a,b)=>(a.done??1e9)-(b.done??1e9)||b.prog-a.prog);
const recKey=()=>opt.city;
function laps(c){const T=world.T;if(c.done!=null||c.prog<(c.laps.length+1)*T.N)return;
 const t=raceT-c.lapStart,pos=rank().indexOf(c)+1,s={t,pos,clean:c.clean,drift:round(c.driftPts)};s.pts=round(5000*min(1.3,T.par/t))+(7-pos)*200+(c.clean?500:0)+s.drift;c.laps.push(s);c.pts+=s.pts;c.lapStart=raceT;c.clean=true;c.driftPts=0;
 if(c===me){const r=store.get('rec',{}),k=recKey(),old=r[k]||{};let best=false;if(!old.lap||t<old.lap){old.lap=t;best=true}r[k]=old;store.set('rec',r);
  const last=c.laps.length===opt.laps-1;toast(last?'Final lap':`Lap ${c.laps.length} done`,`${fmt(t)}  ${num(s.pts)} points${s.clean?', clean lap':''}${best?', new lap record':''}`,3);Snd.chime()}
 if(c.laps.length>=opt.laps){c.done=raceT;finishOrder.push(c);if(c===me)finish()}}
function finish(){me.ai=true;me.demo=true;me.skill=.8;state='end';const pos=finishOrder.indexOf(me)+1;Snd.horn();toast(['','First place','Second place','Third place'][pos]||`Finished ${pos}th`,'',3.2);setTimeout(()=>state==='end'&&results(pos),3300)}
function results(pos){const T=world.T,r=store.get('rec',{}),o=r[recKey()]||{},nb=!o.score||me.pts>o.score;if(nb)o.score=me.pts;r[recKey()]=o;store.set('rec',r);
 $('rh').textContent=pos===1?'You won in '+world.city.name:`You finished ${['','','2nd','3rd'][pos]||pos+'th'} in ${world.city.name}`;
 $('total').textContent=`${num(me.pts)} points${nb?', your best score here':`. Your best here is ${num(o.score)}`}`;
 const bl=min(...me.laps.map(l=>l.t));$('rl').innerHTML='<tr><th>Lap</th><th>Time</th><th>Place</th><th>Clean</th><th>Drift</th><th>Lap score</th></tr>'+me.laps.map((l,i)=>`<tr class="${l.t===bl?'me':''}"><td>${i+1}</td><td>${fmt(l.t)}</td><td>${l.pos}</td><td>${l.clean?'+500':'0'}</td><td>+${num(l.drift)}</td><td>${num(l.pts)}</td></tr>`).join('');
 const est=c=>c.done??(raceT+(opt.laps*T.N-c.prog)*T.ds/(c.prog*T.ds/raceT));$('ro').innerHTML='<tr><th>Place</th><th>Driver</th><th>Car</th><th>Time</th></tr>'+[...cars].sort((a,b)=>est(a)-est(b)).map((c,i)=>`<tr class="${c===me?'me':''}"><td>${i+1}</td><td>${c.name}</td><td>${c.S.brand}</td><td>${fmt(est(c))}</td></tr>`).join('');
 $('result').hidden=false;$('hud').hidden=true;$('again').focus()}

/* ---------- one simulation step ---------- */
function step(dt){clock+=dt;if(state==='pause'||state==='menu'||state==='load')return;
 if(state==='grid'){const n=floor(clock-1);if(n>count&&n<=5&&n>=1){count=n;world.lights[n-1].material.color.set('#ff1a22').multiplyScalar(3.5);Snd.beep(false)}
  human();me.rpm+=((me.in.t?me.S.red*.72:1200)-me.rpm)*dt*6;me.load+=(me.in.t-me.load)*dt*9;for(const c of cars)if(c.ai)c.rpm=2800+sin(clock*7+c.n)*1400;
  if(clock>7){state='race';world.lights.forEach(l=>l.material.color.set('#19e05a').multiplyScalar(2.4));Snd.beep(true);toast('Go!','',1.1);for(const c of cars)c.lapStart=0}return}
 raceT+=dt;for(const c of cars){c.ai?brain(c,dt):human();physics(c,dt);laps(c)}collide();
 if(!me.ai){if(me.slip>.4&&hypot(me.vx,me.vz)>15&&me.vl>0){me.dr=(me.dr||0)+dt*hypot(me.vx,me.vz)*4*me.slip;me.drT=.7}else if((me.drT=(me.drT||0)-dt)<0&&me.dr){if(me.dr>40)me.driftPts+=me.dr;me.dr=0}
  const i=me.idx,T=world.T;if(me.vx*T.tx[i]+me.vz*T.tz[i]<-4)wrong+=dt;else wrong=0;
  if(key.reset){key.reset=0;const p=me.prog;place(me,p,0);me.clean=false}}}

/* ---------- visuals per frame ---------- */
function drawCars(dt){for(const c of cars){const m=c.m,sp=c.vl||0,cy=cos(c.pit),k=dt>0?1:0;m.G.position.set(c.x,c.y,c.z);m.G.rotation.order='YXZ';m.G.rotation.set(-c.pit*cos(wrapA(c.h-atan2(world.T.tx[c.idx],world.T.tz[c.idx]))),c.h,0);
 c.roll+=(clamp(c.av*sp*.0024,-.06,.06)-c.roll)*min(1,dt*8);c.nose=(c.nose||0)+((c.in.b*.022*(sp>1?1:0)-c.in.t*.014*(1-min(1,sp/c.S.top)))-(c.nose||0))*min(1,dt*7);m.B.rotation.set(c.nose,0,c.roll);m.B.position.y=c.kerb&&k?Math.random()*.018:0;
 for(const w of m.wheels){w.w.rotation.x+=sp*dt/w.r;if(w.front)w.p.rotation.y=c.st*.42*(1-min(.65,abs(sp)/110))}
 const br=c.in.b>.05;m.tail.color.set('#ff1420').multiplyScalar(br?5:world.C.lit>.5?1.7:.8);m.flame.visible=c.boosting||c.flash>0;if(m.flame.visible)m.flame.scale.z=.8+Math.random()*.5,m.flame.position.z=(m.flame.scale.z-1)*c.S.L*.5;
 if(k){const on=c.slip>.32&&abs(sp)>5?c.slip:0,d=hypot(c.x-camP.x,c.z-camP.z);for(let q=0;q<2;q++){const s=q?-1:1,x=c.x-sin(c.h)*1.36+cos(c.h)*s*.8,z=c.z-cos(c.h)*1.36-sin(c.h)*s*.8;skid(c,q,x,c.y+.03,z,world.C.wet===1?on*.3:on);if(on&&d<90&&Math.random()<on*.7)puff(x,c.y+.15,z,world.C.wet===1?2:0,c.vx*.25,c.vz*.25)}
  if(world.C.wet===1&&abs(sp)>18&&d<80&&!world.T.inTun(c.idx)&&Math.random()<.7)puff(c.x-sin(c.h)*2.4,c.y+.3,c.z-cos(c.h)*2.4,2,c.vx*.45,c.vz*.45)}}}
function snapCam(){const c=me;camP.set(c.x-sin(c.h)*7,c.y+2.3,c.z-cos(c.h)*7);camL.set(c.x,c.y+1,c.z);c.ch=c.h}
function moveCam(dt){const c=me,sp=hypot(c.vx,c.vz),k=sp/c.S.top,back=key.back?-1:1;let fov=60;
 const vh=sp>7&&c.vl>0?atan2(c.vx,c.vz):c.h,want=c.h+wrapA(vh-c.h)*.55;c.ch+=wrapA(want-c.ch)*(1-exp(-dt*6.5));
 if(state==='end'||(state==='grid'&&clock<2.6)){const e=state==='end',t=e?clock*.35:clock/2.6,a=e?c.h+PI*.8+t:c.h+lerp(2.5,PI,smooth(t)),r=e?6.4:lerp(5.2,6.4,t);camP.set(c.x+sin(a)*r,c.y+lerp(.9,2.15,e?.4:t),c.z+cos(a)*r);camL.set(c.x+(e?0:sin(c.h)*4*smooth(t)),c.y+.75,c.z+(e?0:cos(c.h)*4*smooth(t)));fov=lerp(46,60,e?.3:t)}
 else if(camMode===2){const f=.55;camP.set(c.x+sin(c.h)*f,c.y+1.2+(c.S.roof[2][1]-1.14)*.5,c.z+cos(c.h)*f);camL.set(c.x+sin(c.h+(back<0?PI:0))*20,c.y+.75-sin(c.pit)*-16,c.z+cos(c.h+(back<0?PI:0))*20);if(back<0)camP.y+=.3;fov=68+k*14}
 else{const D=(camMode?8.8:6.1)+k*1.1+(c.boosting?.7:0),H=camMode?3.2:2.0;c.cd=lerp(c.cd||D,D,min(1,dt*3));const a=c.ch;camP.set(c.x-sin(a)*c.cd*back,lerp(camP.y,c.y+H,min(1,dt*9)),c.z-cos(a)*c.cd*back);if(abs(camP.y-c.y-H)>3)camP.y=c.y+H;camL.set(c.x+sin(a)*5*back,c.y+.85,c.z+cos(a)*5*back);fov=58+k*k*19+(c.boosting?6:0)}
 cam.fov+=(fov-cam.fov)*min(1,dt*5||1);shake=max(0,shake-dt*2.4);cam.position.copy(camP);if(!reduce){const q=shake*.16+k**3*.012+(c.boosting?.012:0);cam.position.x+=(Math.random()-.5)*q;cam.position.y+=(Math.random()-.5)*q}cam.lookAt(camL);cam.updateProjectionMatrix()}
function view(){const W=innerWidth,H=innerHeight;if(state==='menu'){const wide=W>820||W>H;cam.setViewOffset(W,H,wide?(W>920?186:150):0,wide?H*.02:H*.2,W,H);cam.fov=wide?40:50}else cam.clearViewOffset();cam.updateProjectionMatrix()}
let menuA=.75,drag=null;
function menuCam(dt){if(!drag&&!reduce)menuA+=dt*.09;const g=garageCar.G,h=g.rotation.y,r=innerWidth>820||innerWidth>innerHeight?7.4:8.2;cam.position.set(g.position.x+sin(h+menuA)*r,g.position.y+1.35,g.position.z+cos(h+menuA)*r);cam.lookAt(g.position.x,g.position.y+.62,g.position.z)}
function sunAt(x,y,z){const s=world.sun,g=140/s.shadow.mapSize.x;x=round(x/g)*g;z=round(z/g)*g;s.target.position.set(x,y,z);s.position.copy(s.target.position).addScaledVector(world.sunDir,420);s.target.updateMatrixWorld();s.updateMatrixWorld()}
function render(dt){const c=me,C=world.C;const f=state==='menu'?garageCar.G.position:V.set(me.x+sin(me.h)*28,me.y,me.z+cos(me.h)*28);sunAt(f.x,f.y,f.z);world.sky.position.copy(cam.position);world.sky.material.uniforms.time.value+=dt;
 if(C.lit>.6&&c&&state!=='menu'){beam.intensity=C.star?260:110;beam.position.set(c.x+sin(c.h)*2,c.y+.75,c.z+cos(c.h)*2);beam.target.position.set(c.x+sin(c.h)*28,c.y-.4,c.z+cos(c.h)*28);beam.target.updateMatrixWorld()}else beam.intensity=0;
 rainM.uniforms.t.value+=dt;rainM.uniforms.c.value.copy(cam.position);if(c)rainM.uniforms.v.value.set(c.vx,0,c.vz);rain.visible=C.wet===1&&!(c&&state!=='menu'&&world.T.inTun(c.idx));pm.uniforms.h.value=canvas.height*.9;
 if(composer){bloom.strength=C.star?.5:C.lit>.6?.32:.14;grade.uniforms.blur.value=c&&state==='race'&&!reduce?clamp(hypot(c.vx,c.vz)/c.S.top-.45,0,.75)*(c.boosting?2.1:1):0;composer.render(dt)}else renderer.render(scene,cam)}

/* ---------- head-up display ---------- */
const mc=$('map').getContext('2d'),sc=$('speed').getContext('2d');let mapT,mapBase,toastT=0;
function toast(a,b,t){const m=$('msg');m.textContent=a;if(b){const s=document.createElement('small');s.textContent=b;m.append(s)}toastT=t}
function drawMapBase(){const T=world.T;let a=1e9,b=-1e9,c=1e9,d=-1e9;for(let i=0;i<T.N;i++){a=min(a,-T.x[i]);b=max(b,-T.x[i]);c=min(c,-T.z[i]);d=max(d,-T.z[i])}const s=300/max(b-a,d-c);mapT=(x,z)=>[170+(-x-(a+b)/2)*s,170+(-z-(c+d)/2)*s];
 mapBase=mk(340,340,g=>{g.lineJoin='round';for(const[w,k]of[[16,'rgba(0,0,0,.55)'],[8,'#fff']]){g.lineWidth=w;g.strokeStyle=k;g.beginPath();for(let i=0;i<T.N;i+=3)g[i?'lineTo':'moveTo'](...mapT(T.x[i],T.z[i]));g.closePath();g.stroke()}const[x,y]=mapT(T.x[0],T.z[0]);g.fillStyle='#e5202b';g.fillRect(x-11,y-3,22,6)})}
function hud(dt){const T=world.T,r=rank(),p=r.indexOf(me),sp=hypot(me.vx,me.vz);$('pn').textContent=p+1;const L=clamp(me.laps.length+1,1,opt.laps);$('lap').textContent=`of ${cars.length}, lap ${L} of ${opt.laps}`;
 const o=p?r[p-1]:r[1],g=abs(o.prog-me.prog)*T.ds/max(12,sp);$('gap').textContent=state==='race'?`${p?'Behind':'Ahead of'} ${o.name} ${g.toFixed(1)}s`:'';
 const cur=me.done!=null?me.laps.at(-1).t:raceT-me.lapStart;$('tl').textContent=fmt(cur);const best=me.laps.length?min(...me.laps.map(l=>l.t)):null,rec=(store.cache||(store.cache=store.get('rec',{})))[opt.city];$('tb').textContent=`Last ${me.laps.length?fmt(me.laps.at(-1).t):'--'}   Best ${fmt(best)}`;$('tr').textContent=rec?.lap?`Record ${fmt(rec.lap)}`:'';
 $('sc').textContent=num(me.pts+me.driftPts);$('drift').textContent=me.dr>40?`Drift +${num(me.dr)}`:'';
 $('order').innerHTML=r.map((c,i)=>`<div class="${c===me?'me':''}"><span>${i+1}</span><i style="background:${c.S.color}"></i><span>${c.name}</span></div>`).join('');
 mc.clearRect(0,0,340,340);mc.drawImage(mapBase,0,0);for(const c of[...cars].sort((a,b)=>(a===me)-(b===me))){const[x,y]=mapT(c.x,c.z);mc.beginPath();mc.arc(x,y,c===me?13:9,0,7);mc.fillStyle=c===me?'#e5202b':c.S.color;mc.fill();mc.lineWidth=3;mc.strokeStyle=c===me?'#fff':'#111';mc.stroke()}
 const c=sc,k=clamp(me.rpm/me.S.red,0,1),A=PI*.8,Z=PI*1.5;c.clearRect(0,0,480,400);c.lineCap='butt';const arc=(r,a,b,w,s)=>{c.beginPath();c.arc(270,220,r,A+Z*a,A+Z*b);c.lineWidth=w;c.strokeStyle=s;c.stroke()};arc(160,0,1,34,'rgba(10,9,11,.55)');arc(160,.86,1,34,'rgba(229,32,43,.5)');arc(160,0,k,34,k>.9?'#ff3340':'#fff');for(let i=0;i<=me.S.red/1000;i++){const a=A+Z*i*1000/me.S.red;c.beginPath();c.moveTo(270+cos(a)*140,220+sin(a)*140);c.lineTo(270+cos(a)*124,220+sin(a)*124);c.lineWidth=4;c.strokeStyle='#fff';c.stroke()}
 arc(188,.0,1,10,'rgba(10,9,11,.55)');arc(188,0,me.nit,10,me.boosting?'#fff':'#5fb4ff');c.fillStyle='#fff';c.shadowColor='rgba(0,0,0,.8)';c.shadowBlur=8;c.textAlign='center';c.font=`800 104px ${FONT}`;c.fillText(round(sp*3.6),270,248);c.font=`600 28px ${FONT}`;c.fillText('km/h',270,284);c.font=`800 56px ${FONT}`;c.fillText(me.vl<-.5?'R':state==='grid'?'N':me.gear,270,150);c.font=`600 24px ${FONT}`;c.fillStyle='#bfe0ff';c.fillText('Nitro',270,362);c.shadowBlur=0;
 if(toastT>0){toastT-=dt;if(toastT<=0)$('msg').textContent=''}if(wrong>1)toast('Wrong way','Press R to reset',.3)}

/* ---------- menu ---------- */
function press(el,list,cur,label,pick){el.innerHTML='';list.forEach(v=>{const b=document.createElement('button');label(b,v);b.setAttribute('aria-pressed',v===cur());b.onclick=()=>{Snd.init();pick(v);[...el.children].forEach((q,i)=>q.setAttribute('aria-pressed',list[i]===cur()));store.set('opt',opt)};el.append(b)})}
function garage(){clearCars();Snd.clear();Snd.hush();state='menu';store.cache=null;$('hud').hidden=$('result').hidden=$('pause').hidden=true;$('menu').hidden=false;loadWorld();showCar();view()}
function showCar(){if(garageCar){scene.remove(garageCar.G);free(garageCar.G)}garageCar=buildCar(CARS[opt.car],7);scene.add(garageCar.G);const T=world.T,i=T.I(-9);T.at(i,0,V);garageCar.G.position.copy(V);garageCar.G.rotation.y=atan2(T.tx[i],T.tz[i]);garageCar.wheels.forEach(w=>w.front&&(w.p.rotation.y=.32));world.lights.forEach(l=>l.material.color.set('#2a0a0c'));envi();
 const S=CARS[opt.car];$('cn').textContent=S.brand+' '+S.model;$('cd').textContent=S.from;const b=$('badge').getContext('2d');b.clearRect(0,0,128,128);badge(b,S.brand,128);
 $('stats').innerHTML=[['Top speed',(S.top-85)/20,round(S.top*3.6)+' km/h'],['Acceleration',(S.acc-10)/3.6],['Grip',(S.grip-20)/7.4],['Nitro',S.nitro]].map(([n,v])=>`<span>${n}</span><i><b style="width:${round(clamp(v,.08,1)*100)}%"></b></i>`).join('')}
function thumb(c,city){const g=c.getContext('2d');c.width=124;c.height=92;const T=buildTrack(city);let a=1e9,b=-1e9,d=1e9,e=-1e9;for(let i=0;i<T.N;i++){a=min(a,-T.x[i]);b=max(b,-T.x[i]);d=min(d,-T.z[i]);e=max(e,-T.z[i])}const s=min(112/(b-a),80/(e-d));g.lineWidth=6;g.lineJoin='round';g.strokeStyle='#e5202b';g.beginPath();for(let i=0;i<T.N;i+=5)g[i?'lineTo':'moveTo'](62+(-T.x[i]-(a+b)/2)*s,46+(-T.z[i]-(d+e)/2)*s);g.closePath();g.stroke();return T.len}
function menu(){
 press($('cars'),CARS.map((_,i)=>i),()=>opt.car,(b,i)=>{const c=document.createElement('canvas');c.width=c.height=68;badge(c.getContext('2d'),CARS[i].brand,68);b.append(c);b.setAttribute('aria-label',CARS[i].brand+' '+CARS[i].model);b.title=CARS[i].brand},i=>{opt.car=i;showCar();Snd.rev(CARS[i])});
 const go=()=>busy('Building the city',()=>{loadWorld();showCar();view()});
 press($('cities'),CITIES.map(c=>c.id),()=>opt.city,(b,id)=>{const c=CITIES.find(q=>q.id===id),k=document.createElement('canvas'),n=document.createElement('b'),s=document.createElement('span');const l=thumb(k,c);n.textContent=c.name;s.textContent=`${(l/1000).toFixed(1)} km. ${c.note}`;b.append(k,n,s)},v=>{opt.city=v;go()});
 press($('cond'),Object.keys(CONDS),()=>opt.cond,(b,v)=>b.textContent=CONDS[v].name,v=>{opt.cond=v;go()});
 press($('laps'),[1,2,3,5],()=>opt.laps,(b,v)=>b.textContent=v,v=>opt.laps=v);
 press($('level'),Object.keys(LEVEL),()=>opt.level,(b,v)=>b.textContent=v,v=>opt.level=v);
 gfxMenu()}
const gfxMenu=()=>press($('gfx'),Object.keys(GFX),()=>opt.gfx,(b,v)=>b.textContent=v,v=>{opt.gfx=v;autoQ=false;store.set('gfxset',1);setGfx()});let autoQ=!store.get('gfxset',0);
const start=()=>{Snd.init();busy('Rolling to the grid',()=>{loadWorld();setupRace();view()})};
function pause(on){if(on&&(state==='race'||state==='grid')){pause.was=state;state='pause';$('pause').hidden=false;Snd.ctx?.suspend();$('resume').focus()}else if(!on&&state==='pause'){state=pause.was;$('pause').hidden=true;Snd.ctx?.resume()}}
$('go').onclick=start;$('again').onclick=$('restart').onclick=()=>{Snd.ctx?.resume();start()};$('garage').onclick=$('quit').onclick=()=>{Snd.ctx?.resume();garage()};$('resume').onclick=()=>pause(false);$('pausebtn').onclick=()=>pause(true);$('vol').oninput=e=>{Snd.vol=+e.target.value;Snd.setVol()};
const KEY={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',Space:'hand',ShiftLeft:'nitro',ShiftRight:'nitro',KeyB:'back'};
const nit=()=>{if(me&&!me.ai&&me.nit>.05&&state==='race')Snd.whoosh()};
addEventListener('keydown',e=>{const k=KEY[e.code],racing=state==='race'||state==='grid'||state==='end';if(k&&racing){e.preventDefault();if(!e.repeat){key[k]=1;if(k==='nitro')nit()}}if(e.repeat)return;if(e.code==='KeyC'&&racing)camMode=(camMode+1)%3;if(e.code==='KeyR'&&state==='race')key.reset=1;if(e.code==='KeyP'||e.code==='Escape')pause(state!=='pause');if(e.code==='KeyM'){Snd.mute=!Snd.mute;Snd.setVol()}});
addEventListener('keyup',e=>{const k=KEY[e.code];if(k)key[k]=0});addEventListener('blur',()=>{for(const k in key)key[k]=0;pause(true)});document.addEventListener('visibilitychange',()=>document.hidden&&pause(true));
if(matchMedia('(pointer:coarse)').matches)document.body.classList.add('touch');
document.querySelectorAll('#touch button').forEach(b=>{const k=b.dataset.k,s=v=>e=>{e.preventDefault();key[k]=v;b.classList.toggle('on',!!v);if(v&&k==='nitro')nit()};b.onpointerdown=e=>{b.setPointerCapture?.(e.pointerId);s(1)(e)};b.onpointerup=b.onpointercancel=b.onlostpointercapture=s(0);b.oncontextmenu=e=>e.preventDefault()});
$('menu').style.pointerEvents='none';canvas.onpointerdown=e=>{if(state==='menu'){drag=e.clientX;canvas.setPointerCapture(e.pointerId)}};canvas.onpointermove=e=>{if(drag!=null&&state==='menu'){menuA-=(e.clientX-drag)*.008;drag=e.clientX}};canvas.onpointerup=canvas.onpointercancel=()=>drag=null;
addEventListener('resize',()=>{if(world)setGfx()});

/* ---------- loop ---------- */
let last=0,acc=0;
function frame(now){requestAnimationFrame(frame);if(window.apexHold||!world)return;const dt=min(.05,(now-last)/1000||0);last=now;tick(dt);
 // lower the graphics by itself if the first race runs slowly
 if(autoQ&&state==='race'){frames++;if(dt>.03)slowFrames++;if(frames>=150){if(slowFrames>90&&opt.gfx!=='Low'){opt.gfx=opt.gfx==='High'?'Medium':'Low';setGfx();gfxMenu();store.set('opt',opt)}else if(slowFrames<20)autoQ=false;frames=slowFrames=0}}}
function tick(dt){if(state==='menu'){clock+=dt;menuCam(dt)}else if(state!=='pause'){acc+=dt;while(acc>=1/120){step(1/120);acc-=1/120}drawCars(dt);stepParts(dt);moveCam(dt);hud(dt);
  if(world.crowd&&(me.prog%world.T.N+world.T.N)%world.T.N<90||me.prog<60){const l=world.crowdList,o=world.crowd;for(let q=0;q<60;q++){const i=floor(Math.random()*l.length),a=l[i];W2.set(a[0],a[1]+Math.random()*.22,a[2]);o.instanceMatrix.array[i*16+13]=W2.y}o.instanceMatrix.needsUpdate=true}
  const i=me.idx,n=world.T.N,near=max(0,1-min(abs(i-22),n-i+22)/70);Snd.update(me,camP,{x:-cos(me.h),z:sin(me.h)},world.T.inTun(i),world.C.wet===1,near,camMode===2)}
 render(dt)}
window.apex={Snd,quiet(dt){acc+=dt;while(acc>=1/120){step(1/120);acc-=1/120}drawCars(dt);stepParts(dt);moveCam(dt)},opt,tick,step,start,garage,get s(){return{state,raceT,cars,me,world}},renderer,cam,scene,render,key,setupRace,loadWorld};
const boot=()=>{document.querySelector('#bar i').style.width='60%';$('loadmsg').textContent='Building the city';setTimeout(()=>{menu();garage();document.querySelector('#bar i').style.width='100%';$('load').hidden=true;requestAnimationFrame(frame)},40)};
Promise.race([document.fonts?.load(`800 40px Saira`)??0,new Promise(r=>setTimeout(r,2500))]).then(boot,boot);
}
</script></body></html>
