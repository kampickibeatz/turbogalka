// Grafika: niebo, arena, trybuny, auta, gała, cząsteczki, postprocessing.
import * as T from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {Pass} from 'three/addons/postprocessing/Pass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {HX,HZ,H,RC,R,BR,CY,RR,PADS} from './sim.js';
export const COL=[new T.Color('#b4ff1f'),new T.Color('#ff1f62')];
const SUN=new T.Vector3(-.62,.3,-.72).normalize();
export const uT={value:0},uBall={value:new T.Vector3()},uEx={value:0};
const NOISE=`float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*ns(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
float fb3(vec2 p){float a=.54,s=0.;for(int i=0;i<3;i++){s+=a*ns(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}`;

function sky(){const m=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{uT,sun:{value:SUN}},
 vertexShader:`varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}`,
 fragmentShader:`varying vec3 d;uniform float uT;uniform vec3 sun;${NOISE}
 vec3 base(vec3 v){float s=max(dot(v,sun),0.);float h=max(v.y,0.);vec3 lo=mix(vec3(.95,.42,.26),vec3(1.5,.72,.3),pow(s,3.));vec3 c=mix(lo,vec3(.1,.34,.42),smoothstep(0.,.32,h));c=mix(c,vec3(.012,.06,.1),smoothstep(.2,.9,h));return c+vec3(1.4,.6,.22)*pow(s,24.)*.8;}
 void main(){vec3 v=normalize(d);vec3 c=base(v);float s=max(dot(v,sun),0.);
 if(v.y>0.){vec2 g=v.xz/(v.y+.25)*140.;vec2 id=floor(g);float k=hs(id);c+=step(.994,k)*smoothstep(.3,.05,length(fract(g)-.5))*smoothstep(.25,.7,v.y)*(.6+.4*sin(uT*2.+k*900.))*vec3(.8,1.,1.);
  float q=fb3(v.xz/(v.y+.12)*1.5+uT*.006);float w=smoothstep(.48,.82,q)*smoothstep(.02,.2,v.y);c=mix(c,mix(vec3(1.25,.5,.36),vec3(1.9,1.05,.6),pow(s,2.)),w*.38);c+=vec3(9.,5.,2.4)*smoothstep(.9988,.9994,s);}
 else{vec2 p=v.xz/(-v.y+.012)*1.1;float n1=fb3(p+uT*.012),n2=fb3(p+sun.xz*.22+uT*.012);float l=clamp((n1-n2)*3.2+.45,0.,1.);
  vec3 k=mix(vec3(.06,.2,.27),vec3(1.35,.62,.42),l)*mix(.7,1.15,n1);c=mix(k,base(vec3(v.x,0.,v.z)),smoothstep(-.32,-.0,v.y));}
 gl_FragColor=vec4(c,1.);}`});const o=new T.Mesh(new T.SphereGeometry(400,48,32),m);o.frustumCulled=false;o.renderOrder=-10;return o}

function outline(N=200){const pts=[],L1=2*(HZ-RC),L2=2*(HX-RC),A=Math.PI*RC/2,P=2*(L1+L2)+4*A;
 for(let i=0;i<=N;i++){let s=(i%N)/N*P,x,z,nx,nz;const seg=[[L1,0],[A,1],[L2,2],[A,3],[L1,4],[A,5],[L2,6],[A,7]];let k=0;while(s>seg[k][0]){s-=seg[k][0];k++}
  const cx=HX-RC,cz=HZ-RC,t=s/RC;
  if(k===0){x=HX;z=-cz+s;nx=1;nz=0}else if(k===1){nx=Math.cos(t);nz=Math.sin(t);x=cx+nx*RC;z=cz+nz*RC}
  else if(k===2){x=cx-s;z=HZ;nx=0;nz=1}else if(k===3){nx=-Math.sin(t);nz=Math.cos(t);x=-cx+nx*RC;z=cz+nz*RC}
  else if(k===4){x=-HX;z=cz-s;nx=-1;nz=0}else if(k===5){nx=-Math.cos(t);nz=-Math.sin(t);x=-cx+nx*RC;z=-cz+nz*RC}
  else if(k===6){x=-cx+s;z=-HZ;nx=0;nz=-1}else{nx=Math.sin(t);nz=-Math.cos(t);x=cx+nx*RC;z=-cz+nz*RC}
  pts.push({x,z,nx,nz,s:i/N*P})}return pts}
const OUT=outline();
function sweep(prof,flat){const p=[],uv=[],ix=[],M=prof.length;let l=0;const ls=prof.map((a,i)=>i?l+=Math.hypot(a[0]-prof[i-1][0],a[1]-prof[i-1][1]):0);
 for(const o of OUT)prof.forEach((a,j)=>{p.push(o.x+o.nx*a[0],a[1],o.z+o.nz*a[0]);uv.push(o.s,ls[j])});
 for(let i=0;i<OUT.length-1;i++)for(let j=0;j<M-1;j++){const a=i*M+j,b=a+M;ix.push(a,b,a+1,b,b+1,a+1)}
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);if(flat)g=g.toNonIndexed();g.computeVertexNormals();return g}
function shape(off){const s=new T.Shape();OUT.forEach((o,i)=>s[i?'lineTo':'moveTo'](o.x+o.nx*off,-(o.z+o.nz*off)));return s}
function flat(off,y){const g=new T.ShapeGeometry(shape(off));g.rotateX(-Math.PI/2);g.translate(0,y,0);const p=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)/(2*HX)+.5,.5-p.getZ(i)/(2*HZ));return g}
const cnv=(w,h,fn)=>{const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};

// murawa liczona w shaderze: ostre linie z każdej odległości
const TURF=NOISE+`
float ln(float d,float w){float f=fwidth(d)+.02;return 1.-smoothstep(w,w+f,abs(d));}
float marks(vec2 p){float l=length(p),e=length(vec2(p.x,abs(p.y)-${HZ}.)),m=ln(l-15.,.17);m=max(m,ln(p.y,.17)*step(15.,l));m=max(m,1.-smoothstep(1.3,1.36+fwidth(l),l));m=max(m,ln(l-4.,.12));m=max(m,ln(e-27.,.17));
vec2 q=abs(p)-vec2(${HX-RC}.,${HZ-RC}.);float b=length(max(q,0.))+min(max(q.x,q.y),0.)-${RC}.+${R}.+1.6;m=max(m,ln(b,.17));return m*step(b,.4);}
vec3 turf(vec2 p){float s=smoothstep(-.04,.04,sin(p.y*3.14159/8.5));vec3 c=mix(vec3(.045,.15,.04),vec3(.07,.215,.052),s);c*=.9+.2*ns(p*.4);float z=smoothstep(26.,${HZ}.,abs(p.y));return mix(c,p.y>0.?vec3(.3,.03,.08):vec3(.2,.34,.02),z*.42);}`;

