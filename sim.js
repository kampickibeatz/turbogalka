// Fizyka: arena jako pole odległości (SDF), auta, piłka, boty.
import {Vector3 as V,Quaternion as Q} from 'three';
export const HX=92,HZ=138,H=50,RC=46,R=14,BR=2.3,GW=16,GD=13,RIDE=.75;
const G=20,GB=21,EXT=new V(.98,.5,1.8),Y=new V(0,1,0);
export const clamp=(x,a,b)=>x<a?a:x>b?b:x;
function out2(x,z){const a=Math.abs(x)-(HX-RC),b=Math.abs(z)-(HZ-RC);return Math.hypot(Math.max(a,0),Math.max(b,0))+Math.min(Math.max(a,b),0)-RC}
// tryb 1v1v1: trzecia bramka w długiej ścianie, środek gry w punkcie równo odległym od wszystkich trzech
export const TRI={on:0},TX=(HX*HX-HZ*HZ)/(2*HX),GOALS=[[0,-HZ],[0,HZ],[HX,0]];
// wnęka bramki: pudełko o wysokości R wchodzące w rampę i GD metrów za linię
export const GR=4;const GZ0=HZ-R-4,GZ=(GZ0+HZ+GD)/2,GH2=(HZ+GD-GZ0)/2;
export function sdf(x,y,z){const a=out2(x,z)+R,b=Math.abs(y-H/2)-H/2+R,d=R-Math.hypot(Math.max(a,0),Math.max(b,0))-Math.min(Math.max(a,b),0);
 if(TRI.on&&x>HX-R-4&&Math.abs(z)<=GW+3&&y<=R+3){const p=Math.abs(z)-GW+GR,q=Math.abs(y-R/2)-R/2+GR,r=Math.abs(x-(HX-R-4+HX+GD)/2)-GH2+GR;return Math.max(d,GR-Math.hypot(Math.max(p,0),Math.max(q,0),Math.max(r,0))-Math.min(Math.max(p,q,r),0))}
 if(Math.abs(z)<GZ0||Math.abs(x)>GW+3||y>R+3)return d;
 const p=Math.abs(x)-GW+GR,q=Math.abs(y-R/2)-R/2+GR,r=Math.abs(Math.abs(z)-GZ)-GH2+GR,g=GR-Math.hypot(Math.max(p,0),Math.max(q,0),Math.max(r,0))-Math.min(Math.max(p,q,r),0);return Math.max(d,g)}
export function normal(p,o){const e=.04;return o.set(sdf(p.x+e,p.y,p.z)-sdf(p.x-e,p.y,p.z),sdf(p.x,p.y+e,p.z)-sdf(p.x,p.y-e,p.z),sdf(p.x,p.y,p.z+e)-sdf(p.x,p.y,p.z-e)).normalize()}

export const PADS=[];
for(const s of[-1,1]){for(const x of[-66,66])PADS.push({x,z:s*92,big:1,cd:0});PADS.push({x:s*68,z:0,big:1,cd:0});for(const x of[-30,30])PADS.push({x,z:s*40,cd:0})}

export const newCar=team=>({team,p:new V(),v:new V(),q:new Q(),w:new V(),off:new V(),qv:new Q(),turbo:40,ground:true,airT:0,jumpT:0,flipT:0,flipAx:new V(),dbl:true,yaw:0,burn:false,steer:0,pj:false,spin:0,stuck:0,rev:0,err:new V(),errT:0,seen:0,drift:false});
export const newBall=()=>({p:new V(0,BR,0),v:new V(),w:new V(),q:new Q(),off:new V(),last:-1});
export function spawn(c,i){if(TRI.on){const g=GOALS[i%3],dx=g[0]-TX,dz=g[1],l=Math.hypot(dx,dz);c.p.set(TX+dx/l*66,RIDE,dz/l*66);c.q.setFromAxisAngle(Y,Math.atan2(-dx,-dz));return zero(c)}
 const n=i>>1,s=c.team?1:-1,x=[0,-30,30][n]*s;
 c.p.set(x,RIDE,s*(n?64:74));c.q.setFromAxisAngle(Y,Math.atan2(-x,-c.p.z));zero(c)}
