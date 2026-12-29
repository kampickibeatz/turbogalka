// Mityczni kibice: własne stwory składane z prostych brył. q = szczegółowość (0 daleko, 1 blisko, 2 posągi).
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const SH=[.46,1.42]; // bark ręki z bronią: x, y
function prim(kind,q){const L=[],seg=[5,8,16,12][q],sg2=[3,6,12,9][q];
 // c kolor, t = ile koloru drużyny, a = 1 gdy część rusza się z ręką
 const add=(g,c,t=0,a=0)=>{g=g.index?g.toNonIndexed():g;const n=g.attributes.position.count,k=new T.Color(c),C=new Float32Array(n*3),A=new Float32Array(n*2);for(let i=0;i<n;i++){k.toArray(C,i*3);A[i*2]=t;A[i*2+1]=a}g.deleteAttribute('uv');g.setAttribute('color',new T.BufferAttribute(C,3));g.setAttribute('aT',new T.BufferAttribute(A,2));L.push(g)};
 const S=(x,y,z,rx,ry,rz,c,t,a)=>add(new T.SphereGeometry(1,seg,sg2).scale(rx,ry,rz).translate(x,y,z),c,t,a);
 const C=(x0,y0,z0,x1,y1,z1,r0,r1,c,t,a)=>{const p=new T.Vector3(x0,y0,z0),b=new T.Vector3(x1,y1,z1),d=b.clone().sub(p),l=d.length();const g=new T.CylinderGeometry(r1,r0,l,[4,6,12,9][q],1,q===0&&r1>.02);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()));g.translate((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);add(g,c,t,a)};
 const B=(x,y,z,w,h,d,c,t,a,rz=0)=>add(new T.BoxGeometry(w,h,d).rotateZ(rz).translate(x,y,z),c,t,a);
 const curve=(pts,r,c)=>{for(let i=0;i<pts.length-1;i++){const k=1-i/(pts.length-1)*.85,k2=1-(i+1)/(pts.length-1)*.85;C(...pts[i],...pts[i+1],r*k,r*k2,c)}};
 const steel='#aeb4b6',wood='#5b3c22',gold='#c8963c',lea='#5c3a22',bone='#e9dcc0';
 const D=[ // skóra, tors [szer, wys, gł], głowa y
  {sk:'#b5705a',w:.52,h:.56,d:.46,hy:1.86},{sk:'#5a3725',w:.56,h:.54,d:.38,hy:1.98},{sk:'#a9825c',w:.36,h:.5,d:.28,hy:1.9},{sk:'#8d9a72',w:.5,h:.56,d:.4,hy:2.02},{sk:'#4f7a42',w:.4,h:.54,d:.32,hy:1.9}][kind],K=D.sk;
 // nogi, spódnica, tors, zbroja
 for(const s of[-1,1])C(s*.2,0,0,s*.22,.75,0,.13,.17,K);
 C(0,.55,0,0,.98,0,D.w*.98,D.w*.8,lea,.85);S(0,1.24,0,D.w,D.h,D.d,K);if(q)C(0,.95,0,0,1.06,0,D.w*.93,D.w*.93,gold);
 add(new T.SphereGeometry(1,seg,sg2,0,Math.PI,.5,1.5).scale(D.w*1.04,D.h*.98,D.d*1.12).translate(0,1.27,.01),kind===2||kind===3?lea:'#8b6a3e',.35);
 S(-D.w,1.56,0,.2,.17,.2,kind===3?K:gold);S(D.w,1.56,0,.2,.17,.2,kind===3?K:gold);
 // buty lub kopyta, szelki, klamra, karwasze, peleryna
 for(const s of[-1,1]){C(s*.21,0,.02,s*.21,.2,0,.17,.14,kind===3||kind===4?lea:'#23160e');if(q)S(s*.21,.05,.12,.13,.07,.17,kind===3||kind===4?lea:'#23160e')}
 if(q){B(0,.99,D.w*.92,.2,.16,.05,gold);for(let i=0;i<7;i++){const a=(i-3)*.42;B(Math.sin(a)*D.w*.97,.72,Math.cos(a)*D.w*.93,.13,.34,.03,i%2?lea:'#7a4a28',i%2?0:.6)}
  const st=new T.TorusGeometry(D.w*.92,.035,4,14);st.scale(1,1.12,.95).rotateX(Math.PI/2).rotateZ(.72).translate(0,1.28,0);add(st,lea);
  S(-D.w-.02,1.6,0,.23,.13,.23,'#7d5a34',.4);S(D.w+.02,1.6,0,.23,.13,.23,'#7d5a34',.4);for(const s of[-1,1])C(s*(D.w+.06),1.68,0,s*(D.w+.2),1.94,0,.06,.004,steel);
  C(-D.w-.14,1.14,.16,-D.w-.05,1.03,.32,.12,.105,'#7d5a34');C(SH[0]+.24,1.3,.19,SH[0]+.24,1.48,.25,.115,.105,'#7d5a34',0,1)}
 {const cp=new T.CylinderGeometry(D.w*.9,D.w*1.5,1.45,q?10:4,1,true,Math.PI*.62,Math.PI*.76).translate(0,.95,-.1),in_=cp.clone();in_.index.array.reverse();add(cp,'#8a2a2a',1);if(q)add(in_,'#4a1a1a',.8)}
 // lewa ręka
 C(-D.w-.02,1.5,0,-D.w-.16,1.08,.2,.1,.085,K);C(-D.w-.16,1.08,.2,-D.w+.02,.98,.42,.085,.07,K);
 // prawa ręka z bronią, uniesiona
 const hx=SH[0]+.24,hz=.3,hy=1.62;C(SH[0],SH[1],0,SH[0]+.24,1.22,.16,.105,.09,K,0,1);C(SH[0]+.24,1.22,.16,hx,hy,hz,.09,.075,K,0,1);S(hx,hy,hz,.09,.09,.09,K,0,1);
 const shaft=(a,b,r=.03,c=wood)=>C(hx,a,hz,hx,b,hz,r,r,c,0,1);
 if(kind===0){ // dzik z dwustronnym toporem
  S(0,D.hy,.05,.29,.28,.3,K);C(0,D.hy-.05,.24,0,D.hy-.07,.5,.15,.12,'#c98a74');if(q){S(-.05,D.hy-.06,.505,.025,.035,.015,'#2a1410');S(.05,D.hy-.06,.505,.025,.035,.015,'#2a1410')}
  for(const s of[-1,1]){curve([[s*.12,D.hy-.14,.38],[s*.2,D.hy-.08,.46],[s*.21,D.hy+.07,.47]],.035,bone);C(s*.2,D.hy+.17,0,s*.31,D.hy+.42,.06,.09,.005,K);S(s*.13,D.hy+.07,.3,.035,.035,.03,'#1a0c08')}
  for(let i=0;i<(q?5:2);i++)C(0,D.hy+.24-i*.09,-.02-i*.1,0,D.hy+.42-i*.1,-.08-i*.12,.05,.005,'#2c1a12');
  shaft(1.05,2.6);for(const s of[-1,1]){const g=new T.CylinderGeometry(.3,.3,.05,q?10:5,1,false,-.75,1.5);g.rotateX(Math.PI/2);g.rotateZ(s>0?Math.PI/2:-Math.PI/2);g.rotateZ(Math.PI/2);g.scale(1.1,1.25,1);g.translate(hx+s*.05,2.35,hz);add(g,steel,0,1)}
 }else if(kind===1){ // minotaur z młotem
  S(0,D.hy,.02,.25,.27,.27,K);C(0,D.hy-.04,.18,0,D.hy-.13,.44,.17,.13,'#7a5038');S(0,1.72,-.08,.34,.26,.28,'#2e1a10');
  for(const s of[-1,1]){curve([[s*.18,D.hy+.14,0],[s*.45,D.hy+.18,.03],[s*.6,D.hy+.36,.1],[s*.56,D.hy+.6,.16]],.085,bone);C(s*.22,D.hy+.03,-.02,s*.42,D.hy-.02,-.02,.07,.02,K);S(s*.13,D.hy+.06,.22,.03,.03,.03,'#d8401c')}
  if(q)add(new T.TorusGeometry(.07,.016,4,8).translate(0,D.hy-.23,.45),gold);
  shaft(1,2.55,.04);B(hx,2.55,hz,.62,.32,.32,'#777c7e',0,1);if(q){C(hx+.31,2.55,hz,hx+.46,2.55,hz,.12,.01,steel,0,1)}
 }else if(kind===2){ // satyr z włócznią i tarczą
  S(0,D.hy,.02,.19,.23,.2,K);C(0,D.hy-.06,.14,0,D.hy-.12,.3,.09,.06,K);C(0,D.hy-.18,.14,0,D.hy-.5,.2,.09,.005,'#3c2414');S(0,D.hy+.1,-.07,.21,.17,.2,'#3c2414');
  for(const s of[-1,1]){curve([[s*.1,D.hy+.18,.04],[s*.2,D.hy+.42,-.08],[s*.34,D.hy+.4,-.26],[s*.38,D.hy+.18,-.26]],.06,'#7d6a4c');C(s*.18,D.hy+.03,0,s*.38,D.hy+.09,-.03,.045,.005,K);S(s*.08,D.hy+.03,.18,.026,.026,.02,'#f0c23a')}
  shaft(.5,2.9,.024);C(hx,2.85,hz,hx,3.25,hz,.075,.004,steel,0,1);
  const g=new T.CylinderGeometry(.4,.4,.06,q?16:7).rotateX(Math.PI/2).translate(-D.w-.02,1.12,.48);add(g,'#8a5a2c',.8);S(-D.w-.02,1.12,.52,.12,.12,.07,gold);
 }else if(kind===3){ // cyklop z maczugą
  S(0,D.hy,0,.31,.33,.3,K);S(0,D.hy+.06,.21,.13,.13,.12,'#f6efe0');S(0,D.hy+.06,.31,.065,.065,.035,'#d98a24');if(q)S(0,D.hy+.06,.338,.032,.032,.02,'#120806');
  B(0,D.hy+.2,.24,.36,.07,.1,'#6d7a56');C(0,D.hy+.29,.05,0,D.hy+.5,.1,.06,.008,bone);for(const s of[-1,1]){S(s*.31,D.hy,0,.07,.12,.05,K);if(q)C(s*.09,D.hy-.2,.24,s*.09,D.hy-.1,.28,.03,.004,bone)}
  C(hx,1.35,hz,hx,2.6,hz,.045,.17,wood,0,1);for(let i=0;i<(q?5:2);i++){const a=i*2.4;C(hx,2.15+i*.09,hz,hx+Math.cos(a)*.27,2.18+i*.09,hz+Math.sin(a)*.27,.045,.004,steel,0,1)}
 }else{ // jaszczuroczłek z mieczem i tarczą
  S(0,D.hy,-.02,.2,.2,.25,K);C(0,D.hy-.01,.12,0,D.hy-.05,.5,.13,.08,K);C(0,D.hy-.1,.1,0,D.hy-.13,.42,.1,.06,'#b9b27a');for(const s of[-1,1])S(s*.12,D.hy+.12,.1,.05,.055,.05,'#f2b32c');
  for(let i=0;i<(q?6:3);i++)C(0,D.hy+.17-i*.13,-.12-i*.06,0,D.hy+.38-i*.12,-.26-i*.07,.07,.005,'#b5482e');curve([[0,.8,-.25],[0,.42,-.6],[0,.2,-.95]],.15,K);
  shaft(1.5,1.7,.035,lea);B(hx,1.74,hz,.3,.05,.08,gold,0,1);B(hx,2.25,hz,.11,.98,.03,steel,0,1);C(hx,2.73,hz,hx,2.95,hz,.055,.003,steel,0,1);
  B(-D.w-.04,1.1,.48,.6,.92,.07,'#7a4a26',.9);S(-D.w-.04,1.1,.52,.13,.13,.07,gold)}
 const g=mergeGeometries(L);g.computeVertexNormals&&q===0&&g.computeVertexNormals();return g}
