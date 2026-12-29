// Tekstury liczone raz na karcie graficznej: trawertynowe ciosy, tynk z cegłą pod spodem, dachówka rzymska.
// Każda daje kolor, mapę normalnych i chropowatość z tej samej wysokości.
import * as T from 'three';
const HD=`varying vec2 u;uniform vec2 rc,sz;uniform float seed;uniform sampler2D oc,oq,hh;uniform vec2 px;uniform int mode;
float h1(vec2 p){p=fract(p*vec2(.1031,.1030)+seed*.137);p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.31+p.y);}
float pn(vec2 p,vec2 r){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 a=mod(i,r),b=mod(i+1.,r);return mix(mix(h1(a),h1(vec2(b.x,a.y)),f.x),mix(h1(vec2(a.x,b.y)),h1(b),f.x),f.y);}
float fbm(vec2 k){k=max(vec2(1.),floor(k+.5));float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*pn(u*k+float(i)*0.,k);k*=2.;a*=.5;}return s/.97;}
`;
const HGT=HD+`void main(){float h=0.,ao=0.,id=0.,pit=0.;
 if(mode==0||mode==3){vec2 g=u*rc;float row=floor(g.y);g.x+=mod(row,2.)*.5+(h1(vec2(row,7.))-.5)*.45;float c=floor(g.x);vec2 q=vec2(mod(c,rc.x),mod(row,rc.y));vec2 cell=sz/rc,f=(fract(g)-.5)*cell;float m=min(cell.x,cell.y);id=h1(q+3.);
  float rg=(fbm(sz*1.6)-.5)*.11*m+(fbm(sz*7.)-.5)*.05*m,rad=.06*m;vec2 d=abs(f)-cell*.5+m*(.018+.012*id)+rad;float sd=length(max(d,0.))+min(max(d.x,d.y),0.)-rad+max(rg,-.03*m);
  float chip=smoothstep(.6,.75,fbm(sz*1.1+3.))*smoothstep(-.3*m,0.,sd);ao=smoothstep(-.10*m,.012*m,sd);float b=smoothstep(.02*m,-.05*m,sd);if(mode==3){b=1.;ao=0.;chip=0.;id=.4;f=vec2(0.);}
  pit=smoothstep(.60,.74,pn(u*floor(sz*vec2(4.,17.)),floor(sz*vec2(4.,17.)))*.62+pn(u*floor(sz*vec2(11.,34.)),floor(sz*vec2(11.,34.)))*.38)*smoothstep(.36,.6,fbm(sz*.7+5.));
  float ck=(1.-smoothstep(.0,.014,abs(fbm(sz*.45+11.)-.5)))*step(.62,h1(q+9.));
  h=b*(.66+.2*h1(q+1.)+dot(f/cell,vec2(h1(q+4.),h1(q+5.))-.5)*.16)-chip*.3*b-pit*.17*b-ck*.3*b+(fbm(sz*5.)-.5)*.16+(fbm(sz*22.)-.5)*.08;pit=max(pit,ck);}
 else if(mode==1){float p=fbm(sz*.35+2.),br=smoothstep(.565,.585,p+(fbm(sz*3.)-.5)*.12);vec2 g=u*floor(sz*vec2(3.2,12.));float r=floor(g.y);g.x+=mod(r,2.)*.5;vec2 f=abs(fract(g)-.5);float k=smoothstep(.5,.42,f.x)*smoothstep(.5,.36,f.y);id=h1(vec2(mod(floor(g.x),floor(sz.x*3.2)),r));pit=br;ao=br*(1.-k);h=mix(.62+(fbm(sz*2.)-.5)*.14+(fbm(sz*14.)-.5)*.05,.38+k*.12,br);}
 else{vec2 g=u*rc;vec2 f=fract(g);vec2 q=mod(floor(g),rc);id=h1(q);float j=(h1(q+2.)-.5)*.06;float x=(f.x-.5+j)/.27;float im=sqrt(max(0.,1.-x*x));float up=smoothstep(.40,.45,abs(f.x-.5))*.0;h=max(im*.8,.12+up)+(1.-f.y)*.2;ao=(1.-smoothstep(.0,.35,im))*.55+smoothstep(.90,1.,f.y)*.7;h+=(fbm(sz*6.)-.5)*.08;}
 vec4 o=texture2D(oq,u);h=mix(h,o.r,o.a);gl_FragColor=vec4(h,ao*(1.-o.a),id,pit*(1.-o.a));}`;