function zero(c){c.qv.copy(c.q);c.v.set(0,0,0);c.w.set(0,0,0);c.off.set(0,0,0);c.turbo=40;c.flipT=c.jumpT=c.airT=c.yaw=0;c.dbl=true;c.ground=true;c.burn=false;c.stuck=c.rev=0}

const n=new V(),up=new V(),f=new V(),r=new V(),t=new V(),u=new V(),dq=new Q(),iq=new Q();
function rot(q,ax,a){dq.setFromAxisAngle(ax,a);q.premultiply(dq).normalize()}
function align(c,k){t.crossVectors(up,n);const s=t.length(),a=Math.atan2(s,up.dot(n));if(a<1e-4)return;if(s<1e-3)t.copy(f);else t.divideScalar(s);rot(c.q,t,a*k)}
export function stepCar(c,i,dt){
 let h=sdf(c.p.x,c.p.y,c.p.z);normal(c.p,n);up.set(0,1,0).applyQuaternion(c.q);f.set(0,0,1).applyQuaternion(c.q);
 c.jumpT-=dt;const jp=i.jump&&!c.pj;c.pj=i.jump;c.steer+=(i.steer-c.steer)*Math.min(1,dt*26);
 const g=c.ground=h<1.25&&up.dot(n)>.42&&c.jumpT<=0;c.burn=!!i.turbo&&c.turbo>0;if(c.burn)c.turbo=Math.max(0,c.turbo-26*dt);else c.turbo=Math.min(100,c.turbo+3.4*dt);
 c.v.y-=G*dt;c.drift=false;let ev=null;
 if(g){
  c.airT=0;c.dbl=true;c.pg=Math.sign(i.pitch||0);c.hold=0;c.flipT=0;align(c,Math.min(1,15*dt));f.set(0,0,1).applyQuaternion(c.q);f.addScaledVector(n,-f.dot(n)).normalize();r.crossVectors(f,n);
  const vn=c.v.dot(n);let a=(RIDE-h)*240-vn*26;if(n.y<.35&&c.v.lengthSq()<70)a=Math.max(0,a);c.v.addScaledVector(n,a*dt);
  let vf=c.v.dot(f);const vs=c.v.dot(r),T=i.thr;let acc=0;
  if(Math.abs(T)>.05){if(vf*T<-.5)acc=T*58;else if(Math.abs(vf)<38*Math.abs(T))acc=T*42*(1-Math.abs(vf)/43)+T*3}else acc=-clamp(vf*2,-7,7);
  if(c.burn&&vf<61)acc+=36;c.v.addScaledVector(f,acc*dt);
  c.drift=!!i.drift&&Math.abs(vf)>6;c.v.addScaledVector(r,-vs*(1-Math.exp(-(c.drift?2:13)*dt)));
  vf=c.v.dot(f);const rad=4.4+Math.abs(vf)*.36;c.yaw+=(c.steer*vf/rad*(c.drift?1.9:1)-c.yaw)*Math.min(1,24*dt);
  rot(c.q,n,-c.yaw*dt);t.copy(n);if(!c.drift)c.v.applyAxisAngle(t,-c.yaw*dt);c.w.copy(n).multiplyScalar(-c.yaw);
  if(jp){c.v.addScaledVector(n,10);c.jumpT=.12;c.hold=.2;ev='jump'}
 }else{
  c.airT+=dt;
  // przytrzymany skok = wyższy skok
  if(c.hold>0){if(i.jump){c.v.addScaledVector(up,13*dt);c.hold-=dt}else c.hold=0}
  // gaz wciśnięty jeszcze na ziemi nie wbija nosa w murawę; pochylenie działa po puszczeniu i ponownym wciśnięciu
  let pit=i.pitch;if(c.pg){if(Math.sign(pit||0)!==c.pg||c.airT>.16)c.pg=0;else pit=0}
  if(c.burn)c.v.addScaledVector(f,27*dt);
  if(jp&&c.dbl&&c.airT<1.7&&c.flipT<=0){c.dbl=false;ev='jump';const m=Math.hypot(i.pitch,i.steer);
   if(m>.3){t.set(f.x,0,f.z);if(t.lengthSq()<.01)t.set(up.x,0,up.z);t.normalize();u.set(-t.z,0,t.x);t.multiplyScalar(i.pitch/m).addScaledVector(u,i.steer/m);c.v.addScaledVector(t,15);if(c.v.y<0)c.v.y*=.3;c.flipAx.crossVectors(Y,t).normalize();c.flipT=.6;ev='flip'}
   else c.v.addScaledVector(up,10)}
  if(c.flipT>0){c.flipT-=dt;c.w.copy(c.flipAx).multiplyScalar(c.flipT>0?10.4:0);c.v.y-=c.v.y*Math.min(1,3*dt)}
  else{const yw=i.ar?0:-i.steer,rl=clamp(i.roll+(i.ar?i.steer:0),-1,1),free=!pit&&!i.steer&&!i.roll;iq.copy(c.q).invert();u.copy(c.w).applyQuaternion(iq);
   // oś nieużywana wygasa, używana rozpędza się do 5,8 rad/s; beczka i obrót w miejscu nie mają ograniczenia kąta
   u.x+=(pit*21-u.x*(pit?2.6:5.2))*dt;u.y+=(yw*19-u.y*(yw?2.6:5.2))*dt;u.z+=(rl*38-u.z*(rl?5.6:7))*dt;const m=u.length();if(m>5.8)u.multiplyScalar(5.8/m);c.w.copy(u).applyQuaternion(c.q);
   // boty prostują się same, gracz dopiero tuż przed lądowaniem, gdy nic nie wciska
   if(free&&c.v.dot(n)<1&&c.airT>.25&&(i.lvl?h<12:h<2.8&&up.dot(n)>-.3)){t.crossVectors(up,n);c.w.addScaledVector(t,(i.lvl?58:34)*dt)}}
  const wl=c.w.length();if(wl>1e-4)rot(c.q,t.copy(c.w).divideScalar(wl),wl*dt);
 }
 const sp=c.v.length();if(sp>66)c.v.multiplyScalar(66/sp);
 c.p.addScaledVector(c.v,dt);h=sdf(c.p.x,c.p.y,c.p.z);
 if(h<.68){normal(c.p,n);c.p.addScaledVector(n,.68-h);const vn=c.v.dot(n);if(vn<0){if(vn<-6){up.set(0,1,0).applyQuaternion(c.q);const q=-vn*(up.dot(n)>.6?.42:1);if(q>(c.im||0)){c.im=q;(c.imn=c.imn||new V()).copy(n)}}c.v.addScaledVector(n,-vn*1.12);if(vn<-9)ev=ev||'land'}
  if(c.jumpT<=0&&!g){c.flipT=0;up.set(0,1,0).applyQuaternion(c.q);align(c,Math.min(1,15*dt));c.v.multiplyScalar(1-.25*dt)}}
 for(const p of PADS)if(p.cd<=0&&c.p.y<2.6&&c.turbo<99&&Math.hypot(c.p.x-p.x,c.p.z-p.z)<(p.big?3:2.1)){p.cd=p.big?9:4;c.turbo=Math.min(100,c.turbo+(p.big?100:35));ev='pad'}
 return ev}

