
/* ---------- textures ---------- */
function asphalt(){return mk(1024,1024,(c,w,h)=>{
 c.fillStyle='#6f6f72';c.fillRect(0,0,w,h);const d=c.getImageData(0,0,w,h),a=d.data,r=rng(5);
 for(let i=0;i<a.length;i+=4){const n=(r()-.5)*34;a[i]+=n;a[i+1]+=n;a[i+2]+=n}c.putImageData(d,0,0);
 for(let i=0;i<26;i++){c.fillStyle=`rgba(${r()<.5?'30,30,33':'95,95,98'},${.08+r()*.12})`;c.fillRect(r()*w,r()*h,60+r()*180,80+r()*260)}
 const g=c.createLinearGradient(0,0,w,0);[[0,0],[.18,.0],[.3,.26],[.38,.06],[.5,.0],[.62,.06],[.7,.26],[.82,0],[1,0]].forEach(([p,q])=>g.addColorStop(p,`rgba(18,18,20,${q})`));c.fillStyle=g;c.fillRect(0,0,w,h);
 c.strokeStyle='rgba(30,30,32,.3)';c.lineWidth=2;for(let i=0;i<5;i++){let x=r()*w,y=r()*h;c.beginPath();c.moveTo(x,y);for(let k=0;k<9;k++)c.lineTo(x+=(r()-.5)*70,y+=r()*50);c.stroke()}
 c.fillStyle='#e9e9e4';c.fillRect(34,0,12,h);c.fillRect(w-46,0,12,h);
 for(let y=0;y<h;y+=512){c.fillRect(w/3-6,y,11,250);c.fillRect(2*w/3-6,y,11,250)}
})}
function puddles(){return mk(512,512,(c,w,h)=>{const r=rng(8);c.fillStyle='#00b400';c.fillRect(0,0,w,h);for(let i=0;i<70;i++){const x=r()*w,y=r()*h,q=20+r()*70;for(const X of[x-w,x,x+w])for(const Y of[y-h,y,y+h]){const g=c.createRadialGradient(X,Y,0,X,Y,q);g.addColorStop(0,'rgba(0,18,0,.8)');g.addColorStop(1,'rgba(0,18,0,0)');c.fillStyle=g;c.fillRect(X-q,Y-q,2*q,2*q)}}})}
// facade: colour, night light and gloss maps, 8 bays by 8 floors
function facade(style,seed){
 const r=rng(seed),S=512,q=S/8,wall=['#8b98a0','#d9d5cc','#e6ded2','#cfd3d4'][style],glass=['#7d9fb4','#6b7f92','#5c6e7e','#7893a6'][style];
 const col=document.createElement('canvas'),em=document.createElement('canvas'),orm=document.createElement('canvas');for(const c of[col,em,orm])c.width=c.height=S;
 const a=col.getContext('2d'),b=em.getContext('2d'),o=orm.getContext('2d');a.fillStyle=wall;a.fillRect(0,0,S,S);b.fillStyle='#000';b.fillRect(0,0,S,S);o.fillStyle='rgb(0,215,0)';o.fillRect(0,0,S,S);
 const win=(x,y,w,h,p)=>{const v=(r()-.5)*.2;a.fillStyle=glass;a.fillRect(x,y,w,h);a.fillStyle=v>0?`rgba(255,255,255,${v})`:`rgba(0,0,0,${-v})`;a.fillRect(x,y,w,h);o.fillStyle='rgb(0,24,235)';o.fillRect(x,y,w,h);
  if(r()<p){const t=r();b.fillStyle=t<.6?`rgba(255,${190+r()*40|0},${120+r()*50|0},${.35+r()*.65})`:`rgba(${200+r()*40|0},225,255,${.3+r()*.6})`;b.fillRect(x,y,w,h);b.fillStyle='rgba(0,0,0,.35)';b.fillRect(x,y+h*.6,w,h*.4)}};
 for(let i=0;i<8;i++)for(let j=0;j<8;j++){const x=i*q,y=j*q;
  if(style===0){win(x+2,y+2,q/2-3,q-10,.34);win(x+q/2+1,y+2,q/2-3,q-10,.34);a.fillStyle='rgba(30,40,48,.55)';a.fillRect(x,y+q-8,q,8)}
  if(style===1){win(x+10,y+12,q-20,q-26,.42);a.fillStyle='rgba(0,0,0,.18)';a.fillRect(x+10,y+12,q-20,5);a.fillStyle='rgba(255,255,255,.3)';a.fillRect(x+6,y+q-13,q-12,4)}
  if(style===2){a.fillStyle='rgba(60,30,20,.12)';for(let k=0;k<8;k++)a.fillRect(x,y+k*8,q,1);win(x+12,y+12,16,32,.4);win(x+36,y+12,16,32,.4);a.fillStyle='rgba(255,255,255,.4)';a.fillRect(x+9,y+45,22,4);a.fillRect(x+33,y+45,22,4)}
  if(style===3){win(x,y+16,q-2,q-30,.4);a.fillStyle='rgba(0,0,0,.2)';a.fillRect(x,y+16,q,4)}}
 return{map:tex(col),em:tex(em),orm:tex(orm,false)}}
function shopfront(names,seed){const r=rng(seed),cs=['#b3202a','#1c5c9c','#1f6b46','#d98a14','#5a2f86','#222','#c2487c','#e7e2d6'];
 const paint=(em)=>mk(2048,256,(c,w,h)=>{const q=rng(seed);c.fillStyle=em?'#000':'#6d6a66';c.fillRect(0,0,w,h);for(let i=0;i<8;i++){const x=i*256,k=cs[floor(q()*8)];
  c.fillStyle=k;c.globalAlpha=em?.55:1;c.fillRect(x+6,14,244,62);c.globalAlpha=1;c.fillStyle=k==='#e7e2d6'?'#222':'#fff';c.font=`700 38px ${FONT}`;c.textAlign='center';c.textBaseline='middle';c.fillText(names[i%names.length],x+128,46,220);
  const g=c.createLinearGradient(0,88,0,256);em?(g.addColorStop(0,'#ffe2ad'),g.addColorStop(1,'#8a6438')):(g.addColorStop(0,'#3c4750'),g.addColorStop(1,'#1e262c'));c.fillStyle=g;c.fillRect(x+10,88,150,152);c.fillRect(x+172,88,70,168);
  c.fillStyle=em?'rgba(20,14,10,.75)':'rgba(0,0,0,.4)';for(let m=1;m<3;m++)c.fillRect(x+10+m*50-2,88,4,152);for(let m=0;m<3;m++){const h1=34+q()*26;c.beginPath();c.ellipse(x+35+m*50,240,17,h1,0,PI,0);c.fill()}c.fillRect(x+205,88,3,168)}});
 return{map:tex(paint(0)),em:tex(paint(1))}}