export function build(renderer){
 const scene=new T.Scene();scene.fog=new T.Fog('#b9785f',170,620);
 const sk=sky();{const s2=new T.Scene();s2.add(sk);for(const x of[-1,1]){const b=new T.Mesh(new T.PlaneGeometry(70,240),new T.MeshBasicMaterial({color:new T.Color(2.2,2.15,2.1),side:T.DoubleSide}));b.position.set(x*85,120,0);b.lookAt(0,0,0);s2.add(b)}const pm=new T.PMREMGenerator(renderer);scene.environment=pm.fromScene(s2,0,.1,900).texture;scene.environmentIntensity=.5}scene.add(sk);
 const sun=new T.DirectionalLight('#ffdcb8',2.7);sun.position.copy(SUN).multiplyScalar(110).add(new T.Vector3(0,42,0));sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);const sc=sun.shadow.camera;sc.left=-80;sc.right=80;sc.top=62;sc.bottom=-62;sc.near=10;sc.far=270;sun.shadow.bias=-.0006;sun.shadow.normalBias=.06;scene.add(sun);
 scene.add(new T.HemisphereLight('#cfeaf0','#5c6a50',.55));
 // murawa: baza + warstwy źdźbeł
 const grassy=(m,shell)=>{m.onBeforeCompile=s=>{s.uniforms.uT=uT;s.vertexShader=(shell?'attribute float aL;':'')+'varying float vL;varying vec3 vW;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvL='+(shell?'aL':'0.')+';vW=(modelMatrix*vec4(position,1.)).xyz;');
  s.fragmentShader='uniform float uT;varying float vL;varying vec3 vW;'+TURF+'\n'+s.fragmentShader.replace('#include <map_fragment>',shell?`float cd=distance(vW,cameraPosition);if(cd>34.)discard;vec2 g=vW.xz*10.+vL*vL*1.*vec2(ns(vW.xz*.22+uT*.9)-.3,ns(vW.zx*.2-uT*.7)-.5);vec2 id=floor(g);float r=hs(id*.137+3.1);vec2 q=fract(g)-.5+(vec2(r,fract(r*7.7))-.5)*.5;
  float ht=.45+.55*fract(r*13.7);if(vL>ht||length(q)>.56*(1.-vL/ht)+.04||hs(id*.071)<smoothstep(16.,34.,cd))discard;if(marks(vW.xz)>.3)discard;diffuseColor.rgb=turf(vW.xz);diffuseColor.rgb*=mix(.85,1.4,vL)*mix(.92,1.08,r);`:'diffuseColor.rgb=mix(turf(vW.xz),vec3(.9,.92,.88),marks(vW.xz));')};m.customProgramCacheKey=()=>'turf'+shell;return m};
 const base=new T.Mesh(flat(-R+.05,0),grassy(new T.MeshStandardMaterial({roughness:.9,envMapIntensity:.5}),0));base.receiveShadow=true;scene.add(base);
 const NL=6,gs=[];for(let i=1;i<=NL;i++){const g=flat(-R+.3,i*.031);g.setAttribute('aL',new T.Float32BufferAttribute(new Float32Array(g.attributes.position.count).fill(i/NL),1));gs.push(g)}
 const grass=new T.Mesh(mergeGeometries(gs),grassy(new T.MeshStandardMaterial({roughness:.85,envMapIntensity:.5}),1));grass.receiveShadow=true;scene.add(grass);
 // rampa + listwy świetlne
 const pr=[];for(let i=0;i<=10;i++){const a=i/10*Math.PI/2;pr.push([-R+Math.sin(a)*R,R-Math.cos(a)*R])}
 const tint=(g,f)=>{const p=g.attributes.position,c=new Float32Array(p.count*3),k=new T.Color();for(let i=0;i<p.count;i++){f(k,p.getX(i),p.getY(i),p.getZ(i));k.toArray(c,i*3)}g.setAttribute('color',new T.BufferAttribute(c,3));return g};
 const pan=cnv(256,256,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);g.fillStyle='#c3cbca';g.fillRect(0,0,3,h);g.fillRect(0,h*.62,w,2)});pan.wrapS=pan.wrapT=T.RepeatWrapping;pan.repeat.set(1/6,1/11);
 const ramp=new T.Mesh(tint(sweep(pr),(k,x,y,z)=>{k.set('#a9b8b8');k.lerp(COL[z>0?1:0],Math.min(.62,Math.max(0,Math.abs(z)-30)/54))}),new T.MeshStandardMaterial({vertexColors:true,map:pan,roughness:.38,metalness:.05,side:T.DoubleSide}));ramp.receiveShadow=true;scene.add(ramp);
 const strip=(o,y,w,k)=>{const g=tint(sweep([[o,y],[o,y+w]]),(c,x,yy,z)=>{c.copy(COL[z>0?1:0]).multiplyScalar(k);if(Math.abs(z)<1.2)c.set('#fff')});const m=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false}));scene.add(m)};
 strip(-.06,R-.05,.22,2);
 // szkło z falami
 const gu={uT,uBall,uEx,c0:{value:COL[0]},c1:{value:COL[1]}};const glass=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:gu,
  vertexShader:`varying vec2 vU;varying vec3 vP;void main(){vU=uv;vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 vU;varying vec3 vP;uniform float uT,uEx;uniform vec3 uBall,c0,c1;
    void main(){float d=distance(vP,uBall);float y=vU.y*.62+sin(vU.x*.32+uT*.5)*.42+sin(vU.x*.11-uT*.3)*.5,e=abs(fract(y)-.5);float l=smoothstep(.06,.015,e)+smoothstep(.1,.03,abs(fract(d*.45-uT*.8)-.5))*exp(-d*.16)*1.5;
  float dd=d,n=exp(-dd*dd/70.),c=exp(-distance(vP,cameraPosition)*.13);vec3 k=mix(c0,c1,smoothstep(-12.,12.,vP.z));k=mix(k,vec3(.7,1.,1.),.35);
  float w=exp(-pow(d-uEx*60.,2.)*.02)*step(.01,uEx);gl_FragColor=vec4(k*(l*(.006+n*.8+c*.05+w*.8)+n*.04),1.);}`});
 const wall=[];for(let i=0;i<=8;i++){const a=i/8*Math.PI/2;wall.push([-R+Math.cos(a)*R,H-R+Math.sin(a)*R])}
 scene.add(new T.Mesh(sweep([[0,R],...wall]),glass));{const g=flat(-R,H);const p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i),p.getZ(i));scene.add(new T.Mesh(g,glass))}
 // trybuny
 const Y0=R+.4,TI=12,DX=1.8,DY=1.12,tr=[[.5,Y0-.2],[.5,Y0+1.5],[.8,Y0+1.5],[.8,Y0],[2.4,Y0]];for(let i=0;i<TI;i++)tr.push([2.4+i*DX,Y0+(i+1)*DY],[2.4+(i+1)*DX,Y0+(i+1)*DY]);
 const E=2.4+TI*DX,EY=Y0+TI*DY;const shell=new T.MeshStandardMaterial({color:'#c4cecc',roughness:.55,side:T.DoubleSide}),dark=new T.MeshStandardMaterial({color:'#24505a',roughness:.6,side:T.DoubleSide});
 scene.add(new T.Mesh(sweep(tr,true),dark),new T.Mesh(sweep([[E,EY],[E,EY+3],[E+1,EY+3],[E+1.6,EY-4],[E-3,-6],[4,-14],[-16,-19],[-22,-19]]),shell),new T.Mesh(flat(-22,-19),shell));
 // dach: cienka biała membrana na smukłych żebrach
 const rf=[];for(let i=0;i<=10;i++){const u=i/10;rf.push([E+3-u*(E-5),EY+8+Math.sin(u*2.1)*6.5])}const last=rf[10];
 scene.add(new T.Mesh(sweep(rf),new T.MeshStandardMaterial({color:'#dfe4df',roughness:.6,side:T.DoubleSide})));
 scene.add(new T.Mesh(sweep([[last[0]-.5,last[1]-.3],[last[0]-.5,last[1]+.5],[last[0]+.5,last[1]+.5],[last[0]+.5,last[1]-.3],[last[0]-.5,last[1]-.3]],true),shell));
 {const ribs=[],lamps=[];const bar=(a,b,w,arr)=>{const d=a.distanceTo(b),g=new T.BoxGeometry(w,w*1.6,d);g.applyMatrix4(new T.Matrix4().lookAt(a,b,new T.Vector3(0,1,0)));g.translate((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);arr.push(g)};
  for(let i=0;i<200;i+=5){const o=OUT[i],at=(q,y)=>new T.Vector3(o.x+o.nx*q,y,o.z+o.nz*q);bar(at(E+1.2,EY),at(rf[0][0],rf[0][1]),.4,ribs);for(let k=0;k<10;k+=2)bar(at(rf[k][0],rf[k][1]-.25),at(rf[k+2][0],rf[k+2][1]-.25),.22,ribs)}
  for(let i=0;i<200;i+=2){const o=OUT[i],g=new T.CircleGeometry(.42,12),q=last[0]-.1;g.lookAt(new T.Vector3(-o.nx,-1.1,-o.nz));g.translate(o.x+o.nx*q,last[1]-.42,o.z+o.nz*q);lamps.push(g)}
  scene.add(new T.Mesh(mergeGeometries(ribs),shell),new T.Mesh(mergeGeometries(lamps),new T.MeshBasicMaterial({color:new T.Color(3.6,3.3,2.9),side:T.DoubleSide,fog:false})))}
 strip(E+1.05,EY+2.6,.3,1.7);
 // jeden spokojny pas z nazwą
 const led=cnv(2048,64,(g,w,h)=>{g.fillStyle='#0b2f39';g.fillRect(0,0,w,h);g.font='900 38px Unbounded,Arial Black,sans-serif';g.textBaseline='middle';g.fillStyle='#eef4ee';g.fillText('Turbogała',60,h/2+2);g.fillText('Patrz na gałę',1084,h/2+2)});led.wrapS=T.RepeatWrapping;led.repeat.set(1/54,1/1.7);
 scene.add(new T.Mesh(sweep([[.46,Y0-.2],[.46,Y0+1.5]]),new T.MeshBasicMaterial({map:led,side:T.DoubleSide})));
 // kibice: tułów, głowa, ręce
 const part=(g,h)=>{g=g.index?g.toNonIndexed():g;g.setAttribute('aH',new T.Float32BufferAttribute(new Float32Array(g.attributes.position.count).fill(h),1));return g};
 const cg=mergeGeometries([part(new T.CylinderGeometry(.2,.3,.95,6,1).scale(1.15,1,.8).translate(0,.62,0),0),part(new T.IcosahedronGeometry(.2,0).translate(0,1.4,0),1),part(new T.BoxGeometry(.13,.6,.13).rotateZ(.35).translate(.42,.75,.06),0),part(new T.BoxGeometry(.13,.6,.13).rotateZ(-.35).translate(-.42,.75,.06),0)]);
 const cm=new T.MeshLambertMaterial();cm.onBeforeCompile=s=>{s.uniforms.uT=uT;s.uniforms.uEx=uEx;s.vertexShader='uniform float uT,uEx;attribute float aH;\n'+s.vertexShader.replace('#include <color_vertex>','#include <color_vertex>\nif(aH>.5)vColor.rgb=mix(vec3(.78,.5,.36),vec3(.3,.16,.1),step(.72,fract(float(gl_InstanceID)*.618)));').replace('#include <begin_vertex>',`#include <begin_vertex>
  float ph=fract(sin(float(gl_InstanceID)*12.9898)*43758.5);float wv=pow(max(0.,sin(instanceMatrix[3].z*.035+instanceMatrix[3].x*.035+uT*1.)),16.);transformed.y+=abs(sin(uT*(4.+ph*4.)+ph*30.))*(.04+wv*.5+uEx*1.*ph);`)};
 const pos=[];for(let k=0;k<TI;k++)for(let i=0;i<440;i++){if(Math.random()<.1)continue;const q=i/440*200,a=Math.floor(q),f=q-a,o=OUT[a],p=OUT[a+1]||o,off=2.4+(k+.5)*DX;pos.push([T.MathUtils.lerp(o.x+o.nx*off,p.x+p.nx*off,f),Y0+(k+1)*DY,T.MathUtils.lerp(o.z+o.nz*off,p.z+p.nz*off,f)])}
 for(let i=pos.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[pos[i],pos[j]]=[pos[j],pos[i]]}
 const fans=new T.InstancedMesh(cg,cm,pos.length),mt=new T.Matrix4(),kc=new T.Color();pos.forEach((p,i)=>{mt.makeRotationY(Math.atan2(-p[0],-p[2]));const s=.95+Math.random()*.2;mt.scale(new T.Vector3(s,s,s));mt.setPosition(...p);fans.setMatrixAt(i,mt);const mid=Math.abs(p[2])<10?Math.random()<.5:p[2]>0;kc.set(Math.random()<.5?(mid?'#d8345f':'#93c23a'):['#f3efe4','#dfe6e4','#3b6b76','#f3efe4'][i%4]).multiplyScalar(.75+Math.random()*.25);fans.setColorAt(i,kc)});fans.frustumCulled=false;scene.add(fans);
 // latające skały
 const rk=[],gr=[];for(let i=0;i<16;i++){const a=i/16*6.283+Math.random()*.3,d=230+Math.random()*220,s=10+Math.random()*26,y=-38+Math.random()*46;const g=new T.IcosahedronGeometry(1,3),p=g.attributes.position;for(let j=0;j<p.count;j++){let x=p.getX(j),yy=p.getY(j),z=p.getZ(j);const n=1+.16*Math.sin(x*5+i)*Math.cos(z*4-i)+.1*Math.sin(yy*9+x*7);yy=yy>0?yy*.22:yy*(1.2+.5*Math.sin(i));const q=yy<0?Math.max(.12,1+yy*.62):1;p.setXYZ(j,x*n*q,yy*n,z*n*q)}g.computeVertexNormals();const X=Math.cos(a)*d,Z=Math.sin(a)*d;g.scale(s,s,s);g.translate(X,y,Z);tint(g,(k,x,yy)=>k.set(yy>y+s*.02?'#4c7a3a':'#7a4f43'));rk.push(g);
  for(let t=0;t<9;t++){const u=Math.random()*6.28,v=Math.sqrt(Math.random())*s*.7,b=1.6+Math.random()*2.4,c=new T.ConeGeometry(b*.62,b*2.6,6).translate(X+Math.cos(u)*v,y+s*.17+b*1.1,Z+Math.sin(u)*v);gr.push(c)}}
 scene.add(new T.Mesh(mergeGeometries(rk),new T.MeshStandardMaterial({vertexColors:true,roughness:.95,flatShading:true})),new T.Mesh(mergeGeometries(gr),new T.MeshStandardMaterial({color:'#1f4f3a',roughness:.9,flatShading:true})));
 // portale
 const portals=[0,1].map(k=>{const g=new T.Group(),c=COL[k];const sw=new T.ShaderMaterial({transparent:true,side:T.DoubleSide,depthWrite:false,uniforms:{uT,c:{value:c},f:{value:0}},vertexShader:`varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 u;uniform float uT,f;uniform vec3 c;${NOISE}void main(){float r=length(u),a=atan(u.y,u.x);float s=a+log(r+.05)*3.+uT*1.6;float n=fb(vec2(cos(s),sin(s))*(1.5+r*2.)+uT*.2);float arm=.5+.5*sin(s*3.+n*5.);float e=smoothstep(.55,1.,r);vec3 k=c*(.1+arm*n*1.3+e*1.3+f*3.)+vec3(1.)*pow(arm*n,3.)*1.2;k*=smoothstep(.0,.5,r)*.9+.1;gl_FragColor=vec4(k,.86+.14*e);}`});
  const d=new T.Mesh(new T.CircleGeometry(RR+.1,64),sw);const tr=new T.Mesh(new T.TorusGeometry(RR+.25,.16,12,96),new T.MeshBasicMaterial({color:c.clone().multiplyScalar(2.6)}));
  const met=new T.MeshPhysicalMaterial({color:'#f1f3ee',roughness:.3,clearcoat:1,clearcoatRoughness:.15});
  const prof=[[.55,-.7],[.55,.1],[.75,.45],[1.25,.62],[2,.5],[2.35,.1],[2.4,-.7]].map(p=>new T.Vector2(RR+p[0],p[1]));const o=new T.Mesh(new T.LatheGeometry(prof,96).rotateX(Math.PI/2),met);o.castShadow=true;g.add(d,tr,o);
  for(let i=0;i<24;i++){const a=i/24*6.283,b=new T.Mesh(new T.CapsuleGeometry(.07,.42,3,8),new T.MeshBasicMaterial({color:c.clone().multiplyScalar(1.8)}));b.position.set(Math.cos(a)*(RR+1.45),Math.sin(a)*(RR+1.45),.6);b.rotation.z=a+Math.PI/2;g.add(b)}
  const s=k?1:-1;g.position.set(0,CY,s*(HZ-.75));if(k)g.rotation.y=Math.PI;scene.add(g);return{f:sw.uniforms.f}});
 // ładowarki
 const pier=k=>{const s=new T.Shape();s.moveTo(-1,0);for(let i=0;i<=26;i++){const a=Math.PI*(1-i/26),q=1+(i%2?.09:0);s.lineTo(Math.cos(a)*q,Math.sin(a)*q*.82)}s.lineTo(-1,0);const g=new T.ExtrudeGeometry(s,{depth:.12,bevelEnabled:true,bevelSize:.05,bevelThickness:.05,bevelSegments:2});g.translate(0,0,-.06);const b=new T.SphereGeometry(.68,20,12,0,6.3,0,Math.PI/2).scale(1.05,.88,.62).translate(0,.04,0);return mergeGeometries([g.deleteAttribute('uv'),b.toNonIndexed().deleteAttribute('uv')]).translate(0,-.35,0).scale(k,k,k)};
 const pads=PADS.map(p=>{const g=new T.Group(),r=p.big?2.1:1.15;const m=new T.MeshBasicMaterial({color:new T.Color(2.6,1.5,.35)});const ring=new T.Mesh(new T.TorusGeometry(r*.93,.045,8,48).rotateX(Math.PI/2),m);ring.position.y=.24;
  const bs=new T.Mesh(new T.LatheGeometry([[0,.1],[r*.7,.1],[r*.82,.16],[r*1.02,.24],[r*1.08,.22],[r*1.02,.04]].map(p=>new T.Vector2(...p)),48),new T.MeshStandardMaterial({color:'#eef2ea',metalness:.05,roughness:.25}));bs.position.y=0;bs.receiveShadow=true;const o=new T.Mesh(pier(p.big?1.25:.62),new T.MeshStandardMaterial({color:'#ffe6b0',emissive:'#d98a2e',emissiveIntensity:.45,roughness:.4}));o.position.y=p.big?2:1.1;g.add(ring,bs,o);g.position.set(p.x,0,p.z);scene.add(g);return{o,m,y:o.position.y}});
 // gała
 const eye=cnv(1024,512,(g,w,h)=>{g.fillStyle='#fbf7ee';g.fillRect(0,0,w,h);g.lineCap='round';for(let i=0;i<16;i++){let x=Math.random()*w,y=h/2+(Math.random()-.5)*h*.8;if(Math.abs(x-w/2)<w*.17)continue;g.strokeStyle=`rgba(226,58,70,${.25+Math.random()*.4})`;g.lineWidth=1+Math.random()*2.5;g.beginPath();g.moveTo(x,y);for(let k=0;k<6;k++){x+=(w/2-x)*.09+(Math.random()-.5)*26;y+=(Math.random()-.5)*34;g.lineTo(x,y)}g.stroke()}
  const X=w/2,Y=h/2;let q=g.createRadialGradient(X,Y,20,X,Y,104);q.addColorStop(0,'#ffd23d');q.addColorStop(.55,'#ff8a1f');q.addColorStop(.9,'#a83208');q.addColorStop(1,'#33110a');g.fillStyle=q;g.beginPath();g.arc(X,Y,104,0,7);g.fill();for(let i=0;i<110;i++){const a=i/110*6.283;g.strokeStyle=i%2?'rgba(90,20,0,.45)':'rgba(255,240,150,.5)';g.lineWidth=2;g.beginPath();g.moveTo(X+Math.cos(a)*46,Y+Math.sin(a)*46);g.lineTo(X+Math.cos(a)*(76+Math.random()*24),Y+Math.sin(a)*(76+Math.random()*24));g.stroke()}g.fillStyle='#0a0508';g.beginPath();g.arc(X,Y,50,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(X+26,Y-28,14,0,7);g.fill();
  g.strokeStyle='#e8a79a';g.lineWidth=5;for(const r of[50,78]){for(const x of[0,w]){g.beginPath();g.arc(x,Y,r,0,7);g.stroke()}}});
 const ball=new T.Mesh(new T.SphereGeometry(BR,48,32),new T.MeshPhysicalMaterial({map:eye,roughness:.32,clearcoat:1,clearcoatRoughness:.06,emissive:'#fff',emissiveMap:eye,emissiveIntensity:.14}));ball.castShadow=true;scene.add(ball);
 const mark=new T.Mesh(new T.RingGeometry(.86,1,48).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:new T.Color(1.6,1.6,1.4),transparent:true,opacity:.7,depthWrite:false}));mark.position.y=.4;scene.add(mark);
 const wave=new T.Mesh(new T.TorusGeometry(1,.06,8,64),new T.MeshBasicMaterial({color:'#fff',transparent:true,blending:T.AdditiveBlending,depthWrite:false}));wave.visible=false;scene.add(wave);
 const fx=new Fx(scene);
 return{scene,grass,fans,sun,portals,pads,ball,mark,wave,fx,sk}
}

