// Multiplayer: dwie drogi naraz.
// 1. WebRTC (PeerJS kojarzy graczy): dane lecą wprost między przeglądarkami, każdy z każdym.
// 2. Przekaźnik (publiczne serwery MQTT): pilnuje listy graczy w pokoju, a gdy router nie pozwala na
//    połączenie bezpośrednie, przejmuje też dane meczu. Idzie tam tylko ksywka i stan gry.
// Własne serwery: window.TURBO_PEER = {host,port,path,secure}, window.TURBO_MQTT = ['wss://...']
const LIB='https://cdn.jsdelivr.net/npm/peerjs@1.5.5/dist/peerjs.min.js',MAX=6,VER='v4';
const BROKERS=()=>window.TURBO_MQTT||['wss://broker.hivemq.com:8884/mqtt','wss://broker.emqx.io:8084/mqtt','wss://test.mosquitto.org:8081/mqtt'];
const load=()=>window.Peer?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src=LIB;s.onload=ok;s.onerror=()=>no(new Error('lib'));document.head.append(s)});
const rid=n=>{const a=crypto.getRandomValues(new Uint8Array(n));return[...a].map(x=>(x%36).toString(36)).join('')},enc=new TextEncoder(),dec=new TextDecoder(),okId=x=>typeof x==='string'&&/^tg[a-z0-9]{10,30}$/.test(x);
const str=s=>{const b=enc.encode(s);return[b.length>>8,b.length&255,...b]},pack=(h,b)=>{const l=[];let n=b.length;do{let x=n%128;n=n>>7;if(n)x|=128;l.push(x)}while(n);const o=new Uint8Array(1+l.length+b.length);o[0]=h;o.set(l,1);o.set(b,1+l.length);return o};
// minimalny klient MQTT 3.1.1, sam wznawia połączenie
class Relay{
 constructor(url,id,on,st){this.url=url;this.id=id;this.on=on;this.st=st;this.up=false;this.sub='';this.w8=1500;this.dial();setInterval(()=>{if(this.up){if(performance.now()-this.rx>50000)this.ws.close();else this.raw(new Uint8Array([0xC0,0]))}},20000)}
 dial(){let w;try{w=this.ws=new WebSocket(this.url,'mqtt')}catch{return}w.binaryType='arraybuffer';this.rx=performance.now();let to;const chk=n=>{to=setTimeout(()=>{if(this.up)return;if(n&&document.hidden===false)chk(n-1);else w.close()},8000)};chk(2);
  w.onopen=()=>w.send(pack(0x10,[...str('MQTT'),4,2,0,60,...str(this.id+rid(3))]));w.onmessage=e=>this.msg(new Uint8Array(e.data));
  w.onclose=()=>{clearTimeout(to);const u=this.up;this.up=false;if(u)this.st();setTimeout(()=>this.dial(),this.w8=Math.min(20000,this.w8*1.6))}}
 msg(a){this.rx=performance.now();let i=0;while(i<a.length){const k=a[i]>>4;let j=i+1,l=0,m=1;do{l+=(a[j]&127)*m;m*=128}while(a[j++]&128);const b=a.subarray(j,j+l);i=j+l;
   if(k===2){if(b[1]===0){this.up=true;this.w8=1500;if(this.sub)this.join(this.sub);this.st()}}
   else if(k===3){const n=(b[0]<<8)|b[1],t=dec.decode(b.subarray(2,2+n));if(!this.sub||!t.startsWith(this.sub+'/'))continue;const from=t.slice(this.sub.length+1);if(!okId(from)||from===this.id||l>12000)continue;let d;try{d=JSON.parse(dec.decode(b.subarray(2+n)))}catch{continue}this.on(from,d)}}}
 raw(b){try{if(this.ws.readyState===1&&this.ws.bufferedAmount<60000)this.ws.send(b)}catch{}}
 join(t){if(this.up&&this.sub&&this.sub!==t)this.raw(pack(0xA2,[0,2,...str(this.sub+'/+')]));this.sub=t;if(this.up&&t)this.raw(pack(0x82,[0,1,...str(t+'/+'),0]))}
 send(o){if(this.up&&this.sub)this.raw(pack(0x30,[...str(this.sub+'/'+this.id),...enc.encode(JSON.stringify(o))]))}}