export function stepBall(b,dt){
 b.v.y-=GB*dt;b.v.multiplyScalar(1-.05*dt);
  const sp=b.v.length();if(sp>78)b.v.multiplyScalar(78/sp);b.p.addScaledVector(b.v,dt);let hit=0;
 const h=sdf(b.p.x,b.p.y,b.p.z);if(h<BR){normal(b.p,n);b.p.addScaledVector(n,BR-h);const vn=b.v.dot(n);if(vn<0){hit=-vn;
  // mocne uderzenie pochłania więcej energii; tarcie zamienia poślizg w obrót i odwrotnie, więc podkręcona gała skręca po koźle
  const e=hit<1.8?0:clamp(.70-hit*.0052,.42,.68);u.copy(b.v).addScaledVector(n,hit);r.crossVectors(b.w,n).multiplyScalar(-BR).add(u);const sl=r.length();b.v.addScaledVector(n,hit*(1+e));
  if(sl>1e-3){r.divideScalar(sl);const J=Math.min(.55*hit*(1+e),sl*.2857);b.v.addScaledVector(r,-J);t.crossVectors(n,r).multiplyScalar(J/(.4*BR));b.w.add(t)}}
  b.v.multiplyScalar(1-.2*dt);b.w.multiplyScalar(1-.2*dt)}
 const wl=b.w.length();if(wl>1e-4)rot(b.q,t.copy(b.w).divideScalar(wl),wl*dt);return hit}