class Fx{constructor(s){const N=this.N=2600;this.i=0;this.d=new Float32Array(N*9);const g=this.g=new T.BufferGeometry();this.P=new Float32Array(N*3);this.C=new Float32Array(N*3);this.S=new Float32Array(N);g.setAttribute('position',new T.BufferAttribute(this.P,3));g.setAttribute('color',new T.BufferAttribute(this.C,3));g.setAttribute('size',new T.BufferAttribute(this.S,1));
  this.u={h:{value:600}};const m=new T.Points(g,new T.ShaderMaterial({uniforms:this.u,transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:`attribute vec3 color;attribute float size;varying vec3 c;uniform float h;void main(){c=color;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=min(size*h/max(.5,-p.z),h*.2);}`,fragmentShader:`varying vec3 c;void main(){float d=length(gl_PointCoord-.5)*2.;float a=pow(max(0.,1.-d),1.8);gl_FragColor=vec4(c*a,1.);}`}));m.frustumCulled=false;s.add(m)}
 add(x,y,z,vx,vy,vz,life,size,col,k=1,grav=0){const i=this.i=(this.i+1)%this.N,j=i*3,o=i*9;this.P[j]=x;this.P[j+1]=y;this.P[j+2]=z;this.d.set([vx,vy,vz,life,life,size,grav,0,0],o);this.C[j]=col.r*k;this.C[j+1]=col.g*k;this.C[j+2]=col.b*k}
 burst(p,n,sp,col,size=.5,life=.7,k=2,gr=12){for(let i=0;i<n;i++){const a=Math.random()*6.283,b=Math.random()*2-1,q=Math.sqrt(1-b*b),s=sp*(.3+Math.random()*.7);this.add(p.x,p.y,p.z,Math.cos(a)*q*s,b*s,Math.sin(a)*q*s,life*(.5+Math.random()*.6),size*(.5+Math.random()),col,k,gr)}}
 step(dt){const d=this.d,P=this.P;for(let i=0;i<this.N;i++){const o=i*9;if(d[o+3]<=0){this.S[i]=0;continue}d[o+3]-=dt;d[o+1]-=d[o+6]*dt;const j=i*3;P[j]+=d[o]*dt;P[j+1]+=d[o+1]*dt;P[j+2]+=d[o+2]*dt;if(P[j+1]<.1&&d[o+6]>0){P[j+1]=.1;d[o+1]*=-.45}this.S[i]=d[o+5]*Math.max(0,d[o+3]/d[o+4])}for(const a of['position','color','size'])this.g.attributes[a].needsUpdate=true}}

