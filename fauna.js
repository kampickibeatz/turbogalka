// Orły nad areną, kurczak wyrzucany przez kibica i pióra.
import * as T from 'three';
import * as S from './sim.js';
import {part} from './beasts.js';
const V=T.Vector3,{clamp}=S,rnd=(a,b)=>a+Math.random()*(b-a),sm=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const HOLD=1.3,GR=18,SC=1.4,LIVE=45,GAP=60; // rzut po HOLD sekundach, ciążenie kury, skala, czas na arenie, minimalny odstęp między kurczakami
const t0=new V(),t1=new V(),q0=new T.Quaternion(),m0=new T.Matrix4(),e0=new T.Euler(),c0=new T.Color(),WH=new T.Color('#fff7e6'),SAND=new T.Color('#c49a66');

// ---- orły: kilka krąży tak, żeby ich cień szedł po piasku, reszta daleko nad miastem
class Birds{
 constructor(W){const g=part('orzel',0),far=part('orzel',1);this.b=[];if(!g)return;const sd=W.sunDir,mk=(geo,L,sh)=>{geo.translate(0,-1,0);const F=new T.InstancedBufferAttribute(new Float32Array(L.length*2),2);F.setUsage(T.DynamicDrawUsage);geo.setAttribute('aF',F);
   const bend=s=>{s.vertexShader='attribute vec2 aF;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n{float ax=abs(position.x),sx=sign(position.x),w=max(0.,ax-.08),v=max(0.,ax-.7);float a=aF.x*smoothstep(0.,.25,w);transformed.y+=sin(a)*w+sin(aF.y)*v;transformed.x-=sx*((1.-cos(a))*w+(1.-cos(aF.y))*v);}')};
   const m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});m.onBeforeCompile=bend;const o=new T.InstancedMesh(geo,m,L.length);const d=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide});d.onBeforeCompile=bend;o.customDepthMaterial=d;o.castShadow=sh;o.frustumCulled=false;o.instanceMatrix.setUsage(T.DynamicDrawUsage);W.scene.add(o);this.b.push({o,L,F})};
  const near=[[-8,-52,30,58,1],[14,30,38,72,-1],[-20,64,26,50,1],[6,-6,50,88,-1]].map(([x,z,r,h,d])=>({x:x+sd.x*h/sd.y,z:z+sd.z*h/sd.y,r,h,sp:d*(8.5+Math.random()*2)/r,a:rnd(0,6.3),s:rnd(3.7,4.4),p:rnd(0,20)}));
  const L=[];for(const[x,z,h]of[[330,-60,120],[-120,380,150]])for(let i=0;i<3;i++)L.push({x:x+i*16,z:z+i*11,r:70+i*9,h:h+i*7,sp:.12,a:i*.5+x,s:rnd(3.4,4),p:rnd(0,20)});
  mk(g,near,true);mk(far,L,false)}
 step(dt,t){for(const{o,L,F}of this.b){L.forEach((b,i)=>{b.a+=b.sp*dt;const cy=(t*.09+b.p*.37)%1,fl=sm(0,.05,cy)*sm(.3,.22,cy);b.ph=(b.ph||b.p)+dt*(3+fl*3.4);const r=b.r*(1+.16*Math.sin(b.a*2.3+b.p)),x=b.x+Math.cos(b.a)*r,z=b.z+Math.sin(b.a)*r*1.15,y=b.h+Math.sin(t*.23+b.p)*3.5+fl*1.2;
   if(b.lx===undefined){b.lx=x-Math.sin(b.a)*Math.sign(b.sp)*-.1;b.lz=z-Math.cos(b.a)*Math.sign(b.sp)*.1;b.yaw=0}const dx=x-b.lx,dz=z-b.lz;if(dx*dx+dz*dz>1e-7)b.yaw=Math.atan2(dx,dz);b.lx=x;b.lz=z;
   e0.set(-.04-fl*.1+Math.sin(t*.7+b.p)*.03,b.yaw,Math.sign(b.sp)*(.3+.1*Math.sin(t*.5+b.p)),'YXZ');m0.compose(t0.set(x,y,z),q0.setFromEuler(e0),t1.setScalar(b.s));o.setMatrixAt(i,m0);
   F.setXY(i,.13+fl*(Math.sin(b.ph)*.62+.05)+Math.sin(t*1.3+b.p)*.02,.12+fl*Math.sin(b.ph-1.15)*.62)});o.instanceMatrix.needsUpdate=true;F.needsUpdate=true}}}