export const PIV=SH;

// Wyrzeźbione modele (models/*.json): pozycje int16, normalne, kolor z zapieczonym cieniem, barwa drużyny, waga ręki z bronią.
const NAMES=['boar','mino','satyr','cyc','liz'],DATA=[];
const dec=(s,C)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new C(u.buffer)};
const PD={};export async function loadBeasts(){await Promise.all([...NAMES.map(async(n,i)=>{try{const r=await fetch(new URL('./models/'+n+'.json',import.meta.url));if(r.ok)DATA[i]=await r.json()}catch{}}),...['kura','kskrzydlo','knoga','orzel','kanister'].map(async n=>{try{const r=await fetch(new URL('./models/'+n+'.json',import.meta.url));if(r.ok)PD[n]=await r.json()}catch{}})])}
// części ptaków: lo 0 blisko, 1 daleko; null, gdy plik się nie wczytał
export const part=(n,lo)=>PD[n]?geom(PD[n][lo?'m':'h']):null;
// q: 0 daleko, 1 średnio, 3 blisko, 2 posągi
export function beast(kind,q){const d=DATA[kind]?.[['l','m','s','h'][q]];if(!d)return prim(kind,q);return geom(d)}
function geom(d){
 const n=d.n,p=dec(d.p,Int16Array),b=dec(d.q,Uint8Array),nb=new Int8Array(b.buffer),P=new Float32Array(n*3),N=new Float32Array(n*3),C=new Float32Array(n*3),A=new Float32Array(n*2),k=new T.Color();
 for(let i=0;i<n;i++){for(let j=0;j<3;j++){P[i*3+j]=p[i*3+j]/8000;N[i*3+j]=nb[i*12+j]/127}k.setRGB(b[i*12+4]/255,b[i*12+5]/255,b[i*12+6]/255,T.SRGBColorSpace).toArray(C,i*3);A[i*2]=b[i*12+8]/255;A[i*2+1]=b[i*12+9]/255}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('color',new T.BufferAttribute(C,3));g.setAttribute('aT',new T.BufferAttribute(A,2));g.setIndex(new T.BufferAttribute(dec(d.i,Uint16Array),1));return g}
