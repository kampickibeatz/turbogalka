// Zniszczenia: wgniecenia, zarysowania, części odpadające z auta i odłamki.
import * as T from 'three';
import * as S from './sim.js';
const V=T.Vector3,rnd=(a,b)=>a+Math.random()*(b-a),t0=new V(),t1=new V(),t2=new V(),q0=new T.Quaternion(),m0=new T.Matrix4(),e0=new T.Euler(),c0=new T.Color(),SPK=new T.Color('#ffc46a'),SMK=new T.Color('#4a4038');
export class Wreck{
 constructor(W,api){this.W=W;this.a=api;this.d=[];const N=this.N=300,tri=new T.BufferGeometry();tri.setAttribute('position',new T.Float32BufferAttribute([-.5,0,-.3,.55,.05,-.12,-.1,.1,.55, -.5,-.03,-.3,-.1,.07,.55,.55,.02,-.12],3));tri.computeVertexNormals();
  const mk=(m)=>{const o=new T.InstancedMesh(tri,m,N);o.frustumCulled=false;o.castShadow=true;o.visible=false;for(let i=0;i<N;i++){o.setMatrixAt(i,m0.makeScale(0,0,0));o.setColorAt(i,c0.set('#fff'))}W.scene.add(o);return o};
  this.o=mk(new T.MeshStandardMaterial({color:'#fff',roughness:.28,metalness:.55,side:T.DoubleSide}));this.f=Array.from({length:N},()=>({l:0,p:new V(),v:new V(),q:new T.Quaternion(),w:new V()}));this.i=0}
 shard(p,v,col,s,l){const i=this.i=(this.i+1)%this.N,f=this.f[i];f.p.copy(p);f.v.copy(v);f.s=s;f.l=l;f.g=0;f.w.set(rnd(-16,16),rnd(-16,16),rnd(-16,16));f.q.setFromEuler(e0.set(rnd(0,6),rnd(0,6),rnd(0,6)));this.o.setColorAt(i,c0.copy(col));this.o.instanceColor.needsUpdate=true;this.o.visible=true}
 // uderzenie w auto c: punkt i kierunek w układzie auta, siła w m/s
 hit(c,p,dir,vn){const o=c.o;if(!o?.dmg)return;const D=o.dmg,k=Math.min(1,(vn-5)/30);if(k<=0)return;const n=D.n%8;D.n++;const old=D.U.uHd.value[n];if(old.w>k&&D.n>8){D.n++;}
  D.U.uHp.value[n].set(p.x,p.y,p.z,.34+k*.36);D.U.uHd.value[n].set(dir.x*(.05+k*.24),dir.y*(.03+k*.1)-.02*k,dir.z*(.05+k*.24),Math.min(1,.28+k*.95));D.hp+=k;
  const w=t2.copy(p).applyQuaternion(c.qv).add(c.o.g.position).clone(),col=o.shC,gl=c0.clone().set('#bfe0e6');
  for(let i=0;i<8+k*34;i++){t0.set(rnd(-1,1),rnd(.1,1.1),rnd(-1,1)).multiplyScalar(4+k*11).addScaledVector(c.v,.55);this.shard(w,t0,i%5===0?gl:i%4===0?c0.clone().set('#1b1d20'):i%3?col[0]:col[1],rnd(.05,.12+k*.12),rnd(4,9))}
  this.W.fx.burst(w,14+k*70|0,9+k*22,SPK,.2+k*.12,.55,3.4,20);for(let i=0;i<4+k*8;i++)this.W.dust.add(w.x,w.y,w.z,rnd(-3,3)+c.v.x*.3,rnd(1,3),rnd(-3,3)+c.v.z*.3,rnd(.5,1.1),rnd(.6,1.3),SMK,1,-.5);
  // część najbliżej uderzenia: najpierw się luzuje, potem odpada
  let b=null,m=1e9;for(const q of D.parts){if(q.off)continue;const d=t0.subVectors(q.c,p).lengthSq();if(d<m){m=d;b=q}}if(b&&m<3.6){b.dm+=k*(1.25-m*.18);if(b.dm>.78||k>.62)this.drop(c,b,dir,vn);else if(b.dm>.3)this.loose(b)}
  if(k>.8){let b2=null,m2=1e9;for(const q of D.parts){if(q.off)continue;const d=t0.subVectors(q.c,p).lengthSq();if(d<m2){m2=d;b2=q}}if(b2&&m2<4.5)this.drop(c,b2,dir,vn)}}
 loose(q){if(q.g)q.sw=1}
 drop(c,q,dir,vn){q.off=true;let src;if(q.g){q.g.visible=false;src=q.g}else{c.o.dmg.U.uOff.value.setComponent(q.k-1,1);src=q.mk()}
  const r=new T.Group(),h=new T.Group();h.position.copy(q.c).negate();r.add(h);for(const x of q.g?[...src.children]:[src]){const y=new T.Mesh(x.geometry,x.material);y.castShadow=y.receiveShadow=true;h.add(y)}
  r.position.copy(q.c).applyQuaternion(c.qv).add(c.o.g.position);r.quaternion.copy(c.qv);this.W.scene.add(r);const v=new V().copy(q.c).setY(q.c.y+.7).normalize().multiplyScalar(4+vn*.22).applyQuaternion(c.qv).addScaledVector(c.v,.72);v.y=Math.max(3.5,v.y)+rnd(0,3+vn*.08);
  this.d.push({r,v,w:new V(rnd(-7,7),rnd(-5,5),rnd(-7,7)),l:14,h:q.h||.12,own:c.o,mat:q.k?src.material:null});this.a.sound(r.position);while(this.d.length>18)this.kill(0)}
 kill(i){const d=this.d.splice(i,1)[0];this.W.scene.remove(d.r);d.mat?.dispose()}
 // auto znika albo zostaje naprawione
 fix(o){if(!o?.dmg)return;const D=o.dmg;D.n=0;D.hp=0;D.U.uHd.value.forEach(v=>v.set(0,0,0,0));D.U.uOff.value.set(0,0,0,0);for(const q of D.parts){q.off=false;q.dm=0;q.sw=0;if(q.g){q.g.visible=true;q.g.rotation.set(0,0,0);q.g.position.set(0,0,0)}}}
 clear(o){for(let i=this.d.length-1;i>=0;i--)if(!o||this.d[i].own===o)this.kill(i);if(!o)for(const f of this.f)f.l=Math.min(f.l,.001)}
 step(dt,cars,t){const gr=22;
  for(const c of cars){const D=c.o?.dmg;if(!D)continue;for(const q of D.parts)if(q.sw&&!q.off&&q.g){const a=.05+q.dm*.10+Math.sin(t*31+q.c.x*9)*Math.min(.07,c.v.length()*.0014);q.g.rotation.set(q.ax[0]*a,q.ax[1]*a,q.ax[2]*a);t0.copy(q.pv).applyEuler(q.g.rotation);q.g.position.copy(q.pv).sub(t0)}
   if(D.hp>1.6&&Math.random()<dt*Math.min(16,D.hp*4)){t0.set(rnd(-.3,.3),.2,c.o.kind===0?-1.1:1.3).applyQuaternion(c.qv).add(c.o.g.position);this.W.dust.add(t0.x,t0.y,t0.z,c.v.x*.3,rnd(1.5,3),c.v.z*.3,rnd(.8,1.5),rnd(.5,.9),SMK,D.hp>3?.4:1.1,-1)}}
  for(let i=this.d.length-1;i>=0;i--){const d=this.d[i],p=d.r.position;d.l-=dt;if(d.l<=0){this.kill(i);continue}if(!d.rest){d.v.y-=gr*dt;p.addScaledVector(d.v,dt);const s=d.w.length();if(s>.01)d.r.quaternion.premultiply(q0.setFromAxisAngle(t0.copy(d.w).divideScalar(s),s*dt));const h=S.sdf(p.x,p.y-this.W.dune(p.x,p.z)*(p.y<2?1:0),p.z);if(h<d.h){S.normal(p,t1);p.addScaledVector(t1,d.h-h);const vn=d.v.dot(t1);if(vn<0){d.v.addScaledVector(t1,-vn*1.38);d.v.multiplyScalar(.72);d.w.multiplyScalar(.55).add(t0.set(d.v.z,0,-d.v.x).multiplyScalar(.35));if(vn<-5)for(let k=0;k<4;k++)this.W.dust.add(p.x,.2,p.z,rnd(-2,2),1,rnd(-2,2),.7,.8,c0.set('#c49a66'),1,.5);if(d.v.lengthSq()<1.6&&t1.y>.9)d.rest=1}}}
   // kolejne auto odkopuje leżącą część
   for(const c of cars){t0.subVectors(p,c.p);if(t0.lengthSq()<4.2&&c.v.lengthSq()>30){d.rest=0;d.v.copy(c.v).multiplyScalar(.8).addScaledVector(t0.normalize(),6);d.v.y=Math.abs(d.v.y)+5;d.w.set(rnd(-9,9),rnd(-9,9),rnd(-9,9))}}
   if(d.l<1)d.r.scale.setScalar(Math.max(.01,d.l))}
  if(this.o.visible){let n=0;for(let i=0;i<this.N;i++){const f=this.f[i];if(f.l<=0)continue;n++;f.l-=dt;if(!f.g){f.v.y-=gr*dt;f.p.addScaledVector(f.v,dt);const s=f.w.length();if(s>.01)f.q.premultiply(q0.setFromAxisAngle(t0.copy(f.w).divideScalar(s),s*dt));const h=this.W.dune(f.p.x,f.p.z)+.05;if(f.p.y<h){f.p.y=h;if(Math.abs(f.v.y)<2.4)f.g=1;f.v.y*=-.36;f.v.x*=.6;f.v.z*=.6;f.w.multiplyScalar(.5)}}m0.compose(f.p,f.q,t1.setScalar(f.s*Math.min(1,Math.max(0,f.l*2))));this.o.setMatrixAt(i,m0)}this.o.instanceMatrix.needsUpdate=true;if(!n)this.o.visible=false}}}
// odległość punktu styku od środka auta: rzut kierunku na bryłę
const EX=new V(.92,.34,1.95);
export function contact(a,b,out,dir){dir.subVectors(b.p,a.p);dir.applyQuaternion(q0.copy(a.q).invert());const l=dir.length()||1;const k=Math.min(EX.x/Math.max(1e-3,Math.abs(dir.x)),EX.y/Math.max(1e-3,Math.abs(dir.y)),EX.z/Math.max(1e-3,Math.abs(dir.z)));out.copy(dir).multiplyScalar(k);out.x+=rnd(-.22,.22);out.z+=rnd(-.3,.3);out.x=S.clamp(out.x,-EX.x,EX.x);out.z=S.clamp(out.z,-EX.z,EX.z);out.y=S.clamp(out.y-.05+rnd(-.12,.16),-.35,.25);dir.divideScalar(-l);dir.y*=.4;return out}