// ---- pióra: opadają zygzakiem i kładą się na piasku
class Feathers{
 constructor(W){this.W=W;const N=this.N=260,c=document.createElement('canvas');c.width=64;c.height=192;const g=c.getContext('2d');g.lineCap='round';for(let i=0;i<150;i++){const t=i/150,y=184-t*176,w=27*Math.pow(Math.sin(Math.min(1,t*1.12+.06)*Math.PI*.93),.55)*(t<.14?.5+t*3.5:1);for(const s of[-1,1]){if(Math.random()<.035)continue;g.strokeStyle=`hsl(38,45%,${92-Math.random()*14}%)`;g.lineWidth=2.4;g.beginPath();g.moveTo(32,y);g.quadraticCurveTo(32+s*w*.6,y-4,32+s*w*(.9+Math.random()*.1),y-13);g.stroke()}}g.strokeStyle='#d8c59b';g.lineWidth=3;g.beginPath();g.moveTo(32,190);g.lineTo(32,14);g.stroke();
  const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=4;const q=new T.PlaneGeometry(.46,1.02,2,5),P=q.attributes.position;for(let i=0;i<P.count;i++)P.setZ(i,P.getY(i)**2*.28-Math.abs(P.getX(i))*.22);q.computeVertexNormals();
  const o=this.o=new T.InstancedMesh(q,new T.MeshLambertMaterial({map:tx,alphaTest:.42,side:T.DoubleSide,emissive:'#fff',emissiveMap:tx,emissiveIntensity:.42}),N);o.castShadow=true;o.frustumCulled=false;o.visible=false;this.f=[];for(let i=0;i<N;i++){this.f.push({l:0,p:new V(),v:new V(),q:new T.Quaternion(),w:new V()});o.setMatrixAt(i,m0.makeScale(0,0,0));o.setColorAt(i,c0.set('#fff'))}this.i=0;W.scene.add(o)}
 add(p,vx,vy,vz,s,l){const i=this.i=(this.i+1)%this.N,f=this.f[i];f.p.copy(p);f.v.set(vx,vy,vz);f.s=s;f.l=f.L=l;f.g=0;f.h=rnd(0,6.3);f.w.set(rnd(-9,9),rnd(-6,6),rnd(-9,9));f.q.setFromEuler(e0.set(rnd(0,6),rnd(0,6),rnd(0,6)));this.o.setColorAt(i,c0.set(['#ffffff','#fff3dc','#ffffff','#e6c79a'][Math.random()*4|0]));this.o.instanceColor.needsUpdate=true;this.o.visible=true}
 burst(p,v){for(let i=0;i<190;i++){const a=rnd(0,6.283),b=rnd(-.35,1),k=Math.sqrt(1-b*b),s=rnd(5,30)*(i<60?1.25:1);t0.set(p.x+rnd(-.5,.5),p.y+rnd(.2,1.6),p.z+rnd(-.5,.5));this.add(t0,Math.cos(a)*k*s+v.x*rnd(.1,.75),Math.max(1,b*s*.9+rnd(3,12)),Math.sin(a)*k*s+v.z*rnd(.1,.75),i%3?rnd(.45,.85):rnd(.9,1.35),rnd(5,10))}
  const D=this.W.dust;for(let i=0;i<46;i++){const a=rnd(0,6.283),s=rnd(2,13);D.add(p.x,p.y+rnd(.3,1.6),p.z,Math.cos(a)*s+v.x*.3,rnd(1,8),Math.sin(a)*s+v.z*.3,rnd(.5,1.2),rnd(.7,1.7),WH,1.15,3)}for(let i=0;i<18;i++){const a=i/18*6.283;D.add(p.x,p.y+.3,p.z,Math.cos(a)*7,1.4,Math.sin(a)*7,1,1.4,SAND,1,.5)}}
 clear(){for(const f of this.f)f.l=Math.min(f.l,.001)}
 step(dt,t){if(!this.o.visible)return;let n=0;for(let i=0;i<this.N;i++){const f=this.f[i];if(f.l<=0)continue;f.l-=dt;n++;if(!f.g){const k=Math.exp(-dt*2.7);f.v.x*=k;f.v.z*=k;f.v.y=(f.v.y+1.7)*Math.exp(-dt*2.3)-1.7;const c=clamp(1-(Math.abs(f.v.x)+Math.abs(f.v.z))*.08,0,1);f.p.x+=(f.v.x+Math.sin(t*2.6+f.h)*2.1*c)*dt;f.p.z+=(f.v.z+Math.cos(t*2.1+f.h*1.7)*1.7*c)*dt;f.p.y+=f.v.y*dt;f.w.multiplyScalar(Math.exp(-dt*.9));
    e0.set(f.w.x*dt+Math.sin(t*3+f.h)*c*dt*2.2,f.w.y*dt,f.w.z*dt+Math.cos(t*2.6+f.h)*c*dt*2.2);f.q.multiply(q0.setFromEuler(e0)).normalize();
    const s=S.sdf(f.p.x,Math.max(f.p.y,.2),f.p.z);if(s<.15&&f.p.y>1.5){S.normal(f.p,t0);f.p.addScaledVector(t0,.15-s);f.v.multiplyScalar(.3)}const h=this.W.dune(f.p.x,f.p.z)+.09;if(f.p.y<h){f.p.y=h;f.g=1;f.a=rnd(0,6.3)}}
   else f.q.slerp(q0.setFromEuler(e0.set(-Math.PI/2+.12,0,f.a)),Math.min(1,dt*7));
   m0.compose(f.p,f.q,t1.setScalar(f.s*clamp(f.l/.7,0,1)));this.o.setMatrixAt(i,m0)}this.o.instanceMatrix.needsUpdate=true;if(!n)this.o.visible=false}}

