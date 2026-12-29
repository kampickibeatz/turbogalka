import * as T from 'three';
import * as S from './sim.js';
import {build,post,makeCar,tag,CARS,COL,uT,uMe,uBall,uEx} from './gfx.js';
import {P2P} from './net.js';
import {loadBeasts} from './beasts.js';
import {Fauna} from './fauna.js';
import {Wreck,contact,HPX} from './wrak.js';
import {Ruin} from './ruina.js';
import {sound} from './audio.js';
const $=i=>document.getElementById(i),{clamp}=S,V=T.Vector3;
// ---- ustawienia
const cfg={nick:'',car:0,size:2,diff:1,len:180,q:'auto',mute:false,cam:1,shake:1,crowd:1,keys2:null,fps:0,heat:1,pad3:null,fov:110,cd:9.2,chh:2.9,ca:4,cs:6,vib:1,dz:1};try{Object.assign(cfg,JSON.parse(localStorage.getItem('turbogala')||'{}'))}catch{}
const save=()=>{try{localStorage.setItem('turbogala',JSON.stringify(cfg))}catch{}};
let mode='solo';
const seg=(id,key,opts,fn)=>{const e=$(id);opts.forEach(([v,l])=>{const b=document.createElement('button');b.textContent=l;b.onclick=()=>{cfg[key]=v;save();draw();fn?.()};b._v=v;e.append(b)});const draw=()=>[...e.children].forEach(b=>{b.classList.toggle('on',b._v===cfg[key]);b.setAttribute('aria-pressed',b._v===cfg[key])});draw()};
seg('s-size','size',[[1,'1v1'],[2,'2v2'],[3,'3v3'],[9,'1v1v1']]);seg('s-diff','diff',[[0,'Lajt'],[1,'Normal'],[2,'Rzeźnia']]);seg('s-len','len',[[120,'2 min'],[180,'3 min'],[300,'5 min']]);seg('s-q','q',[['auto','Auto'],['hi','Ultra'],['lo','Szybka']],()=>{cfg.lv2=0;save();quality(true)});
seg('s-vib','vib',[[0,'Wyłączone'],[1,'Normalne'],[2,'Mocne']],()=>rumble(0,.8,.6,220));seg('s-dz','dz',[[0,'Mała'],[1,'Średnia'],[2,'Duża']]);seg('s-heat','heat',[[0,'Wyłączone'],[1,'Normalne'],[2,'Mocne']]);seg('s-fps','fps',[[0,'Ukryty'],[1,'Widoczny']],()=>{$('fps').hidden=!cfg.fps});$('fps').hidden=!cfg.fps;seg('s-crowd','crowd',[[0,'Wyłączeni'],[1,'Cicho'],[2,'Głośno']]);seg('s-shake','shake',[[0,'Wyłączone'],[1,'Lekkie'],[2,'Mocne']]);
$('nick').value=cfg.nick;$('nick').oninput=e=>{cfg.nick=e.target.value.trim().slice(0,14);save()};
// suwaki kamery
const SL=[['fov','Pole widzenia (FOV)',60,120,1,'°'],['cd','Odległość od auta',5,16,.1,' m'],['chh','Wysokość',1,6,.1,' m'],['ca','Pochylenie w dół',0,15,.5,'°'],['cs','Szybkość obrotu',1,10,1,'']],SD={fov:110,cd:9.2,chh:2.9,ca:4,cs:6};
const sld=()=>$('sliders').replaceChildren(...SL.map(([k,n,a,b,st,un])=>{if(!Number.isFinite(cfg[k])||cfg[k]<a||cfg[k]>b)cfg[k]=SD[k];const l=document.createElement('label'),t=document.createElement('span'),v=document.createElement('b'),i=document.createElement('input');l.className='sl';t.textContent=n;i.type='range';i.min=a;i.max=b;i.step=st;i.value=cfg[k];const sh=()=>v.textContent=String(cfg[k]).replace('.',',')+un;sh();i.oninput=()=>{cfg[k]=+i.value;sh();save()};l.append(t,v,i);return l}));
sld();$('defcam').onclick=()=>{Object.assign(cfg,SD);save();sld()};
const nick=()=>cfg.nick||'Gracz';

// ---- render
if(!document.createElement('canvas').getContext('webgl2')){$('load').textContent='Brak WebGL. Włącz akcelerację sprzętową w przeglądarce.';throw new Error('webgl')}
const renderer=new T.WebGLRenderer({canvas:$('c'),powerPreference:'high-performance'});renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;renderer.toneMapping=T.AgXToneMapping;renderer.toneMappingExposure=1.12;
await Promise.race([Promise.all(['900 40px Unbounded','700 40px Cinzel'].map(f=>document.fonts.load(f,'Gałaąę'))).catch(()=>{}),new Promise(r=>setTimeout(r,2500))]);
await loadBeasts();const W=build(renderer),P=post(renderer,W.scene),cams=[0,1].map(()=>new T.PerspectiveCamera(70,1,.3,2600));
P.fog.sun=W.sun;let lvl=0;const PR=[1.5,1.2,1,.85,.7,.6];
function quality(reset){if(reset)lvl=cfg.q==='lo'?5:cfg.q==='hi'?0:clamp(cfg.lv2|0,0,5);const pr=cfg.q==='hi'?Math.min(devicePixelRatio,2):Math.min(devicePixelRatio,PR[lvl]);renderer.setPixelRatio(pr);renderer.setSize(innerWidth,innerHeight,false);P.c.setPixelRatio(pr);P.c.setSize(innerWidth,innerHeight);W.grass.visible=lvl<4;W.city.set(cfg.q==='hi'?0:lvl);const ms=cfg.q==='hi'?4:lvl<1?4:lvl<4?2:0;P.rt.forEach(t=>{if(t.samples!==ms){t.samples=ms;t.dispose()}});const bk=cfg.q==='hi'?1:lvl<2?.6:.4;P.bloom.setSize(innerWidth*pr*bk,innerHeight*pr*bk);P.bloom.enabled=lvl<5;P.fog.enabled=lvl<5;P.fog.uniforms.N.value=lvl<1?14:lvl<3?10:7;P.fog.uniforms.ao.value=lvl<3?1:0;W.dust.u.h.value=innerHeight*pr/(G.mode==='split'?2:1);W.crowd.q=lvl<2?1:lvl<4?.75:.5;
 const n=G.mode==='split'?2:1;cams.forEach(c=>{c.aspect=innerWidth/(innerHeight/n);c.updateProjectionMatrix()});W.fx.u.h.value=innerHeight*pr/n}
addEventListener('resize',()=>quality());

// ---- stan gry
let Fa=null,Wr=null,Ru=null;
const RT=7.9,R0=1.5,RL=4.2,RS=.9,RV=.38; // gol: świętowanie, potem powtórka RL sekund, końcówka RS w tempie RV
const BN=['Zdzichu','Turbo Halina','Bolo','Pan Mietek','Grażka','Kicia'];
const G={mode:'demo',size:2,slots:[],cars:[],ball:S.newBall(),diff:1,len:180,m:{ph:'count',t:180,pt:3,s:[0,0],k:1,ot:0,ls:''},path:[],mine:true,seq:0,shake:0,cam:[true,true]};
const slotN=z=>z===9?3:z*2,tm=i=>S.TRI.on?i%3:i%2,TN=['Limonkowy','Malinowy','Błękitny'];function setTri(on){on=!!on;if(!!S.TRI.on!==on){S.TRI.on=on?1:0;while(G.cars.length)drop(G.cars.pop())}W.tri(on)}
const isBot=i=>G.slots[i]?.id==='bot',nm=i=>isBot(i)?BN[i]:G.slots[i]?.name||'Gracz';
const loc=i=>{const d=G.slots[i]?.id;return d==='p1'||(G.mode==='online'&&d===Net.me&&d)?0:d==='p2'?1:-1};
const host=()=>G.mode!=='online'||Net.host;const ctl=i=>loc(i)>=0||(isBot(i)&&host());
function look(i){const s=G.slots[i],c=G.cars[i],k=isBot(i)?i%3:(s.car|0)%3,id=nm(i)+k+loc(i);if(c.look===id)return;c.look=id;if(c.o)drop(c);c.o=makeCar(c.team,k);W.scene.add(c.o.g);if(loc(i)<0||G.mode==='split'){c.tag=tag(nm(i),c.team);W.scene.add(c.tag)}}
const drop=c=>{Wr?.clear(c.o);c.o.g.traverse(o=>{o.geometry?.dispose();o.material?.dispose?.()});W.scene.remove(c.o.g);if(c.tag){W.scene.remove(c.tag);c.tag.material.map.dispose();c.tag=null}};
function setSlots(sl){while(G.cars.length>sl.length)drop(G.cars.pop());G.slots=sl;sl.forEach((s,i)=>{if(!G.cars[i]){G.cars[i]=S.newCar(tm(i));S.spawn(G.cars[i],i)}G.cars[i].on=true;look(i)})}
function kickoff(){G.cars.forEach((c,i)=>{S.spawn(c,i);c.dead=0;Wr?.fix(c.o)});Wr?.clear();Ru?.reset(G.m.k<=1||G.m.s.every(x=>!x));const b=G.ball;b.p.set(S.TRI.on?S.TX:0,S.BR+.02,0);G.lt=[0,0,0];b.v.set(0,0,0);b.w.set(0,0,0);b.off.set(0,0,0);b.last=-1;b.q.setFromEuler(new T.Euler(0,-Math.PI/2,0));G.seq=0;G.mine=host();G.rec=[];G.recT=0;G.rb=false;G.skip=0;W.tracks.last.clear();if(G.m.k<=1||G.m.s.every(x=>!x))W.tracks.wipe=true;S.PADS.forEach(p=>p.cd=0);G.cut=true}
function newMatch(k){Fa?.reset(G.mode!=='demo');G.m={ph:'count',t:G.len,pt:G.mode==='train'?.6:3,s:S.TRI.on?[0,0,0]:[0,0],k:(k||0)+1,ot:0,ls:''};kickoff();$('end').hidden=true}
function start(md){G.mode=md;G.diff=cfg.diff;G.len=cfg.len;G.size=md==='demo'?2:cfg.size;while(G.cars.length)drop(G.cars.pop());setTri(G.size===9&&(md==='solo'||md==='split'));
 const sl=Array.from({length:slotN(G.size)},()=>({id:'bot'}));if(md==='solo'||md==='split')sl[0]={id:'p1',name:nick(),car:cfg.car};if(md==='train'){sl.length=1;sl[0]={id:'p1',name:nick(),car:cfg.car};G.len=1e9}if(md==='split')sl[1]={id:'p2',name:'Gracz 2',car:(cfg.car+1)%3};
 setSlots(sl);newMatch(G.m.k);const d=md==='demo';G.pause=false;$('menu').classList.remove('over');$('menu').hidden=!d;$('hud').hidden=d;if(d)to('main');show.g.visible=d;if(!d)cams.forEach(c=>c.clearViewOffset());hudViews();quality();G.over='';msg('','');$('touch').hidden=d||!matchMedia('(pointer:coarse)').matches;document.body.classList.toggle('coarse',!$('touch').hidden)}
function phase(ph){const m=G.m;m.ph=ph;
 if(ph==='count'){m.pt=G.mode==='train'?.6:3;m.k++;kickoff()}
 if(ph==='goal'){m.pt=G.mode==='demo'?3.4:RT}
 if(ph==='end'){m.pt=G.mode==='online'?10:G.mode==='demo'?5:1e9}
 onPhase(ph)}