const SPONSORS=[['CORVANI','#e87400','#17120c'],['VOLTA ENERGY','#e5202b','#fff'],['HALLGREN','#1470c8','#fff'],['NIMBUS TYRES','#f2f2ee','#1a1a1c'],['MARCHESI','#c40d18','#ffe48a'],['ORBIT FUEL','#143a2a','#fff'],['KAZEHARA','#1a1430','#ff5b64'],['APEX CITY','#fff','#e5202b']];
const boards=()=>mk(4096,128,(c,w,h)=>{SPONSORS.forEach(([t,b,f],i)=>{const x=i*512;c.fillStyle=b;c.fillRect(x,0,512,h);c.fillStyle=f;c.font=`800 italic 72px ${FONT}`;c.textAlign='center';c.textBaseline='middle';c.fillText(t,x+256,66,470);c.fillStyle='rgba(0,0,0,.5)';c.fillRect(x,0,4,h)})});
const glow=mk(128,128,(c)=>{const g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.35,'rgba(255,255,255,.42)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,128,128)});

/* ---------- mesh collector for buildings ---------- */
class Geo{constructor(){this.p=[];this.n=[];this.u=[];this.c=[]}
 quad(a,b,c,d,ua,ub,uc,ud,col){const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=d[0]-a[0],vy=d[1]-a[1],vz=d[2]-a[2];let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const l=hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
  for(const[p,t]of[[a,ua],[b,ub],[c,uc],[a,ua],[c,uc],[d,ud]]){this.p.push(...p);this.n.push(nx,ny,nz);this.u.push(...t);this.c.push(col.r,col.g,col.b)}}
 // wall of a prism between two rings of [x,z]; rings run so that walls face outward
 wall(A,B,y0,y1,tw,th,col){let u=0;const n=A.length;for(let i=0;i<n;i++){const a=A[i],b=A[(i+1)%n],c=B[(i+1)%n],d=B[i],l=hypot(b[0]-a[0],b[1]-a[1]),u1=u+l/tw;this.quad([a[0],y0,a[1]],[b[0],y0,b[1]],[c[0],y1,c[1]],[d[0],y1,d[1]],[u,y0/th],[u1,y0/th],[u1,y1/th],[u,y1/th],col);u=u1}}
 cap(A,y,col){const n=A.length,cx=A.reduce((s,p)=>s+p[0],0)/n,cz=A.reduce((s,p)=>s+p[1],0)/n;for(let i=0;i<n;i++){const a=A[i],b=A[(i+1)%n];for(const[q,w]of[[a,[0,0]],[b,[1,0]],[[cx,cz],[.5,1]]]){this.p.push(q[0],y,q[1]);this.n.push(0,1,0);this.u.push(...w);this.c.push(col.r,col.g,col.b)}}}
 mesh(m){const g=new THREE.BufferGeometry();for(const[k,a,s]of[['position',this.p,3],['normal',this.n,3],['uv',this.u,2],['color',this.c,3]])g.setAttribute(k,new THREE.Float32BufferAttribute(a,s));const o=new THREE.Mesh(g,m);o.castShadow=o.receiveShadow=true;return o}}
// ring order: decreasing angle so walls face out with y up
const ring=(x,z,r,n,rot=0,sz=1)=>Array.from({length:n},(_,i)=>{const a=rot-i*2*PI/n;return[x+cos(a)*r,z+sin(a)*r*sz]});
const rect=(x,z,w,d,h)=>[[w,d],[w,-d],[-w,-d],[-w,d]].map(([a,b])=>{a/=2;b/=2;return[x+a*cos(h)+b*sin(h),z-a*sin(h)+b*cos(h)]});

/* ---------- sky ---------- */
function skyMat(C){return new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{top:{value:new THREE.Color(C.top)},hor:{value:new THREE.Color(C.hor)},sun:{value:new THREE.Color(C.sun)},dir:{value:new THREE.Vector3(...C.dir).normalize()},star:{value:C.star},cloud:{value:C.cloud},time:{value:0},hard:{value:C.wet===1?0:1}},
 vertexShader:`varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 d;uniform vec3 top,hor,sun,dir;uniform float star,cloud,time,hard;
 float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
 float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
 float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+7.1;a*=.5;}return s;}
 void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(hor,top,pow(y,.48));float s=max(dot(v,dir),0.);
  c+=sun*(pow(s,8.)*.13+pow(s,70.)*.3)*hard;c+=sun*smoothstep(.9993,.9997,s)*(star>0.?3.:14.)*hard;
  if(v.y>.01){vec2 q=v.xz/(v.y+.12)*1.4+time*.004;float k=smoothstep(.75-cloud*.4,1.05-cloud*.25,fb(q)+.12);vec3 cc=mix(hor*1.05,vec3(1.)*dot(hor,vec3(.33)),.35)+sun*pow(s,4.)*.35*hard;c=mix(c,cc,k*smoothstep(.01,.2,v.y)*.8);
   if(star>0.){vec2 g=v.xz/(v.y+.3)*90.;float r=h(floor(g));c+=vec3(step(.986,r)*smoothstep(.35,.0,length(fract(g)-.5))*1.4)*(1.-k)*y;}}
  gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`})}