export const inGoal=b=>TRI.on&&b.p.x>HX+BR*.85&&Math.abs(b.p.z)<GW+2?2:Math.abs(b.p.z)>HZ+BR*.85?(b.p.z>0?1:0):-1;

export function carBall(c,b,dt=1/120){ // zwraca siłę uderzenia, 0 = brak kontaktu
 t.subVectors(b.p,c.p);if(t.lengthSq()>26)return 0;iq.copy(c.q).invert();t.applyQuaternion(iq);
 u.set(clamp(t.x,-EXT.x,EXT.x),clamp(t.y,-EXT.y,EXT.y),clamp(t.z,-EXT.z,EXT.z));t.sub(u);const d=t.length();if(d>=BR)return 0;
 if(d<1e-3)t.set(0,1,0);else t.divideScalar(d);t.applyQuaternion(c.q);b.p.addScaledVector(t,BR-d);
 u.applyQuaternion(c.q);r.crossVectors(c.w,u).add(c.v).sub(b.v);const vn=r.dot(t);if(vn<=0)return .01;
 // gała na dachu: nie odbija się, tylko leży i jedzie razem z autem; toczy się, gdy auto szarpnie
 if(t.y>.6&&vn<7&&c.v.y<6){b.v.addScaledVector(t,vn);r.addScaledVector(t,-vn);b.v.addScaledVector(r,Math.min(1,3.4*dt));t.subVectors(c.p,b.p).setY(0);const d=t.length();if(d>.15)b.v.addScaledVector(t,Math.min(1.6,d)*5.2/d*dt);b.w.lerp(t.set(-r.z,0,r.x).multiplyScalar(-1/BR),.1);return .01}
 b.v.addScaledVector(t,vn*1.08);c.v.addScaledVector(t,-vn*.22);
 if(vn>4){u.subVectors(b.p,c.p);u.y*=.5;u.normalize();b.v.addScaledVector(u,Math.min(vn*.16,7));b.v.y+=vn*.055}
 b.w.crossVectors(t,c.v).multiplyScalar(.3);return Math.max(vn,.01)}
export function carCar(a,b,la,lb){t.subVectors(b.p,a.p);const d=t.length();if(d>2.7||d<.01)return 0;t.divideScalar(d);const o=(2.7-d)/2;
 if(la)a.p.addScaledVector(t,-o);if(lb)b.p.addScaledVector(t,o);r.subVectors(a.v,b.v);const vn=r.dot(t);if(vn<=0)return 0;const k=vn*(vn>22?.95:.65);
 if(la)a.v.addScaledVector(t,-k);if(lb){b.v.addScaledVector(t,k);if(vn>22)b.v.y+=5}return vn}