function onPhase(ph){if(ph==='goal')boom();if(ph==='end'){snd.horn();if(G.mode==='solo'||G.mode==='split')$('end').hidden=false}else $('end').hidden=true}
// numer bramki: 0 i 1 na końcach, 2 z boku (tylko 1v1v1)
const goalAt=p=>S.TRI.on&&p.x>S.HX-6&&Math.abs(p.z)<S.GW+4?2:p.z>0?1:0;
function boom(){const b=G.ball,gi=G.gi=goalAt(b.p),k=S.TRI.on?(b.last>=0&&b.last!==gi?b.last:gi):gi?0:1,c=G.gc=COL[k];G.boomP=gi===2?new V(S.HX+1,clamp(b.p.y,2,6),clamp(b.p.z,-9,9)):new V(clamp(b.p.x,-9,9),clamp(b.p.y,2,6),(gi?1:-1)*(S.HZ+1));W.fx.burst(G.boomP,420,38,c,1.5,1.5,2.4,14);W.fx.burst(G.boomP,140,20,new T.Color('#fff3cf'),2.4,.8,2.4,3);W.wave.position.copy(G.boomP);W.wave.visible=true;G.wave=.01;G.ex=.01;G.shake=1.2;W.portals[gi].f.value=1.4;snd.goal();rumble(0,1,1,520);if(G.mode==='split')rumble(1,1,1,520);{const h=Fa.k;if(h&&h.st<4&&host()&&h.p.distanceTo(G.boomP)<26)Fa.kill(tmp.subVectors(h.p,G.boomP).setLength(26).clone(),-1)}
 G.cars.forEach((q,i)=>{if(!ctl(i))return;const d=q.p.clone().sub(G.boomP),l=d.length();if(l<34){q.v.addScaledVector(d.normalize(),(34-l)*.9);q.v.y+=9;q.jumpT=.3}})}
function goalScored(z){if(S.TRI.on){const m=G.m;let w=-1,t=0;for(let i=0;i<3;i++)if(i!==z&&G.lt[i]>t){t=G.lt[i];w=i}if(w>=0){m.s[w]++;m.ls=nm(w)+' trafia '+(isBot(z)?BN[z]:nm(z))}else{for(let i=0;i<3;i++)if(i!==z)m.s[i]++;m.ls=nm(z)+' (samobój, punkt dla reszty)'}phase('goal');return}
 const team=z?0:1,m=G.m;m.s[team]++;const l=G.ball.last;m.ls=l>=0?(l%2===team?nm(l):nm(l)+' (samobój)'):'';phase('goal')}
function timers(dt){const m=G.m,h=host();if(m.ph==='count'){m.pt-=dt;if(m.pt<=0&&h)phase('play')}
 else if(m.ph==='play'){if(!m.ot){m.t=Math.max(0,m.t-dt);if(m.t<=0&&h){const so=[...m.s].sort((a,b)=>b-a);if(so[0]===so[1])m.ot=1;else phase('end')}}}
 else if(m.ph==='goal'){m.pt-=dt;if(m.pt<=0&&h){const so=[...m.s].sort((a,b)=>b-a);if((m.ot||m.t<=0)&&so[0]!==so[1])phase('end');else phase('count')}}
 else if(m.ph==='end'){m.pt-=dt;if(m.pt<=0&&h)newMatch(m.k)}}

// ---- sterowanie
const K={},Q={},tch={x:0,y:0};const typing=()=>/INPUT/.test(document.activeElement?.tagName)&&document.activeElement.type==='text';
const DEF={fwd:['KeyW','ArrowUp'],back:['KeyS','ArrowDown'],left:['KeyA','ArrowLeft'],right:['KeyD','ArrowRight'],jump:['M2',''],turbo:['M0',''],drift:['ShiftLeft',''],cam:['Space',''],rollR:['KeyE',''],rollL:['KeyQ',''],rear:['M1',''],swR:['M3',''],swL:['M4',''],ball:['KeyR','']};
const NAMES={fwd:'Gaz',back:'Hamulec i wsteczny',left:'Skręt w lewo',right:'Skręt w prawo',jump:'Skok',turbo:'Turbo',drift:'Drift, w powietrzu swobodny obrót',cam:'Kamera na gałę',rollR:'W powietrzu: beczka w prawo',rollL:'W powietrzu: beczka w lewo',rear:'Widok do tyłu',swR:'Kamera w prawo',swL:'Kamera w lewo',ball:'Gała do auta (trening)'};
const B={};for(const k in DEF){const v=cfg.keys2?.[k];B[k]=Array.isArray(v)&&v.length===2&&v.every(x=>typeof x==='string')?[...v]:[...DEF[k]]}
const label=c=>!c?'brak':({M0:'LPM',M1:'Środkowy MB',M2:'PPM',M3:'Boczny 1',M4:'Boczny 2',Space:'Spacja',ShiftLeft:'Lewy Shift',ShiftRight:'Prawy Shift',ArrowUp:'Góra',ArrowDown:'Dół',ArrowLeft:'Strzałka w lewo',ArrowRight:'Strzałka w prawo',AltLeft:'Lewy Alt',CapsLock:'Caps Lock',Tab:'Tab'})[c]||c.replace(/^Key|^Digit/,'');
let bind=null;function binds(){$('binds').replaceChildren(...Object.keys(DEF).flatMap(a=>{const l=document.createElement('span');l.textContent=NAMES[a];return[l,...[0,1].map(n=>{const b=document.createElement('button'),on=bind&&bind[0]===a&&bind[1]===n;b.textContent=on?'Wciśnij…':label(B[a][n]);b.classList.toggle('on',!!on);b.setAttribute('aria-label',NAMES[a]+', klawisz '+(n+1)+': '+label(B[a][n]));b.onclick=()=>{bind=[a,n];binds()};return b})]}))}
function setBind(code){const[a,n]=bind;bind=null;if(code!=='Escape'){const v=code==='Backspace'?'':code;B[a][n]=v;cfg.keys2=B;save()}binds();ui()}
$('defkeys').onclick=()=>{for(const k in DEF)B[k]=[...DEF[k]];cfg.keys2=null;save();bind=null;binds();ui()};
const act=(code)=>{const is=a=>G.mode==='split'?(a==='cam'?code==='KeyC':a==='jump'&&code==='Space'):B[a].includes(code);if(repTime()&&(is('jump')||code==='Enter')){skip();return}if(is('cam'))G.cam[0]=!G.cam[0];if(is('ball')&&G.mode==='train')toCar()};
function toCar(){const c=G.cars[0],b=G.ball;if(!c)return;tmp.set(0,0,1).applyQuaternion(c.q).setY(0).normalize();b.p.copy(c.p).addScaledVector(tmp,12);b.p.y=5;b.p.x=clamp(b.p.x,-S.HX+8,S.HX-8);b.p.z=clamp(b.p.z,-S.HZ+9,S.HZ-9);b.v.copy(c.v).multiplyScalar(.6).setY(4);b.w.set(0,0,0)}
addEventListener('keydown',e=>{if(bind){e.preventDefault();setBind(e.code);return}if(typing())return;if(!$('hud').hidden&&/Space|Arrow|Slash|Quote|Enter|Tab|Alt/.test(e.code))e.preventDefault();if(e.repeat)return;K[e.code]=Q[e.code]=1;if(!$('hud').hidden)act(e.code);if(e.code==='Slash'&&G.mode==='split')G.cam[1]^=1;if(e.code==='KeyM')mute();if(e.code==='Escape')esc()});
addEventListener('keyup',e=>{K[e.code]=0});addEventListener('blur',()=>{for(const k in K)K[k]=0});
addEventListener('mousedown',e=>{if(bind){e.preventDefault();e.stopPropagation();setBind('M'+e.button)}},true);
$('c').addEventListener('mousedown',e=>{const c='M'+e.button;if(e.button)e.preventDefault();K[c]=Q[c]=1;act(c)});addEventListener('mouseup',e=>{if(e.button>2)e.preventDefault();K['M'+e.button]=0});for(const n of['auxclick','mousedown'])addEventListener(n,e=>{if(e.button===1||e.button>2)e.preventDefault()});addEventListener('contextmenu',e=>e.preventDefault());
// ---- pad: własne przypisania, wibracje, menu; działa każdy pad, który widzi przeglądarka
const PD={gas:7,brake:6,jump:0,turbo:1,drift:2,cam:3,air:4,rollL:-1,rollR:-1,rear:11,ball:12},PN={gas:'Gaz',brake:'Hamulec i wsteczny',jump:'Skok',turbo:'Turbo',drift:'Drift',cam:'Kamera na gałę',air:'W powietrzu: swobodny obrót (trzymaj + lewa gałka)',rollL:'W powietrzu: beczka w lewo',rollR:'W powietrzu: beczka w prawo',rear:'Widok do tyłu',ball:'Gała do auta (trening)'};
const PBn={...PD};const okB=n=>Number.isInteger(n)&&n>=0&&n<20;if(cfg.pad3&&typeof cfg.pad3==='object')for(const k in PD){const v=cfg.pad3[k];if(v===-1||okB(v)||Array.isArray(v)&&v.length===2&&v.every(okB))PBn[k]=v}
const same=(a,b)=>String(a)===String(b);
const pads_=()=>{try{return[...navigator.getGamepads()].filter(p=>p&&p.connected&&p.buttons.length>5)}catch{return[]}};let padAct=0,byPad=false,pbind=null,pcap=null;
const isPS=g=>/054c|dualsense|dualshock|playstation|^wireless controller/i.test(g?.id||''),isNin=g=>/057e|nintendo|pro controller/i.test(g?.id||'');
const padName=(n,g=curPad())=>Array.isArray(n)?n.map(x=>padName(x,g)).join(' + '):n<0?'brak':((isPS(g)?['Krzyżyk','Kółko','Kwadrat','Trójkąt','L1','R1','L2','R2','Create','Options','L3','R3']:isNin(g)?['B','A','Y','X','L','R','ZL','ZR','Minus','Plus','Lewa gałka','Prawa gałka']:['A','B','X','Y','LB','RB','LT','RT','View','Menu','Lewa gałka','Prawa gałka'])[n]||['Krzyżak góra','Krzyżak dół','Krzyżak lewo','Krzyżak prawo'][n-12]||'Przycisk '+n);
function curPad(){const l=pads_();return l.find(g=>g.index===padAct)||l[0]||null}
const padOf=p=>{const l=pads_();return G.mode==='split'?(l.length>1?l[p]:p===1?l[0]:null)||null:p===0?curPad():null};
const b1=(g,n)=>g?.buttons[n]?.value||(g?.buttons[n]?.pressed?1:0),
 bv=(g,n)=>Array.isArray(n)?(b1(g,n[0])>.4?b1(g,n[1]):0):n<0?0:b1(g,n),stick=(x,y)=>{const D=[.08,.15,.25][cfg.dz]??.15,l=Math.hypot(x,y);if(l<D)return[0,0];const k=Math.min(1,(l-D)/(.96-D))/l;return[clamp(x*k,-1,1),clamp(y*k,-1,1)]};
