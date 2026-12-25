
/* ---------- sound: everything is synthesised with Web Audio ---------- */
const Snd={ctx:null,others:[],vol:.8,mute:false,
 init(){if(this.ctx){this.ctx.resume();return}
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;const x=this.ctx=new AC(),t=x.currentTime;
  this.out=x.createGain();const lim=x.createDynamicsCompressor();lim.threshold.value=-10;lim.ratio.value=8;this.out.connect(lim).connect(x.destination);this.setVol();
  this.bus=x.createGain();this.bus.connect(this.out);
  // tunnel echo
  const n=x.sampleRate*1.5|0,ir=x.createBuffer(2,n,x.sampleRate);for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*exp(-i/n*5)}
  this.conv=x.createConvolver();this.conv.buffer=ir;this.wet=x.createGain();this.wet.gain.value=.05;this.bus.connect(this.wet).connect(this.conv).connect(this.out);
  const nb=x.createBuffer(1,x.sampleRate*2,x.sampleRate),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;this.noise=nb;
  this.eng={};
  this.wind=this.loop('bandpass',500,.5);this.squeal=this.loop('bandpass',1150,7);this.squeal2=this.loop('bandpass',1900,9);this.road=this.loop('lowpass',140,.8);this.rain=this.loop('highpass',2600,.4);this.crowd=this.loop('bandpass',900,1.2);this.nos=this.loop('bandpass',2600,.9);
  this.turbo=x.createOscillator();this.turbo.type='sine';this.tg=x.createGain();this.tg.gain.value=0;this.turbo.connect(this.tg).connect(this.bus);this.turbo.start();
  this.others=[]},
 setVol(){if(this.out)this.out.gain.setTargetAtTime(this.mute?0:this.vol,this.ctx.currentTime,.03)},
 loop(type,f,q){const x=this.ctx,s=x.createBufferSource(),b=x.createBiquadFilter(),g=x.createGain();s.buffer=this.noise;s.loop=true;b.type=type;b.frequency.value=f;b.Q.value=q;g.gain.value=0;s.connect(b).connect(g).connect(this.bus);s.start(0,Math.random()*2);return{b,g:g.gain}},
 // one loop of real firing pulses at 3000 rpm: each cylinder fires once every two turns, with its own strength
 buf(cyl){if(this.eng[cyl])return this.eng[cyl];const x=this.ctx,sr=x.sampleRate,cyc=.04,N=round(sr*cyc*10),b=x.createBuffer(1,N,sr),d=b.getChannelData(0),r=rng(cyl*7),amp=Array.from({length:cyl},()=>.72+r()*.5),jit=Array.from({length:cyl},()=>(r()-.5)*(cyl===8?.0011:.0005));
  const body={6:[150,420],8:[95,310],10:[170,520],12:[190,610]}[cyl];
  for(let k=0;k<cyl*10;k++){const i0=floor(((k/cyl*cyc+jit[k%cyl]+cyc)%(cyc*10))*sr),A=amp[k%cyl]*(.9+r()*.2),ln=floor(sr*.02);for(let i=0;i<ln;i++){const t=i/sr;d[(i0+i)%N]+=A*(exp(-t*210)*sin(2*PI*body[0]*t)*1.1+exp(-t*420)*sin(2*PI*body[1]*t)*.7+exp(-t*900)*(r()*2-1)*.6)}}
  let m=0;for(const v of d)m=max(m,abs(v));for(let i=0;i<N;i++)d[i]/=m;return this.eng[cyl]=b},
 engine(cyl,pan){const x=this.ctx,s=x.createBufferSource(),sh=x.createWaveShaper(),f=x.createBiquadFilter(),g=x.createGain(),cv=new Float32Array(257);for(let i=0;i<257;i++){const v=i/128-1;cv[i]=Math.tanh(v*2.6)}sh.curve=cv;s.buffer=this.buf(cyl);s.loop=true;f.type='lowpass';f.frequency.value=900;f.Q.value=1.1;g.gain.value=0;let end=f;s.connect(sh).connect(f);
  if(pan&&x.createStereoPanner){const p=x.createStereoPanner();f.connect(p);end=p;s._p=p}end.connect(g).connect(this.bus);s.start(0,Math.random()*.3);return{s,f,g:g.gain,pan:s._p&&s._p.pan,node:g,stop(){try{s.stop()}catch(e){}g.disconnect()}}},
 setup(player,rivals){if(!this.ctx)return;this.clear();this.me=this.engine(player.S.cyl);this.others=rivals.map(c=>({c,e:this.engine(c.S.cyl,true)}))},
 clear(){this.me&&this.me.stop();this.me=null;this.others.forEach(o=>o.e.stop());this.others=[]},
 hush(){if(!this.ctx)return;for(const l of[this.wind,this.squeal,this.squeal2,this.road,this.crowd,this.nos,this.rain])l.g.setTargetAtTime(0,this.ctx.currentTime,.1);this.tg.gain.setTargetAtTime(0,this.ctx.currentTime,.1)},
 burst(type,f,q,dur,vol,f2,delay=0,pan=0){if(!this.ctx)return;const x=this.ctx,t=x.currentTime+delay,s=x.createBufferSource(),b=x.createBiquadFilter(),g=x.createGain();s.buffer=this.noise;b.type=type;b.Q.value=q;b.frequency.setValueAtTime(f,t);if(f2)b.frequency.exponentialRampToValueAtTime(f2,t+dur);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0008,t+dur);s.connect(b).connect(g).connect(this.bus);s.start(t,Math.random());s.stop(t+dur)},
 tone(f,dur,vol,type='sine',f2,delay=0){if(!this.ctx)return;const x=this.ctx,t=x.currentTime+delay,o=x.createOscillator(),g=x.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+dur);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0008,t+dur);o.connect(g).connect(this.bus);o.start(t);o.stop(t+dur)},
 beep(go){this.tone(go?1050:525,go?.9:.28,.35,'square');this.tone(go?2100:1050,go?.6:.2,.12)},
 crash(v){const k=clamp(v/22,.12,1);this.burst('lowpass',900,.7,.45,k*1.2,90);this.burst('bandpass',2600,2,.3,k*.6,1200);this.tone(95,.28,k*.9,'triangle',38);for(const f of[523,811,1337])this.tone(f*(.9+Math.random()*.2),.5,k*.1,'triangle')},
 scrape(){this.burst('bandpass',3100,3,.16,.16)},
 shift(up){this.burst('lowpass',1500,1,.09,.55,200);this.tone(120,.08,.4,'square',55);if(up)this.burst('bandpass',700,1.5,.14,.5,250,.04)},
 blow(){this.burst('bandpass',3800,1.4,.34,.22,1100)},
 pop(){this.burst('lowpass',1700,1.5,.07,.55+Math.random()*.4,160);this.tone(150,.06,.4,'square',60)},
 whoosh(){this.burst('bandpass',500,.8,.7,.5,3600)},
 chime(){[660,880,1320].forEach((f,i)=>this.tone(f,.5,.16,'triangle',0,i*.09))},
 horn(){[523,659,784,1047].forEach((f,i)=>{this.tone(f,.55,.2,'sawtooth',0,i*.13)})},
 rev(S){ // garage: blip the throttle of the chosen car
  if(!this.ctx||this.ctx.state!=='running')return;const e=this.engine(S.cyl),t=this.ctx.currentTime,r=e.s.playbackRate,q=S.red/3000;r.setValueAtTime(.35,t);r.exponentialRampToValueAtTime(q*.85,t+.45);r.exponentialRampToValueAtTime(.7,t+.95);r.exponentialRampToValueAtTime(q*.97,t+1.35);r.exponentialRampToValueAtTime(.38,t+2.3);
  e.f.frequency.setValueAtTime(700,t);e.f.frequency.linearRampToValueAtTime(6500,t+.45);e.f.frequency.linearRampToValueAtTime(1200,t+.9);e.f.frequency.linearRampToValueAtTime(7500,t+1.35);e.f.frequency.linearRampToValueAtTime(500,t+2.2);
  e.g.setValueAtTime(0,t);e.g.linearRampToValueAtTime(.36,t+.12);e.g.setValueAtTime(.36,t+1.5);e.g.linearRampToValueAtTime(0,t+2.6);setTimeout(()=>e.stop(),2700);if(this.lastRev)this.lastRev.g.cancelScheduledValues(t),this.lastRev.g.setTargetAtTime(0,t,.05);this.lastRev=e},
 update(p,cam,right,tun,rain,crowd,cam3){if(!this.ctx||!this.me)return;const t=this.ctx.currentTime,s=(a,v,k=.05)=>a.setTargetAtTime(v,t,k),sp=hypot(p.vx,p.vz),k=sp/p.S.top,e=this.me;
  s(e.s.playbackRate,p.rpm/3000,.025);s(e.f.frequency,420+p.load*5200+p.rpm*.35,.04);s(e.g,(.15+.2*p.load+.07*p.rpm/p.S.red)*(cam3?1.15:1));
  s(this.turbo.frequency,2200+p.rpm*.9);s(this.tg.gain,p.S.cyl<=8?p.load*max(0,p.rpm/p.S.red-.35)*.028:0);
  s(this.wind.g,k*k*.34);s(this.wind.b.frequency,350+k*1300);s(this.road.g,min(1,sp/30)*.3+(p.kerb?.55:0));s(this.road.b.frequency,p.kerb?90+abs(sin(t*sp*1.6))*220:140,.01);
  const q=clamp(p.slip,0,1);s(this.squeal.g,q*(rain?.12:.62));s(this.squeal2.g,q*q*(rain?.35:.3));s(this.squeal.b.frequency,900+k*500+sin(t*31)*60);
  s(this.nos.g,p.boosting?.2:0);s(this.rain.g,rain?(tun?.01:.07):0,.2);s(this.crowd.g,crowd*.26,.2);s(this.wet.gain,tun?.75:.05,.15);
  for(const{c,e}of this.others){const dx=c.x-cam.x,dz=c.z-cam.z,d=hypot(dx,dz)||1,vr=((c.vx-p.vx)*dx+(c.vz-p.vz)*dz)/d;s(e.s.playbackRate,c.rpm/3000*clamp(343/(343+vr*1.4),.7,1.4));s(e.g,.34/(1+(d/7)**1.5));s(e.f.frequency,500+4200*c.load/(1+d/60)+900);if(e.pan)s(e.pan,clamp((dx*right.x+dz*right.z)/d,-1,1)*.85)}}};
