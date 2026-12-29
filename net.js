// Multiplayer bezpośrednio między przeglądarkami (WebRTC przez PeerJS).
// Serwer PeerJS tylko kojarzy graczy; dane meczu lecą wprost między nimi, każdy z każdym.
// Kod pokoju = stałe ID "kotwicy". Kto ją trzyma, podaje nowym graczom listę obecnych.
// Własny serwer: ustaw w index.html  window.TURBO_PEER = {host:'...',port:443,path:'/',secure:true}
const LIB='https://cdn.jsdelivr.net/npm/peerjs@1.5.5/dist/peerjs.min.js',MAX=6;
const load=()=>window.Peer?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src=LIB;s.onload=ok;s.onerror=()=>no(new Error('lib'));document.head.append(s)});
export class P2P{
 constructor(){this.p2p=true;this.ps=new Map();this.con=new Map();this.pl=[];this.cl=[];this.mine={};this.n=0;this.id=null;this.up=false;this.code='';this.rx={};
  setInterval(()=>this.beat(),1000);addEventListener('pagehide',()=>{this.cast({bye:1});this.close()})}
 async open(){await load();if(!window.Peer)throw new Error('lib');await this.main()}
 mk(id){const o={debug:0,...(window.TURBO_PEER||{})};return id?new window.Peer(id,o):new window.Peer(o)}
 main(){return new Promise((ok,no)=>{const p=this.me=this.mk();const t=setTimeout(()=>no(new Error('timeout')),15000);
  p.on('open',id=>{clearTimeout(t);this.id=id;this.ps.set(id,this.peer(id,{}));this.state(true);ok()});
  p.on('connection',c=>this.link(c));p.on('disconnected',()=>{if(this.me===p&&!p.destroyed)setTimeout(()=>{try{p.reconnect()}catch{}},1500)});
  p.on('error',e=>{if(!this.id){clearTimeout(t);no(e)}})})}
 peer(id,presence){return{peer:id,by:null,isMe:id===this.id,sameTab:id===this.id,kind:'viewer',guest:false,presence,updatedAt:Date.now()}}
 // --- pokój
 async enter(code){this.leave();this.code=code;const tk=this.tk={};for(let i=0;i<5&&this.tk===tk;i++){const r=await this.anchor(code,tk);if(this.tk!==tk){return'cancel'}if(r!=='retry')return r;await new Promise(r=>setTimeout(r,900))}return'fail'}
 anchor(code,tk){return new Promise(res=>{const id='turbogala-v2-'+code,a=this.mk(id);let done=false;const fin=r=>{if(!done){done=true;clearTimeout(to);res(r)}};const to=setTimeout(()=>{a.destroy();fin('retry')},9000);
  a.on('open',()=>{if(this.tk!==tk){a.destroy();return fin('cancel')}this.anc=a;fin('host')});
  a.on('connection',c=>c.on('open',()=>{const ids=[...this.ps.keys()];const full=ids.length>=MAX&&!ids.includes(c.peer);c.send(full?{full:1}:{ids});setTimeout(()=>c.close(),1500)}));
  a.on('disconnected',()=>{if(this.anc===a&&!a.destroyed)setTimeout(()=>{try{a.reconnect()}catch{}},1500)});
  a.on('error',e=>{if(e.type!=='unavailable-id'){if(this.anc===a&&/network|server|socket/.test(e.type||''))return;a.destroy();if(this.anc===a)this.anc=null;return fin('retry')}
   a.destroy();const c=this.me.connect(id,{reliable:true,serialization:'json'});if(!c)return fin('retry');c.on('data',d=>{c.close();if(this.tk!==tk)return fin('cancel');if(d?.full)return fin('full');if(Array.isArray(d?.ids)){d.ids.slice(0,MAX).forEach(x=>{if(typeof x==='string'&&x!==this.id&&!this.con.has(x))this.link(this.me.connect(x,{serialization:'json',reliable:false}))});fin('join')}});c.on('error',()=>fin('retry'))})})}
 link(c){if(!c)return;const id=c.peer;if(this.con.size>=MAX+2){c.close();return}
  c.on('open',()=>{this.con.set(id,c);this.tell(c)});
  c.on('data',d=>this.data(id,c,d));c.on('close',()=>{if(this.con.get(id)===c)this.drop(id)});c.on('error',()=>{if(this.con.get(id)===c)this.drop(id)})}
 data(id,c,d){if(!d||typeof d!=='object')return;if(d.bye)return this.drop(id);if(!Number.isFinite(d.n)||!d.p||typeof d.p!=='object'||d.p.rc!==this.code)return;if(!this.con.get(id)?.open)this.con.set(id,c);
  // numer i czas liczone na gracza, nie na kanał: przy podwójnym połączeniu oba są dobre
  const q0=this.rx[id]=this.rx[id]||{n:-1};if(q0.n>=d.n)return;q0.n=d.n;q0.t=performance.now();
  // samonaprawa siatki: znajomy zna kogoś, kogo ja nie widzę
  if(Array.isArray(d.ids))for(const x of d.ids.slice(0,MAX))if(typeof x==='string'&&x!==this.id&&!this.con.has(x)&&this.id<x&&performance.now()-((this.tr=this.tr||{})[x]||-1e9)>6000){this.tr[x]=performance.now();this.link(this.me.connect(x,{serialization:'json',reliable:false}))}const was=this.ps.has(id),q=this.peer(id,d.p);this.ps.set(id,q);this.fire(was?[]:[q],was?[q]:[])}
 drop(id){const c=this.con.get(id);this.con.delete(id);if(this.rx[id])this.rx[id].t=0;try{c?.close()}catch{}const q=this.ps.get(id);if(q){this.ps.delete(id);this.fire([],[],[q])}}
 beat(){const now=performance.now();for(const id of[...this.con.keys()])if(this.rx[id]?.t&&now-this.rx[id].t>9000)this.drop(id);if(!this.code)return;this.cast({n:++this.n,p:this.mine,ids:[...this.con.keys()].slice(0,MAX)});
  // kotwica zniknęła razem z graczem: przejmuje ją obecny o najniższym ID
  if(!this.anc&&this.tk&&!this.busy&&this.inn&&[...this.ps.keys()].sort()[0]===this.id&&now-(this.la||0)>5000){this.la=now;this.busy=1;const tk=this.tk,id='turbogala-v2-'+this.code;const a=this.mk(id);const off=()=>{this.busy=0};a.on('open',()=>{off();if(this.tk!==tk)return a.destroy();this.anc=a});a.on('connection',c=>c.on('open',()=>{const ids=[...this.ps.keys()];c.send(ids.length>=MAX&&!ids.includes(c.peer)?{full:1}:{ids});setTimeout(()=>c.close(),1500)}));a.on('error',e=>{off();if(this.anc===a)return;a.destroy();
    // kod trzyma ktoś inny: dopytaj go o listę, żeby połączyć rozdzielone pokoje
    if(e.type==='unavailable-id'&&this.tk===tk){const c=this.me.connect(id,{reliable:true,serialization:'json'});c?.on('data',d=>{c.close();if(this.tk===tk&&Array.isArray(d?.ids))d.ids.slice(0,MAX).forEach(x=>{if(typeof x==='string'&&x!==this.id&&!this.con.has(x))this.link(this.me.connect(x,{serialization:'json',reliable:false}))})})}})}}
 leave(){this.cast({bye:1});this.tk=null;this.inn=false;this.code='';const c=[...this.con.values()];this.con.clear();setTimeout(()=>c.forEach(x=>{try{x.close()}catch{}}),200);this.anc?.destroy();this.anc=null;const me=this.ps.get(this.id);this.ps.clear();if(me)this.ps.set(this.id,me)}
 close(){try{this.anc?.destroy();this.me?.destroy()}catch{}}
 tell(c){try{c.send({n:++this.n,p:this.mine})}catch{}}
 cast(m){this.ls=performance.now();for(const c of this.con.values())if(c.open&&(m.bye||(c.dataChannel?.bufferedAmount||0)<24000))try{c.send(m)}catch{}}
 state(u){this.up=u;this.cl.forEach(f=>f(u))}
 fire(joined,updated,left=[]){const c={peers:this.peers(),joined,updated,left};this.pl.forEach(f=>f(c))}
 // --- ten sam interfejs co pokój w Claude
 peers(){return[...this.ps.values()]}connected(){return this.up}
 onPeers(f){this.pl.push(f);f({peers:this.peers(),joined:this.peers(),updated:[],left:[]})}onConnection(f){this.cl.push(f);f(this.up)}
 async presence(p){const m={...this.mine};for(const k in p){if(p[k]===null)delete m[k];else m[k]=p[k]}this.mine=m;if(this.id)this.ps.set(this.id,this.peer(this.id,m));if(this.code)this.cast({n:++this.n,p:m})}
}