/* ---------- city ---------- */
function buildWorld(city,condId,renderer){
 const C=CONDS[condId],T=buildTrack(city),G=new THREE.Group(),R=rng(city.seed),white=new THREE.Color('#fff'),col=s=>new THREE.Color(s);
 const std=o=>new THREE.MeshStandardMaterial(o),add=(g,m,cast,recv=true)=>{const o=new THREE.Mesh(g,m);o.castShadow=!!cast;o.receiveShadow=recv;G.add(o);return o};
 const night=C.lit>.5,D=THREE.DoubleSide,scene={T,G,C,city,anim:[]};
 // sky, light and reflections
 const sky=new THREE.Mesh(new THREE.SphereGeometry(2200,32,20),skyMat(C));sky.frustumCulled=false;G.add(sky);scene.sky=sky;
 const es=new THREE.Scene(),e1=new THREE.Mesh(new THREE.SphereGeometry(90,32,20),skyMat(C));es.add(e1);
 {const gm=new THREE.MeshBasicMaterial({color:col(city.ground).multiplyScalar(night?.08:.5)}),gd=new THREE.Mesh(new THREE.CircleGeometry(88,24),gm);gd.rotation.x=-PI/2;gd.position.y=-2;es.add(gd);
  for(let i=0;i<46;i++){const a=i/46*2*PI,h=5+R()*26,b=new THREE.Mesh(new THREE.BoxGeometry(7,h,4),new THREE.MeshBasicMaterial({color:col(C.hor).multiplyScalar(night?.12:.42)}));b.position.set(cos(a)*60,h/2-3,sin(a)*60);b.lookAt(0,b.position.y,0);es.add(b);
   if(night&&i%2){const l=new THREE.Mesh(new THREE.PlaneGeometry(4,h*.5),new THREE.MeshBasicMaterial({color:col(['#ffc27a','#ffe2b8','#ff6a70','#8fc4ff'][i%4]).multiplyScalar(2.2*C.lit)}));l.position.set(cos(a)*56,h*.4-2,sin(a)*56);l.lookAt(0,l.position.y,0);es.add(l)}}}
 const pm=new THREE.PMREMGenerator(renderer);scene.env=pm.fromScene(es,.015,.1,200);pm.dispose();
 const sun=new THREE.DirectionalLight(C.sun,C.si);sun.castShadow=true;sun.shadow.bias=-.0004;sun.shadow.normalBias=.06;sun.shadow.camera.near=10;sun.shadow.camera.far=900;G.add(sun,sun.target);scene.sun=sun;scene.sunDir=new THREE.Vector3(...C.dir).normalize();
 G.add(new THREE.HemisphereLight(col(C.hor).lerp(white,C.star?.1:.55),C.gr,C.hemi));
 // ground
 {const g=new THREE.PlaneGeometry(5000,5000);g.rotateX(-PI/2);const c=mk(256,256,(x,w)=>{x.fillStyle=city.ground;x.fillRect(0,0,w,w);const r=rng(3);for(let i=0;i<5000;i++){x.fillStyle=r()<.5?'rgba(0,0,0,.07)':'rgba(255,255,255,.06)';x.fillRect(r()*w,r()*w,3,3)}});const t=tex(c);t.repeat.set(300,300);add(g,std({map:t,roughness:.95})).position.y=-.12}
 // road
 const at=tex(asphalt()),wet=C.wet;at.repeat.set(1,1);const rough=tex(puddles(),false);rough.repeat.set(1,.6);
 add(ribbon(T,HW,0,-HW,0,24),std({map:at,roughness:wet?(wet===1?.42:.85):.92,roughnessMap:wet?rough:null,metalness:0,color:wet===1?'#8d9096':'#fff',envMapIntensity:wet===1?1.6:1,bumpMap:wet?null:at,bumpScale:.6}));
 const kerb=tex(mk(64,128,(c)=>{c.fillStyle='#d31e27';c.fillRect(0,0,64,64);c.fillStyle='#f3f1ec';c.fillRect(0,64,64,64)}));
 const curvy=i=>abs(T.k[i])>.006;for(const s of[1,-1])add(ribbon(T,s>0?HW:-HW+1.3,.04,s>0?HW-1.3:-HW,.04,4,0,T.N,curvy),std({map:kerb,roughness:wet?.35:.7}));
 const conc=tex(mk(256,256,(c,w)=>{c.fillStyle='#b4b0a8';c.fillRect(0,0,w,w);const r=rng(6);for(let i=0;i<7000;i++){c.fillStyle=`rgba(${r()<.5?0:255},${r()<.5?0:255},${r()<.5?0:255},.05)`;c.fillRect(r()*w,r()*w,2,2)}c.strokeStyle='rgba(0,0,0,.22)';for(let i=0;i<=256;i+=64){c.strokeRect(i,0,64,256);c.strokeRect(0,i,256,64)}}));
 const pave=std({map:conc,roughness:wet===1?.4:.9,side:D});
 const flat=()=>.06;for(const s of[1,-1])add(ribbon(T,s>0?HW+9:-HW-1.2,flat,s>0?HW+1.2:-HW-9,flat,8),pave);
 add(ribbon(T,HW+1.7,-.03,HW,-.03,8),pave);add(ribbon(T,-HW,-.03,-HW-1.7,-.03,8),pave);
 // barriers with sponsor boards, and the flyover sides
 const bt=tex(boards());bt.rotation=PI/2;const bw=HW+1.35;
 const bmat=()=>std({map:bt,roughness:.5,side:D,emissive:'#fff',emissiveMap:bt,emissiveIntensity:night?.22:0}),bm=bmat();
 for(const s of[1,-1]){const g=ribbon(T,s*bw,.12,s*bw,1.05,48);const u=g.attributes.uv;for(let i=0;i<u.count;i++){const a=u.getX(i),v=u.getY(i);u.setXY(i,a,-s*v)}
  g.computeVertexNormals();add(g,bm,true);add(ribbon(T,s*(bw+.02)+.2,1.05,s*(bw+.02)-.2,1.05,8),pave);
  add(ribbon(T,s*(bw+.25),1.05,s*(bw+.35),()=>-.2,8),pave,true)}
 // boards' texture is laid along the track: swap axes in the uv instead of rotating the image
 bt.rotation=0;G.children.forEach(o=>{if(o.material===bm){const u=o.geometry.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,-u.getY(i),u.getX(i))}});
 // catch fence
 {const ft=tex(mk(128,128,(c)=>{c.strokeStyle='rgba(190,196,202,.55)';c.lineWidth=1.3;for(let i=-128;i<=256;i+=16){c.beginPath();c.moveTo(i,0);c.lineTo(i+128,128);c.moveTo(i+128,0);c.lineTo(i,128);c.stroke()}}));
  const fm=std({map:ft,transparent:true,side:D,depthWrite:false,roughness:.5,metalness:.4});for(const s of[1,-1]){const g=ribbon(T,s*(bw+.15),1.05,s*(bw+.15),3.1,2,0,T.N,i=>!T.inTun(i));add(g,fm,false,false)}}
 // tunnel
 {const[a,b]=T.tun,w=HW+1.7,m=std({map:conc,roughness:.75,side:D,color:'#d9d6cf'}),o=std({map:conc,roughness:.9,side:D,color:'#8f8b84'});
  for(const[x0,y0,x1,y1]of[[w,1,w,5.2],[w,5.2,w-3,7],[w-3,7,-w+3,7],[-w+3,7,-w,5.2],[-w,5.2,-w,1]])add(ribbon(T,x0,y0,x1,y1,8,a,b),m,true);
  for(const[x0,y0,x1,y1]of[[w+2,-.2,w+2,8.4],[w+2,8.4,-w-2,8.4],[-w-2,8.4,-w-2,-.2]])add(ribbon(T,x0,y0,x1,y1,8,a,b),o,true);
  const lm=new THREE.MeshBasicMaterial({color:col('#ffd9a0').multiplyScalar(3.2),side:D});for(const s of[1,-1])add(ribbon(T,s*5+.35,6.9,s*5-.35,6.9,8,a,b,i=>i%6<4),lm,false,false);
  const st=new THREE.MeshBasicMaterial({color:col('#e5202b').multiplyScalar(1.6),side:D});for(const s of[1,-1])add(ribbon(T,s*(w-.04),2.2,s*(w-.04),2.4,8,a,b),st,false,false);
  const V=new THREE.Vector3();for(const i of[a,b]){const f=new THREE.Group();for(const[x,y,sx,sy]of[[w+1,4.1,2.2,8.6],[-w-1,4.1,2.2,8.6],[0,7.8,2*w+4,1.7]]){const q=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,1.2),o);q.position.set(x,y,0);q.castShadow=true;f.add(q)}T.at(i,0,V);f.position.copy(V);f.rotation.y=atan2(T.tx[i],T.tz[i]);G.add(f)}}
 // buildings
 const F=[0,1,2,3].map(()=>new Geo),shops=new Geo,roofs=new Geo,metal=new Geo,lamp=new Geo,placed=[],roofc=col('#8b8984');
 const lit=[0,1,2,3].map(s=>facade(s,city.seed+s));
 const free=(x,z,r)=>placed.every(p=>hypot(p[0]-x,p[1]-z)>p[2]+r);
 const TW=26,TH=28;
 function tower(x,z,w,d,h,rot,style,tint){
  const g=F[style],a=rect(x,z,w,d,rot),k=R();shops.wall(a,a,0,5.2,42,5.2,white);
  if(k<.42||h<26){g.wall(a,a,5.2,h,TW,TH,tint);roofs.cap(a,h,roofc);roofs.wall(rect(x,z,w*.4,d*.4,rot),rect(x,z,w*.4,d*.4,rot),h,h+3.5,9,9,roofc);roofs.cap(rect(x,z,w*.4,d*.4,rot),h+3.5,roofc)}
  else if(k<.75){const h1=h*(.45+R()*.2),b=rect(x,z,w*.72,d*.72,rot);g.wall(a,a,5.2,h1,TW,TH,tint);roofs.cap(a,h1,roofc);g.wall(b,b,h1,h,TW,TH,tint);roofs.cap(b,h,roofc);if(R()<.5){const m=ring(x,z,.5,6);metal.wall(m,ring(x,z,.12,6),h,h+h*.16,1,1,white)}}
  else if(k<.9){const b=rect(x,z,w*.82,d*.82,rot);g.wall(a,b,5.2,h,TW,TH,tint);roofs.cap(b,h,roofc)}
  else{const c=ring(x,z,min(w,d)*.5,18,rot);g.wall(c,c,5.2,h,TW,TH,tint);roofs.cap(a,5.2,roofc);roofs.cap(c,h,roofc)}}
 LANDMARKS[city.id]({F,roofs,metal,lamp,placed,col,white,TW,TH,roofc,shops});
 const signSpots=[],V=new THREE.Vector3(),stand=i=>i<48||i>T.N-6;
 for(const row of[0,1,2])for(const s of[1,-1]){let i=0;while(i<T.N){
  const w=row?24+R()*18:16+R()*20,d=row?22+R()*16:15+R()*10,off=HW+(row===0?10.5:row===1?46:92)+d/2+(row?R()*8:R()*1.5),dn=w+(row?8+R()*14:1.2+R()*3),st=dn/T.ds,m=floor(i+st/2)%T.N;i+=st;
  if(row===0&&(stand(m)||T.inTun(m)&&R()<.2))continue;
  if(row&&R()<.12)continue;
  T.at(m,s*off,V);const rot=atan2(T.tx[m],T.tz[m])+PI/2,rad=hypot(w,d)/2;
  const pts=[[0,0],...[-.5,0,.5].flatMap(a=>[[a,-.5],[a,.5]])].map(([a,b])=>[V.x+a*w*cos(rot)+b*d*sin(rot),V.z-a*w*sin(rot)+b*d*cos(rot)]);
  if(pts.some(p=>T.dist(p[0],p[1])<HW+9.3)||!free(V.x,V.z,rad*.8))continue;placed.push([V.x,V.z,rad*.8]);
  const h=city.hmin*(row?1:.55)+Math.pow(R(),2.1)*(city.hmax-city.hmin)*(row===0?.55:row===1?1:1.15);
  tower(V.x,V.z,w,d,h,rot,city.styles[floor(R()*4)],col(city.tints[floor(R()*5)]).multiplyScalar(.85+R()*.25));
  if(row===0)signSpots.push([m,s,off-d/2,w,h])}}
 // hazy skyline further out
 {let cx=0,cz=0;for(let i=0;i<T.N;i++){cx+=T.x[i]/T.N;cz+=T.z[i]/T.N}for(let i=0;i<150;i++){const a=R()*2*PI,r=620+R()*560,x=cx+cos(a)*r,z=cz+sin(a)*r;if(T.dist(x,z)<130||!free(x,z,30))continue;placed.push([x,z,24]);tower(x,z,28+R()*22,28+R()*22,city.hmin+Math.pow(R(),1.8)*city.hmax*1.25,R()*3,city.styles[floor(R()*4)],col(city.tints[floor(R()*5)]))}}
 lit.forEach((t,s)=>F[s].p.length&&G.add(F[s].mesh(std({map:t.map,vertexColors:true,emissive:'#fff',emissiveMap:t.em,emissiveIntensity:C.lit*1.1,roughness:1,metalness:1,roughnessMap:t.orm,metalnessMap:t.orm,envMapIntensity:1.1}))));
 const sf=shopfront(city.neon,city.seed);G.add(shops.mesh(std({map:sf.map,emissive:'#fff',emissiveMap:sf.em,emissiveIntensity:C.lit*1.15,roughness:.4})));
 G.add(roofs.mesh(std({vertexColors:true,roughness:.9})),metal.mesh(std({vertexColors:true,roughness:.32,metalness:.75})));
 if(lamp.p.length)G.add(lamp.mesh(new THREE.MeshBasicMaterial({vertexColors:true,color:white.clone().multiplyScalar(.6+C.lit*1.6)})));
 // neon signs: one atlas, hung off the shop row
 {const names=city.neon,cols=['#ff3b52','#ffb02e','#2ec5ff','#ff5fb4','#52e08a','#fff1d6','#b07bff','#ff7a2e'],at=tex(mk(1024,1024,(c)=>{names.forEach((t,i)=>{const x=i*128;c.fillStyle='#151217';c.fillRect(x,0,128,1024);c.strokeStyle=c.fillStyle=cols[i];c.lineWidth=8;c.strokeRect(x+10,10,108,1004);const ch=[...t],q=min(108,960/ch.length);c.font=`800 ${q*.88}px ${FONT}`;c.textAlign='center';c.textBaseline='middle';ch.forEach((k,j)=>c.fillText(k,x+64,512+(j-(ch.length-1)/2)*q,92))})}),true,false);
  const ps=[],us=[];let n=0;for(const[m,s,o,w,h]of signSpots){if(n>=city.neonN)break;for(let q=0;q<(R()<.4?2:1);q++){n++;const H=min(h-6,5+R()*7),y0=6+R()*max(0,min(h-H-6,8)),j=T.I(m+floor((R()-.5)*w/T.ds*.7)),t=floor(R()*8),f=(d,y)=>{T.at(j,s*d,V);return[V.x,y,V.z]};
   const a=f(o,y0),b=f(o-1.7,y0),c=f(o-1.7,y0+H),d=f(o,y0+H),u0=t/8,u1=(t+1)/8,k=s>0;ps.push(...a,...b,...c,...a,...c,...d,...b,...a,...d,...b,...d,...c);
   const L=[[u0,0],[u1,0],[u1,1],[u0,0],[u1,1],[u0,1]],M=[[u0,0],[u1,0],[u1,1],[u0,0],[u1,1],[u0,1]];us.push(...(k?L:L).flat(),...M.flat())}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(ps,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(us,2));g.computeVertexNormals();add(g,new THREE.MeshBasicMaterial({map:at,color:white.clone().multiplyScalar(night?.9+C.lit*.9:.95)}),true,false)}
 // instanced street furniture
 const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),Sc=new THREE.Vector3(1,1,1),Y=new THREE.Vector3(0,1,0);
 const inst=(g,m,list,cast)=>{const o=new THREE.InstancedMesh(g,m,list.length);list.forEach(([x,y,z,r,s=1],i)=>{Q.setFromAxisAngle(Y,r);M.compose(new THREE.Vector3(x,y,z),Q,Sc.set(s,s,s));o.setMatrixAt(i,M)});o.castShadow=!!cast;o.receiveShadow=true;o.frustumCulled=false;G.add(o);return o};
 const paint=(g,c)=>{const k=col(c),n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set([k.r,k.g,k.b],i*3);g.setAttribute('color',new THREE.BufferAttribute(a,3));return g.index?g.toNonIndexed():g};
 const lamps=[],trees=[],pools=[];
 for(let i=8;i<T.N-4;i+=16){const s=(i/16|0)%2?1:-1;if(!T.inTun(i)){T.at(i,s*(bw+.9),V);const r=atan2(T.tx[i],T.tz[i])+(s>0?PI:0);lamps.push([V.x,max(0,V.y),V.z,r]);T.at(i,s*4.5,V);pools.push([V.x,V.y+.05,V.z,r])}
  const j=i+7;if(!T.inTun(T.I(j))&&T.y[T.I(j)]<.5&&!stand(T.I(j)))for(const s2 of[1,-1])if(R()<.8){T.at(j,s2*(HW+5),V);trees.push([V.x,0,V.z,R()*6,.8+R()*.45])}}
 {const pole=mergeGeometries([paint(new THREE.CylinderGeometry(.09,.15,9,8).translate(0,4.5,0),'#5a5d60'),paint(new THREE.BoxGeometry(5,.12,.14).translate(2.4,9,0),'#5a5d60'),paint(new THREE.BoxGeometry(1.5,.14,.36).translate(4.6,8.94,0),'#44474a')]);inst(pole,std({vertexColors:true,roughness:.45,metalness:.5}),lamps,true);
  const hd=new THREE.PlaneGeometry(1.35,.3);hd.rotateX(PI/2);hd.translate(4.6,8.84,0);inst(hd,new THREE.MeshBasicMaterial({color:col('#ffd7a0').multiplyScalar(night?5:.8),side:D}),lamps);
  if(night){const p=new THREE.PlaneGeometry(17,21);p.rotateX(-PI/2);inst(p,new THREE.MeshBasicMaterial({map:tex(glow,true,false),color:col('#ffbf78').multiplyScalar(.13+C.lit*.12),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}),pools).receiveShadow=false}}
 // trees
 {let g;if(city.tree==='palm'){const a=[];for(let i=0;i<5;i++)a.push(paint(new THREE.CylinderGeometry(.17-.012*i,.2-.012*i,1.7,7).translate(sin(i*.3)*.18,.8+i*1.6,0),i%2?'#8a6f4e':'#7c6344'));
   for(let i=0;i<11;i++){const l=new THREE.PlaneGeometry(.75,3.6,2,6);l.translate(0,1.8,0);const p=l.attributes.position;for(let k=0;k<p.count;k++){const t=p.getY(k)/3.6,x=p.getX(k)*(sin(min(1,t*1.08+.06)*PI)*.95+.12);p.setXYZ(k,x,sin(t*1.75)*.95-t*t*1.5-abs(x)*.5,t*3.1)}l.rotateY(i/11*2*PI);l.translate(.17,8.1+(i%3)*.16,0);l.computeVertexNormals();a.push(paint(l,i%2?'#4d7a35':'#3d682c'))}g=mergeGeometries(a)}
  else{const leaf=city.tree==='blossom'?['#efb6c6','#f6cbd6','#e39db2']:['#567f38','#4a7031','#64903f'],a=[paint(new THREE.CylinderGeometry(.13,.2,3,7).translate(0,1.5,0),'#5d4a3a')],r=rng(4);
   for(let i=0;i<9;i++){const q=new THREE.IcosahedronGeometry(.95+r()*.65,3),p=q.attributes.position;for(let k=0;k<p.count;k++){const n=1+(sin(p.getX(k)*7)+sin(p.getY(k)*9)+sin(p.getZ(k)*8))*.07;p.setXYZ(k,p.getX(k)*n,p.getY(k)*n*.85,p.getZ(k)*n)}const t=r()*7,e=i?1.35*r()+.35:0;q.translate(cos(t)*e,3.7+r()*1.9,sin(t)*e);const k=paint(q,leaf[i%3]),P=k.attributes.position,N=k.attributes.normal,K=k.attributes.color;for(let j=0;j<P.count;j++){const x=P.getX(j),y=P.getY(j)-4.2,z=P.getZ(j),l=hypot(x,y,z),g=sin(x*17+y*9)*sin(z*19+y*11)*.22+.92+y*.07;N.setXYZ(j,x/l+sin(y*15+x*9)*.35,y/l+.15,z/l+sin(x*16+z*7)*.35);K.setXYZ(j,K.getX(j)*g,K.getY(j)*g,K.getZ(j)*g)}a.push(k)}g=mergeGeometries(a)}
  inst(g,std({vertexColors:true,roughness:.85,side:D}),trees,true)}
 // grandstands and crowd
 {const steps=[],crowd=[],r=rng(9),m=std({color:'#c9c6c0',roughness:.8}),rf=std({color:'#f1efe9',roughness:.5,side:D});
  for(const s of[1,-1])for(let b=0;b<3;b++){const i=8+b*14,rot=atan2(T.tx[i],T.tz[i]);for(let k=0;k<7;k++){T.at(i,s*(HW+6+k*1.1),V);const q=add(new THREE.BoxGeometry(1.15,.9+k*.6,26),m,true);q.position.set(V.x,(.9+k*.6)/2,V.z);q.rotation.y=rot;
    for(let n=0;n<26;n++)if(r()<.86){const j=(n-12.5)*.98;crowd.push([V.x+T.tx[i]*j,.9+k*.6,V.z+T.tz[i]*j,r()*.6,.9+r()*.2])}}
   T.at(i,s*(HW+10),V);const q=add(new THREE.BoxGeometry(10.5,.2,27),rf,true);q.position.set(V.x,8.4,V.z);q.rotation.set(0,rot,0);for(const e of[-12.5,12.5]){T.at(i,s*(HW+13.9),V);const p=add(new THREE.BoxGeometry(.3,8.4,.3),m,true);p.position.set(V.x+T.tx[i]*e,4.2,V.z+T.tz[i]*e)}}
  const person=mergeGeometries([paint(new THREE.CapsuleGeometry(.21,.42,2,6).translate(0,.42,0),'#fff'),paint(new THREE.SphereGeometry(.15,7,5).translate(0,.98,0),'#d9a883')]),o=inst(person,std({vertexColors:true,roughness:.9}),crowd,false),pc=['#e5202b','#fff','#1470c8','#f2c200','#2c7d4f','#333','#e87400'];crowd.forEach((_,i)=>o.setColorAt(i,col(pc[floor(r()*7)])));
  scene.crowd=o;scene.crowdList=crowd}
 // start gantry with five lights
 {const g=new THREE.Group(),m=std({color:'#2a282c',roughness:.4,metalness:.5});for(const x of[-HW-1.8,HW+1.8]){const p=new THREE.Mesh(new THREE.BoxGeometry(.6,8,.6),m);p.position.set(x,4,0);p.castShadow=true;g.add(p)}
  const bn=tex(mk(2048,170,(c,w,h)=>{c.fillStyle='#e5202b';c.fillRect(0,0,w,h);c.fillStyle='#fff';c.font=`800 118px ${FONT}`;c.textAlign='center';c.textBaseline='middle';c.fillText('APEX CITY  '+city.name.toUpperCase(),w/2,h/2+6,1500);for(let i=0;i<16;i++)for(let j=0;j<4;j++)if((i+j)%2){c.fillRect(i*13,j*43,13,43);c.fillRect(w-i*13-13,j*43,13,43)}}));
  const b=new THREE.Mesh(new THREE.BoxGeometry(2*HW+4.2,1.7,.5),[m,m,m,m,std({map:bn,roughness:.5}),std({map:bn,roughness:.5,emissive:'#fff',emissiveMap:bn,emissiveIntensity:night?.55:.05})]);b.position.y=7.6;b.castShadow=true;g.add(b);
  scene.lights=[];for(let i=0;i<5;i++){const h=new THREE.Mesh(new THREE.BoxGeometry(1,1,.4),m);h.position.set((2-i)*1.25,6.1,0);g.add(h);const l=new THREE.Mesh(new THREE.CircleGeometry(.36,20),new THREE.MeshBasicMaterial({color:'#2a0a0c'}));l.rotation.y=PI;l.position.set((2-i)*1.25,6.1,-.22);g.add(l);scene.lights.push(l)}
  T.at(0,0,V);g.position.copy(V);g.rotation.y=atan2(T.tx[0],T.tz[0]);G.add(g);
  const ck=tex(mk(512,64,(c)=>{for(let i=0;i<32;i++)for(let j=0;j<4;j++){c.fillStyle=(i+j)%2?'#111':'#fff';c.fillRect(i*16,j*16,16,16)}})),q=new THREE.PlaneGeometry(2*HW-1.6,2.2);q.rotateX(-PI/2);const l=add(q,std({map:ck,roughness:.7,polygonOffset:true,polygonOffsetFactor:-4}));l.position.copy(V);l.position.y+=.015;l.rotation.y=g.rotation.y}
 // overhead direction signs
 city.signs.forEach((t,n)=>{let i=floor(T.N*(.14+n*.22));while(T.inTun(i))i+=20;i=T.I(i);const g=new THREE.Group(),m=std({color:'#777b7f',roughness:.4,metalness:.6});for(const x of[-HW-1.9,HW+1.9]){const p=new THREE.Mesh(new THREE.CylinderGeometry(.16,.2,8,8),m);p.position.set(x,4,0);p.castShadow=true;g.add(p)}const bar=new THREE.Mesh(new THREE.BoxGeometry(2*HW+3.8,.25,.25),m);bar.position.y=7.8;bar.castShadow=true;g.add(bar);
  const st=tex(mk(1024,300,(c,w,h)=>{c.fillStyle=city.signc;c.fillRect(0,0,w,h);c.strokeStyle='#fff';c.lineWidth=9;c.strokeRect(12,12,w-24,h-24);c.fillStyle='#fff';c.font=`700 104px ${FONT}`;c.textBaseline='middle';c.fillText(t,220,h/2+6,770);c.beginPath();c.moveTo(110,56);c.lineTo(168,130);c.lineTo(128,130);c.lineTo(128,240);c.lineTo(92,240);c.lineTo(92,130);c.lineTo(52,130);c.fill()}));
  const b=new THREE.Mesh(new THREE.BoxGeometry(8.4,2.5,.14),[m,m,m,m,m,std({map:st,roughness:.45,emissive:'#fff',emissiveMap:st,emissiveIntensity:night?.5:0})]);b.position.set(n%2?3.4:-3.4,6.9,-.2);b.castShadow=true;g.add(b);T.at(i,0,V);g.position.copy(V);g.rotation.y=atan2(T.tx[i],T.tz[i]);G.add(g)});
 // corner arrows
 {const ar=tex(mk(256,64,(c)=>{c.fillStyle='#17151a';c.fillRect(0,0,256,64);c.fillStyle='#fff';for(let i=0;i<4;i++){const x=i*64+10;c.beginPath();c.moveTo(x,6);c.lineTo(x+18,6);c.lineTo(x+44,32);c.lineTo(x+18,58);c.lineTo(x,58);c.lineTo(x+26,32);c.fill()}})),m=std({map:ar,roughness:.5,emissive:'#fff',emissiveMap:ar,emissiveIntensity:night?.6:.1,side:D});
  for(let i=0;i<T.N;i++)if(abs(T.k[i])>.008&&abs(T.k[T.I(i-1)])<=.008){const s=T.k[i]>0?-1:1;for(let j=6;j<50;j+=11){const q=T.I(i+j);if(abs(T.k[q])<.006||T.inTun(q))break;const p=new THREE.PlaneGeometry(6,1.5),u=p.attributes.uv;if(s<0)for(let n=0;n<4;n++)u.setX(n,1-u.getX(n));const o=add(p,m);T.at(q,s*(bw-.12),V);o.position.set(V.x,V.y+1.9,V.z);T.at(q-9,0,V);o.lookAt(V.x,o.position.y,V.z)}}}
 G.traverse(o=>{if(o.isMesh){o.matrixAutoUpdate=false;o.updateMatrix()}});sky.matrixAutoUpdate=true;
 return scene}