// ---- boty
const tg=new V(),dir=new V(),L=new V(),bp=new V();
export function bot(c,idx,cars,ball,path,diff,dt,now){
 const o={thr:1,steer:0,pitch:0,roll:0,jump:false,turbo:false,drift:false,lvl:true},gz=c.team?HZ:-HZ,sp=c.v.length();
 const d0=c.p.distanceTo(ball.p),tt=clamp(d0/(24+sp*.6),0,2);bp.copy(path[Math.min(path.length-1,Math.round(tt*10))]||ball.p);
 c.errT-=dt;if(c.errT<0){c.errT=.5+Math.random()*.5;const e=[4.2,1.7,.5][diff];c.err.set((Math.random()-.5)*e,0,(Math.random()-.5)*e)}
 const cost=k=>k.p.distanceTo(ball.p)+((k.p.z-ball.p.z)*Math.sign(gz)<0?14:0);let att=true;const my=cost(c);cars.forEach((k,j)=>{if(k!==c&&k.team===c.team&&k.on&&(cost(k)<my-.01))att=false});
 if(TRI.on){let bg=null,m=1e9;for(let k=0;k<3;k++)if(k!==c.team){const g=GOALS[k],e=Math.hypot(g[0]-ball.p.x,g[1]-ball.p.z);if(e<m){m=e;bg=g}}att=true;dir.set(bg[0]-bp.x,0,bg[1]-bp.z).normalize();const ah=(c.p.x-bp.x)*dir.x+(c.p.z-bp.z)*dir.z>0;if(ah){const s=Math.sign((c.p.x-bp.x)*dir.z-(c.p.z-bp.z)*dir.x)||1;tg.set(bp.x+dir.z*s*6.5-dir.x*8,0,bp.z-dir.x*s*6.5-dir.z*8)}else tg.copy(bp).addScaledVector(dir,-(d0>14?4:1)).add(c.err)}
 else if(att){dir.set(-bp.x,0,-gz-bp.z).normalize();const wrong=(c.p.z-bp.z)*Math.sign(gz)<0;
  if(wrong){const s=Math.sign(c.p.x-bp.x)||1;tg.set(bp.x+s*6.5,0,bp.z+Math.sign(gz)*8)}else tg.copy(bp).addScaledVector(dir,-(d0>14?4:1)).add(c.err)}
 else{tg.set(ball.p.x*.45,0,(ball.p.z+gz*1.5)/2.5+0);if(c.turbo<35){let m=1e9,q=null;for(const p of PADS){const e=Math.hypot(p.x-c.p.x,p.z-c.p.z);if(p.cd<=0&&e<m&&e<46){m=e;q=p}}if(q)tg.set(q.x,0,q.z)}}
 tg.x=clamp(tg.x,-HX+4,HX-4);tg.z=clamp(tg.z,-HZ+4,HZ-4);
 if(Math.abs(c.p.z)>HZ-R+1&&Math.abs(c.p.x)<GW+1&&Math.abs(tg.z)<Math.abs(c.p.z)){tg.x=clamp(tg.x,-GW+4,GW-4);tg.z=Math.sign(c.p.z)*Math.min(Math.abs(tg.z),HZ-R-6)}
tg.y=c.p.y>4?0:c.p.y;
 iq.copy(c.q).invert();L.subVectors(tg,c.p).applyQuaternion(iq);const a=Math.atan2(-L.x,L.z),dist=L.length();
 o.steer=clamp(a*2.4,-1,1);if(Math.abs(a)>1.7){o.thr=.75;o.drift=diff>0&&sp>10}if(!att&&dist<6)o.thr=.15;
 if(diff===0)o.thr*=.8;
 o.turbo=c.turbo>5&&Math.abs(a)<.22&&dist>(diff===2?8:15)&&(diff===2||att&&(diff===1||ball.p.distanceTo(c.p)>32))&&c.ground;
 if(att&&c.ground&&d0<9&&Math.abs(a)<.4&&bp.y>3.4&&bp.y<8&&diff>0&&Math.random()<.12)o.jump=true;
 if(!c.ground){o.steer=0;if(diff>0&&att&&c.dbl&&c.airT>.16&&c.airT<.9&&d0<4.8&&!c.pj){L.subVectors(ball.p,c.p).applyQuaternion(iq);o.pitch=L.z>0?1:-1;o.steer=clamp(-L.x*.5,-1,1);o.jump=true}}
 else if(diff===2&&att&&d0<5&&Math.abs(a)<.25&&sp>14&&bp.y<3.2&&Math.random()<.05)o.jump=true;
 if(sp<2.5&&c.ground)c.stuck+=dt;else c.stuck=0;if(c.stuck>1){c.rev=.8;c.stuck=0}if(c.rev>0){c.rev-=dt;o.thr=-1;o.steer*=-1;o.turbo=false}
 return o}
const pb=newBall();
export function predict(b,path){pb.p.copy(b.p);pb.v.copy(b.v);pb.w.set(0,0,0);for(let i=0;i<=20;i++){(path[i]=path[i]||new V()).copy(pb.p);for(let k=0;k<4;k++)stepBall(pb,.025)}}