const COL=HD+`vec3 lin(vec3 c){return pow(c,vec3(2.2));}void main(){vec4 t=texture2D(hh,u);vec3 c;
 if(mode==0||mode==3){float i=t.b;c=i<.3?vec3(.60,.455,.29):i<.55?vec3(.66,.52,.355):i<.8?vec3(.53,.395,.25):vec3(.62,.505,.375);c*=.86+.3*fract(i*7.7);
  c*=.86+.3*fbm(sz*vec2(.5,5.));c=mix(c,vec3(.40,.35,.285),smoothstep(.45,.72,fbm(sz*.55+7.))*.55);c=mix(c,vec3(.62,.36,.17),smoothstep(.58,.75,fbm(sz*.8+1.))*.3);
  float ru=pn(vec2(u.x*floor(sz.x*2.5),1.5),vec2(floor(sz.x*2.5),4.))*fbm(vec2(sz.x*4.,1.));c*=1.-.5*smoothstep(.30,.52,ru)*fbm(vec2(sz.x*.6,2.));c*=.86+.28*fbm(sz*18.);c*=1.-.45*t.a;c=mix(c,vec3(.17,.115,.07),t.g*.82);}
 else if(mode==1){c=vec3(.80,.765,.70)*(.82+.32*fbm(sz*1.1));float ru=pn(vec2(u.x*floor(sz.x*3.),.5),vec2(floor(sz.x*3.),4.));c*=1.-.33*smoothstep(.55,.9,ru)*fbm(vec2(sz.x*1.4,3.));c=mix(c,mix(vec3(.55,.26,.14),vec3(.70,.40,.24),t.b)*(1.-.45*t.g),t.a);c*=.9+.2*fbm(sz*12.);}
 else{float i=t.b;c=mix(vec3(.40,.135,.06),vec3(.60,.26,.125),i);c=mix(c,vec3(.62,.40,.25),step(.86,fract(i*5.3))*.7);c*=.75+.45*fbm(sz*1.5);c=mix(c,vec3(.23,.21,.12),smoothstep(.55,.75,fbm(sz*.6))*.5);c*=1.-.72*t.g;}
 vec4 o=texture2D(oc,u);c=mix(c,lin(o.a>0.?o.rgb/max(o.a,.003)*o.a+o.rgb*0.:vec3(0.)),0.);c=mix(c,lin(o.rgb),o.a);gl_FragColor=vec4(c,1.);}`;
const NRM=HD+`uniform float dep;void main(){float a=texture2D(hh,u-vec2(px.x,0.)).r,b=texture2D(hh,u+vec2(px.x,0.)).r,c=texture2D(hh,u-vec2(0.,px.y)).r,d=texture2D(hh,u+vec2(0.,px.y)).r;vec2 m=2.*px*sz;vec3 n=normalize(vec3((a-b)*dep/m.x,(c-d)*dep/m.y,1.));gl_FragColor=vec4(n*.5+.5,1.);}`;
const RGH=HD+`void main(){vec4 t=texture2D(hh,u);float r=mode==2?.78+.15*t.b:.86+.14*t.g-.1*smoothstep(.7,.9,t.r)*(1.-t.a);gl_FragColor=vec4(1.,r,0.,1.);}`;
export function baker(r){const sc=new T.Scene(),cam=new T.Camera(),q=new T.Mesh(new T.PlaneGeometry(2,2));q.frustumCulled=false;sc.add(q);let n=0;const an=Math.min(8,r.capabilities.getMaxAnisotropy());
 return(W,H,rows,cols,o={})=>{const k=window.TURBO_K||o.k||2,w=Math.min(4096,W*k),h=Math.min(4096,H*k),mk=()=>{const c=document.createElement('canvas');c.width=o.draw?W:2;c.height=o.draw?H:2;return c},A=mk(),B=mk();o.draw?.(A.getContext('2d'),B.getContext('2d'),W,H);
  const oc=new T.CanvasTexture(A),oq=new T.CanvasTexture(B);for(const t of[oc,oq]){t.premultiplyAlpha=false;t.generateMipmaps=false;t.minFilter=T.LinearFilter;t.colorSpace=T.NoColorSpace}
  const U={rc:{value:new T.Vector2(cols,rows)},sz:{value:new T.Vector2(o.w||8,o.h||4)},seed:{value:o.seed??++n*3.7},oc:{value:oc},oq:{value:oq},hh:{value:null},px:{value:new T.Vector2(1/w,1/h)},mode:{value:o.mode||0},dep:{value:o.dep??.085}};
  const run=(fs,opt)=>{const t=new T.WebGLRenderTarget(w,h,{depthBuffer:false,wrapS:T.RepeatWrapping,wrapT:T.RepeatWrapping,...opt}),m=new T.ShaderMaterial({depthTest:false,uniforms:U,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:fs});q.material=m;const tm=r.toneMapping;r.toneMapping=T.NoToneMapping;r.setRenderTarget(t);r.render(sc,cam);r.setRenderTarget(null);r.toneMapping=tm;m.dispose();return t};
  const mip={generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,anisotropy:an},hr=run(HGT,{type:T.HalfFloatType});U.hh.value=hr.texture;
  const out={map:run(COL,{...mip,colorSpace:T.SRGBColorSpace}).texture,normalMap:run(NRM,mip).texture,roughnessMap:run(RGH,mip).texture};for(const x in out)out[x].repeat.set(1/(o.w||8),1/(o.h||4));hr.dispose();oc.dispose();oq.dispose();return out}}
// pogoda na kamieniu: plamy większe niż kafel tekstury, zacieki i piasek nawiany pod ściany
export function weather(m,NOISE,sand=1){m.onBeforeCompile=s=>{s.vertexShader='varying vec3 vWs;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n{vec4 w_=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nw_=instanceMatrix*w_;\n#endif\nvWs=(modelMatrix*w_).xyz;}');
 s.fragmentShader='varying vec3 vWs;\n'+NOISE+'\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>\n{float hz=vWs.x+vWs.z*.83,a=fb3(vec2(hz*.05,vWs.y*.07+vWs.x*.021)),b=fb3(vec2(hz*.6,vWs.y*.04+4.));vec3 wn=inverseTransformDirection(normalize(vNormal),viewMatrix);float vt=1.-smoothstep(.3,.7,abs(wn.y));diffuseColor.rgb*=.74+.5*a;diffuseColor.rgb*=1.-vec3(.30,.34,.38)*smoothstep(.5,.72,b)*vt;${sand?'float sd=(1.-smoothstep(.0,3.4,vWs.y+(ns(vec2(hz*.7,vWs.y))-.5)*2.2))*.75;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.40,.275,.155)*(.8+.4*ns(vWs.xz*3.)),sd);':''}}`)};m.customProgramCacheKey=()=>'weather'+sand;return m}