// ---- auta: trzy własne sylwetki, karoseria wytłaczana z przekrojów
export const CARS=['Osa','Bizon','Szpila'];
const WY=-.75,SH=[ // przekroje: [z, pół szerokości, dół, góra]
 {b:[[-1.93,.6,-.28,.1],[-1.8,.8,-.4,.24],[-1.15,.88,-.5,.31],[-.2,.85,-.52,.22],[.75,.85,-.52,.16],[1.45,.8,-.5,.04],[1.82,.66,-.45,-.1],[1.95,.46,-.38,-.2]],c:[[-1.5,.34,.2,.27],[-1.05,.58,.15,.5],[-.45,.65,.12,.68],[.05,.63,.12,.66],[.55,.58,.08,.4],[1,.46,.02,.12]],w:[[1.14,.4],[-1.14,.45]],hump:[.1,.07],flare:.1,n:3.6},
 {b:[[-1.93,.78,-.26,.26],[-1.84,.92,-.36,.36],[-1.1,.94,-.4,.38],[-.3,.92,-.4,.38],[.6,.92,-.4,.38],[1.4,.89,-.4,.32],[1.8,.82,-.36,.2],[1.93,.68,-.28,.04]],c:[[-.72,.62,.3,.66],[-.62,.74,.28,.88],[-.1,.77,.28,.93],[.3,.74,.28,.88],[.72,.68,.26,.56],[.95,.62,.24,.36]],w:[[1.18,.48],[-1.18,.48]],hump:[.05,.05],flare:.14,n:5},
 {b:[[-1.96,.7,-.2,.06],[-1.75,.86,-.4,.15],[-1.1,.86,-.5,.2],[-.3,.7,-.53,.16],[.5,.7,-.53,.06],[1.2,.84,-.51,-.02],[1.75,.84,-.47,-.17],[2.02,.66,-.42,-.32]],c:[[-1.6,.12,.05,.22],[-.95,.32,.05,.46],[-.35,.42,.05,.56],[.1,.42,.05,.5],[.55,.35,0,.27],[.95,.22,-.08,.04]],w:[[1.18,.39],[-1.16,.46]],hump:[.22,.12],flare:.06,n:3.2}];