export class P2P{
 constructor(){this.p2p=true;this.id='tg'+rid(16);this.ps=new Map();this.con=new Map();this.pl=[];this.cl=[];this.mine={};this.n=0;this.pu=false;this.up=false;this.code='';this.rx={};this.tr={};this.me=null;this.rl=[];
  this.ps.set(this.id,this.peer(this.id,{}));setInterval(()=>this.beat(),1000);addEventListener('pagehide',()=>{this.bye();try{this.anc?.destroy();this.me?.destroy()}catch{}})}
 // gotowe, gdy działa choć jedna droga
 async open(){const chk=()=>this.state(this.pu||this.rl.some(r=>r.up));this.rl=BROKERS().slice(0,3).map(u=>new Relay(u,this.id,(id,d)=>this.data(id,null,d),chk));this.main().then(()=>{this.pu=true;chk()}).catch(()=>{});
  await new Promise((ok,no)=>{const t0=performance.now(),q=setInterval(()=>{if(this.up){clearInterval(q);ok()}else if(performance.now()-t0>14000){clearInterval(q);ok()}},100)})}
 mk(id){return new window.Peer(id,{debug:0,config:{iceServers:[{urls:['stun:stun.l.google.com:19302','stun:stun.cloudflare.com:3478']}]},...(window.TURBO_PEER||{})})}
 async main(){await load();return new Promise((ok,no)=>{const p=this.me=this.mk(this.id);p.on('open',()=>ok());p.on('connection',c=>this.link(c));p.on('disconnected',()=>{if(this.me===p&&!p.destroyed)setTimeout(()=>{try{p.reconnect()}catch{}},2000)});p.on('error',e=>{if(!this.pu)no(e)})})}
 peer(id,presence){return{peer:id,by:null,isMe:id===this.id,sameTab:id===this.id,kind:'viewer',guest:false,presence,updatedAt:Date.now()}}
 get relayed(){let n=0;for(const id of this.ps.keys())if(id!==this.id&&!this.con.get(id)?.open)n++;return n}
 // --- pokój
 async enter(code){this.leave();this.code=code;const tk=this.tk={};this.rl.forEach(r=>r.join('turbogala/'+VER+'/'+code));const see=()=>[...this.ps.keys()].filter(i=>i!==this.id).length;const a=this.pu?this.anchor(code,tk):null;
  const t0=performance.now();let ask=0;while(performance.now()-t0<2200){if(this.tk!==tk)return'cancel';if(performance.now()-ask>600){ask=performance.now();this.rl.forEach(r=>r.send({hi:1}))}await new Promise(r=>setTimeout(r,80));if(see()&&performance.now()-t0>700)break;if(performance.now()-t0>1300&&this.rl.some(r=>r.up))break}
  if(!this.rl.some(r=>r.up)&&a){const r=await a;if(this.tk!==tk)return'cancel';if(r==='full'||r==='retry'&&!see())return r==='full'?'full':'fail'}
  if(this.tk!==tk)return'cancel';if(see()>=MAX)return'full';if(!this.up)return'fail';return see()?'ok':'host'}
 // kotwica PeerJS: zapasowa lista graczy, gdy przekaźniki nie działają
 anchor(code,tk){return new Promise(res=>{const id='turbogala-'+VER+'-'+code;let a;try{a=this.mk(id)}catch{return res('retry')}let done=false;const fin=r=>{if(!done){done=true;clearTimeout(to);res(r)}};const to=setTimeout(()=>{a.destroy();fin('retry')},9000);
  a.on('open',()=>{if(this.tk!==tk){a.destroy();return fin('cancel')}this.anc=a;fin('host')});
  a.on('connection',c=>c.on('open',()=>{const ids=[...this.ps.keys()];const full=ids.length>=MAX&&!ids.includes(c.peer);c.send(full?{full:1}:{ids});setTimeout(()=>c.close(),1500)}));
  a.on('disconnected',()=>{if(this.anc===a&&!a.destroyed)setTimeout(()=>{try{a.reconnect()}catch{}},1500)});
  a.on('error',e=>{if(e.type!=='unavailable-id'){if(this.anc===a&&/network|server|socket/.test(e.type||''))return;a.destroy();if(this.anc===a)this.anc=null;return fin('retry')}
   a.destroy();const c=this.me.connect(id,{reliable:true,serialization:'json'});if(!c)return fin('retry');c.on('data',d=>{c.close();if(this.tk!==tk)return fin('cancel');if(d?.full)return fin('full');if(Array.isArray(d?.ids)){d.ids.slice(0,MAX).forEach(x=>{if(okId(x)&&x!==this.id&&!this.con.has(x))this.dial(x)});fin('ok')}});c.on('error',()=>fin('retry'))})})}
 dial(id){const now=performance.now();if(!this.pu||!this.me||this.me.destroyed||now-(this.tr[id]??-1e9)<5000)return;this.tr[id]=now;try{this.link(this.me.connect(id,{serialization:'json',reliable:false}))}catch{}}
 link(c){if(!c)return;const id=c.peer;if(!okId(id)||this.con.size>=MAX+2){c.close();return}
  c.on('open',()=>{this.con.set(id,c);this.tell(c)});c.on('data',d=>this.data(id,c,d));const off=()=>{if(this.con.get(id)===c)this.con.delete(id)};c.on('close',off);c.on('error',off)}
 data(id,c,d){if(!d||typeof d!=='object')return;if(d.bye)return this.drop(id);if(d.hi){if(this.code&&this.inn){this.rl.forEach(r=>r.send({n:++this.n,p:this.mine}))}return}
  if(!Number.isFinite(d.n)||!d.p||typeof d.p!=='object'||Array.isArray(d.p)||d.p.rc!==this.code||!this.code)return;if(c&&!this.con.get(id)?.open)this.con.set(id,c);
  // numer rośnie razem dla obu dróg, więc spóźniona kopia z drugiej drogi odpada
  const q=this.rx[id]=this.rx[id]||{n:-1};if(q.n>=d.n)return;q.n=d.n;q.t=performance.now();const was=this.ps.has(id);if(!was&&this.ps.size>MAX)return;const e=this.peer(id,d.p);this.ps.set(id,e);
  if(!this.con.get(id)?.open&&this.id<id)this.dial(id);this.fire(was?[]:[e],was?[e]:[])}
 drop(id){const c=this.con.get(id);this.con.delete(id);try{c?.close()}catch{}const q=this.ps.get(id);if(q&&id!==this.id){this.ps.delete(id);this.fire([],[],[q])}}
 beat(){const now=performance.now();for(const id of[...this.ps.keys()])if(id!==this.id&&now-(this.rx[id]?.t||0)>7000)this.drop(id);if(!this.code||!this.inn)return;const m={n:++this.n,p:this.mine};this.direct(m);this.rl.forEach(r=>r.send(m));
  // obie strony próbują od czasu do czasu, gdyby pierwsza próba przepadła
  for(const id of this.ps.keys())if(id!==this.id&&!this.con.get(id)?.open&&(this.id<id||now-(this.tr[id]??0)>12000))this.dial(id);
  if(this.pu&&!this.anc&&!this.busy&&[...this.ps.keys()].sort()[0]===this.id&&now-(this.la||0)>12000){this.la=now;this.busy=1;this.anchor(this.code,this.tk).finally(()=>{this.busy=0})}}
 bye(){const m={bye:1};this.direct(m);this.rl.forEach(r=>r.send(m))}
 leave(){if(this.code)this.bye();this.tk=null;this.inn=false;this.code='';const c=[...this.con.values()];this.con.clear();setTimeout(()=>c.forEach(x=>{try{x.close()}catch{}}),200);try{this.anc?.destroy()}catch{}this.anc=null;this.rl.forEach(r=>r.join(''));this.tr={};const me=this.ps.get(this.id);this.ps.clear();if(me)this.ps.set(this.id,me)}
 tell(c){try{c.send({n:++this.n,p:this.mine})}catch{}}
 direct(m){for(const c of this.con.values())if(c.open&&(m.bye||(c.dataChannel?.bufferedAmount||0)<24000))try{c.send(m)}catch{}}
 // przekaźnik dostaje szybkie dane tylko wtedy, gdy ktoś nie ma połączenia bezpośredniego
 cast(m){this.direct(m);if(this.relayed){const now=performance.now();if(now-(this.rt||0)>45){this.rt=now;let k=0;for(const r of this.rl)if(r.up&&k++<2)r.send(m)}}}
 state(u){if(this.up===u)return;this.up=u;this.cl.forEach(f=>f(u))}
 fire(joined,updated,left=[]){const c={peers:this.peers(),joined,updated,left};this.pl.forEach(f=>f(c))}
 // --- ten sam interfejs co pokój w Claude
 peers(){return[...this.ps.values()]}connected(){return this.up}
 onPeers(f){this.pl.push(f);f({peers:this.peers(),joined:this.peers(),updated:[],left:[]})}onConnection(f){this.cl.push(f);f(this.up)}
 async presence(p){const m={...this.mine};for(const k in p){if(p[k]===null)delete m[k];else m[k]=p[k]}this.mine=m;this.ps.set(this.id,this.peer(this.id,m));if(this.code)this.cast({n:++this.n,p:m})}
}
