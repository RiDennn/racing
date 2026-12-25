
/* ---------- track: rounded polygon, resampled every 2 m ---------- */
const HW=9; // half the road width in metres
function buildTrack(city){
 const P=city.pts,n=P.length,raw=[];
 for(let i=0;i<n;i++){
  const a=P[(i+n-1)%n],b=P[i],c=P[(i+1)%n];
  let ux=a[0]-b[0],uz=a[1]-b[1],vx=c[0]-b[0],vz=c[1]-b[1];const lu=hypot(ux,uz),lv=hypot(vx,vz);ux/=lu;uz/=lu;vx/=lv;vz/=lv;
  const th=Math.acos(clamp(ux*vx+uz*vz,-1,1)),t=min(b[2]/Math.tan(th/2),lu*.48,lv*.48),r=t*Math.tan(th/2);
  let bx=ux+vx,bz=uz+vz;const bl=hypot(bx,bz);bx/=bl;bz/=bl;const cd=r/sin(th/2),cx=b[0]+bx*cd,cz=b[1]+bz*cd;
  const a0=atan2(b[1]+uz*t-cz,b[0]+ux*t-cx),d=wrapA(atan2(b[1]+vz*t-cz,b[0]+vx*t-cx)-a0),k=max(4,floor(abs(d)*r/2));
  for(let j=0;j<=k;j++){const q=a0+d*j/k;raw.push([cx+cos(q)*r,cz+sin(q)*r])}
 }
 const S=[0];for(let i=0;i<raw.length;i++){const a=raw[i],b=raw[(i+1)%raw.length];S.push(S[i]+hypot(b[0]-a[0],b[1]-a[1]))}
 const len=S[raw.length],N=round(len/2),ds=len/N,x=new Float32Array(N),z=new Float32Array(N),y=new Float32Array(N),tx=new Float32Array(N),tz=new Float32Array(N),k=new Float32Array(N);
 // the start line sits part way down the first straight (straight 0 begins where corner 0 ends)
 let s0=0;{const p=P[0],q=P[1];let best=1e9;const gx=lerp(p[0],q[0],.38),gz=lerp(p[1],q[1],.38);for(let m=0,j=0;m<len;m+=2){while(S[j+1]<m)j++;const f=(m-S[j])/(S[j+1]-S[j]||1),a=raw[j],b=raw[(j+1)%raw.length],d=hypot(lerp(a[0],b[0],f)-gx,lerp(a[1],b[1],f)-gz);if(d<best){best=d;s0=m}}}
 for(let i=0;i<N;i++){const m=(s0+i*ds)%len;let lo=0,hi=raw.length;while(hi-lo>1){const q=(lo+hi)>>1;S[q]<=m?lo=q:hi=q}
  const f=(m-S[lo])/(S[lo+1]-S[lo]||1),a=raw[lo],b=raw[(lo+1)%raw.length];x[i]=lerp(a[0],b[0],f);z[i]=lerp(a[1],b[1],f)}
 const I=i=>((i%N)+N)%N;
 for(let r=0;r<14;r++){const X=x.slice(),Z=z.slice();for(let i=0;i<N;i++){x[i]=(X[I(i-1)]+2*X[i]+X[I(i+1)])/4;z[i]=(Z[I(i-1)]+2*Z[i]+Z[I(i+1)])/4}}
 for(let i=0;i<N;i++){y[i]=.02;for(const[c,w,h]of city.hills){const d=abs(i/N-c)/w;if(d<1)y[i]+=h*smooth((1-d)*1.7)}
  const a=I(i-1),b=I(i+1),l=hypot(x[b]-x[a],z[b]-z[a]);tx[i]=(x[b]-x[a])/l;tz[i]=(z[b]-z[a])/l}
 for(let i=0;i<N;i++){const a=I(i-3),b=I(i+3);k[i]=wrapA(atan2(tx[b],tz[b])-atan2(tx[a],tz[a]))/(6*ds)}
 // racing line: relax offsets towards the straightest path, coarse to fine
 const o=new Float32Array(N),lim=HW-2.9;
 for(const st of[40,24,14,8,4])for(let r=0;r<60;r++)for(let i=0;i<N;i++){const a=I(i-st),b=I(i+st),lx=tz[i],lz=-tx[i];
  const mx=(x[a]+tz[a]*o[a]+x[b]+tz[b]*o[b])/2,mz=(z[a]-tx[a]*o[a]+z[b]-tx[b]*o[b])/2;
  o[i]=clamp(o[i]+.6*((mx-x[i])*lx+(mz-z[i])*lz-o[i]),-lim,lim)}
 for(let r=0;r<10;r++){const O=o.slice();for(let i=0;i<N;i++)o[i]=(O[I(i-2)]+O[I(i-1)]+O[i]+O[I(i+1)]+O[I(i+2)])/5}
 const vmax=new Float32Array(N),q=6;
 const px=i=>(i=I(i),x[i]+tz[i]*o[i]),pz=i=>(i=I(i),z[i]-tx[i]*o[i]);
 for(let i=0;i<N;i++){const h1=atan2(px(i)-px(i-q),pz(i)-pz(i-q)),h2=atan2(px(i+q)-px(i),pz(i+q)-pz(i)),l=hypot(px(i+q)-px(i),pz(i+q)-pz(i));vmax[i]=min(105,sqrt(20.5/max(1e-4,abs(wrapA(h2-h1))/l)))}
 for(let i=2*N-1;i>=0;i--){const a=I(i),b=I(i+1);vmax[a]=min(vmax[a],sqrt(vmax[b]**2+2*17*ds))}
 let par=0,v=0;for(let i=0;i<2*N;i++){v=min(vmax[I(i)],sqrt(v*v+2*9*(1-(v/98)**2)*ds));if(i>=N)par+=ds/v}
 const T={N,ds,len,x,y,z,tx,tz,k,o,vmax,par,I,tun:city.tun.map(u=>floor(u*N))};
 T.inTun=i=>i>=T.tun[0]&&i<=T.tun[1];
 T.dist=(X,Z)=>{let b=1e9;for(let i=0;i<N;i+=2){const d=(x[i]-X)**2+(z[i]-Z)**2;if(d<b)b=d}return sqrt(b)};
 T.at=(i,d,out)=>{i=I(i);out.set(x[i]+tz[i]*d,y[i],z[i]-tx[i]*d);return out};
 return T}

// strip of road-following geometry from offset a (left) to offset b (right); ya/yb may be numbers above the road or functions of i
function ribbon(T,a,ya,b,yb,tile,i0=0,i1=T.N,keep){
 const p=[],u=[],ix=[],f=(v,i)=>typeof v==='function'?v(i):T.y[i]+v;
 for(let j=i0;j<=i1;j++){const i=T.I(j);p.push(T.x[i]+T.tz[i]*a,f(ya,i),T.z[i]-T.tx[i]*a,T.x[i]+T.tz[i]*b,f(yb,i),T.z[i]-T.tx[i]*b);const v=j*T.ds/tile;u.push(0,v,1,v);
  if(j<i1&&(!keep||keep(i))){const m=(j-i0)*2;ix.push(m,m+1,m+2,m+1,m+3,m+2)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();return g}