function rumble(p,s,w,ms){if(!cfg.vib||(p>=0&&!byPad&&G.mode!=='split'))return;const k=cfg.vib>1?1:.6,a=padOf(Math.max(0,p))?.vibrationActuator;try{a?.playEffect?.('dual-rumble',{duration:ms,strongMagnitude:Math.min(1,s*k),weakMagnitude:Math.min(1,w*k)})?.catch?.(()=>{})}catch{}}
function padBinds(){const g=curPad();$('padst').textContent=g?'Podłączony: '+(isPS(g)?'pad PlayStation':isNin(g)?'pad Nintendo':/xbox|xinput|045e/i.test(g.id)?'pad Xbox':g.id.replace(/\(.*/,'').trim().slice(0,40)||'pad'):'Podłącz pad kablem albo przez Bluetooth i naciśnij na nim dowolny przycisk.';
 $('pbinds').replaceChildren(...Object.keys(PD).flatMap(a=>{const l=document.createElement('span'),b=document.createElement('button'),on=pbind===a;l.textContent=PN[a];b.textContent=on?(pcap?padName(pcap.length>1?pcap:pcap[0])+(pcap.length>1?'':' + …'):'Naciśnij przycisk albo dwa naraz…'):padName(PBn[a]);b.classList.toggle('on',on);b.dataset.a=a;b.setAttribute('aria-label',PN[a]+': '+padName(PBn[a]));b.onclick=()=>{pbind=on?null:a;pcap=null;padBinds();$('pbinds').querySelector(`[data-a=${a}]`)?.focus()};return[l,b]}))}
$('defpad').onclick=()=>{Object.assign(PBn,PD);cfg.pad3=null;save();pbind=null;padBinds()};
const note=t=>{const e=$('padn');e.textContent=t;e.hidden=false;clearTimeout(note.t);note.t=setTimeout(()=>e.hidden=true,2600)};
addEventListener('gamepadconnected',e=>{padAct=e.gamepad.index;note('Pad podłączony');padBinds()});addEventListener('gamepaddisconnected',()=>{note('Pad odłączony');padBinds();if(byPad&&G.mode!=='demo'&&G.mode!=='online'&&!G.pause)pause(true)});
for(const ev of['keydown','mousedown','pointerdown'])addEventListener(ev,()=>{if(byPad){byPad=false;document.body.classList.remove('pad')}},true);
const padB={},padPrev={},padRep={d:'',t:0};
const vis=e=>{if(e.disabled||!e.offsetParent)return false;const r=e.getBoundingClientRect();return r.width>0&&r.height>0};
function focusables(){const r=!$('menu').hidden?$('menu'):!$('end').hidden?$('end'):null;return r?[...r.querySelectorAll('button,input')].filter(vis):[]}
function navMove(dx,dy){const L=focusables();if(!L.length)return;const c=document.activeElement;if(dx&&c?.type==='range'){dx>0?c.stepUp(c.max>20?2:1):c.stepDown(c.max>20?2:1);c.oninput();return}if(!L.includes(c)){L[0].focus();return}const a=c.getBoundingClientRect(),ax=a.left+a.width/2,ay=a.top+a.height/2;let b=null,m=1e9;for(const e of L){if(e===c)continue;const r=e.getBoundingClientRect(),x=r.left+r.width/2-ax,y=r.top+r.height/2-ay,al=dx?x*dx:y*dy,ac=Math.abs(dx?y:x);if(al<6)continue;const lap=dx?Math.max(0,Math.max(a.top,r.top)-Math.min(a.bottom,r.bottom)):Math.max(0,Math.max(a.left,r.left)-Math.min(a.right,r.right));if(dx&&lap>0)continue;const s=al+lap*3+ac*.35;if(s<m){m=s;b=e}}if(b){b.focus();b.scrollIntoView({block:'nearest'})}}
function padTick(dt){const L=pads_();for(const g of L){const pr=padPrev[g.index]=padPrev[g.index]||[],now=g.buttons.map(b=>b.pressed||b.value>.5),hit=n=>now[n]&&!pr[n],any=now.some((v,n)=>v&&!pr[n])||Math.abs(g.axes[0]||0)>.5||Math.abs(g.axes[1]||0)>.5;
  if(any){padAct=g.index;if(!byPad){byPad=true;document.body.classList.add('pad');if(scr==='pad')padBinds()}}
  if(pbind){const dn=[];now.forEach((v,i)=>{if(v&&i!==9)dn.push(i)});const fr=dn.find(i=>!pr[i]);if(!pcap&&hit(9)){pbind=null;padBinds()}else if(!pcap&&hit(8)){PBn[pbind]=-1;cfg.pad3={...PBn};save();pbind=null;padBinds()}else if(fr!==undefined){if(!pcap)pcap=[fr];else if(!pcap.includes(fr)&&pcap.length<2)pcap.push(fr);padBinds()}
   // zapis po puszczeniu: jeden przycisk albo dwa trzymane razem
   if(pcap&&!pcap.some(i=>now[i])){const v=pcap.length>1?pcap:pcap[0],a=pbind;PBn[a]=v;cfg.pad3={...PBn};save();pbind=pcap=null;padBinds();$('pbinds').querySelector(`[data-a=${a}]`)?.focus()}padPrev[g.index]=now;continue}
  const menu=!$('menu').hidden||!$('end').hidden;
  if(hit(9)){snd.init();if(G.mode==='demo'){if(scr==='main')navMove(0,1)}else if($('end').hidden){esc();if(G.pause)focusables().find(x=>x.id!=='back')?.focus()}else $('again').click()}
  else if(menu){if(hit(0)){snd.init();const e=document.activeElement;if(focusables().includes(e)&&e.tagName==='BUTTON')e.click();setTimeout(()=>{const F=focusables();if(byPad&&F.length&&!F.includes(document.activeElement)&&(!$('menu').hidden||!$('end').hidden))F.find(x=>x.id!=='back')?.focus()},40)}if(hit(1)){esc();setTimeout(()=>{const F=focusables();if(F.length&&!F.includes(document.activeElement)&&!$('menu').hidden)F.find(x=>x.id!=='back')?.focus()},40)}if(hit(4))pick(-1);if(hit(5))pick(1);
   const ax=g.axes[0]||0,ay=g.axes[1]||0,d=now[12]||ay<-.6?'u':now[13]||ay>.6?'d':now[14]||ax<-.6?'l':now[15]||ax>.6?'r':'';if(g.index===padAct){if(d&&(d!==padRep.d||(padRep.t-=dt)<0)){padRep.t=d!==padRep.d?.38:.12;navMove(d==='l'?-1:d==='r'?1:0,d==='u'?-1:d==='d'?1:0)}padRep.d=d}}
  else{const p=G.mode==='split'?(L.length>1?L.indexOf(g):1):0;if(p<2){const was=padB[g.index]=padB[g.index]||{},ed=a=>{const v=bv(g,PBn[a])>.5,r=v&&!was[a];was[a]=v;return r};if(ed('jump')&&repTime())skip();if(ed('cam'))G.cam[p]=!G.cam[p];if(ed('ball')&&G.mode==='train')toCar()}}
  padPrev[g.index]=now}}
function input(p){const sp=G.mode==='split',dn=x=>K[x]||Q[x],k=(...a)=>a.some(dn)?1:0,o={thr:0,steer:0,roll:0,jump:false,turbo:false,drift:false};
 if(p===0&&sp){o.thr=k('KeyW')-k('KeyS');o.steer=k('KeyD')-k('KeyA');o.roll=k('KeyE')-k('KeyQ');o.drift=!!o.roll;o.jump=!!k('Space');o.turbo=!!k('ShiftLeft')}
 else if(p===0){const a=n=>B[n].some(x=>x&&dn(x)&&!(sp&&/^Arrow|^M\d|ShiftRight|Enter|Comma|Period/.test(x)))?1:0;o.thr=a('fwd')-a('back');o.steer=a('right')-a('left');o.roll=a('rollR')-a('rollL');o.drift=!!a('drift');o.ar=o.drift;o.rear=a('rear');o.sw=a('swR')-a('swL');o.jump=!!a('jump');o.turbo=!!a('turbo');
  if(!sp){o.thr=clamp(o.thr-tch.y,-1,1);o.steer=clamp(o.steer+tch.x,-1,1);o.turbo=o.turbo||!!k('t_turbo');o.jump=o.jump||!!k('t_jump')}}
 else{o.thr=k('ArrowUp')-k('ArrowDown');o.steer=k('ArrowRight')-k('ArrowLeft');o.roll=k('Period')-k('Comma');o.jump=!!k('Enter','NumpadEnter');o.turbo=!!k('ShiftRight')}
 if(p===1)o.drift=!!o.roll;o.pitch=o.thr;const kp=o.thr;
 const g=padOf(p);if(g){const[x,y]=stick(g.axes[0]||0,g.axes[1]||0),[rx]=stick(g.axes[2]||0,g.axes[3]||0),b=a=>bv(g,PBn[a]),gs=b('gas'),br=b('brake');o.steer=clamp(o.steer+Math.sign(x)*Math.abs(x)**1.25,-1,1);o.thr=clamp(o.thr+(gs>.04?gs:0)-(br>.04?br:0),-1,1);if(y||gs>.1||br>.1)o.pitch=clamp(-y+kp,-1,1);o.jump=o.jump||b('jump')>.5;o.turbo=o.turbo||b('turbo')>.5;if(b('drift')>.5)o.drift=o.ar=true;if(b('air')>.5)o.ar=true;o.rear=o.rear||b('rear')>.5;if(rx)o.sw=rx;o.roll=clamp(o.roll+b('rollR')-b('rollL'),-1,1)}
 return o}
{const st=$('stick');let id=null;const mv=e=>{const r=st.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*2-1,y=(e.clientY-r.top)/r.height*2-1,l=Math.max(1,Math.hypot(x,y));tch.x=Math.abs(x)<.15?0:x/l;tch.y=Math.abs(y)<.2?0:y/l;$('nub').style.transform=`translate(${x/l*45}px,${y/l*45}px)`};st.onpointerdown=e=>{id=e.pointerId;st.setPointerCapture(id);mv(e)};st.onpointermove=e=>{if(e.pointerId===id)mv(e)};st.onpointerup=st.onpointercancel=()=>{id=null;tch.x=tch.y=0;$('nub').style.transform=''};
 document.querySelectorAll('#touch button').forEach(b=>{const k=b.dataset.k;b.onpointerdown=()=>{if(k==='jump')skip();if(k==='cam')G.cam[0]=!G.cam[0];else K['t_'+k]=Q['t_'+k]=1};b.onpointerup=b.onpointercancel=b.onpointerleave=()=>{K['t_'+k]=0}})}

// ---- dźwięk
const snd=sound(cfg);
function mute(){cfg.mute=!cfg.mute;save();snd.vol();$('mute').textContent=cfg.mute?'Włącz dźwięk':'Wycisz'}$('mute').onclick=mute;if(cfg.mute)$('mute').textContent='Włącz dźwięk';

// ---- symulacja
const near=p=>{let m=0;for(let i=0;i<(G.mode==='split'?2:1);i++)m=Math.max(m,1/(1+cams[i].position.distanceToSquared(p)/500));return m};
const idle={thr:0,steer:0,pitch:0,roll:0};let pT=0;
// uszkodzenia: kto wykryje zderzenie własnego auta, ten liczy je raz i rozsyła, więc u wszystkich wygląda tak samo
let hxN=0,HX=[];const wp=new V(),wn=new V();
function bang(i,ty,p,d,v,w){const c=G.cars[i];if(!c)return;const r=x=>Math.round(x*100)/100;if(G.mode==='online'){HX.push([++hxN,G.m.k,i,ty,r(p.x),r(p.y),r(p.z),r(d.x),r(d.y),r(d.z),r(v),w?r(w.x):0,w?r(w.y):0,w?r(w.z):0]);if(HX.length>6)HX.shift()}dent(c,ty,p,d,v,w)}
// wybuch auta: znika na chwilę i wraca naprawione na swoją połowę
function wreck(c){if(c.dead>0)return;c.dead=2.6;Wr.explode(c);snd.boom(near(c.p));W.tracks.stamp(c.p.x,c.p.z,3.4,.9);const mi=loc(G.cars.indexOf(c));if(mi>=0)rumble(mi,1,1,600);G.shake=Math.max(G.shake,mi>=0?1.1:near(c.p)*.8);G.ex=Math.max(G.ex||0,.01);const at=c.p.clone();c.v.set(0,0,0);c.w.set(0,0,0);c.burn=false;c.off.set(0,0,0);
 G.cars.forEach((q,i)=>{if(q===c||q.dead>0||!ctl(i))return;tmp.subVectors(q.p,at);const l=tmp.length();if(l<11){q.v.addScaledVector(tmp.normalize(),(11-l)*2.1);q.v.y+=5;q.jumpT=.2}})}
function dent(c,ty,p,d,v,w){if(ty===2){wreck(c);return}if(c.dead>0)return;const n=performance.now();if(ty===0){if(n-(c.lh||-1e9)<330)return;c.lh=n}Wr.hit(c,p,d,v);if(ty&&w)Ru.hit(w,v)}
function mapHit(c,i){const v=c.im;c.im=0;const n=performance.now();if(v<5.5||n-(c.mh||-1e9)<300)return;c.mh=n;cd1.copy(c.imn).applyQuaternion(qa.copy(c.q).invert());const k=Math.min(.92/Math.max(.001,Math.abs(cd1.x)),.36/Math.max(.001,Math.abs(cd1.y)),1.95/Math.max(.001,Math.abs(cd1.z)));cp1.copy(cd1).multiplyScalar(-k);cp1.x=clamp(cp1.x+(Math.random()-.5)*.4,-.92,.92);cp1.z=clamp(cp1.z+(Math.random()-.5)*.6,-1.95,1.95);wp.copy(cp1).applyQuaternion(c.q).add(c.p);bang(i,1,cp1,cd1,v,wp);if(v>12){snd.crash(v*.8,near(c.p));if(loc(i)>=0){G.shake=Math.max(G.shake,Math.min(.5,v*.012));rumble(loc(i),Math.min(1,v*.03),.3,140)}}}
function step(dt){Fa.step(dt,G.m.ph==='play');const b=G.ball,m=G.m,frozen=m.ph==='count'&&m.pt>0;S.PADS.forEach(p=>p.cd-=dt);
 pT-=dt;if(pT<=0&&host()){pT=.1;S.predict(b,G.path)}
 if(G.mode==='train'&&G.cars[0])G.cars[0].turbo=100;
 G.cars.forEach((c,i)=>{const l=loc(i);if(c.dead>0){c.dead-=dt;c.v.set(0,0,0);c.w.set(0,0,0);c.burn=false;if(c.dead<=0){c.dead=0;Wr.fix(c.o);if(ctl(i)){S.spawn(c,i);if(l>=0)G.cut=true}}return}if(ctl(i)&&m.ph==='play'&&c.o.dmg.hp>=HPX){cp1.set(0,0,0);bang(i,2,cp1,cp1,0);return}if(ctl(i)){let o=idle;if(!frozen&&m.ph!=='end')o=l>=0?(inp[l]||idle):S.bot(c,i,G.cars,b,G.path,G.diff,dt);const ev=S.stepCar(c,o,dt);if(frozen){c.v.x=c.v.z=0;c.im=0}else if(c.im)mapHit(c,i);
   if(ev==='pad')W.fx.burst(c.p,14,9,new T.Color('#ffae2b'),.5,.5,2,-4);if(ev&&(l>=0||ev==='land'))(ev==='land'?()=>snd.land(near(c.p)):snd[ev])?.();if(ev==='land'&&l>=0)rumble(l,.35,.2,80);if(l>=0&&c.burn&&!(c.rm>performance.now())){c.rm=performance.now()+110;rumble(l,.07,.22,130)}}
  else{const k=performance.now()-c.seen;if(k<900){c.p.addScaledVector(c.v,dt);const h=S.sdf(c.p.x,c.p.y,c.p.z);if(h<S.RIDE-.1){S.normal(c.p,tmp);c.p.addScaledVector(tmp,S.RIDE-.1-h)}}
   for(const p of S.PADS)if(p.cd<=0&&c.p.y<2.6&&Math.hypot(c.p.x-p.x,c.p.z-p.z)<(p.big?3:2.1))p.cd=p.big?9:4}});
 G.cars.forEach(c=>c.vq=c.v.length());for(let i=0;i<G.cars.length;i++)for(let j=i+1;j<G.cars.length;j++){if(G.cars[i].dead>0||G.cars[j].dead>0)continue;const k=S.carCar(G.cars[i],G.cars[j],ctl(i),ctl(j));if(k>4){const A=G.cars[i],Bc=G.cars[j],nw=performance.now();if(k>6&&!((A.hc?.[j]||0)>nw)){(A.hc=A.hc||{})[j]=nw+380;if(ctl(i)||ctl(j)){contact(A,Bc,cp1,cd1);const sa=A.v.length(),sb=Bc.v.length(),va=A.vq||sa,vb=Bc.vq||sb;bang(i,0,cp1,cd1,k);contact(Bc,A,cp1,cd1);bang(j,0,cp1,cd1,k);if(k>43&&m.ph==='play'){cp1.set(0,0,0);if(va<=vb+6)bang(i,2,cp1,cp1,0);if(vb<=va+6)bang(j,2,cp1,cp1,0)}}}tmp.addVectors(G.cars[i].p,G.cars[j].p).multiplyScalar(.5);W.fx.burst(tmp,18,k*.5,new T.Color('#ffd9a0'),.28,.4,3);snd.crash(k,near(tmp));for(const q of[i,j])if(loc(q)>=0)rumble(loc(q),Math.min(1,k*.03),.3,130)}}
 if(m.ph==='goal'||(m.ph==='count'&&frozen))return;
 G.cars.forEach((c,i)=>{if(!ctl(i)||c.dead>0)return;const k=S.carBall(c,b,dt);if(!k)return;b.last=i;if(!G.mine){G.mine=true;G.seq++}if(k>3){tmp.copy(b.p).lerp(c.p,.5);W.fx.burst(tmp,Math.min(60,k*1.6),6+k*.5,COL[c.team],.42,.5,2.6);snd.hit(k,.35+near(b.p));if(loc(i)>=0){G.shake=Math.max(G.shake,Math.min(.5,k*.014));rumble(loc(i),Math.min(1,.15+k*.03),Math.min(1,.2+k*.02),90+Math.min(160,k*5))}if(k>26)G.ex=Math.max(G.ex||0,.01)}});
 const held=!host()&&S.inGoal(b)>=0;if(!held){const h=S.stepBall(b,dt);if(h>5){if(h>27&&b.p.y>S.BR+1){S.normal(b.p,wn);wp.copy(b.p).addScaledVector(wn,-S.BR);Ru.hit(wp,h*.8,1)}snd.hit(h*.6,near(b.p));if(b.p.y<S.BR+.7)G.cr=[b.p.x,b.p.z,Math.min(h,34)]}}
 if(b.last>=0&&G.lt)G.lt[b.last]=performance.now();if(m.ph==='play'&&host()){const z=S.inGoal(b);if(z>=0)goalScored(z)}}
const tmp=new V(),t2=new V(),inp=[],cp1=new V(),cd1=new V();

// ---- podgląd auta w menu: obrotowa płyta nad murawą
const show={g:new T.Group(),c:null};{const p=new T.Mesh(new T.LatheGeometry([[0,0],[3.1,0],[3.3,-.08],[3.3,-.3],[2.6,-.55],[0,-.7]].map(a=>new T.Vector2(...a)),80),new T.MeshPhysicalMaterial({color:'#8f7450',roughness:.8,metalness:0}));p.receiveShadow=true;p.position.y=-.75;const r=new T.Mesh(new T.TorusGeometry(3.32,.035,8,90).rotateX(Math.PI/2),new T.MeshBasicMaterial({color:COL[0].clone().multiplyScalar(2)}));r.position.y=-.9;const k=new T.Mesh(new T.PlaneGeometry(3.4,5.4).rotateX(-Math.PI/2),new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;void main(){vec2 q=max(abs(u)-vec2(.28,.42),0.)/vec2(.72,.58);gl_FragColor=vec4(0.,.02,.03,.8*pow(max(0.,1.-length(q)),2.));}'}));k.position.y=-.735;show.g.add(p,r,k);show.g.position.set(0,15,-34);W.scene.add(show.g)}
function showcase(){if(show.c){show.g.remove(show.c.g);show.c.g.traverse(o=>{o.geometry?.dispose();o.material?.dispose?.()})}const c=show.c=makeCar(0,cfg.car%3);c.fl.visible=false;show.g.add(c.g)}
// ---- powtórki
const rq=new T.Quaternion(),rq2=new T.Quaternion(),camR=new T.PerspectiveCamera(46,1,.3,2600),rl=new V();
function record(dt){const m=G.m;if(G.mode==='demo')return;const play=m.ph==='play';if(!play&&!(m.ph==='goal'&&G.recOn))return;G.recOn=play;G.recT+=dt;const b=G.ball;
 G.rec.push({t:G.recT,b:[b.p.x+b.off.x,b.p.y+b.off.y,b.p.z+b.off.z,b.v.x,b.v.y,b.v.z,b.q.x,b.q.y,b.q.z,b.q.w],l:b.last,k:Fa.snap(),c:G.cars.map(c=>[c.p.x+c.off.x,c.p.y+c.off.y,c.p.z+c.off.z,c.v.x,c.v.y,c.v.z,c.qv.x,c.qv.y,c.qv.z,c.qv.w,c.burn,c.ground,c.drift,c.steer])});
 while(G.rec.length>2&&G.rec[1].t<G.recT-RL-.3)G.rec.shift()}
// zwraca czas nagrania do pokazania albo null, gdy powtórka nie trwa
function repTime(){if(G.mode==='demo'||G.m.ph!=='goal'||!G.rec||G.rec.length<25)return null;const e=RT-G.m.pt-R0;if(e<0)return null;const end=G.rec[G.rec.length-1].t,len=Math.min(RL,end-G.rec[0].t),a=Math.max(0,len-RS),x=e<a?e:Math.min(len,a+(e-a)*RV);return{t:end-len+x,u:x/len,done:x>=len-.001,slow:e>=a}}
const lerpA=(a,b,k,n)=>{const o=[];for(let i=0;i<n;i++)o[i]=a[i]+(b[i]-a[i])*k;return o};
function repIn(r){const R=G.rec;let i=0;while(i<R.length-2&&R[i+1].t<r.t)i++;const A=R[i],B=R[i+1],k=clamp((r.t-A.t)/Math.max(1e-4,B.t-A.t),0,1),b=G.ball,sv={b:[b.p.clone(),b.v.clone(),b.q.clone(),b.off.clone(),b.last],c:[]};
 const x=lerpA(A.b,B.b,k,6);b.p.set(x[0],x[1],x[2]);b.v.set(x[3],x[4],x[5]);b.q.fromArray(A.b,6).slerp(rq.fromArray(B.b,6),k);b.off.set(0,0,0);b.last=A.l;G.rk=[A.k,B.k,k];
 G.cars.forEach((c,j)=>{const a=A.c[j],d=B.c[j];sv.c.push([c.p.clone(),c.v.clone(),c.q.clone(),c.qv.clone(),c.off.clone(),c.burn,c.ground,c.drift,c.steer]);if(!a||!d)return;const y=lerpA(a,d,k,6);c.p.set(y[0],y[1],y[2]);c.v.set(y[3],y[4],y[5]);c.q.fromArray(a,6).slerp(rq2.fromArray(d,6),k);c.qv.copy(c.q);c.off.set(0,0,0);c.burn=a[10];c.ground=a[11];c.drift=a[12];c.steer=a[13]});return sv}
function repOut(sv){const b=G.ball,s=sv.b;b.p.copy(s[0]);b.v.copy(s[1]);b.q.copy(s[2]);b.off.copy(s[3]);b.last=s[4];G.cars.forEach((c,i)=>{const a=sv.c[i];if(!a)return;c.p.copy(a[0]);c.v.copy(a[1]);c.q.copy(a[2]);c.qv.copy(a[3]);c.off.copy(a[4]);[c.burn,c.ground,c.drift,c.steer]=[a[5],a[6],a[7],a[8]]})}
function repCam(r,dt){const b=G.ball,g=G.rec[G.rec.length-1].b,s=Math.sign(g[2])||1,shot=r.u<.3?0:r.u<.68?1:2,cut=G.shot!==shot;G.shot=shot;const c=G.cars[b.last]||G.cars[0];
 if(shot===0){tmp.subVectors(b.p,c.p).setY(0);if(tmp.lengthSq()<1)tmp.set(0,0,s);tmp.normalize();t2.copy(c.p).addScaledVector(tmp,-9);t2.x+=tmp.z*4.5;t2.z-=tmp.x*4.5;t2.y+=2.6;camR.fov=52}
 else if(shot===1){if(cut)G.tp=new V(clamp(b.p.x+(b.p.x>0?-1:1)*19,-S.HX+6,S.HX-6),5.5,clamp(b.p.z+s*14,-S.HZ+12,S.HZ-12));if(cut&&G.gi===2)G.tp.set(clamp(b.p.x+14,-S.HX+12,S.HX-12),5.5,clamp(b.p.z+(b.p.z>0?-19:19),-60,60));t2.copy(G.tp);camR.fov=40}
 else{t2.set(g[0]>0?-S.GW+2.4:S.GW-2.4,S.R-1.9,s*(S.HZ+S.GD-2.2));if(G.gi===2)t2.set(S.HX+S.GD-2.2,S.R-1.9,g[2]>0?-S.GW+2.4:S.GW-2.4);camR.fov=58}
 for(let k=0;k<4;k++){const e=S.sdf(t2.x,t2.y,t2.z);if(e>=.6)break;S.normal(t2,tmp);t2.addScaledVector(tmp,.62-e)}
 if(cut)camR.position.copy(t2);else camR.position.lerp(t2,Math.min(1,dt*7));tmp.copy(b.p);if(shot===0)tmp.lerp(c.p,.35);if(cut)rl.copy(tmp);else rl.lerp(tmp,Math.min(1,dt*12));camR.lookAt(rl);camR.aspect=innerWidth/innerHeight;camR.updateProjectionMatrix();camR.updateMatrixWorld()}
function skip(){if(!repTime()||G.skip===G.m.k)return;G.skip=G.m.k;if(G.mode!=='online')G.m.pt=0}
// ---- kamera
const qn=new V(),sdv=new V();const cs=[0,1].map(()=>({d:new V(0,0,1),look:new V(),fov:70}));
const sm01=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
// jak na filmiku: 2,3 długości auta z tyłu, stały szeroki kąt, całe ramię celuje w gałę, więc gdy gała jest niżej, kamera idzie nad auto
const CD_=()=>cfg.cd,CHH=()=>cfg.chh,FV=()=>{const h=Math.tan(cfg.fov*Math.PI/360),as=innerWidth/innerHeight*(G.mode==='split'?2:1);return clamp(2*Math.atan(h/Math.max(as,1.25))*57.296,30,104)};
function ballCam(cam,s,c,i,dt,to){const cp=c.o.g.position,D=CD_(),ez=r=>G.cut?1:1-Math.exp(-dt*r),dx=to.x-cp.x,dz=to.z-cp.z,hd=Math.hypot(dx,dz);
 if(!s.bc){s.bc=true;s.yaw=G.cut?Math.atan2(dx,dz):Math.atan2(s.d.x,s.d.z);s.pit=0;s.df=1}
 // tuż nad gałą kierunek się nie zmienia, więc obraz nie wiruje
 s.yaw+=wrap(Math.atan2(dx,dz)-s.yaw)*ez((3+cfg.cs*1.35)*sm01(1.2,7,hd));const el=clamp(Math.atan2(to.y-cp.y-1.4,Math.max(hd,4)+D*.55),-1.05,.95);s.pit+=(el-s.pit)*ez(2+cfg.cs);
 const I=inp[i]||{},g=I.rear?Math.PI:(I.sw||0)*-1.75;s.sw=(s.sw||0)+(g-(s.sw||0))*ez(I.rear?22:12);const y=s.yaw+s.sw,sx=Math.sin(y),cz=Math.cos(y),ce=Math.cos(s.pit),se=Math.sin(s.pit),px=cp.x,py=cp.y+CHH()*(1-.55*Math.max(0,s.pit)),pz=cp.z;
 // przy ścianie kamera płynnie się przybliża zamiast odbijać
 let f=1;for(;f>.28;f-=.06){const Y=Math.max(.7,py-se*D*f);if(S.sdf(px-sx*ce*D*f,Y,pz-cz*ce*D*f)>.65)break}s.df+=(f-s.df)*ez(f<s.df?18:3.5);const d=D*s.df;t2.set(px-sx*ce*d,Math.max(.7,py-se*d),pz-cz*ce*d);for(let k=0;k<3;k++){const e=S.sdf(t2.x,t2.y,t2.z);if(e>=.6)break;S.normal(t2,tmp);t2.addScaledVector(tmp,.62-e)}
 cam.position.copy(t2);if(G.shake>.05)cam.position.add(tmp.set(Math.random()-.5,Math.random()-.5,Math.random()-.5).multiplyScalar(G.shake*[0,.12,.5][cfg.shake]));
 // auto zawsze zostaje w dolnej części kadru
 const ca=Math.atan2(cp.y+.3-t2.y,Math.hypot(cp.x-t2.x,cp.z-t2.z)),q=clamp(s.pit-cfg.ca*.01745,ca+.02,ca+Math.min(.62,cam.fov*.0061));cam.up.set(0,1,0);cam.lookAt(cam.position.x+sx*Math.cos(q),cam.position.y+Math.sin(q),cam.position.z+cz*Math.cos(q));s.d.set(sx,0,cz);s.up?.set(0,1,0);s.look.copy(to);
 s.fov+=(FV()-s.fov)*ez(5);cam.fov=s.fov;cam.updateProjectionMatrix()}
function camera(i,dt){const cam=cams[i],s=cs[i];let c=G.cars.find((q,j)=>loc(j)===i);const b=G.ball;
 if(G.mode==='demo'){const w=innerWidth>820;show.g.rotation.y=uT.value*.35+.6;const o=show.g.position,d=w?8.4:13.5;cam.position.set(o.x+d*.42,o.y+1.9,o.z-d*.9);cam.fov=w?38:44;cam.setViewOffset(innerWidth,innerHeight,w?-215:0,w?-innerHeight*.02:innerHeight*.32,innerWidth,innerHeight);cam.lookAt(o.x,o.y-.1,o.z);return}
 if(!c){const a=uT.value*.09;cam.position.set(Math.sin(a)*54,20+Math.sin(a*1.7)*3,Math.cos(a)*82);s.look.lerp(tmp.copy(b.p).multiplyScalar(.7).setY(b.p.y*.5+2),Math.min(1,dt*3));cam.lookAt(s.look);cam.fov=62;cam.updateProjectionMatrix();return}
 const goal_=G.m.ph==='goal'&&G.boomP;if(G.cam[i]||goal_)return ballCam(cam,s,c,i,dt,goal_?G.boomP:W.ball.position);s.bc=false;
 const cp=c.o.g.position,ballc=G.cam[i]&&G.m.ph!=='goal';
 if(G.m.ph==='goal'&&G.boomP)tmp.subVectors(G.boomP,cp);else if(ballc)tmp.subVectors(b.p,cp);else{tmp.copy(c.v);if(tmp.length()<4||c.ground)tmp.set(0,0,1).applyQuaternion(c.qv)}
 tmp.y*=ballc?.55:.3;if(tmp.lengthSq()<.01)tmp.copy(s.d);tmp.normalize();const bd=b.p.distanceTo(cp);
 // gdy gała jest tuż przy aucie, kamera nie szarpie
 s.d.lerp(tmp,G.cut?1:1-Math.exp(-dt*(ballc?13*clamp((bd-2.5)/9,.12,1):11))).normalize();
 const D=CD_()*.97,h=CHH()+.25;s.up=s.up||new V(0,1,0);S.normal(cp,qn);if(ballc||!c.ground||qn.y>.8)qn.set(0,1,0);s.up.lerp(qn,Math.min(1,dt*6)).normalize();{const I=inp[i]||{},g=I.rear?Math.PI:(I.sw||0)*-1.75;s.sw=(s.sw||0)+(g-(s.sw||0))*Math.min(1,dt*(I.rear?22:12));}const vd=sdv.copy(s.d);if(Math.abs(s.sw)>.002)vd.applyAxisAngle(s.up,s.sw);t2.copy(cp).addScaledVector(vd,-D).addScaledVector(s.up,h);let e=S.sdf(t2.x,t2.y,t2.z);for(let k=0;k<4&&e<.7;k++){S.normal(t2,tmp);t2.addScaledVector(tmp,.72-e);e=S.sdf(t2.x,t2.y,t2.z)}
 let wl=0;{const q=t2.distanceTo(cp);if(q<5.5){S.normal(cp,tmp);if(tmp.y<.6)wl=1;if(tmp.y<.6)tmp.multiplyScalar(.45).setY(tmp.y<-.5?-.2:1).normalize();t2.addScaledVector(tmp,Math.sqrt(36-q*q)*.95);e=S.sdf(t2.x,t2.y,t2.z);if(e<.7){S.normal(t2,tmp);t2.addScaledVector(tmp,.72-e)}}}
 cam.position.copy(t2);if(G.shake>.01)cam.position.add(tmp.set(Math.random()-.5,Math.random()-.5,Math.random()-.5).multiplyScalar(G.shake*[0,.12,.5][cfg.shake]));
 t2.copy(cp).addScaledVector(vd,9);t2.addScaledVector(s.up,1.5);if(ballc){const w=clamp(b.p.distanceTo(cp)/26,.25,1)*Math.max(0,1-Math.abs(s.sw)/.7);t2.lerp(tmp.copy(b.p),w*.62)}s.wl=(s.wl||0)+(wl-(s.wl||0))*Math.min(1,dt*7);if(s.wl>.01){tmp.copy(cam.position).addScaledVector(s.d,6);tmp.y-=5.5;t2.sub(cam.position).normalize().multiplyScalar(8).add(cam.position).lerp(tmp,s.wl)}s.look.copy(t2);cam.lookAt(t2);
 const f=FV()+s.wl*18;s.fov+=(f-s.fov)*Math.min(1,dt*6);cam.fov=s.fov;cam.updateProjectionMatrix()}

// ---- rysowanie
const UP=new V(0,1,0),sqm=new T.Matrix4(),sqr=new T.Matrix4();const DUST=new T.Color('#c49a66'),EMB=new T.Color('#ff8a2a'),SMO=new T.Color('#3a322c');const fwd=new V(),qa=new T.Quaternion();
function visuals(dt,ac,r){uT.value+=dt;const b=G.ball,fx=W.fx,hid=G.m.ph==='goal'&&(!r||r.done);if(r){ac=0;if(r.done&&!G.rb){G.rb=true;const g=G.rec[G.rec.length-1].b,p=new V(g[0],clamp(g[1],2,6),g[2]),c=G.gc||COL[0];fx.burst(p,300,30,c,1.4,1.2,2.4,14);W.portals[G.gi||0].f.value=1.4;W.wave.position.copy(p);W.wave.visible=true;G.wave=.01}}
 b.off.multiplyScalar(Math.exp(-dt*9));W.ball.position.copy(b.p).addScaledVector(b.v,hid?0:ac).add(b.off);W.ball.quaternion.copy(b.q);W.ball.visible=!hid;const gh=W.dune(W.ball.position.x,W.ball.position.z);W.ball.position.y+=(gh-.17)*clamp(1-(b.p.y-S.BR)/3,0,1);uBall.value.copy(W.ball.position);{const q=G.cars.find((_,i)=>loc(i)===0);if(q)uMe.value.copy(q.p);else uMe.value.set(0,-99,0)}
 {const s=G.sq=G.sq||{x:0,v:0,n:new V(0,1,0),l:new V()};tmp.subVectors(b.v,s.l);const dv=tmp.length();s.l.copy(b.v);if(!G.cut&&dv>5&&dv<170&&!hid){s.n.copy(tmp).divideScalar(dv);s.v+=Math.min(dv,95)*.2}
  for(let k=0,h=dt/4;k<4;k++){s.v+=(-1700*s.x-15*s.v)*h;s.x=clamp(s.x+s.v*h,-.2,.38)}if(G.cut||dt>.09)s.x=s.v=0;
  // spłaszczenie wzdłuż uderzenia, zachowana objętość, styk zostaje przy podłożu
  const B=W.ball,k=1-s.x,w=1/Math.sqrt(k),n=s.n;B.matrixAutoUpdate=false;B.updateMatrix();sqm.set(w+(k-w)*n.x*n.x,(k-w)*n.x*n.y,(k-w)*n.x*n.z,0,(k-w)*n.x*n.y,w+(k-w)*n.y*n.y,(k-w)*n.y*n.z,0,(k-w)*n.x*n.z,(k-w)*n.y*n.z,w+(k-w)*n.z*n.z,0,0,0,0,1);sqr.makeRotationFromQuaternion(B.quaternion);const p=B.position,o=-Math.max(0,s.x)*S.BR;B.matrix.multiplyMatrices(sqm,sqr).setPosition(p.x+n.x*o,p.y+n.y*o,p.z+n.z*o);B.matrixWorldNeedsUpdate=true}
 W.mark.visible=!hid;W.mark.position.set(W.ball.position.x,.36+gh,W.ball.position.z);W.mark.scale.setScalar(BRmark(b.p.y));W.blob.visible=!hid;W.blob.position.set(W.ball.position.x,.26+gh,W.ball.position.z);W.blob.scale.setScalar(5.4+b.p.y*.22);W.blob.material.uniforms.k.value=.75*Math.exp(-(b.p.y-S.BR)*.11);W.board(G.m,G.mode);
 const bs=b.v.length();if(!hid&&bs>20){const c=b.last>=0?COL[tm(b.last)]:COL[0];for(let i=0;i<3;i++)fx.add(b.p.x+(Math.random()-.5)*2,b.p.y+(Math.random()-.5)*2,b.p.z+(Math.random()-.5)*2,b.v.x*.15,b.v.y*.15,b.v.z*.15,.45,bs*.028,c,.4)}
 G.cars.forEach((c,i)=>{const o=c.o;c.off.multiplyScalar(Math.exp(-dt*10));o.g.position.copy(c.p).addScaledVector(c.v,ctl(i)?ac:0).add(c.off);if(ctl(i))c.qv.copy(c.q);else c.qv.slerp(c.q,Math.min(1,dt*16));o.g.quaternion.copy(c.qv);{const P=o.g.position,w=clamp(1-(c.p.y-.8)/2.5,0,1);if(w>0){const h=W.dune(P.x,P.z),e=1.3,dx=(W.dune(P.x+e,P.z)-W.dune(P.x-e,P.z))/(2*e),dz=(W.dune(P.x,P.z+e)-W.dune(P.x,P.z-e))/(2*e);P.y+=h*w;tmp.set(-dx*w,1,-dz*w).normalize();o.g.quaternion.premultiply(qa.setFromUnitVectors(UP,tmp))}}
  fwd.set(0,0,1).applyQuaternion(c.qv);const vf=c.v.dot(fwd);c.acc=(c.acc||0)+((vf-(c.lv||0))/Math.max(dt,.004)-(c.acc||0))*Math.min(1,dt*6);c.lv=vf;const g=c.ground?1:0;o.body.position.y=o.ly||0;o.body.rotation.x+=(clamp(-c.acc*.0022,-.07,.07)*g+(o.lx||0)-o.body.rotation.x)*Math.min(1,dt*10);o.body.rotation.z+=(clamp(-c.steer*vf*.0032,-.1,.1)*g+(o.lz||0)-o.body.rotation.z)*Math.min(1,dt*8);
  c.spin+=vf/ .5*dt;o.g.visible=!(c.dead>0);o.wh.forEach(w=>{w.h.rotation.z=w.wb||0;w.w.rotation.x=c.spin;if(w.f)w.h.rotation.y=-c.steer*.42});
  const k=c.burn?1:0;c.fk=(c.fk||0)+(k-(c.fk||0))*Math.min(1,dt*(k?14:9));o.fl.visible=c.fk>.02;o.core.material.color.setRGB(.12+c.fk*7,.05+c.fk*4.6,.03+c.fk*2.4);if(o.fl.visible){o.fl.material.uniforms.k.value=c.fk;if(Math.random()<c.fk*.55){tmp.set((Math.random()-.5)*.3,o.nz[0],o.nz[1]-1.5-Math.random()*2.4).applyQuaternion(c.qv).add(o.g.position);fx.add(tmp.x,tmp.y,tmp.z,c.v.x*.45-fwd.x*7+(Math.random()-.5)*5,c.v.y*.4+1.5+Math.random()*3,c.v.z*.45-fwd.z*7+(Math.random()-.5)*5,.5+Math.random()*.5,.13,EMB,2.2,-1)}if(Math.random()<c.fk*.3){tmp.set(0,o.nz[0]+.3,o.nz[1]-4.4).applyQuaternion(c.qv).add(o.g.position);W.dust.add(tmp.x,tmp.y,tmp.z,c.v.x*.25+(Math.random()-.5)*2,1.6,c.v.z*.25+(Math.random()-.5)*2,.9,.9,SMO,1.3,-1)}}
  if(c.drift&&g){tmp.copy(o.g.position).addScaledVector(fwd,-1.1);fx.add(tmp.x+(Math.random()-.5)*1.6,tmp.y-.5,tmp.z+(Math.random()-.5)*1.6,(Math.random()-.5)*3,2.4,(Math.random()-.5)*3,.6,1.3,new T.Color('#9fb08a'),.0)}
  if(c.v.length()>46)for(const s of[-.7,.7]){tmp.set(s,.1,-1.8).applyQuaternion(c.qv).add(o.g.position);fx.add(tmp.x,tmp.y,tmp.z,0,0,0,.5,.34,COL[c.team],1.6)}
  o.ug.visible=o.sh.visible=c.ground;if(c.tag){c.tag.position.copy(o.g.position);c.tag.position.y+=2.3;c.tag.visible=!(c.dead>0)}});
 // światło i gorące powietrze z dysz: najbliżej kamery
 {const cp=(r?camR:cams[0]).position,L=G.cars.filter(c=>c.fk>.05).sort((a,b)=>a.o.g.position.distanceToSquared(cp)-b.o.g.position.distanceToSquared(cp));P.fog.fl=L.map(c=>{const h=c.hz=c.hz||{a:new V(),b:new V(),k:0};h.a.set(0,c.o.nz[0],c.o.nz[1]).applyQuaternion(c.qv).add(c.o.g.position);h.b.set(0,c.o.nz[0]+1.6,c.o.nz[1]-9).applyQuaternion(c.qv).add(c.o.g.position);h.k=c.fk;return h});W.fireL.forEach((l,i)=>{const c=L[i];if(!c){l.intensity=0;return}l.position.set(0,c.o.nz[0]+.25,c.o.nz[1]-1.7).applyQuaternion(c.qv).add(c.o.g.position);l.position.y=Math.max(.7,l.position.y);l.intensity=c.fk*(13+Math.random()*7)});Wr.step(dt,G.cars,uT.value);Ru.step(dt,G.cars,b,!r&&G.mode!=='demo')}
 // ślady opon i kurz spod kół
 const dc=DUST;G.cars.forEach((c,i)=>{if(c.dead>0)return;const on=!r&&c.ground&&c.p.y<1.15,sp=c.v.length();for(let w=0;w<4;w++){tmp.set(w&1?.84:-.84,-.7,w&2?1.13:-1.13).applyQuaternion(c.qv).add(c.o.g.position);if(!r)W.tracks.add(i*4+w,tmp.x,tmp.z,.27,c.drift?.95:.72,on);if(c.ground&&c.p.y<2&&w<2&&sp>9&&Math.random()<(c.drift?.95:c.burn?.6:.08+sp*.006))W.dust.add(tmp.x,.25+c.p.y-.75,tmp.z,c.v.x*.18+(Math.random()-.5)*3,1.1+Math.random()*(c.drift?2.6:1.5),c.v.z*.18+(Math.random()-.5)*3,.8+Math.random()*.7,c.drift?1.5:1,dc,1,.6)}
  if(c.ground&&!c.wg&&c.p.y<1.6)for(let k=0;k<16;k++){const a=k/16*6.28;W.dust.add(c.p.x,.3,c.p.z,Math.cos(a)*6,1.2,Math.sin(a)*6,.9,1.3,dc,1,.5)}c.wg=c.ground});
 if(!r)W.tracks.add('b',W.ball.position.x,W.ball.position.z,1.45,1.94,!hid&&b.p.y<S.BR+.3);if(G.cr&&!r){W.tracks.stamp(G.cr[0],G.cr[1],1.5+G.cr[2]*.035,.5+G.cr[2]*.02);for(let k=0;k<22;k++){const a=k/22*6.28,v=3+G.cr[2]*.22;W.dust.add(G.cr[0]+Math.cos(a)*1.6,.4,G.cr[1]+Math.sin(a)*1.6,Math.cos(a)*v,1.5+Math.random()*2,Math.sin(a)*v,1,1.5,dc,1,.6)}G.cr=null};if(!hid&&b.p.y<S.BR+.4&&bs>14&&Math.random()<.5)W.dust.add(b.p.x,.4,b.p.z,b.v.x*.2+(Math.random()-.5)*4,1.6,b.v.z*.2+(Math.random()-.5)*4,1,1.7,dc,1,.5);W.dust.step(dt);W.tracks.flush(renderer,dt);
 W.pads.st=S.PADS.map(p=>p.cd<=0);W.pads.upd(uT.value);S.PADS.forEach((p,i)=>{const a=p.cd<=0;if(p.big&&a&&Math.random()<.12)fx.add(p.x+(Math.random()-.5)*2.4,.4,p.z+(Math.random()-.5)*2.4,0,4,0,1,.3,new T.Color('#ffae2b'),1.6)});
 if(G.wave){G.wave+=dt;const s=G.wave*46;W.wave.scale.setScalar(s);W.wave.lookAt(cams[0].position);W.wave.material.opacity=Math.max(0,1-G.wave*1.2);if(G.wave>.85){G.wave=0;W.wave.visible=false}}
 if(G.ex){G.ex+=dt*.5;if(G.ex>1.6)G.ex=0}uEx.value=G.ex?Math.max(.001,G.m.ph==='goal'?G.ex:G.ex*.7):0;G.shake*=Math.exp(-dt*3.4);W.portals.forEach(p=>{p.f.value*=Math.exp(-dt*1.6);p.g.userData.f?.()});if(r)Fa.draw(dt,1,...G.rk);else Fa.draw(dt);fx.step(dt)}
const BRmark=y=>S.BR*(1+clamp((y-2)/16,0,1)*.9);

// ---- HUD
let hv=[];function hudViews(){const n=G.mode==='split'?2:1;$('views').replaceChildren();hv=[];for(let i=0;i<n;i++){const v=document.createElement('div');v.className='vh';v.style.cssText=n>1?`left:0;right:0;height:50%;top:${i*50}%;${i?'border-top:3px solid #07222b':''}`:'inset:0';v.innerHTML='<div class="cm"></div><div class="tb num"><span></span></div><div class="ar"></div>';$('views').append(v);hv.push({c:v.children[0],t:v.children[1],n:v.querySelector('span'),a:v.children[2],v})}}
const msg=(a,b)=>{if($('big').textContent!==a)$('big').textContent=a;if($('sub').textContent!==b)$('sub').textContent=b};let lc=0;
function hud(){if(G.mode==='demo')return;const m=G.m;$('s0').textContent=m.s[0];$('s1').textContent=m.s[1];$('s2').hidden=m.s.length<3;if(m.s.length>2)$('s2').textContent=m.s[2];const t=Math.ceil(m.t);$('clk').textContent=G.mode==='train'?'Trening':m.ot?'Złoty gol':Math.floor(t/60)+':'+String(t%60).padStart(2,'0');
 let me=-1;hv.forEach((h,i)=>{const j=G.cars.findIndex((_,k)=>loc(k)===i),c=G.cars[j];if(!i)me=j;h.v.style.visibility=c?'':'hidden';if(!c)return;const v=Math.round(c.turbo);h.n.textContent=v;{const cam=cams[i],q=tmp.copy(G.ball.p).applyMatrix4(cam.matrixWorldInverse),beh=q.z>0;q.applyMatrix4(cam.projectionMatrix);let x=q.x,y=q.y;if(beh){x=-x;y=-y}const off=(beh||Math.abs(x)>.96||Math.abs(y)>.94)&&G.m.ph!=='goal';h.a.style.display=off?'':'none';if(off){const m=Math.max(Math.abs(x)/.86,Math.abs(y)/.78,.001);x/=m;y/=m;h.a.style.left=(x+1)*50+'%';h.a.style.top=(1-y)*50+'%';h.a.style.transform=`translate(-50%,-50%) rotate(${Math.atan2(x,y)}rad)`}}h.t.style.setProperty('--v',v);h.t.style.setProperty('--c',c.team?'var(--rasp)':'var(--lime)');const cl=G.cam[i]?'Kamera na gałę':'Kamera za autem';if(h.c.textContent!==cl){h.c.textContent=cl;h.ct=uT.value+2.2}h.c.style.opacity=uT.value<h.ct?1:0});
 if(m.ph==='count'){const n=Math.max(1,Math.ceil(m.pt));if(n!==lc){lc=n;snd.beep(0)}msg(String(n),G.mode==='split'?'':me>=0?(S.TRI.on?'Bronisz bramki: '+['limonkowej','malinowej','błękitnej'][me]:me%2?'Grasz dla malinowych':'Grasz dla limonkowych'):'Oglądasz mecz')}
 else if(m.ph==='play'){if(lc){lc=0;snd.beep(1);G.go=.8}msg(G.go>0?'Jazda!':'',m.ot&&G.go>0?'Następny gol wygrywa':G.tsT>0?G.ts:'')}
 else if(m.ph==='goal'){if(repTime())msg('','');else msg('Gol!',m.ls)}
 else if(m.ph==='end'){const w=m.s.indexOf(Math.max(...m.s));if(S.TRI.on)msg(me<0||G.mode==='split'?nm(w)+' wygrywa!':me===w?'Wygrana!':'Wygrywa '+nm(w),G.mode==='online'?`Następny mecz za ${Math.max(0,Math.ceil(m.pt))} s`:TN[w]+' gracz najlepszy');else msg(me<0||G.mode==='split'?(w?'Malinowi wygrywają':'Limonkowi wygrywają'):me%2===w?'Wygrana!':'Przegrana',G.mode==='online'?`Następny mecz za ${Math.max(0,Math.ceil(m.pt))} s`:'')}}

// ---- sieć: każdy liczy swoje auto, gałę liczy ten, kto jej ostatnio dotknął, wynik prowadzi gospodarz
const Net={room:null,me:null,rc:'',host:false,t0:0,j:0,last:0,ok:false,async init(){let r=null;if(window.claude?.use){try{r=await window.claude.use('room')}catch{}if(!r){this.st('Online w Claude wymaga zalogowanego konta z dostępem do gry. Wersja z GitHuba działa bez konta.');return}}else{r=new P2P();try{await r.open()}catch{this.st('Brak połączenia z serwerem graczy. Próbuję ponownie…');setTimeout(()=>this.init(),6000);return}}
  this.room=r;const dead=()=>{this.ok=false;this.st('To konto nie może połączyć się z pokojem. Właściciel gry musi Cię zaprosić przyciskiem Udostępnij.');if(G.mode==='online')quit()};
  r.onConnection(c=>{this.ok=c;if(c)this.st(r.p2p?'Połączono. Wpisz kod od znajomego, stwórz pokój albo zagraj z kimkolwiek.':'Połączono. Podaj znajomym kod pokoju albo wybierz otwarty mecz.');else if(this.room)this.st('Łączę z siecią…');ui()},dead);r.onPeers(c=>this.recv(c),dead)},
 st(t){$('net').textContent=t;$('rooms').replaceChildren()},
 mem(){return(this.room?.peers()||[]).filter(p=>!p.sameTab&&p.kind==='viewer'&&p.presence.v===1&&p.presence.rc===this.rc)},
 async join(code){if(!this.ok)return true;const rm=this.room;if(rm.p2p){$('make').disabled=$('join').disabled=$('quick').disabled=true;this.st('Szukam pokoju '+code+'…');const e=await rm.enter(code);ui();if(e==='full')return false;if(e==='fail'||e==='cancel'){rm.leave();this.st('Nie udało się wejść do pokoju. Spróbuj jeszcze raz.');return true}rm.inn=true;try{history.replaceState(null,'','#'+code)}catch{}}const s=this.room.peers().find(p=>p.sameTab);if(!s)return;this.me=s.peer;this.rc=code;this.host=false;this.got=false;this.j=Date.now();this.t0=performance.now();
  start('online');G.slots.forEach(s=>s.id='wait');G.m.pt=99;G.mine=false;this.room.presence({v:1,rc:code,n:nick(),cv:cfg.car,j:this.j,hid:0,m:null,c:null,b:null,bt:null}).catch(()=>{});this.mem().forEach(p=>this.peer(p));$('copy').hidden=!rm.p2p;return true},
 leave(){if(this.rc){this.room?.presence({rc:null,m:null,c:null,b:null,bt:null}).catch(()=>{});if(this.room?.p2p){this.room.leave();this.st('Połączono. Wpisz kod od znajomego, stwórz pokój albo zagraj z kimkolwiek.');try{history.replaceState(null,'',location.pathname+location.search)}catch{}}}$('copy').hidden=true;this.hp=null;this.rc='';this.host=false},
 recv(ch){const s=ch.peers.find(p=>p.sameTab);if(s)this.me=s.peer;this.ok=this.room.connected();if(!this.rc){this.list();return}for(const p of[...ch.joined,...ch.updated])if(!p.sameTab&&p.presence.v===1&&p.presence.rc===this.rc)this.peer(p)},
 list(){if(this.room.p2p)return;const by={};for(const p of this.room.peers()){const c=p.presence.rc;if(!p.sameTab&&typeof c==='string'&&/^[a-z0-9]{2,12}$/.test(c))by[c]=(by[c]||0)+1}const key=JSON.stringify(by);if(key===this.lk)return;this.lk=key;$('rooms').replaceChildren(...Object.entries(by).slice(0,6).map(([c,n])=>{const b=document.createElement('button'),a=document.createElement('span'),d=document.createElement('span');a.textContent='Pokój '+c;d.textContent=n+(n>1?' graczy':' gracz');b.append(a,d);b.onclick=()=>go(c);return b}))},
 num:(a,n)=>Array.isArray(a)&&a.length===n&&a.every(Number.isFinite)&&a.every(x=>Math.abs(x)<1e7),
 car(i,a){const c=G.cars[i];if(!c||ctl(i)||!this.num(a,13))return;c.off.add(c.p);const L=.05;c.p.set(a[0]+a[3]*L,a[1]+a[4]*L,a[2]+a[5]*L);c.v.set(a[3],a[4],a[5]);c.off.sub(c.p);if(c.off.lengthSq()>150)c.off.set(0,0,0);c.q.set(a[6],a[7],a[8],a[9]).normalize();if(!Number.isFinite(c.q.x)||c.q.lengthSq()<.5)c.q.identity();c.burn=!!(a[10]&1);c.ground=!!(a[10]&2);c.drift=!!(a[10]&4);c.steer=clamp(a[11],-1,1);c.seen=performance.now()},
 pack:c=>{const r=x=>Math.round(x*100)/100,q=x=>Math.round(x*1e3)/1e3;return[r(c.p.x),r(c.p.y),r(c.p.z),r(c.v.x),r(c.v.y),r(c.v.z),q(c.q.x),q(c.q.y),q(c.q.z),q(c.q.w),(c.burn?1:0)|(c.ground?2:0)|(c.drift?4:0),r(c.steer),0]},
 peer(p){const d=p.presence,i=G.slots.findIndex(s=>s.id===p.peer);
  if(d.m&&!this.host&&!d.hid&&(!this.hp||this.hp===p.peer||!this.mem().some(q=>q.peer===this.hp&&q.presence.m))){this.hp=p.peer;this.apply(d.m)}
  if(Array.isArray(d.hx)){const S0=this.hs=this.hs||{};for(const e of d.hx.slice(-6)){if(!this.num(e,14)||e[0]<=(S0[p.peer]||0))continue;S0[p.peer]=e[0];const c=G.cars[e[2]|0];if(e[1]!==G.m.k||!c?.o)continue;const q=(a,m)=>clamp(a,-m,m);dent(c,e[3]===2?2:e[3]?1:0,new V(q(e[4],1),q(e[5],.5),q(e[6],2.1)),new V(q(e[7],1),q(e[8],1),q(e[9],1)),q(e[10],70),e[3]===1?new V(q(e[11],S.HX+20),q(e[12],S.H+2),q(e[13],S.HZ+20)):null)}}
  if(this.host&&d.kd&&Fa.k&&Fa.k.st<4&&d.kd===Fa.k.id)Fa.kill(i>=0?G.cars[i].v.clone():Fa.k.v.clone(),i);if(i>=0){this.car(i,d.c);const n=String(d.n||'Gracz').slice(0,14);if(G.slots[i].name!==n||G.slots[i].car!==d.cv){G.slots[i].name=n;G.slots[i].car=clamp(d.cv|0,0,2);look(i)}}
  if(p.peer===this.hp&&d.bt&&typeof d.bt==='object')for(const k of Object.keys(d.bt).slice(0,6))this.car(+k,d.bt[k]);
  const b=d.b;if(this.num(b,13)&&b[0]===G.m.k&&G.m.ph!=='goal'&&(b[1]>G.seq||(b[1]===G.seq&&(G.mine?p.peer>this.me:true)))){const q=G.ball;G.seq=b[1];G.mine=false;q.off.add(q.p);q.p.set(b[2]+b[5]*.05,b[3]+b[6]*.05,b[4]+b[7]*.05);q.v.set(b[5],b[6],b[7]);q.off.sub(q.p);if(q.off.lengthSq()>120)q.off.set(0,0,0);q.w.set(b[8],b[9],b[10]);q.last=b[11];this.own=p.peer}},
 apply(m){if(!Array.isArray(m.T)||![2,3,4,6].includes(m.T.length)||!this.num(m.s,m.T.length===3?3:2)||!this.num([m.t,m.pt,m.k,m.ot,m.df],5)||!['count','play','goal','end'].includes(m.ph))return;const o=G.m;this.got=true;if(!!S.TRI.on!==(m.T.length===3))setTri(m.T.length===3);
  const cur=G.slots.map(s=>s.id).join(),nw=m.T.map(x=>x===0?'bot':String(x));if(cur!==nw.join()||slotN(G.size)!==nw.length||G.cars.length!==nw.length){G.size=nw.length===3?9:nw.length/2;const prev=G.slots;setSlots(nw.map((id,i)=>{const p=this.room.peers().find(q=>q.peer===id);return id==='bot'?{id}:{id,name:id===this.me?nick():String(p?.presence.n||'Gracz').slice(0,14),car:id===this.me?cfg.car:clamp(p?.presence.cv|0,0,2)}}));nw.forEach((id,i)=>{if(id===this.me&&prev[i]?.id!==id){S.spawn(G.cars[i],i);G.cut=true}})}
  if(m.k!==o.k){o.k=m.k;kickoff();G.mine=false}o.s=m.s.slice(0,3);o.ot=m.ot;o.ls=String(m.ls||'').slice(0,30);Fa.recv(m.ck);G.len=m.ln||180;G.diff=clamp(m.df|0,0,2);if(Math.abs(o.t-m.t)>.35)o.t=m.t;const ch=o.ph!==m.ph;o.ph=m.ph;if(ch||Math.abs(o.pt-m.pt)>.35)o.pt=m.pt;if(ch)onPhase(m.ph)},
 gone(){return document.hidden&&!this.room?.p2p},
 elect(){const now=performance.now(),mem=this.mem(),vis=mem.filter(p=>!p.presence.hid),less=p=>{const a=+p.presence.j||0;return a<this.j||(a===this.j&&p.peer<this.me)};const cl=vis.filter(p=>p.presence.m);
  if(this.host){if(cl.some(less)){this.host=false;this.hp=null;this.got=false}}
  else if(!cl.length&&!this.gone()&&now-this.t0>(vis.length||!this.room.connected()?2600:1500)){this.lone=this.lone||now;if(!vis.some(less)||now-this.lone>4000){this.host=true;this.hp=this.me;if(!this.got){setTri(cfg.size===9);setSlots(Array.from({length:slotN(cfg.size)},()=>({id:'bot'})));G.size=cfg.size;G.len=cfg.len;G.diff=cfg.diff;newMatch(0)}else G.slots.forEach((s,i)=>{if(s.id==='wait')s.id='bot'});this.got=true}}else this.lone=0;
  if(!this.host)return;const ids=vis.map(p=>p.peer);if(!this.gone())ids.push(this.me);let dirty=false;
  G.slots.forEach((s,i)=>{if(s.id!=='bot'&&!ids.includes(s.id)){G.slots[i]={id:'bot'};dirty=true}});
  for(const id of ids){if(G.slots.some(s=>s.id===id))continue;const n=[0,0];G.slots.forEach((s,i)=>{if(s.id!=='bot')n[i%2]++});const a=n[0]<=n[1]?0:1;let i=S.TRI.on?-1:G.slots.findIndex((s,k)=>s.id==='bot'&&k%2===a);if(i<0)i=G.slots.findIndex(s=>s.id==='bot');if(i<0)break;const p=mem.find(q=>q.peer===id);G.slots[i]={id,name:p?String(p.presence.n||'Gracz').slice(0,14):nick(),car:p?clamp(p.presence.cv|0,0,2):cfg.car};if(id===this.me){S.spawn(G.cars[i],i);G.cut=true}dirty=true}
  if(dirty)G.slots.forEach((_,i)=>look(i));
  if(!G.mine&&!ids.includes(this.own)&&this.own!==this.me){G.mine=true;G.seq++}},
 tick(){const now=performance.now();if(!this.rc)return;if(now-(this.te||0)>200){this.te=now;this.elect()}if(now-this.last<32)return;this.last=now;const i=G.slots.findIndex(s=>s.id===this.me),m=G.m,b=G.ball,r=x=>Math.round(x*100)/100,o={c:i>=0?this.pack(G.cars[i]):null,sk:G.skip||0,hx:HX.length?HX:null,kd:Fa.kd,b:G.mine&&this.got?[m.k,G.seq,r(b.p.x),r(b.p.y),r(b.p.z),r(b.v.x),r(b.v.y),r(b.v.z),r(b.w.x),r(b.w.y),r(b.w.z),b.last,0]:null,m:null,bt:null};
  if(this.host&&m.ph==='goal'&&m.pt>.1&&G.slots.filter(s=>s.id!=='bot').every(s=>s.id===this.me?G.skip===m.k:this.mem().some(p=>p.peer===s.id&&p.presence.sk===m.k)))m.pt=0;
  if(this.host){o.m={ph:m.ph,t:r(m.t),pt:r(Math.min(m.pt,99)),s:m.s,k:m.k,ot:m.ot,ls:m.ls,ln:G.len,df:G.diff,ck:Fa.pack(),T:G.slots.map(s=>s.id==='bot'?0:s.id)};o.bt={};G.slots.forEach((s,k)=>{if(s.id==='bot')o.bt[k]=this.pack(G.cars[k])});}
  if(o.bt)o.bt=Object.keys(o.bt).length?o.bt:null;this.room.presence(o).catch(()=>{});
  const n=this.mem().length+1;$('info').textContent=this.got||this.host?`Pokój ${this.rc} · ${n} ${n===1?'gracz':'graczy'} online${this.room.relayed?' · przez serwer':''}`:`Pokój ${this.rc} · szukam meczu…`}};
document.addEventListener('visibilitychange',()=>{if(!Net.rc||Net.room?.p2p)return;const h=document.hidden;if(h){Net.host=false;Net.hp=null;Net.room.presence({hid:1,m:null,c:null,b:null,bt:null}).catch(()=>{})}else{Net.t0=performance.now();Net.room.presence({hid:0}).catch(()=>{})}});

// ---- menu
const clean=s=>s.toLowerCase().normalize('NFD').replace(/ł/g,'l').replace(/[^a-z0-9]/g,'').slice(0,12);
function go(code){document.activeElement?.blur();snd.init();if(mode==='online'){const c=clean(code||$('code').value)||'gala'+Math.floor(100+Math.random()*900);$('code').value=c;Net.join(c).then(ok=>{if(!ok)Net.st('Pokój '+c+' jest pełny (6 graczy). Wybierz inny kod.')})}else{$('info').textContent='';start(mode)}}
async function quick(){document.activeElement?.blur();snd.init();for(let i=1;i<=6;i++){if(await Net.join('gramy'+i))return}Net.st('Wszystkie otwarte pokoje są pełne. Stwórz własny.')}
$('quick').onclick=quick;$('copy').onclick=async()=>{const u=location.origin+location.pathname+'#'+Net.rc;try{await navigator.clipboard.writeText(u);$('copy').textContent='Skopiowano'}catch{$('info').textContent=u}setTimeout(()=>$('copy').textContent='Kopiuj zaproszenie',1800)};
function quit(){Net.leave();$('info').textContent='';start('demo')}
// ekrany menu
let scr='main';const TT={main:'Turbogała',solo:'Z botami',online:'Online',split:'We dwoje',set:'Ustawienia',keys:'Klawiatura i mysz',pad:'Pad',cam:'Kamera',pause:'Pauza'};
const CD=['Niskie coupé','Pickup z pałąkiem','Wyścigówka'];
function to(n){scr=n;if(n==='online'||n==='solo'||n==='split')mode=n;bind=null;binds();pbind=null;padBinds();ui();$('col').scrollTop=0}
function ui(){document.querySelectorAll('#menu section').forEach(e=>e.hidden=!e.dataset.s.split(' ').includes(scr));$('ttl').textContent=TT[scr];$('back').hidden=scr==='main'||scr==='pause';$('make').disabled=$('join').disabled=$('quick').disabled=!Net.ok;$('cn').textContent=CARS[cfg.car%3];$('cd').textContent=CD[cfg.car%3]}
function back(){to(scr==='keys'||scr==='pad'||scr==='cam'?'set':G.pause?'pause':'main')}
// pauza: z botami zatrzymuje mecz, online mecz trwa dalej
function pause(on){G.pause=on;for(const k in K)K[k]=0;$('menu').hidden=!on;$('menu').classList.toggle('over',on);if(on)to('pause');else document.activeElement?.blur()}
function esc(){if(bind)return;if(G.mode==='demo'){if(scr!=='main')back()}else if(!G.pause)pause(true);else if(scr==='pause')pause(false);else back()}
const pick=d=>{cfg.car=(cfg.car+d+3)%3;save();showcase();ui()};$('c0').onclick=()=>pick(-1);$('c1').onclick=()=>pick(1);
document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{const g=b.dataset.go;if(g==='train'){mode='train';go()}else to(g)});
document.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{const p=b.dataset.p;if(p==='res')pause(false);else if(p==='set')to('set');else quit()});
$('back').onclick=back;$('play').onclick=()=>go();$('make').onclick=()=>{$('code').value='';go()};$('join').onclick=()=>{if(clean($('code').value))go();else $('code').focus()};$('code').onkeydown=e=>{if(e.key==='Enter')$('join').click()};$('quit').onclick=()=>pause(true);$('again').onclick=()=>{newMatch(G.m.k);$('again').blur()};

// ---- pętla
let lt=performance.now(),ac=0,fa=0,fn=0;const DT=1/120;
function advance(dt){padTick(dt);if(G.pause&&G.mode!=='online')return;if(G.mode!=='online'||Net.got||Net.host){timers(dt);for(let i=0;i<2;i++)inp[i]=G.pause?{...idle}:input(i);ac+=dt;let n=0;if(ac>=DT)for(const q in Q)Q[q]=0;while(ac>=DT&&n++<40){step(DT);ac-=DT}if(ac>DT)ac=0}record(dt);G.go=Math.max(0,(G.go||0)-dt);G.tsT=Math.max(0,(G.tsT||0)-dt);if(G.mode==='online')Net.tick()}
let sk=0,fpT=0,fpN=0,fpM=0;function frame(now){requestAnimationFrame(frame);
 // menu bez fokusu nie zabiera karty graficznej innym kartom
 if(G.mode==='demo'&&!document.hasFocus()&&now-lt<120)return;
 if(G.nq){G.nq=false;quality()}const raw=(now-lt)/1000;lt=now;if(cfg.fps){fpT+=raw;fpM=Math.max(fpM,raw);if(++fpN&&fpT>=.5){$('fps').textContent=`${Math.round(fpN/fpT)} FPS · ${(fpT/fpN*1000).toFixed(1)} ms · ${cfg.q==='hi'?'Ultra':(6-lvl)+'/6'}`;fpT=fpN=fpM=0}}const dt=clamp(raw,0,.1);advance(dt);const rp=repTime(),sv=rp&&repIn(rp);if(!rp)G.shot=-1;visuals(rp&&rp.slow&&!rp.done?dt*RV:dt,ac,rp);const n=rp?1:G.mode==='split'?2:1;if(rp)repCam(rp,dt);else for(let i=0;i<n;i++)camera(i,dt);$('rep').hidden=!rp;$('views').style.visibility=$('sb').style.visibility=rp?'hidden':'';if(rp){const w=G.skip===G.m.k?'Czekam na pozostałych graczy':(byPad?padName(PBn.jump):$('touch').hidden?label(B.jump[0]||B.jump[1])+': pomiń':'Skok: pomiń');if($('rs').textContent!==w)$('rs').textContent=w}G.cut=false;hud();const me=G.cars.find((_,i)=>loc(i)===0);snd.run(rp?null:me,clamp(uEx.value?1-uEx.value*.6:0,0,1),G.mode!=='demo'&&!(G.pause&&G.mode!=='online'));
 P.views.v=rp?[camR]:cams.slice(0,n);P.fin.uniforms.s.value=n>1||!me||matchMedia('(prefers-reduced-motion:reduce)').matches?0:clamp((me.v.length()-42)/22,0,1)*.12;P.fog.uniforms.heat.value=[0,.4,1][cfg.heat]??.4;renderer.shadowMap.autoUpdate=lvl<3||(sk^=1)===1;P.c.render(dt);if(sv)repOut(sv);
 if(cfg.q!=='hi'&&raw<.5&&document.hasFocus()){fa+=raw;if(++fn>=12&&fa>.8){const a=fa/fn;fa=fn=0;if(a>.0185&&lvl<5){lvl=Math.min(5,lvl+(a>.032?2:1));cfg.lv2=lvl;save();G.nq=true}}}}
P.views.pre=i=>{W.pads.cam((G.shot>=0?camR:cams[i]).position);W.crowd.update((G.shot>=0?camR:cams[i]).position);G.cars.forEach((c,k)=>{if(c.tag)c.tag.visible=!(c.dead>0)&&(G.shot>=0||loc(k)!==i)})};
await document.fonts?.load?.('900 40px Unbounded').catch(()=>{});
binds();W.bake(renderer);Ru=new Ruin(W,{sand:(x,z,w,k)=>W.tracks.stamp(x,z,w,k),sound:(n,p,v)=>snd.map(n,v*(.25+near(p)*.8))});Wr=new Wreck(W,{sound:p=>snd.crash(24,near(p))});Fa=new Fauna(W,{host,ctl,cars:()=>G.cars,ball:()=>G.ball,mine:()=>G.mine&&G.m.ph==='play',sound:(n,p)=>snd.hen(n,n==='lot'?.45+near(p)*.55:near(p)),toast:t=>{if(G.mode!=='demo'){G.ts=t;G.tsT=2}},killed:(k,i)=>{if(i>=0&&loc(i)>=0){G.shake=Math.max(G.shake,.55);rumble(loc(i),1,.8,260)}G.ex=Math.max(G.ex||0,.01)}});showcase();start('demo');quality(true);{const h=clean(location.hash.slice(1));if(h.length>1){$('code').value=h;to('online')}}ui();$('load').hidden=true;Net.init();
window.__tg={frame1(dt){advance(dt);visuals(dt,ac,null);camera(0,dt)},get Wr(){return Wr},get Ru(){return Ru},get HX(){return HX},Fa,look,W,P,renderer,cfg,quality,get lvl(){return lvl},set lvl(v){lvl=v;quality()},G,Net,S,advance,cams,go};
requestAnimationFrame(frame);
// okno w tle nie rysuje, ale mecz online musi iść dalej: licznik w osobnym wątku
try{const wk=new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),40)'],{type:'text/javascript'})));wk.onmessage=()=>{const n=performance.now();if(G.mode==='online'&&n-lt>130){const d=Math.min(.3,(n-lt)/1000);lt=n;advance(d)}}}catch{setInterval(()=>{const n=performance.now();if(G.mode==='online'&&n-lt>300){const d=Math.min(.3,(n-lt)/1000);lt=n;advance(d)}},200)}