// ---- model kurczaka złożony z tułowia, skrzydeł i nóg
class Hen{
 constructor(W){const g=this.g=new T.Group(),m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),me=(n,y)=>{const q=part(n,0)||new T.SphereGeometry(.4,16,12).translate(0,1,0);if(!q.attributes.color)q.setAttribute('color',new T.BufferAttribute(new Float32Array(q.attributes.position.count*3).fill(.9),3));q.translate(0,-y,0);const o=new T.Mesh(q,m);o.castShadow=o.receiveShadow=true;return o};
  this.b=new T.Group();this.b.position.y=.8;this.b.add(me('kura',.8));g.add(this.b);this.w=[];this.l=[];const bas=(x,y,z)=>new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(new V(...x),new V(...y),new V(...z)));this.cl=bas([-.1,-.16,-.982],[.99,-.1,-.085],[-.085,-.982,.169]).normalize();
  for(const e of[1,-1]){const s=new T.Group();s.scale.x=e;const p=new T.Group();p.position.set(.29,.2,.2);p.add(me('kskrzydlo',1));s.add(p);this.b.add(s);this.w.push(p);const l=new T.Group();l.position.set(e*.15,.72,-.02);l.add(me('knoga',.72));g.add(l);this.l.push(l)}
  g.scale.setScalar(SC);g.visible=false;this.ph=0;this.fl=0;W.scene.add(g)}
 pose(dt,t,st,sp){this.ph+=dt*(sp*1.55);const run=st===2&&sp>.6,air=st!==2,fr=Math.sin(this.ph);this.fl+=((air?1:sp>9?.45:0)-this.fl)*Math.min(1,dt*9);const fp=Math.sin(t*(air?34:26));
  this.w.forEach(p=>{e0.set(0,.25,.35+fp*.85);p.quaternion.copy(this.cl).slerp(q0.setFromEuler(e0),this.fl)});
  this.l.forEach((l,i)=>{const s=i?-1:1;l.rotation.x+=((air?.9+Math.sin(t*22+i*3)*.4:run?s*fr*Math.min(.95,.4+sp*.05):0)-l.rotation.x)*Math.min(1,dt*30);l.position.y=.72+(run?Math.max(0,s*Math.cos(this.ph))*.13:0)});
  const peck=st===2&&!run?Math.max(0,Math.sin(t*2.1))**.5*(.75+Math.sin(t*15)*.16):0;this.b.rotation.x+=((air?-.25+Math.sin(t*13)*.16:peck+(run?.12+Math.sin(this.ph*2)*.07:0))-this.b.rotation.x)*Math.min(1,dt*14);this.b.rotation.z=run?fr*.09:air?Math.sin(t*17)*.13:0;this.b.position.y=.8+(run?Math.abs(fr)*.07:0)}}