/* ---------- landmark towers, shaped after each skyline ---------- */
const LANDMARKS={
 kl({F,roofs,metal,placed,col,white,lamp,TW,TH}){const steel=col('#dfe8ee'),st=(x,z,r,r2,y0,y1)=>{const n=32,star=(R)=>Array.from({length:n},(_,i)=>{const a=-i*2*PI/n,q=R*(1+.1*(i%4===0?1:i%4===2?-.6:0));return[x+cos(a)*q,z+sin(a)*q]});F[3].wall(star(r),star(r2),y0,y1,TW,TH,steel);roofs.cap(star(r2),y1,steel)};
  for(const x of[-12,52]){const z=430;st(x,z,22,22,0,170);st(x,z,20,19,170,215);st(x,z,17,15,215,248);st(x,z,13,10,248,272);st(x,z,8,4,272,290);metal.wall(ring(x,z,2.2,8),ring(x,z,.3,8),290,335,1,1,white);lamp.wall(ring(x,z,8.3,12),ring(x,z,8.3,12),271,272.4,1,1,white);lamp.wall(ring(x,z,15.6,16),ring(x,z,15.6,16),247,248.4,1,1,white)}
  const b=rect(20,430,30,7,0);metal.wall(b,b,120,129,1,1,steel);metal.cap(b,129,steel);placed.push([20,430,64]);
  {const x=-140,z=-250,c=col('#d8d3c8');metal.wall(ring(x,z,9,16),ring(x,z,5,16),0,170,1,1,c);F[3].wall(ring(x,z,6,20),ring(x,z,17,20),170,188,TW,TH,white);F[0].wall(ring(x,z,17,20),ring(x,z,15,20),188,200,TW,TH,white);roofs.cap(ring(x,z,15,20),200,c);metal.wall(ring(x,z,2.5,8),ring(x,z,.3,8),200,270,1,1,white);lamp.wall(ring(x,z,17.2,20),ring(x,z,17.2,20),187,188.5,1,1,col('#ffd27a'));placed.push([x,z,26])}},
 tokyo({F,roofs,metal,placed,col,white,lamp,TW,TH}){const lat=(x,z,H,base,c1,c2,seg)=>{const w=t=>base*Math.pow(1-t,1.9)+1.6;for(let i=0;i<seg;i++){const t0=i/seg,t1=(i+1)/seg,a=w(t0),b=w(t1),y0=H*t0,y1=H*t1,c=i%3===1?c2:c1,L=(x0,y0,z0,x1,y1,z1,q)=>{const A=rect(x0,z0,q,q,0),B=rect(x1,z1,q,q,0);metal.wall(A,B,y0,y1,1,1,c)};
    const P=[[1,1],[1,-1],[-1,-1],[-1,1]];P.forEach(([p,q],k)=>{const[r,s]=P[(k+1)%4];L(x+p*a,y0,z+q*a,x+p*b,y1,z+q*b,max(.7,a*.13));L(x+p*a,y0,z+q*a,x+r*b,y1,z+s*b,max(.4,a*.06));L(x+r*a,y0,z+s*a,x+p*b,y1,z+q*b,max(.4,a*.06))});const R=rect(x,z,2*b+1,2*b+1,0);metal.wall(R,R,y1-.8,y1,1,1,c);if(i%2)lamp.wall(R,R,y1,y1+.5,1,1,col('#ffb066'))}metal.wall(ring(x,z,1.4,6),ring(x,z,.2,6),H,H*1.2,1,1,white)};
  lat(-10,400,215,34,col('#e2451f'),col('#f4efe6'),15);for(const[y,s]of[[98,15],[158,8]]){const b=rect(-10,400,s*2,s*2,0);F[0].wall(b,b,y,y+8,TW,TH,white);roofs.cap(b,y+8,white);roofs.cap(b.slice().reverse(),y,white)}placed.push([-10,400,46]);
  {const x=300,z=-250,c=col('#cfdbe4');metal.wall(ring(x,z,17,3,.3),ring(x,z,9,12,.3).filter((_,i)=>i%4===0),0,150,1,1,c);metal.wall(ring(x,z,9.5,20),ring(x,z,7,20),60,250,1,1,c);for(const[y,r]of[[205,15],[250,11]]){F[0].wall(ring(x,z,r*.7,20),ring(x,z,r,20),y,y+8,TW,TH,white);F[0].wall(ring(x,z,r,20),ring(x,z,r*.9,20),y+8,y+14,TW,TH,white);roofs.cap(ring(x,z,r*.9,20),y+14,c);lamp.wall(ring(x,z,r+.1,20),ring(x,z,r+.1,20),y+7.4,y+8.6,1,1,col('#8fc4ff'))}metal.wall(ring(x,z,3,8),ring(x,z,.4,8),264,340,1,1,white);placed.push([x,z,28])}},
 dubai({F,roofs,metal,placed,col,white,lamp,TW,TH}){const x=40,z=640,s=col('#cfdde6');let r=44,y=0;const hs=[60,48,46,42,40,36,34,30,28];hs.forEach((h,i)=>{for(let k=0;k<3;k++){const a=k*2*PI/3+.4,l=r*(1-((i+k)%3)*.13),cx=x+cos(a)*l*.45,cz=z+sin(a)*l*.45,c=ring(cx,cz,l*.42,14);F[0].wall(c,c,y,y+h,TW,TH,s);roofs.cap(c,y+h,s)}const c=ring(x,z,r*.42,12);F[0].wall(c,c,y,y+h,TW,TH,s);roofs.cap(c,y+h,s);y+=h;r*=.8});metal.wall(ring(x,z,3.4,10),ring(x,z,.3,10),y,y+90,1,1,white);lamp.wall(ring(x,z,3.6,10),ring(x,z,3.6,10),y,y+1.6,1,1,white);placed.push([x,z,60]);
  {const X=-160,Z=-110,c=col('#f4f6f6'),n=14;for(let i=0;i<n;i++){const t0=i/n,t1=(i+1)/n,w=t=>46*sqrt(max(.02,1-t**2.2)),A=t=>{const q=w(t);return[[X+10,Z],[X-6,Z-q*.5],[X-14,Z],[X-6,Z+q*.5]].map(([a,b])=>[a+t*8,b])};const g=i%2?metal:F[3];g.wall(A(t0),A(t1),t0*190,t1*190,g===metal?1:TW,TH,c)}metal.wall(rect(X-15,Z,2,2,0),rect(X+9,Z,1.4,1.4,0),0,215,1,1,white);const h=ring(X+6,Z,12,24);metal.wall(ring(X+6,Z,6,24),h,193,196,1,1,white);metal.cap(h,196,white);placed.push([X,Z,34])}},
 ny({F,roofs,metal,placed,col,white,lamp,TW,TH}){const x=10,z=525,c=col('#d6cdbd'),B=(w,d,y0,y1,s=1)=>{const a=rect(x,z,w,d,0);F[s].wall(a,a,y0,y1,13,TH,c);roofs.cap(a,y1,c)};B(86,56,0,34);B(70,46,34,66);B(54,38,66,205);B(46,31,205,232);B(34,25,232,248);const g=col('#e7ebee');metal.wall(rect(x,z,20,20,0),rect(x,z,13,13,0),248,276,1,1,g);metal.wall(ring(x,z,6,10),ring(x,z,3,10),276,292,1,1,g);metal.wall(ring(x,z,1.5,8),ring(x,z,.2,8),292,345,1,1,white);for(const y of[233,248.4]){const a=rect(x,z,y>240?21:35,y>240?21:26,0);lamp.wall(a,a,y,y+1.4,1,1,white)}placed.push([x,z,60]);
  {const X=320,Z=325,s=col('#cdd3d7');for(let i=0;i<6;i++){const w=34*Math.pow(.74,i);const a=ring(X,Z,w*.7,8,PI/8),b=ring(X,Z,w*.55,8,PI/8);if(i<1){const r=rect(X,Z,38,38,0);F[2].wall(r,r,0,165,TW,TH,s);roofs.cap(r,165,s)}metal.wall(a,b,165+i*13,178+i*13,1,1,s);metal.cap(b,178+i*13,s);lamp.wall(ring(X,Z,w*.71,8,PI/8),ring(X,Z,w*.71,8,PI/8),165+i*13,166+i*13,1,1,white)}metal.wall(ring(X,Z,3,8),ring(X,Z,.2,8),243,292,1,1,white);placed.push([X,Z,30])}
  {const X=250,Z=-220,s=col('#bcd3e0'),a=rect(X,Z,52,52,0),m=4;const o=[],t=[];a.forEach((p,i)=>{const q=a[(i+1)%m];o.push(p,[(p[0]+q[0])/2,(p[1]+q[1])/2])});o.forEach((p,i)=>{const f=i%2?1:.5;t.push([X+(p[0]-X)*f,Z+(p[1]-Z)*f])});F[0].wall(o,t,0,285,TW,TH,s);roofs.cap(t,285,s);metal.wall(ring(X,Z,2,8),ring(X,Z,.3,8),285,370,1,1,white);placed.push([X,Z,42])}}};
