// Autorskie supersamochody Turbogały: gładka bryła z przekrojów, szyby i linie blach wycinane w shaderze,
// wspólny model uszkodzeń i ogień z dyszy.
import * as T from 'three';
// przekroje połówki: z, spód, próg x, talia x/y, bark x/y, grzbiet błotnika x/y, krawędź szyby x/y, krawędź dachu x/y, środek y
const ST=[
[-1.97,-.16,.66,.77,-.03,.82,.085,.76,.165,.58,.18,.34,.185,.185],
[-1.88,-.33,.80,.87,-.08,.905,.08,.84,.19,.62,.2,.36,.205,.205],
[-1.55,-.45,.86,.93,-.11,.962,.07,.88,.215,.63,.222,.36,.235,.238],
[-1.17,-.50,.875,.945,-.13,.975,.06,.885,.226,.63,.238,.40,.278,.29],
[-.78,-.52,.87,.905,-.17,.955,.045,.86,.2,.65,.225,.46,.34,.36],
[-.42,-.52,.862,.83,-.21,.892,.02,.815,.145,.69,.172,.505,.392,.42],
[-.02,-.52,.858,.818,-.23,.868,-.005,.80,.112,.705,.137,.515,.408,.44],
[.34,-.52,.858,.83,-.23,.868,-.012,.80,.1,.69,.12,.475,.33,.378],
[.68,-.515,.858,.862,-.21,.888,-.01,.80,.092,.615,.1,.37,.165,.2],
[.94,-.51,.855,.882,-.19,.905,-.005,.80,.092,.56,.07,.31,.08,.088],
[1.2,-.50,.85,.885,-.18,.905,-.012,.785,.08,.53,.035,.29,.036,.042],
[1.55,-.49,.825,.85,-.24,.862,-.085,.725,-.012,.49,-.038,.27,-.032,-.026],
[1.83,-.47,.75,.76,-.30,.745,-.185,.61,-.122,.43,-.118,.24,-.107,-.102],
[1.97,-.43,.62,.61,-.33,.585,-.255,.48,-.21,.34,-.2,.19,-.192,-.188],
[2.02,-.39,.50,.50,-.33,.48,-.275,.40,-.24,.28,-.232,.16,-.226,-.222]];
export const WH0=[[1.2,.36],[-1.17,.385]];
const cr=(a,b,c,d,t)=>.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t);
export function superBody(N=92,K=30){const col=(z,k)=>{let i=0;while(i<ST.length-2&&z>ST[i+1][0])i++;const m=j=>{const a=ST[Math.max(0,j-1)],b=ST[Math.min(ST.length-1,j+1)];return(b[k]-a[k])/(b[0]-a[0])},a=ST[i],b=ST[i+1],h=b[0]-a[0],t=(z-a[0])/h,t2=t*t,t3=t2*t;return(2*t3-3*t2+1)*a[k]+(t3-2*t2+t)*h*m(i)+(-2*t3+3*t2)*b[k]+(t3-t2)*h*m(i+1)};
 const z0=ST[0][0],z1=ST[ST.length-1][0],p=[],ix=[],M=2*K;const sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
 for(let i=0;i<=N;i++){const u=i/N,z=z0+(z1-z0)*(u-.055*Math.sin(u*Math.PI*2)*-1*.6),v=[];for(let k=1;k<14;k++)v[k]=col(z,k);
  const P=[[v[2]*.55,v[1]],[v[2]*.93,v[1]+.004],[v[2],v[1]+.05],[v[3]+(v[2]-v[3])*.35,(v[1]+v[4])/2],[v[3],v[4]],[v[5],v[6]],[v[7],v[8]],[v[9],v[10]],[v[11],v[12]],[v[11]*.5,(v[13]*2+v[12])/3],[0,v[13]]];
  const half=[];for(let j=0;j<=K;j++){const s=j/K*(P.length-1),q=Math.min(P.length-2,Math.floor(s)),t=s-q,g=e=>e<0?[P[0][0]*2-P[1][0],P[0][1]]:e>=P.length?[-P[P.length-2][0],P[P.length-2][1]]:P[e],a=g(q-1),b=g(q),c=g(q+1),d=g(q+2);let x=cr(a[0],b[0],c[0],d[0],t),y=cr(a[1],b[1],c[1],d[1],t);
   // nadkola wypchnięte wokół kół
   for(const[wz,wr]of WH0){const D=Math.hypot(z-wz,y-(-.75+wr)),e=Math.exp(-(((D-wr-.075)/.075)**2))*sm(.6,.8,x)*sm(-.5,-.3,y);x+=.03*e}
   // wlot powietrza za drzwiami
   {const e=sm(-.86,-.72,z)*sm(-.40,-.52,z)*sm(-.33,-.24,y+(z+.6)*.25)*sm(.05,-.03,y+(z+.6)*.25)*sm(.7,.8,x);x-=.085*e}half.push([Math.max(0,x),y])}
  for(let j=0;j<K;j++)p.push(-half[j][0],half[j][1],z);for(let j=K;j>0;j--)p.push(half[j][0],half[j][1],z)}
 for(let i=0;i<N;i++)for(let j=0;j<M;j++){const a=i*M+j,b=i*M+(j+1)%M,c=a+M,d=b+M;ix.push(a,b,c,b,d,c)}
 for(const r of[0,N]){const c=p.length/3;let y=0;for(let j=0;j<M;j++)y+=p[(r*M+j)*3+1]/M;p.push(0,y,r?z1+.012:z0-.012);for(let j=0;j<M;j++){const a=r*M+j,b=r*M+(j+1)%M;r?ix.push(c,a,b):ix.push(c,b,a)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();const n=g.attributes.normal,q=g.attributes.position;let s=0;for(let i=0;i<q.count;i++)s+=n.getX(i)*q.getX(i);if(s<0){for(let i=0;i<ix.length;i+=3){const t=ix[i];ix[i]=ix[i+1];ix[i+1]=t}g.setIndex(ix);g.computeVertexNormals()}return g}
// maski w przestrzeni auta: szyby, wnęki, światła
export const MASK=`float ca(vec2 p,vec2 a,vec2 b,float r){vec2 q=p-a,d=b-a;return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.))-r;}
float mx3(float a,float b,float c){return max(a,max(b,c));}
float glas(vec3 o){float x=abs(o.x),z=o.z,y=o.y,px=mix(.455,.60,clamp((z-.13)/.76,0.,1.));float w=max(mx3(x-px,.15+.22*x*x-z,z-.905+.28*x*x),-y);
 float tp=.383-.20*max(0.,-z-.15)*max(0.,-z-.15)-.02*max(0.,z);float s=max(mx3(px+.052-x,.150+.05*smoothstep(.1,-.7,z)-y,y-tp),mx3(z-.86,-.70+(y-.2)*.55-z,.42-x));
 float e=max(max(x-.27+.10*(z+1.25)*.0-.05*smoothstep(-1.2,-.7,z),-1.27+.35*x*x-z),max(z+.63-.2*x,.15-y));return min(w,min(s,e));}
float wheelA(vec3 o){return min(length(vec2(o.z-1.2,o.y+.39))-.408,length(vec2(o.z+1.17,o.y+.365))-.434);}`;
// oferta uszkodzeń dla każdego materiału nadwozia
export const DMG={head:'uniform vec4 uHp[14],uHd[14];varying float vDm;',vb:'{vDm=0.;vec3 ds_=vec3(0.);for(int i=0;i<14;i++){float s_=uHd[i].w;if(s_>.001){vec3 d_=position-uHp[i].xyz;float q_=exp(-dot(d_,d_)/(uHp[i].w*uHp[i].w));ds_+=uHd[i].xyz*q_*(.62+.75*sin(position.x*15.+position.y*21.+float(i)*2.3)*sin(position.z*17.+float(i)*1.7));vDm=max(vDm,q_*s_);}}transformed+=ds_*min(1.,.60/max(length(ds_),.001));}',
 // zarysowania wzdłuż uderzenia, pękający lakier, goła blacha
 pat:`float dSc=0.,dCr=0.,dBr=0.;if(vDm>.02){float a_=ns(vec2(vO.z*2.3+vO.y*1.4,(vO.y*1.25-vO.z*.22+vO.x*.9)*64.))*.7+ns(vec2(vO.z*5.,(vO.y-vO.z*.4+vO.x)*150.))*.3;dSc=smoothstep(.93-.62*vDm,1.02-.62*vDm,a_);float c_=abs(ns(vO.zy*8.+vO.x*6.)*.6+ns(vO.xz*15.+vO.y*9.)*.4-.5);dCr=(1.-smoothstep(.004,.012+.02*vDm,c_))*smoothstep(.22,.5,vDm);dBr=smoothstep(.62,.86,vDm*(.55+.8*ns(vO.zy*13.+vO.x*7.)));}`,
 nor:'if(vDm>.03){vec3 gn_=normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition)));if(dot(gn_,normal)<0.)gn_=-gn_;normal=normalize(mix(normal,gn_,smoothstep(.03,.3,vDm)*.85));}'};
export const dmgU=()=>({uHp:{value:Array.from({length:14},()=>new T.Vector4(0,0,0,.5))},uHd:{value:Array.from({length:14},()=>new T.Vector4(0,0,0,0))},uOff:{value:new T.Vector4(0,0,0,0)},uKeep:{value:0}});
// blachy, które mogą odpaść: 1 maska, 2 i 3 drzwi, 4 tylna klapa
export const PANEL=`float panel(vec3 o,int k){float x=abs(o.x);if(x<.52&&o.z<-.60&&o.z>-1.62&&o.y>.10)return 4.;if(x<.585-.09*smoothstep(1.,1.8,o.z)&&o.z>.96&&o.z<1.76&&o.y>-.16)return 1.;return x>.62&&o.z<.56+o.y*.25&&o.z>-.36+o.y*.35&&o.y>-.43&&o.y<.115?(o.x>0.?2.:3.):0.;}
void cutP(vec3 o,int k){float p=panel(o,k);if(uKeep>.5){if(abs(p-uKeep)>.5)discard;}else if((p>.5&&p<1.5&&uOff.x>.5)||(p>1.5&&p<2.5&&uOff.y>.5)||(p>2.5&&p<3.5&&uOff.z>.5)||(p>3.5&&uOff.w>.5))discard;}`;
// lakier supersamochodu: czarna perła, pasy drużyny, światła LED, wloty, szczeliny blach
export const SUPER={head:'uniform vec3 uC,uC2;uniform float uKeep;uniform vec4 uOff;float gp,st,blk,em1,em2;'+MASK+PANEL,
 col:`cutP(vO,0);{float gs_=glas(vO);if(uKeep<.5&&gs_<0.)discard;if(wheelA(vO)<0.&&abs(vO.x)>.44)discard;
 float x=abs(vO.x),z=vO.z,y=vO.y;blk=0.;em1=0.;em2=0.;float ng=normalize(cross(dFdx(vO),dFdy(vO))).y;ng=abs(ng);
 // obwódki szyb, dach, wloty
 blk=max(blk,1.-smoothstep(.018,.022,gs_));blk=max(blk,smoothstep(.006,-.002,mx3(x-.40,-z-.60,z-.16))*step(.3,y));
 float sc_=mx3(-.72-z+(y+.12)*.3,z+.515-(y+.12)*.3,abs(y+.12+(z+.6)*.25)-.125);float duct=smoothstep(.006,-.004,sc_)*step(.7,x);
 float fi=max(max(abs(y+.335)-.062,.36+.25*(-.30-y)-x),max(x-.72,1.45-z));fi=min(fi,max(abs(y+.40)-.028,max(x-.30,1.6-z)));duct=max(duct,smoothstep(.006,-.004,fi));
 float re=max(max(abs(y+.10)-.055,x-.70),max(.40-x,z+1.70));duct=max(duct,smoothstep(.006,-.004,re));
 float mesh=duct*smoothstep(.2,.32,max(abs(fract((z+x)*17.+y*17.)-.5),abs(fract((z+x)*17.-y*17.)-.5)));
 // reflektory: cienkie ostrze w ciemnej soczewce; z tyłu listwa na całą szerokość
 float hl=ca(vec2(x,z),vec2(.785,1.30),vec2(.545,1.80),.052);float hm_=smoothstep(.004,-.004,hl)*step(-.24,y)*step(.25,ng);blk=max(blk,hm_);em1=hm_*(1.-smoothstep(.008,.013,abs(hl+.034)))*step(1.28,z);em1=max(em1,hm_*(1.-smoothstep(.012,.016,length(vec2(fract((z-1.34)*9.)-.5,(ca(vec2(x,z),vec2(.785,1.30),vec2(.545,1.80),0.)-.0)*9.)*vec2(1.,1.))/9.*1.))*step(1.38,z)*step(z,1.7));
 float tb=max(abs(y-.082)-.046,z+1.74);blk=max(blk,smoothstep(.004,-.004,tb));em2=smoothstep(.004,-.002,max(abs(y-.082-.02*smoothstep(.45,.8,x))-.0125,z+1.76))*(1.-.0*x);
 // szczeliny: drzwi, maska, klapa, zderzaki, wlew
 float g=0.;float dz=max(max(z-.56-y*.25,-.36+y*.35-z),max(-.43-y,y-.118));g=max(g,bd(dz,.0045)*step(.6,x)*step(ng,.8));float hd=max(max(x-.585+.09*smoothstep(1.,1.8,z),.955-z),z-1.765);g=max(g,bd(hd,.0045)*step(-.17,y)*step(.3,ng));
 float ek=max(max(x-.52,-1.62-z),z+.60);g=max(g,bd(ek,.0045)*step(.1,y)*step(.4,ng));g=max(g,bd(z-1.50+x*.2,.004)*step(.62,x)*step(y,-.05));g=max(g,bd(z+1.62,.004)*step(.7,x)*step(y,.04));g=max(g,bd(length(vec2(z+.98,y-.13)*vec2(1.,1.3))-.052,.004)*step(.8,x));gp=g;
 // pasy drużyny i ostrze na progu
 st=step(.4,ng)*step(-.3,y)*(1.-smoothstep(.0,.004,abs(x-.135)-.055));st=max(st,smoothstep(.004,-.002,abs(y+.405+.03*z)-.020)*step(.7,x)*step(ng,.7)*step(abs(z-.02),.72));st*=1.-max(blk,duct);
 float fz=pow(1.-abs(dot(normalize(vNormal),normalize(vViewPosition))),2.);diffuseColor.rgb=mix(mix(vec3(.018,.021,.026),uC2*.22,.25+.45*fz),uC,st);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.006),max(blk,duct));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.05,.052,.055),mesh);diffuseColor.rgb*=1.-.95*g;
 float dust=clamp(smoothstep(-.26,-.56,y)*(.25+.8*ns(vO.zy*7.+vO.x*3.))*(.5+.8*ns(vO.zx*23.+y*9.)),0.,.7);st=max(st,dust);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.5,.34,.19),dust);gp=max(gp,max(dust*.9,duct*(1.-mesh)));}
 if(!gl_FrontFacing){diffuseColor.rgb=vec3(.022);gp=1.;em1=em2=0.;}`+DMG.pat+'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.36,.35,.34),max(dSc*.85,dBr));diffuseColor.rgb*=1.-.85*dCr;em1*=step(vDm,.5);em2*=step(vDm,.5);',
 rough:'roughnessFactor=mix(mix(roughnessFactor,.32,st),.92,gp);roughnessFactor=mix(roughnessFactor,.45,max(dSc,dBr));roughnessFactor=mix(roughnessFactor,.12,blk*(1.-gp));',metal:'metalnessFactor*=(1.-st)*(1.-gp)*(1.-blk);metalnessFactor=mix(metalnessFactor,.95,max(dSc,dBr)*(1.-gp));',
 nor:'{float fd=1.-smoothstep(2.,9.,length(vViewPosition));if(fd>0.){vec3 q=floor(vO*280.);vec3 r=fract(sin(vec3(dot(q,vec3(12.9,78.2,37.7)),dot(q,vec3(39.3,11.1,83.1)),dot(q,vec3(73.1,52.2,9.1))))*43758.5)-.5;normal=normalize(normal+r*.13*fd*(1.-st)*(1.-blk));}}'+DMG.nor,
 emi:'totalEmissiveRadiance+=vec3(4.6,4.7,5.)*em1+vec3(4.4,.16,.08)*em2;',
 lit:'material.clearcoat*=(1.-gp)*(1.-max(dBr,dSc*.8))*(1.-dCr);material.clearcoatF0=vec3(.10);'};
// szyba: odbija świat, pęka pajęczyną od miejsca uderzenia
export const GLASS={head:DMG.head+'float cw;',crk:`cw=0.;if(vDm>.52+.34*ns(vO.zy*8.+vO.x*6.))discard;if(vDm>.04)for(int i=0;i<14;i++){float s=uHd[i].w;if(s>.12){vec3 d=vO-uHp[i].xyz;vec2 p=vec2(d.z,d.x+d.y*1.3);float r=length(p),a=atan(p.y,p.x),q=exp(-r*r/(uHp[i].w*uHp[i].w*2.2))*s;float n=11.+float(i)*2.,k=abs(fract(a/6.2832*n+.16*sin(r*13.+float(i)))-.5);float l=1.-smoothstep(.0,.035/(r*n*.16+.05),k*1.);float c=1.-smoothstep(.0,.07,abs(fract(r*9.+.25*sin(a*n))-.5));cw=max(cw,max(l,c*.8)*smoothstep(.06,.3,q));}}cw=min(cw,1.);`};
const FV='varying vec3 vP,vC;void main(){vP=position;vC=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
// ogień: marsz promienia przez turbulentny strumień gazu, kolor z temperatury
export function flame(n3t,uT){const L=5.4,W=1.5,g=new T.BoxGeometry(W,W+.5,L).translate(0,.22,-L/2);const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.CustomBlending,blendEquation:T.AddEquation,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,uniforms:{n3t:{value:n3t},uT,k:{value:0},sd:{value:Math.random()*9}},vertexShader:FV,
 fragmentShader:`precision highp sampler3D;uniform sampler3D n3t;uniform float uT,k,sd;varying vec3 vP,vC;
 void main(){vec3 rd=normalize(vP-vC),iv=1./(rd+vec3(1e-5));vec3 a=(vec3(-${W/2},${.22-(W+.5)/2},-${L})-vP)*iv,b=(vec3(${W/2},${.22+(W+.5)/2},0.)-vP)*iv,mm=max(a,b);float te=min(mm.x,min(mm.y,mm.z));
 float j=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584)))+uT*7.);const int N=26;float dt=te/float(N),T_=1.;vec3 S=vec3(0.);float Ln=mix(1.2,${(L-.3).toFixed(1)},k);
 for(int i=0;i<N;i++){vec3 p=vP+rd*dt*(float(i)+j);float t=-p.z/Ln;if(t>1.)continue;p.y-=t*t*.42;float r=length(p.xy);
  vec3 q=vec3(p.xy*.62,p.z*.21+uT*2.35+sd);float n=texture(n3t,q).r;float n2=texture(n3t,q*2.7+vec3(.3,uT*.9,n*.35)).r,n3=texture(n3t,q*6.1+vec3(.7,uT*1.6,.2)).r;float tb=(n-.5)*1.1+(n2-.5)*.75+(n3-.5)*.4;
  float R=mix(.17,.46,smoothstep(0.,.5,t))*(1.-.5*smoothstep(.5,1.,t));float d=1.-r/R+tb*mix(.35,3.1,smoothstep(0.,.7,t));float e=clamp(d*1.7,0.,1.)*(1.-smoothstep(.45+.4*n2,1.,t));if(e<.01)continue;
  float tp=e*(1.18-t*1.02)+(n2-.5)*.22*(1.-t);vec3 c=mix(vec3(.42,.022,.002),vec3(1.9,.27,.018),smoothstep(.12,.42,tp));c=mix(c,vec3(3.1,.98,.13),smoothstep(.40,.72,tp));c=mix(c,vec3(4.1,2.35,.75),smoothstep(.74,1.05,tp));
  float bl=exp(-t*9.)*smoothstep(1.05,.3,r/R);c=mix(c,vec3(.7,1.3,4.6),bl*.75);c+=vec3(3.,2.,1.6)*exp(-t*5.)*pow(.5+.5*cos(p.z*17.),6.)*smoothstep(.62,.0,r/R)*.8;
  float ab=e*dt*mix(9.,3.6,t);S+=T_*c*ab*.62*k;T_*=exp(-ab*.55);if(T_<.03)break;}
 gl_FragColor=vec4(S,(1.-T_)*k);}`});const o=new T.Mesh(g,m);o.renderOrder=4;o.visible=false;return o}