// ---- stan: 0 w łapie kibica, 1 rzut, 2 biega, 3 ucieka na trybuny, 4 koniec
export class Fauna{
 constructor(W,api){this.W=W;this.a=api;this.birds=new Birds(W);this.fe=new Feathers(W);this.hen=new Hen(W);this.th=W.crowd.th;this.k=null;this.cool=1e9;this.id=1+(Math.random()*1e6|0);this.kd=0;this.t=0;this.tr=null;this.foot=0}
 reset(on){this.k=null;this.cool=on?rnd(10,20):1e9;this.kd=0;this.fe.clear();this.tr=null}
 seat(x,z){let b=null,d=1e9;for(const s of this.W.crowd.front){const q=(s.x-x)**2+(s.z-z)**2;if(q<d){d=q;b=s}}return b}
 throw(){const F=this.W.crowd.front.filter(s=>Math.abs(s.z)<S.HZ-34);if(!F.length)return;const s=F[Math.random()*F.length|0];this.k={id:++this.id,st:0,p:new V(),v:new V(),yaw:s.ry,t:0,s,who:-1,off:new V(),w:0};this.hand(this.k);this.cool=GAP+rnd(0,25);this.say(this.k)}
 say(k){this.a.sound('lot',k.p);this.a.toast('Kurczak na arenie!')}
 arm(t){return t<.45?sm(0,.45,t)*2.45:t<HOLD-.2?2.45+sm(HOLD-.5,HOLD-.2,t)*.6:3.05-sm(HOLD-.2,HOLD+.06,t)*2.1-sm(HOLD+.25,HOLD+.8,t)*.95}
 lean(t){return -.16*sm(HOLD-.5,HOLD-.2,t)+.42*sm(HOLD-.2,HOLD+.05,t)-.26*sm(HOLD+.25,HOLD+.8,t)}
 // dłoń kibica w świecie, te same obroty co w shaderze trybun
 hand(k){const a=this.arm(k.t),s=k.s;let x=-.6,y=1.45-.45*Math.cos(a)+.42*Math.sin(a),z=.45*Math.sin(a)+.42*Math.cos(a);z+=this.lean(k.t)*y;const c=Math.cos(s.ry),n=Math.sin(s.ry);k.p.set(s.x+(x*c+z*n)*s.s,s.y+y*s.s-1.05*SC,s.z+(-x*n+z*c)*s.s)}
 step(dt,play){const k=this.k,h=this.a.host();if(play)this.cool-=dt;if(h&&play&&this.cool<=0&&(!k||k.st===4))return this.throw();if(!k||k.st===4)return;k.t+=dt;const p=k.p,v=k.v;
  if(k.st===0){this.hand(k);if(k.t>=HOLD&&h){const s=Math.sign(k.s.x),D=1.75,x=s*rnd(S.HX-S.R-36,S.HX-S.R-12),z=clamp(k.s.z+rnd(-18,18),-S.HZ+34,S.HZ-34);v.set((x-p.x)/D,-p.y/D+GR*D/2,(z-p.z)/D);k.st=1;k.t=0}return}
  if(k.st===1||k.st===3){v.y-=GR*dt;p.addScaledVector(v,dt);k.yaw+=dt*(k.st===1?4:0);if(k.st===1&&p.y<=0){p.y=0;k.st=2;k.t=0;v.y=0;k.yaw=Math.atan2(v.x,v.z);k.land=1}if(k.st===3&&k.t>k.T&&h){k.st=4;k.who=-2}}
  else if(k.st===2){if(h)this.run(k,dt);p.x+=v.x*dt;p.z+=v.z*dt}
  // rozjechanie: każdy liczy własne auto, więc trafienie jest natychmiastowe
  t1.copy(p);t1.y+=.9;const C=this.a.cars();for(let i=0;i<C.length;i++){const c=C[i];if(!this.a.ctl(i))continue;t0.subVectors(t1,c.p);if(t0.lengthSq()>20)continue;q0.copy(c.q).invert();const rv=Math.hypot(c.v.x-v.x,c.v.y-v.y,c.v.z-v.z);t0.applyQuaternion(q0);if(Math.abs(t0.x)<1.75&&Math.abs(t0.z)<2.95&&Math.abs(t0.y)<1.9){if(rv>7)return this.kill(c.v,i);if(h&&k.st===2){const a=Math.atan2(p.x-c.p.x,p.z-c.p.z);p.x+=Math.sin(a)*8*dt;p.z+=Math.cos(a)*8*dt}}}
  const b=this.a.ball();if(this.a.mine()&&t1.distanceToSquared(b.p)<(S.BR+.85)**2&&b.v.length()>4)this.kill(b.v,-1)}
 run(k,dt){const p=k.p,v=k.v;let sp,hd=k.w,n=null,d=26;for(const c of this.a.cars()){const q=Math.hypot(c.p.x-p.x,c.p.z-p.z);if(q<d){d=q;n=c}}
  const D=S.sdf(p.x,20,p.z),out=k.t>LIVE;
  if(out){sp=12;hd=Math.atan2(Math.sign(p.x)||1,0);if(D<S.R+3){const s=this.seat(p.x+Math.sign(p.x)*20,p.z);k.st=3;k.T=1.5;k.t=0;v.set((s.x-p.x)/1.5,(s.y+1.5-p.y)/1.5+GR*.75,(s.z-p.z)/1.5);k.yaw=Math.atan2(v.x,v.z);return}}
  else if(n){sp=12.5;const vl=Math.hypot(n.v.x,n.v.z);let ax=(p.x-n.p.x)/(d+.1),az=(p.z-n.p.z)/(d+.1);if(vl>8){const sd=Math.sign(n.v.x*az-n.v.z*ax)||1;ax+=-n.v.z/vl*sd*1.5;az+=n.v.x/vl*sd*1.5}hd=Math.atan2(ax,az)+Math.sin(k.t*5)*.5;k.w=hd;k.id2=k.t+1.4}
  else{const c=Math.sin(k.t*.55+k.id)+Math.sin(k.t*.23+k.id*2);sp=k.t<(k.id2||2.5)?10:c>.55?0:5.5;k.w+=(Math.sin(k.t*1.3+k.id)+Math.sin(k.t*.7)*.8)*dt;hd=k.w}
  if(D<S.R+9&&!out){t0.set(S.sdf(p.x+.5,20,p.z)-S.sdf(p.x-.5,20,p.z),0,S.sdf(p.x,20,p.z+.5)-S.sdf(p.x,20,p.z-.5));if(t0.lengthSq()<1e-6)t0.set(-p.x,0,-p.z);t0.normalize();const w=clamp((S.R+9-D)/6,0,1)*2.4;hd=Math.atan2(Math.sin(hd)+t0.x*w,Math.cos(hd)+t0.z*w);k.w=hd;sp=Math.max(sp,5.5)}
  const e=Math.atan2(Math.sin(hd-k.yaw),Math.cos(hd-k.yaw));if(sp>.1)k.yaw+=clamp(e,-7*dt,7*dt);const c=Math.hypot(v.x,v.z),s=c+(sp-c)*Math.min(1,dt*6);v.set(Math.sin(k.yaw)*s,0,Math.cos(k.yaw)*s);if(D<S.R+1&&!out){p.x+=t0.x*dt*8;p.z+=t0.z*dt*8}}
 kill(v,who,quiet){const k=this.k;if(!k||k.st===4)return;k.st=4;k.t=0;k.who=who;k.v.set(v.x,v.y,v.z);if(!this.a.host())this.kd=k.id;this.poof(k.p,k.v);this.a.killed(k,who);if(who>=0)this.tr={i:who,t:1.1}}
 poof(p,v){this.fe.burst(p,v);this.a.sound('bum',p)}
 // ---- sieć
 pack(){const k=this.k,r=x=>Math.round(x*100)/100;return k?[k.id,k.st,r(k.p.x),r(k.p.y),r(k.p.z),r(k.v.x),r(k.v.y),r(k.v.z),r(k.yaw%6.2832),r(k.t),r(k.s.x),r(k.s.z),k.who]:null}
 recv(a){if(!Array.isArray(a)||a.length!==13||!a.every(x=>Number.isFinite(x)&&Math.abs(x)<1e7)){if(a===null||a===undefined)this.k=null;return}let k=this.k;const st=clamp(a[1]|0,0,4);
  if(!k||k.id!==a[0]){const s=this.seat(a[10],a[11]);if(!s)return;k=this.k={id:a[0],st,p:new V(a[2],a[3],a[4]),v:new V(a[5],a[6],a[7]),yaw:a[8],t:a[9],s,who:a[12],off:new V(),w:a[8]};this.id=Math.max(this.id,a[0]);this.cool=GAP+rnd(0,25);if(st===0)this.say(k);return}
  if(k.st===4)return;if(st===4){if(a[12]!==-2){t0.set(a[5],a[6],a[7]);this.kill(t0.clone(),a[12]);this.kd=0}else{k.st=4;k.who=-2}return}
  if(st===0&&k.st>0)return;if(st===2&&k.st===1)k.land=1;const o=k.st===0?null:t0.copy(k.p).add(k.off);k.st=st;if(Math.abs(k.t-a[9])>.3||st!==0)k.t=a[9];if(st===0)return;const L=.05;k.p.set(a[2]+a[5]*L,Math.max(0,a[3]+a[6]*L),a[4]+a[7]*L);k.v.set(a[5],a[6],a[7]);if(o){k.off.copy(o).sub(k.p);if(k.off.lengthSq()>60)k.off.set(0,0,0)}k.yaw=a[8];k.w=a[8];if(st===3&&!k.T)k.T=1.5}
 // ---- powtórki
 snap(){const k=this.k;return k?[k.p.x,k.p.y,k.p.z,k.yaw,k.st,k.v.x,k.v.y,k.v.z]:null}
 draw(dt,r,A,B,u){const t=this.t+=dt,g=this.hen.g,W=this.W;this.birds.step(dt,t);let k=this.k;
  if(r){if(!this.rp){this.rp=1;this.fe.clear();this.fe.step(.01,t);this.ls=9}if(A&&B&&A[4]===4&&this.ls<4&&this.ls>=0&&Math.hypot(A[5],A[7])>0)this.poof(t0.set(A[0],A[1],A[2]).clone(),{x:A[5],y:A[6],z:A[7]});this.ls=A?A[4]:9;
   g.visible=!!A&&A[4]<4;if(g.visible){const b=B&&B[4]<4?B:A,l=i=>A[i]+(b[i]-A[i])*u;g.position.set(l(0),l(1),l(2));const e=Math.atan2(Math.sin(b[3]-A[3]),Math.cos(b[3]-A[3]));g.rotation.y=A[3]+e*u;if(A[4]===2)g.position.y=W.dune(g.position.x,g.position.z);this.hen.pose(dt,t,A[4],Math.hypot(A[5],A[7]))}this.th.value.set(1e5,1e5,0,0)}
  else{this.rp=0;const on=k&&k.st<4;g.visible=!!on;const tt=!k?9:k.st===0?k.t:HOLD+k.t;if(k&&tt<HOLD+.9&&k.st<2)this.th.value.set(k.s.x,k.s.z,this.arm(tt),this.lean(tt));else this.th.value.set(1e5,1e5,0,0);
   if(on){k.off.multiplyScalar(Math.exp(-dt*10));g.position.copy(k.p).add(k.off);const sp=Math.hypot(k.v.x,k.v.z);if(k.st===2)g.position.y=W.dune(k.p.x,k.p.z);k.dy=k.dy===undefined?k.yaw:k.dy+Math.atan2(Math.sin(k.yaw-k.dy),Math.cos(k.yaw-k.dy))*Math.min(1,dt*16);g.rotation.y=k.dy;this.hen.pose(dt,t,k.st,sp);
    if(k.land){k.land=0;for(let i=0;i<16;i++){const a=i/16*6.283;W.dust.add(k.p.x,.3,k.p.z,Math.cos(a)*5,1.5,Math.sin(a)*5,.9,1.3,SAND,1,.5)}for(let i=0;i<9;i++)this.fe.add(t0.copy(k.p).setY(1.2),rnd(-6,6),rnd(3,7),rnd(-6,6),rnd(.4,.7),rnd(2,4))}
    if(k.st===2&&sp>1){this.foot+=sp*dt;if(this.foot>1.15){this.foot=0;this.fs=!this.fs;const s=this.fs?.2:-.2;W.tracks.stamp(k.p.x+Math.cos(k.yaw)*s,k.p.z-Math.sin(k.yaw)*s,.26,.34);if(sp>8&&Math.random()<.5)W.dust.add(k.p.x,.2,k.p.z,rnd(-1,1),1,rnd(-1,1),.6,.7,SAND,1,.5)}if(sp>9&&Math.random()<dt*1.6)this.fe.add(t0.copy(k.p).setY(1.3),rnd(-3,3),rnd(2,4),rnd(-3,3),rnd(.35,.55),rnd(2,4))}
    if(k.st===1&&Math.random()<dt*9)this.fe.add(g.position,rnd(-2,2),1,rnd(-2,2),rnd(.4,.7),rnd(2,4));
    if(k.st===2&&(this.cl=(this.cl||2)-dt)<0){this.cl=rnd(2.2,4.5);this.a.sound('ko',k.p)}}
   // pióra zostają chwilę na masce
   if(this.tr){const c=this.a.cars()[this.tr.i];this.tr.t-=dt;if(!c||this.tr.t<0)this.tr=null;else if(Math.random()<dt*26)this.fe.add(t0.copy(c.p).setY(c.p.y+.9),c.v.x*.55+rnd(-2,2),rnd(2,5),c.v.z*.55+rnd(-2,2),rnd(.4,.8),rnd(3,6))}}
  this.fe.step(dt,t)}}