function loft(st,o={}){const N=60,M=40,p=[],ix=[],z0=st[0][0],z1=st[st.length-1][0],A=o.a0??0,B=o.a1??Math.PI*2,full=o.a0===undefined;
 const at=(z,k)=>{let i=0;while(i<st.length-2&&z>st[i+1][0])i++;const m=j=>{const a=st[Math.max(0,j-1)],b=st[Math.min(st.length-1,j+1)];return(b[k]-a[k])/(b[0]-a[0])},a=st[i],b=st[i+1],h=b[0]-a[0],t=(z-a[0])/h,t2=t*t,t3=t2*t;return(2*t3-3*t2+1)*a[k]+(t3-2*t2+t)*h*m(i)+(-2*t3+3*t2)*b[k]+(t3-t2)*h*m(i+1)};
 for(let i=0;i<=N;i++){const z=z0+(z1-z0)*i/N,hw=at(z,1)+(o.g||0),yb=at(z,2)-(o.g||0),yt=at(z,3)+(o.g||0),mid=(yb+yt)/2,hh=Math.max(.01,(yt-yb)/2),e=2/(o.n||3.2);
  for(let j=0;j<M;j++){const a=A+(B-A)*j/(full?M:M-1),ca=Math.cos(a),sa=Math.sin(a);let x=hw*Math.sign(ca)*Math.abs(ca)**e,y=mid+hh*Math.sign(sa)*Math.abs(sa)**e;const v=(y-yb)/(2*hh),u=Math.abs(x)/hw;x*=1-(o.tum||0)*v*v;
   (o.w||[]).forEach(([wz,wr],k)=>{const d=z-wz,q=Math.exp(-((d/.52)**2)),ra=wr+.07;x*=1+o.flare*q*(1-v*.6);if(u>.4)y+=o.hump[k]*q*v*Math.min(1,(u-.4)*3);if(u>.5&&Math.abs(d)<ra)y=Math.max(y,Math.min(yt+o.hump[k]*q-.05,WY+wr+Math.sqrt(ra*ra-d*d)))});p.push(x,y,z)}}
 const W=full?M:M-1;for(let i=0;i<N;i++)for(let j=0;j<W;j++){const a=i*M+j,b=i*M+(j+1)%M,c=a+M,d=b+M;ix.push(a,b,c,b,d,c)}
 if(full)for(const[r,f]of[[0,1],[N,0]]){const c=p.length/3;let y=0;for(let j=0;j<M;j++)y+=p[(r*M+j)*3+1]/M;p.push(0,y,r?z1:z0);for(let j=0;j<M;j++){const a=r*M+j,b=r*M+(j+1)%M;f?ix.push(c,b,a):ix.push(c,a,b)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return g}
const lathe=(a,n=36)=>new T.LatheGeometry(a.map(p=>new T.Vector2(...p)),n);
export function makeCar(team,kind){const S=SH[kind]||SH[0],k=SH.indexOf(S),g=new T.Group(),body=new T.Group();g.add(body);const c=COL[team];
 const paint=new T.MeshPhysicalMaterial({color:'#fff',roughness:.32,metalness:.08,clearcoat:1,clearcoatRoughness:.04,envMapIntensity:.9});paint.onBeforeCompile=s=>{s.uniforms.uK={value:k};s.uniforms.uC={value:new T.Color(team?'#dd0f48':'#7ccc08')};s.vertexShader='varying vec3 vO;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvO=position;');
  s.fragmentShader='varying vec3 vO;uniform int uK;uniform vec3 uC;float bd(float a,float w){return 1.-smoothstep(w,w+fwidth(a)+.002,abs(a));}\n'+s.fragmentShader.replace('#include <map_fragment>','float m=0.;if(uK==0){m=max(bd(vO.z+.62,.07),max(bd(vO.z+.86,.07),bd(vO.z+1.1,.07)));}else if(uK==1){m=bd(vO.x,.26)*(1.-bd(vO.x,.0));m=max(m,bd(vO.y+.02,.045));}else{float q=vO.z+abs(vO.x)*.9;m=max(bd(q-1.75,.09),bd(q-1.42,.05));m=max(m,bd(vO.x,.035));}diffuseColor.rgb=mix(uC,vec3(.93,.94,.9),m);')};
 const dark=new T.MeshStandardMaterial({color:'#141d20',roughness:.6,metalness:.2}),rub=new T.MeshStandardMaterial({color:'#15181a',roughness:.88}),gl=new T.MeshPhysicalMaterial({color:'#071319',roughness:.04,metalness:.3,clearcoat:1,envMapIntensity:1.3}),met=new T.MeshStandardMaterial({color:'#e6ebe9',metalness:.85,roughness:.24}),lF=new T.MeshBasicMaterial({color:new T.Color(3.4,3.2,2.8)}),lR=new T.MeshBasicMaterial({color:new T.Color(3,.16,.1)});
 const L=new Map();const add=(ge,m,x=0,y=0,z=0,key=body)=>{ge=ge.index?ge.toNonIndexed():ge;ge.deleteAttribute('uv');ge.translate(x,y,z);const q=L.get(key)||L.set(key,new Map()).get(key);(q.get(m)||q.set(m,[]).get(m)).push(ge)};
 const flush=()=>{for(const[p,q]of L)for(const[m,a]of q){const o=new T.Mesh(mergeGeometries(a),m);o.castShadow=m!==lF&&m!==lR;p.add(o)}};
 const box=(x,y,z,r=.03)=>{const s=new T.Shape(),a=x/2-r,b=y/2-r;s.moveTo(-a,-b);s.lineTo(a,-b);s.lineTo(a,b);s.lineTo(-a,b);const e=new T.ExtrudeGeometry(s,{depth:Math.max(.001,z-2*r),bevelEnabled:true,bevelSize:r,bevelThickness:r,bevelSegments:3});return e.translate(0,0,-z/2+r)};
 add(loft(S.b,{w:S.w,flare:S.flare,hump:S.hump,n:S.n,tum:.12}),paint);add(loft(S.c,{n:2.8,tum:.24}),gl);
 {const m=S.c.slice(1,-1).map(a=>[...a]);if(k!==2){m[m.length-1]=m[m.length-1].map((v,i)=>v*.35+m[m.length-2][i]*.65);add(loft(m,{n:2.8,tum:.24,a0:.62,a1:Math.PI-.62,g:.012}),paint)}}
 add(box(1.18,.2,3.1),dark,0,-.46,0);add(box(1.5,.05,.42),dark,0,-.51,1.72);add(box(1.42,.16,.3),dark,0,-.44,-1.78);for(const x of[-.45,-.22,.22,.45])add(box(.035,.18,.34,.01),dark,x,-.46,-1.84);
 for(const s of[-1,1]){add(box(.12,.1,1.35),dark,s*(S.b[3][1]-.02),-.47,0);
  // lusterka, światła
  add(box(.2,.1,.09),paint,s*(S.c[4][1]+.2),S.c[4][3]*.75+.06,S.c[4][0]+.05);
  if(k===0){add(box(.34,.05,.06,.02),lF,s*.42,-.1,1.86);add(box(.42,.05,.05,.02),lR,s*.42,.08,-1.92)}
  if(k===1){add(box(.2,.17,.06),lF,s*.58,.1,1.88);add(box(.12,.3,.05),lR,s*.76,.08,-1.91)}
  if(k===2){add(box(.07,.05,.3,.02),lF,s*.66,-.1,1.72);add(box(.5,.035,.05,.015),lR,s*.42,.0,-1.94)}
  S.w.forEach(([wz,wr])=>{const f=new T.TorusGeometry(wr+.075,.028,8,28,Math.PI*1.02);f.rotateY(Math.PI/2);let hw=0;for(let i=0;i<S.b.length-1;i++)if(wz>=S.b[i][0]&&wz<=S.b[i+1][0]){const t=(wz-S.b[i][0])/(S.b[i+1][0]-S.b[i][0]);hw=S.b[i][1]*(1-t)+S.b[i+1][1]*t}add(f.scale(2.2,1,1),dark,s*hw*(1+S.flare*.75),WY+wr,wz)})}
 if(k===0){for(const s of[-1,1])add(box(.05,.3,.26,.015),dark,s*.48,.4,-1.62);add(box(1.6,.045,.42,.02),paint,0,.56,-1.7);for(const s of[-1,1])add(box(.04,.18,.46,.015),dark,s*.81,.54,-1.7)}
 if(k===1){add(box(1.42,.08,.9),dark,0,.38,-1.3);for(const s of[-1,1]){const b=new T.CylinderGeometry(.045,.045,.95,10).rotateX(-.62);add(b,met,s*.62,.62,-1.1)}add(new T.CylinderGeometry(.045,.045,1.3,10).rotateZ(Math.PI/2),met,0,.98,-.84);for(let i=0;i<4;i++)add(lathe([[0,.05],[.1,.05],[.115,0],[.08,-.06],[0,-.07]],16).rotateX(Math.PI/2),met,(i-1.5)*.3,1.03,.02),add(new T.CircleGeometry(.088,16),lF,(i-1.5)*.3,1.03,.075);add(box(1.1,.14,.1),dark,0,-.18,1.92);for(let i=0;i<5;i++)add(box(.05,.24,.05,.015),dark,(i-2)*.17,.08,1.91)}
 if(k===2){for(const s of[-1,1]){add(box(.045,.42,.24,.015),dark,s*.4,.32,-1.66);add(box(.035,.3,.56,.012),paint,s*.9,.52,-1.76)}add(box(1.8,.045,.46,.02),paint,0,.55,-1.76);const f=new T.Shape();f.moveTo(.2,0);f.lineTo(1.35,0);f.lineTo(1.3,.4);f.quadraticCurveTo(.8,.38,.2,0);add(new T.ExtrudeGeometry(f,{depth:.03,bevelEnabled:true,bevelSize:.01,bevelThickness:.01}).translate(0,0,-.015).rotateY(Math.PI/2),paint,0,.18,-.4)}
 // dysza
 const tz=-1.98,ny=k===1?-.12:-.14;add(lathe([[.17,-.16],[.24,-.1],[.27,.05],[.25,.2],[.22,.2],[.235,.05],[.2,-.08]]).rotateX(-Math.PI/2),met,0,ny,tz);const core=new T.Mesh(new T.CircleGeometry(.2,24).rotateY(Math.PI),new T.MeshBasicMaterial({color:'#ff8a2a'}));core.position.set(0,ny,tz+.0);body.add(core);for(let i=0;i<8;i++){const b=box(.02,.17,.03,.005);b.translate(0,.11,0).rotateZ(i*Math.PI/4);add(b,dark,0,ny,tz-.03)}
 const wh=[];for(const[z,r]of S.w)for(const s of[-1,1]){const h=new T.Group(),w=new T.Group(),W=.32;h.position.set(s*.84,WY+r,z);h.add(w);g.add(h);
  add(lathe([[r*.66,-W/2+.03],[r*.8,-W/2],[r*.95,-W/2+.03],[r,-W/2+.09],[r,-.03],[r*.985,-.02],[r*.985,.02],[r,.03],[r,W/2-.09],[r*.95,W/2-.03],[r*.8,W/2],[r*.66,W/2-.03]],26).rotateZ(Math.PI/2),rub,0,0,0,w);
  add(lathe([[r*.6,-W/2+.05],[r*.7,-W/2+.03],[r*.7,W/2-.03],[r*.6,W/2-.05],[r*.6,-W/2+.05]],26).rotateZ(Math.PI/2),met,0,0,0,w);add(new T.CylinderGeometry(r*.5,r*.5,.03,18).rotateZ(Math.PI/2),dark,s*.02,0,0,w);
  const sp=[5,6,7][k];for(let i=0;i<sp;i++){const b=box(.045,r*.6,k===1?.12:.07,.018);b.translate(0,r*.36,0);b.rotateX(i/sp*Math.PI*2);add(b,met,s*(W/2-.07),0,0,w)}add(new T.CylinderGeometry(r*.14,r*.17,.08,18).rotateZ(-s*Math.PI/2),met,s*(W/2-.05),0,0,w);wh.push({h,w,r,f:z>0})}
 flush();
 const fm=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,uniforms:{uT,c:{value:c}},vertexShader:`varying float a;uniform float uT;void main(){a=uv.y;vec3 p=position;p.xy*=1.+.14*sin(uT*70.+p.z*8.);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,fragmentShader:`varying float a;uniform vec3 c;void main(){gl_FragColor=vec4(mix(c*2.2,vec3(5.,4.4,3.),a*a)*a,1.);}`});
 const fl=new T.Mesh(new T.ConeGeometry(.24,2.6,20,6,true).rotateX(Math.PI/2).rotateY(Math.PI),fm);fl.geometry.translate(0,0,-1.3);fl.position.set(0,ny,tz-.12);g.add(fl);{const u=fl.geometry.attributes.uv;for(let i=0;i<u.count;i++)u.setY(i,1-u.getY(i))}
 const ug=new T.Mesh(new T.PlaneGeometry(2.7,4.4).rotateX(-Math.PI/2),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{c:{value:c}},vertexShader:`varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec2 u;uniform vec3 c;void main(){float a=max(0.,1.-length(u));gl_FragColor=vec4(c*a*a*.3,1.);}`}));ug.position.y=-.45;g.add(ug);
 return{g,body,wh,fl,core,ug,kind,team}}
export function tag(name,team){const t=cnv(384,80,(g,w,h)=>{g.font='700 46px Barlow,sans-serif';const l=Math.min(w-30,g.measureText(name).width);g.fillStyle='rgba(4,24,31,.72)';g.beginPath();g.roundRect(w/2-l/2-15,6,l+30,66,12);g.fill();g.fillStyle=team?'#ff6f9b':'#c6ff3d';g.textAlign='center';g.textBaseline='middle';g.fillText(name,w/2,41,w-30)});const s=new T.Sprite(new T.SpriteMaterial({map:t,depthTest:false,transparent:true,fog:false}));s.scale.set(5.4,1.12,1);s.renderOrder=9;return s}

class Views extends Pass{constructor(s){super();this.s=s;this.v=[];this.needsSwap=false}
 render(r,w,rb){const W=rb.width,Hh=rb.height;const n=this.v.length;r.autoClear=false;rb.viewport.set(0,0,W,Hh);rb.scissorTest=false;r.setRenderTarget(rb);r.clear();
  this.v.forEach((c,i)=>{if(n>1){const h=Math.floor(Hh/2),y=i?0:Hh-h;rb.viewport.set(0,y,W,h);rb.scissor.set(0,y,W,h);rb.scissorTest=true}this.pre?.(i);r.setRenderTarget(rb);r.render(this.s,c)});rb.viewport.set(0,0,W,Hh);rb.scissor.set(0,0,W,Hh);rb.scissorTest=false}}
export function post(renderer,scene){const rt=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:4});const c=new EffectComposer(renderer,rt);const views=new Views(scene);c.addPass(views);const bloom=new UnrealBloomPass(new T.Vector2(256,256),.3,.5,1.35);c.addPass(bloom);
 const fin=new ShaderPass({uniforms:{tDiffuse:{value:null},s:{value:0}},vertexShader:`varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}`,fragmentShader:`uniform sampler2D tDiffuse;uniform float s;varying vec2 u;void main(){vec2 d=u-.5;float r=dot(d,d);vec3 c=vec3(0.);if(s>.01){for(int i=0;i<8;i++)c+=texture2D(tDiffuse,u-d*r*s*float(i)/8.).rgb;c/=8.;}else c=texture2D(tDiffuse,u).rgb;c*=1.-r*.55;gl_FragColor=vec4(c,1.);}`});c.addPass(fin);c.addPass(new OutputPass());return{c,views,bloom,fin,rt:[c.renderTarget1,c.renderTarget2]}}
