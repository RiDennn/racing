
/* ---------- car body: lofted from cross sections ---------- */
function curve(keys,z){ // smooth interpolation through [z,y] keys
 const n=keys.length;if(z<=keys[0][0])return keys[0][1];if(z>=keys[n-1][0])return keys[n-1][1];let i=0;while(z>keys[i+1][0])i++;
 const a=keys[i],b=keys[i+1],p=keys[i-1]||a,q=keys[i+2]||b,h=b[0]-a[0],t=(z-a[0])/h,m0=(b[1]-p[1])/(b[0]-p[0])*h,m1=(q[1]-a[1])/(q[0]-a[0])*h,t2=t*t,t3=t2*t;
 return(2*t3-3*t2+1)*a[1]+(t3-2*t2+t)*m0+(-2*t3+3*t2)*b[1]+(t3-t2)*m1}
const RF=.335,RR=.355,ZF=1.42,ZR=-1.36;
function livery(S,num,color){return tex(mk(2048,1024,(c,w,h)=>{
 const X=z=>(z+S.L/2)/S.L*w;c.fillStyle=color;c.fillRect(0,0,w,h);
 if(S.stripe){c.fillStyle=S.stripe;c.fillRect(0,h*.452,w,h*.03);c.fillRect(0,h*.518,w,h*.03)}
 c.strokeStyle='rgba(0,0,0,.6)';c.lineWidth=3; // bonnet and engine cover shut lines
 for(const v of[.36,.64]){c.beginPath();c.moveTo(X(.95),h*v);c.lineTo(X(2.05),h*(v<.5?v+.05:v-.05));c.stroke()}
 c.beginPath();c.moveTo(X(2.05),h*.41);c.lineTo(X(2.05),h*.59);c.stroke();
 c.fillStyle='#0c0c0e';for(let i=0;i<5;i++)c.fillRect(X(-2.0)+i*30,h*.4,14,h*.2); // engine vents
 for(const v of[.395,.565])c.fillRect(X(1.35),h*v,X(1.62)-X(1.35),h*.04); // bonnet extractors
 const side=(f)=>{ // drawn in metres-ish: x along the car, y 0 (sill) to 256 (shoulder), y up
  c.strokeStyle='rgba(0,0,0,.65)';c.lineWidth=4;c.beginPath();c.moveTo(f(.82),-250);c.quadraticCurveTo(f(.9),-90,f(.72),-26);c.lineTo(f(-.42),-26);c.quadraticCurveTo(f(-.62),-150,f(-.42),-250);c.stroke();
  c.fillStyle='#0b0b0d';c.beginPath();c.moveTo(f(-.45),-188);c.lineTo(f(-.86),-204);c.lineTo(f(-.92),-104);c.lineTo(f(-.62),-60);c.fill(); // side intake
  c.beginPath();c.moveTo(f(.99),-168);c.lineTo(f(.88),-168);c.lineTo(f(.84),-88);c.lineTo(f(.97),-70);c.fill();
  if(S.stripe){c.fillStyle=S.stripe;c.fillRect(min(f(.68),f(-.4)),-48,abs(f(.68)-f(-.4)),14)}
  c.fillStyle='rgba(0,0,0,.35)';c.fillRect(min(f(.55),f(.3)),-190,abs(f(.55)-f(.3)),10)};
 const text=()=>{c.fillStyle='#fff';c.beginPath();c.ellipse(X(.12),-122,66,60,0,0,7);c.fill();c.fillStyle='#17151a';c.font=`800 82px ${FONT}`;c.textAlign='center';c.textBaseline='middle';c.fillText(num,X(.12),-118);
  c.fillStyle=new THREE.Color(color).getHSL({}).l>.6?'#17151a':'#fff';c.font=`800 italic 40px ${FONT}`;c.fillText(S.brand.toUpperCase(),X(-1.72),-222,250)};
 // left side is v 0..0.25 (bottom of the canvas) and reads right to left along the car
 c.save();c.translate(0,h);side(X);c.restore();
 c.save();c.translate(w,h);c.scale(-1,1);const x0=X;{const Xl=z=>w-x0(z);c.fillStyle='#fff';c.beginPath();c.ellipse(Xl(.12),-122,66,60,0,0,7);c.fill();c.fillStyle='#17151a';c.font=`800 82px ${FONT}`;c.textAlign='center';c.textBaseline='middle';c.fillText(num,Xl(.12),-118);c.fillStyle=new THREE.Color(color).getHSL({}).l>.6?'#17151a':'#fff';c.font=`800 italic 40px ${FONT}`;c.fillText(S.brand.toUpperCase(),Xl(-1.9),-228,200)}c.restore();
 c.save();c.scale(1,-1);side(X);text();c.restore();
}),true,false)}
const carMats={};
function buildCar(S,num=7,color=S.color){
 const G=new THREE.Group(),B=new THREE.Group();G.add(B);const L2=S.L/2,bot=.17;
 const M=carMats.c||(carMats.c={carbon:new THREE.MeshStandardMaterial({color:'#131316',roughness:.45,metalness:.35}),black:new THREE.MeshBasicMaterial({color:'#050506',side:THREE.BackSide}),glass:new THREE.MeshPhysicalMaterial({color:'#0b0f13',roughness:.04,metalness:.2,clearcoat:1,envMapIntensity:1.7}),tyre:new THREE.MeshStandardMaterial({color:'#17171a',roughness:.85}),rim:new THREE.MeshStandardMaterial({color:'#b9bcc2',roughness:.25,metalness:.95}),dark:new THREE.MeshStandardMaterial({color:'#26262a',roughness:.35,metalness:.85}),disc:new THREE.MeshStandardMaterial({color:'#8d8f92',roughness:.4,metalness:.9}),chrome:new THREE.MeshStandardMaterial({color:'#d8dade',roughness:.15,metalness:1})});
 const paint=new THREE.MeshPhysicalMaterial({map:livery(S,num,color),metalness:.45,roughness:.36,clearcoat:1,clearcoatRoughness:.04,envMapIntensity:1.35});
 const mesh=(g,m,p=B,cast=true)=>{const o=new THREE.Mesh(g,m);o.castShadow=cast;o.receiveShadow=true;p.add(o);return o};
 const box=(x,y,z,w,h,d,m,rx=0,ry=0,rz=0,p=B)=>{const o=mesh(new THREE.BoxGeometry(w,h,d),m,p);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);return o};
 const bump=(z,c,s)=>exp(-(((z-c)/s)**2)),W=z=>{const e=max(0,(abs(z)-(L2-.75))/.75);return S.W*(1-.055*bump(z,.1,.7)+.012*bump(z,ZR,.5)-(z>0?.24:.1)*e*e)};
 const top=z=>curve(S.ct,z),sh=z=>top(z)+S.fend[0]*bump(z,ZF-.05,.52)+S.fend[1]*bump(z,ZR,.6)-.02;
 const arch=z=>{let y=bot+.05*max(0,(abs(z)-(L2-.5))/.5);for(const[c,r]of[[ZF,RF+.05],[ZR,RR+.05]]){const d=abs(z-c);if(d<r)y=max(y,sqrt(r*r-d*d)+r-.05)}return y};
 const zs=[];for(let i=0;i<=96;i++)zs.push(-L2+S.L*i/96);for(const[c,r]of[[ZF,RF+.05],[ZR,RR+.05]])for(const s of[-1,1])zs.push(c+s*r,c+s*(r-.004),c+s*(r-.02));zs.sort((a,b)=>a-b);
 const prof=z=>{const w=W(z),lo=arch(z),s=sh(z),c=top(z),hh=s-lo;return[[w*.965,lo],[w,lo+hh*.3],[w*.985,lo+hh*.62],[w*.93,s-.035*min(1,hh*4)],[w*.8,s+.005],[w*.6,lerp(s,c,.75)],[w*.32,c+.008],[0,c+.018]]};
 const cr=(p,sub)=>{const o=[];for(let i=0;i<p.length-1;i++){const a=p[max(0,i-1)],b=p[i],c=p[i+1],d=p[i+2]||[-c[0],c[1]];for(let k=0;k<sub;k++){const t=k/sub,t2=t*t,t3=t2*t;o.push([0,1].map(q=>.5*(2*b[q]+(c[q]-a[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*t2+(3*b[q]-a[q]-3*c[q]+d[q])*t3)))}}o.push(p[p.length-1]);return o};
 const loft=(zs,f,sub,vmap,group)=>{const P=[],U=[],I=[[],[]];let n=0;zs.forEach((z,i)=>{const h=cr(f(z),sub),r=h.concat(h.slice(0,-1).reverse().map(([x,y])=>[-x,y]));n=r.length;r.forEach(([x,y],j)=>{P.push(x,y,z);U.push((z+L2)/S.L,vmap(j/(n-1)))})});
  for(let i=0;i<zs.length-1;i++)for(let j=0;j<n-1;j++){const a=i*n+j,b=a+1,c=a+n,d=c+1;I[group?group(i,j,n,zs[i]):0].push(a,b,c,b,d,c)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I[0].concat(I[1]));g.computeVertexNormals();if(group){g.addGroup(0,I[0].length,0);g.addGroup(I[0].length,I[1].length,1)}g.n=n;return g};
 // paint shell. v runs 0..0.25 up the left side, 0.25..0.75 over the top, 0.75..1 down the right
 const sub=4,half=3/7;const vm=t=>{const u=t<.5?t*2:2-t*2,v=u<half?u/half*.25:.25+(u-half)/(1-half)*.25;return t<.5?v:1-v};
 const shell=loft(zs,prof,sub,vm);mesh(shell,paint);mesh(shell,M.black,B,false);
 // nose and tail panels
 for(const e of[0,zs.length-1]){const n=shell.n,p=shell.attributes.position,q=[],ix=[];let cy=0;for(let j=0;j<n;j++){q.push(p.getX(e*n+j),p.getY(e*n+j),p.getZ(e*n+j));cy+=p.getY(e*n+j)/n}const z=p.getZ(e*n),o=e?1:-1,inn=[];cy+=e?-.03:-.05;const kx=e?.84:.9,ky=e?.66:.62;for(let j=0;j<n;j++)inn.push(q[j*3]*kx,cy+(q[j*3+1]-cy)*ky,z+o*.055);
  const cap=(a,b,m)=>{const v=[...a,...b],x=[];for(let j=0;j<n;j++){const k=(j+1)%n;x.push(j,k,n+j,k,n+k,n+j)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(v.map((_,i)=>i%2?.3:.02).slice(0,v.length/3*2),2));g.setIndex(x);g.computeVertexNormals();return mesh(g,m)};
  const ps=paint.clone();ps.map=null;ps.color.set(color);ps.side=THREE.DoubleSide;const m=M.carbon.clone();m.side=THREE.DoubleSide;const rec=inn.map((v,i)=>i%3===2?z-o*.02:i%3===0?v*.97:v),mid=rec.map((v,i)=>i%3===0?0:i%3===1?cy:v);cap(q,inn,ps);cap(inn,rec,m);cap(rec,mid,m)}
 // cabin
 const Rf=S.roof,z0=Rf[0][0],z1=Rf[4][0],cz=[];for(let i=0;i<=44;i++)cz.push(lerp(z0,z1,i/44));
 const ry=z=>max(curve(Rf,z),top(z)-.01),cab=z=>{const y=ry(z),b=top(z)-.03,t=clamp((y-b)/.32,0,1),w=S.W*(.8-.1*smooth((z-.2)/1.1)-.14*smooth((-z-.7)/1.3)),r=lerp(w*.93,w*.7,t);return[[w,b],[lerp(w,r,.5),lerp(b,y,.52)],[r,y-.05*t],[r*.82,y-.012],[r*.45,y],[0,y+.006]]};
 const rs=Rf[1][0],re=Rf[3][0]-.06,c=loft(cz,cab,4,()=>.5,(i,j,n,z)=>{const u=min(j,n-2-j)/((n-1)/2);if(u>.42)return z>rs&&z<re?1:0;if(u>.3)return 1;return z>rs+.28?0:1});
 mesh(c,[M.glass,paint]);
 // splitter, skirts, diffuser, grille, lamps
 const nz=L2,wN=W(nz),wT=W(-nz);
 box(0,.14,nz-.3,wN*2+.04,.03,.72,M.carbon);box(0,.15,-nz+.3,wT*1.7,.05,.7,M.carbon,.12);for(let i=-3;i<=3;i++)box(i*.2,.18,-nz+.16,.018,.16,.5,M.carbon);
 for(const s of[1,-1]){box(s*(S.W-.06),.15,.03,.14,.07,1.95,M.carbon);box(s*wN*.86,.22,nz-.13,.2,.02,.3,M.carbon,-.3,0,s*.2)}
 box(0,.32,0,S.W*1.16,.3,S.L*.72,M.carbon);
 const ny=top(nz);const mesh2=new THREE.MeshStandardMaterial({color:'#1c1c20',roughness:.5,metalness:.6});for(let i=0;i<3;i++)box(0,.24+i*(ny-.3)/3,nz+.0,wN*1.5,.012,.02,mesh2);
 const head=new THREE.MeshBasicMaterial({color:new THREE.Color('#f3f7ff').multiplyScalar(2.4)}),tail=new THREE.MeshBasicMaterial({color:new THREE.Color('#ff1420').multiplyScalar(1.3)});
 for(const s of[1,-1]){const z=nz-.36,x=s*W(z)*.79,y=sh(z)-.005,pitch=atan2(sh(z-.15)-sh(z+.15),.3);
  if(S.lamp==='round'){const g=new THREE.CylinderGeometry(.15,.15,.05,26),o=mesh(g,M.glass);o.position.set(x,y,z);o.rotation.set(pitch+.35,0,s*-.25);const r=mesh(new THREE.TorusGeometry(.105,.018,8,26),head,B,false);r.position.set(x,y+.027,z+.01);r.rotation.set(PI/2+pitch+.35,0,0);r.rotation.order='ZXY';r.rotation.z=s*-.25}
  else{const l=S.lamp==='long'?.5:.36;const h=box(x-s*.02,y-.012,z-.02,.2,.05,l+.08,M.glass,pitch,s*-.42,s*-.2);box(0,.03,0,.035,.012,l,head,0,0,0,h);if(S.lamp==='slash')box(s*-.05,.03,l*.36,.13,.012,.035,head,0,0,0,h)}
  const my=sh(.56)+.13,mg=new THREE.SphereGeometry(1,18,12),mr=mesh(mg,paint);mr.scale.set(.12,.062,.075);mr.position.set(s*(S.W+.02),my,.56);box(s*(S.W-.07),my-.07,.56,.03,.13,.06,M.carbon,0,0,s*-.7);box(s*(S.W+.02),my,.49,.2,.085,.02,M.glass)}
 const ty=top(-nz);box(0,ty-.15,-nz-.045,wT*1.62,.032,.05,tail,0,0,0);for(const s of[1,-1]){box(s*wT*.66,ty-.215,-nz-.04,wT*.34,.026,.05,tail);const x=S.cyl===6?.13:s===1?.36:.36;const e=mesh(new THREE.CylinderGeometry(.062,.062,.16,18,1,true),M.chrome);e.material=M.chrome;e.position.set(s*x,.4,-nz-.02);e.rotation.x=PI/2;const f=mesh(new THREE.CircleGeometry(.056,18),M.black,B,false);f.material=new THREE.MeshBasicMaterial({color:'#040404'});f.position.set(s*x,.4,-nz-.08);f.rotation.y=PI}
 // maker's badge on nose and number plate style name on the tail
 {const bt=tex(mk(128,128,(c)=>badge(c,S.brand,128)),true,false),bz=nz-.2,o=mesh(new THREE.PlaneGeometry(.15,.15),new THREE.MeshStandardMaterial({map:bt,transparent:true,roughness:.3,polygonOffset:true,polygonOffsetFactor:-2}),B,false);o.position.set(0,top(bz)+.03,bz);o.rotation.x=-PI/2+atan2(top(bz-.1)-top(bz+.1),.2);o.rotation.order='YXZ';
  const nt=tex(mk(512,96,(c)=>{c.fillStyle='#e9eaec';c.font=`800 74px ${FONT}`;c.textAlign='center';c.textBaseline='middle';c.fillText([...S.brand.toUpperCase()].join(' '),256,52,500)}),true,false),t=mesh(new THREE.PlaneGeometry(.86,.13),new THREE.MeshStandardMaterial({map:nt,transparent:true,roughness:.2,metalness:.5}),B,false);t.position.set(0,ty-.27,-nz-.01);t.rotation.y=PI}
 // wings
 if(S.wing==='high'){const y=1.3,z=-nz+.1;box(0,y,z,S.W*1.84,.035,.34,M.carbon,.12);box(0,y+.05,z-.2,S.W*1.84,.03,.12,paint,.5);for(const s of[1,-1]){box(s*S.W*.92,y,z-.02,.02,.24,.44,M.carbon);box(s*.42,(y+top(z+.1))/2,z+.05,.025,y-top(z+.1)+.04,.2,M.carbon,.15)}}
 else if(S.wing==='low'){const y=ty+.17;box(0,y,-nz+.16,S.W*1.7,.03,.32,M.carbon,.14);for(const s of[1,-1]){box(s*S.W*.85,y-.02,-nz+.16,.02,.14,.36,M.carbon);box(s*.5,y-.1,-nz+.18,.03,.2,.18,M.carbon)}}
 else box(0,ty+.03,-nz+.08,wT*1.75,.025,.24,paint,.32);
 // wheels
 const wheels=[];for(const[x,z,r,front]of[[1,ZF,RF,1],[-1,ZF,RF,1],[1,ZR,RR,0],[-1,ZR,RR,0]]){const tw=front?.27:.34,p=new THREE.Group(),w=new THREE.Group();p.position.set(x*(S.W-tw/2-.025),r,z);p.add(w);G.add(p);
  const prof=[[r*.7,-.5],[r*.93,-.5],[r*.985,-.42],[r,-.3],[r,.3],[r*.985,.42],[r*.93,.5],[r*.7,.5]].map(([a,b])=>new THREE.Vector2(a,b*tw));const ty=new THREE.LatheGeometry(prof,40);ty.rotateZ(PI/2);mesh(ty,M.tyre,w);
  const parts=[],rg=new THREE.TorusGeometry(r*.7,.017,8,40);rg.rotateY(PI/2);rg.translate(x*tw*.46,0,0);parts.push(rg);const ba=new THREE.CylinderGeometry(r*.69,r*.69,tw*.9,32,1,true);ba.rotateZ(PI/2);
  for(let i=0;i<S.rim;i++)for(const d of S.rim===5?[-.13,.13]:[0]){const b=new THREE.BoxGeometry(.03,r*.64,S.rim===10?.022:.036);b.translate(0,r*.36,0);b.rotateZ(x*-.12);b.rotateX(i/S.rim*2*PI+d);b.translate(x*tw*.4,0,0);parts.push(b)}
  const hub=new THREE.CylinderGeometry(.045,.055,.06,14);hub.rotateZ(PI/2);hub.translate(x*tw*.42,0,0);parts.push(hub);mesh(mergeGeometries(parts),S.color==='#1d2226'||S.color==='#e87400'?M.dark:M.rim,w);const bm=M.dark.clone();bm.side=THREE.DoubleSide;mesh(ba,bm,w,false);
  const dc=new THREE.CylinderGeometry(r*.52,r*.52,.025,30);dc.rotateZ(PI/2);dc.translate(x*tw*.12,0,0);mesh(dc,M.disc,w,false);
  const cp=mesh(new THREE.BoxGeometry(.07,.2,.1),new THREE.MeshStandardMaterial({color:S.cal,roughness:.35}),p,false);cp.position.set(x*tw*.2,.05,front?-.15:.15);wheels.push({p,w,r,front})}
 // soft contact shadow
 const cs=new THREE.Mesh(new THREE.PlaneGeometry(S.W*2.9,S.L*1.22),new THREE.MeshBasicMaterial({map:tex(glow,true,false),color:'#000',transparent:true,opacity:.75,depthWrite:false}));cs.rotation.x=-PI/2;cs.position.y=.012;G.add(cs);
 // nitro flames
 const fl=new THREE.Group();const fm=new THREE.MeshBasicMaterial({color:new THREE.Color('#5fa8ff').multiplyScalar(3.4),transparent:true,opacity:.85,blending:THREE.AdditiveBlending,depthWrite:false});for(const s of[1,-1]){const g=new THREE.ConeGeometry(.075,.9,10,1,true);g.rotateX(-PI/2);g.translate(s*(S.cyl===6?.13:.36),.36,-nz-.5);fl.add(new THREE.Mesh(g,fm))}fl.visible=false;B.add(fl);
 return{G,B,wheels,tail,flame:fl,paint}}