// kula ognia (m=0, wiek t 0..1) i ogień na aucie (m=1): objętość z turbulencją, ogień przechodzi w dym
export function blaze(n3t,uT){const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.CustomBlending,blendEquation:T.AddEquation,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,uniforms:{n3t:{value:n3t},uT,t:{value:0},m:{value:0},k:{value:1},sd:{value:Math.random()*9}},vertexShader:FV,
 fragmentShader:`precision highp sampler3D;uniform sampler3D n3t;uniform float uT,t,m,k,sd;varying vec3 vP,vC;
 void main(){vec3 rd=normalize(vP-vC),iv=1./(rd+vec3(1e-5)),mm=max((vec3(-1.)-vP)*iv,(vec3(1.)-vP)*iv);float te=min(mm.x,min(mm.y,mm.z)),j=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584)))+uT*7.);const int N=26;float dt=te/float(N),T_=1.;vec3 S=vec3(0.);
 for(int i=0;i<N;i++){vec3 p=vP+rd*dt*(float(i)+j);float d,h=0.,ht;if(m<.5){vec3 q=p*.42+vec3(sd,sd*.7-t*.35,sd*.3);float a=texture(n3t,q).r-.5,b=texture(n3t,q*2.6+a*.5).r-.5,c=texture(n3t,q*6.3+vec3(0.,-t*.6,0.)).r-.5;float tb=a*1.5+b*1.05+c*.6;float r=length(p*vec3(1.,1.08,1.));d=(1.-r/mix(.55,.74,t))*1.25+tb*mix(1.15,1.9,t)-t*t*.55;ht=clamp((1.-t*1.55)+b*.9+(1.-r)*.45,0.,1.25);}
  else{h=(p.y+1.)*.5;vec3 q=vec3(p.x*.45,p.y*.32-uT*1.05,p.z*.45)+sd;float a=texture(n3t,q).r-.5,b=texture(n3t,q*2.5+vec3(0.,-uT*.6,0.)).r-.5;float R=.72*pow(max(0.,1.-h),.62)*smoothstep(-.02,.1,h);d=1.-length(p.xz)/max(R,.02)+(a*2.2+b*1.6)*mix(.5,1.8,h);d*=smoothstep(1.,.7,h);ht=clamp(1.08-h*1.15+b*.7,0.,1.1);}
  float e=clamp(d*1.6,0.,1.);if(e<.01)continue;float tp=ht*(.45+.65*e);vec3 c=mix(vec3(.05,.012,.003),vec3(1.0,.10,.006),smoothstep(.16,.42,tp));c=mix(c,vec3(1.9,.52,.03),smoothstep(.4,.68,tp));c=mix(c,vec3(2.9,1.42,.22),smoothstep(.7,1.05,tp));float ab=e*dt*(m<.5?4.6:3.4);float sm=m<.5?smoothstep(.45,.15,tp):smoothstep(.3,.1,tp)*.35;S+=T_*(c*ab*.80+vec3(.055,.045,.04)*sm*ab);T_*=exp(-ab*(.85+sm*1.3));if(T_<.03)break;}
 float f=k*(m<.5?smoothstep(1.,.72,t):1.);gl_FragColor=vec4(S*f,(1.-T_)*f);}`});const o=new T.Mesh(new T.BoxGeometry(2,2,2),m);o.renderOrder=4;o.visible=false;return o}
