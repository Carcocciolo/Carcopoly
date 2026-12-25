const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const PC=['#e6194b','#3cb44b','#4363d8','#f58231','#911eb4','#111111'];
const GC=['#8d5524','#4db6e8','#d6408f','#ef6c00','#c62828','#fdd835','#2e7d32','#283593'];
const NAMES='Partenza,Burano,Onde,Chioggia,Porto di Ancona,Procida,Tassa di molo,Camogli,Onde,Sperlonga,Dogana,Tropea,Otranto,Vieste,Porto di Bari,Matera,Orvieto,Faro,Maree,Assisi,Belvedere,Lucca,Onde,Siena,Porto di Genova,Urbino,Ferrara,Acquedotto,Maree,Ravello,Fermo!,Amalfi,Positano,Bollo nautico,Porto di Napoli,Taormina,Cortina,Capri,Maree,Portofino'.split(',');
const GROUPS=[[1,3],[5,7,9],[11,12,13],[15,16,19],[21,23,25],[26,29,31],[32,35,36],[37,39]];
const PORTS=[4,14,24,34],UT=[17,27];
const group=i=>GROUPS.findIndex(g=>g.includes(i));
const price=i=>PORTS.includes(i)?500:UT.includes(i)?350:group(i)>=0?100+i*15:0;
const hcost=i=>100+group(i)*50, half=i=>Math.floor(price(i)/2), redeem=i=>Math.ceil(half(i)*11/10);
const DECK={Onde:[['Pesca fortunata',250],['Multa di ormeggio',-150],['Vinci la regata',375],['Riparazioni alla barca',-250],['Rotta verso la Partenza','go'],['Controllo in Dogana','jail'],['Lasciapassare: esci gratis dalla Dogana','free']],
Maree:[['Rimborso dal porto',125],['Festa del paese',-125],['Eredità del nonno marinaio',300],['Mare mosso: indietro di 3','back'],['Contrabbando: vai in Dogana','jail'],['Lasciapassare: esci gratis dalla Dogana','free']]};
let peer,S,me,host=false,conn,conns={},code,T={};
const die=()=>1+Math.floor(Math.random()*6);
const log=t=>{S.log.unshift(t);S.log.length=Math.min(S.log.length,8)};
const cur=()=>S.players[S.turn], alive=()=>S.players.filter(p=>!p.out);
const newP=(id,name)=>({id,name,money:0,pos:0,jail:0,free:0});
const built=g=>g>=0&&GROUPS[g].some(x=>S.own[x]?.h);
const full=(i,id)=>group(i)>=0&&GROUPS[group(i)].every(x=>S.own[x]?.p===id);
const left=k=>{let n=0;for(const o of Object.values(S.own))n+=k==='h'?(o.h<5?o.h:0):(o.h===5);return(k==='h'?32:12)-n};
const canBuild=(i,id)=>{const o=S.own[i];return o?.p===id&&full(i,id)&&o.h<5&&!GROUPS[group(i)].some(x=>S.own[x].m||S.own[x].h<o.h)&&S.players[id].money>=hcost(i)&&left(o.h===4?'a':'h')>0};
const canSellH=i=>{const o=S.own[i];return o.h>0&&!GROUPS[group(i)].some(x=>S.own[x].h>o.h)&&(o.h<5||left('h')>=4)};
function rent(i,n){
 const o=S.own[i],count=l=>l.filter(x=>S.own[x]?.p===o.p).length;
 if(o.m)return 0;
 if(PORTS.includes(i))return 60*2**(count(PORTS)-1);
 if(UT.includes(i))return n*(count(UT)===2?25:10);
 const b=Math.round(price(i)/10);return o.h?b*[0,5,14,35,45,55][o.h]:b*(full(i,o.p)?2:1);
}
function jail(p){p.pos=10;p.jail=1;S.again=false;log(p.name+' è fermo in Dogana')}
function move(p,n){if(p.pos+n>=40){p.money+=500;log(p.name+' passa dalla Partenza: +500')}p.pos=(p.pos+n)%40;land(p,n)}
function land(p,n){
 const i=p.pos,nm=NAMES[i];log(p.name+' arriva a '+nm);
 if(i===30)return jail(p);
 if(i===6){p.money-=250;return}if(i===33){p.money-=500;return}
 if(DECK[nm]){
  const d=DECK[nm],[t,v]=d[Math.floor(Math.random()*d.length)];log('🌊 '+t+(typeof v==='number'?' ('+v+')':''));
  if(v==='go'){p.pos=0;p.money+=500}else if(v==='jail')jail(p);else if(v==='free')p.free++;
  else if(v==='back'){p.pos=(i+37)%40;land(p,n)}else p.money+=v;return}
 if(price(i)){const o=S.own[i];
  if(!o)S.pending=i;
  else if(o.p!==p.id){const r=rent(i,n);p.money-=r;S.players[o.p].money+=r;log(p.name+' paga '+r+' a '+S.players[o.p].name)}}
}
function auction(i){S.auction={i,bid:0,by:null,passed:[]};log('Asta: '+NAMES[i])}
function checkAuction(){
 const A=S.auction;if(!A)return;
 if(alive().some(p=>p.id!==A.by&&!A.passed.includes(p.id)))return;
 if(A.by!=null){S.players[A.by].money-=A.bid;S.own[A.i]={p:A.by,h:0};log(S.players[A.by].name+' vince l’asta a '+A.bid)}
 S.auction=null;if(S.queue.length)auction(S.queue.shift());
}
function nextTurn(){S.pending=null;S.rolled=S.again=false;S.doubles=0;do S.turn=(S.turn+1)%S.players.length;while(cur().out)}
function begin(){
 const n=S.players.length,deck=[...GROUPS.flat(),...PORTS,...UT].sort(()=>Math.random()-.5);
 for(const p of S.players){p.money=1250*(9-n);for(const i of deck.splice(0,9-n)){S.own[i]={p:p.id,h:0};p.money-=price(i)}}
 const rolls=S.players.map(()=>die()+die());S.turn=rolls.indexOf(Math.max(...rolls));
 S.on=true;log('Si parte! Inizia '+cur().name);
}
const valid=(i,id)=>i===''||(S.own[i]?.p===id&&!built(group(+i)));
function apply(id,a,v){
 const p=S.players[id];
 if(a==='start'){if(id===0&&!S.on&&S.players.length>1)begin();return}
 if(!S.on||S.winner!=null||p.out)return;
 const o=S.own[v],A=S.auction,F=S.offer,mine=S.turn===id;
 if(a==='close'&&id===0){
  const worth=q=>Object.entries(S.own).reduce((s,[i,o])=>o.p!==q.id?s:s+(o.m?half(+i):price(+i))+(group(+i)>=0?o.h*hcost(+i)/2:0),q.money);
  S.winner=alive().sort((x,y)=>worth(y)-worth(x))[0].id}
 else if(a==='bid'&&A){const b=A.bid+(+v);if([5,25,100].includes(+v)&&b<=p.money&&!A.passed.includes(id)){A.bid=b;A.by=id;log(p.name+' offre '+b)}}
 else if(a==='pass'&&A&&A.by!==id&&!A.passed.includes(id))A.passed.push(id);
 else if(a==='build'&&canBuild(+v,id)){o.h++;p.money-=hcost(+v)}
 else if(a==='sell'&&o?.p===id&&o.h&&canSellH(+v)){o.h--;p.money+=Math.floor(hcost(+v)/2)}
 else if(a==='mort'&&o?.p===id&&!o.m&&!built(group(+v))){o.m=1;p.money+=half(+v)}
 else if(a==='redeem'&&o?.p===id&&o.m&&p.money>=redeem(+v)){o.m=0;p.money-=redeem(+v)}
 else if(a==='offer'&&!F&&!A){const q=S.players[v.to],m=Math.trunc(+v.money)||0;
  if(q&&q!==p&&!q.out&&valid(v.give,id)&&valid(v.get,q.id)&&m<=Math.max(0,p.money)&&-m<=Math.max(0,q.money))S.offer={from:id,to:q.id,give:v.give,get:v.get,money:m}}
 else if(a==='no'&&F&&(id===F.to||id===F.from))S.offer=null;
 else if(a==='yes'&&F&&id===F.to){const q=S.players[F.from];
  if(!q.out&&valid(F.give,q.id)&&valid(F.get,id)&&F.money<=Math.max(0,q.money)&&-F.money<=Math.max(0,p.money)){
   q.money-=F.money;p.money+=F.money;
   for(const [i,to] of [[F.give,p],[F.get,q]])if(i!==''){S.own[i].p=to.id;if(S.own[i].m)to.money-=Math.ceil(half(+i)/10)}
   log('Scambio concluso tra '+q.name+' e '+p.name)}
  S.offer=null}
 else if(a==='quit'&&!A){
  p.out=true;S.offer=null;const list=Object.keys(S.own).filter(k=>S.own[k].p===id).map(Number);list.forEach(i=>delete S.own[i]);log(p.name+' è in bancarotta');
  if(alive().length===1)S.winner=alive()[0].id;else{if(mine)nextTurn();S.queue=list;if(S.queue.length)auction(S.queue.shift())}}
 else if(!mine||A)return;
 else if(a==='roll'&&(!S.rolled||S.again)&&p.money>=0&&S.pending==null){
  const x=die(),y=die(),d=x===y;S.rolled=true;S.again=false;log(p.name+' tira '+x+' e '+y);
  if(p.jail){if(d)p.jail=0;else if(++p.jail>3){p.money-=125;p.jail=0}else return;move(p,x+y)}
  else{if(d&&++S.doubles===3)return jail(p);S.again=d;move(p,x+y)}}
 else if(a==='pay'&&p.jail&&!S.rolled&&p.money>=125){p.money-=125;p.jail=0}
 else if(a==='free'&&p.jail&&!S.rolled&&p.free){p.free--;p.jail=0}
 else if(a==='buy'&&S.pending!=null&&p.money>=price(S.pending)){const i=S.pending;p.money-=price(i);S.own[i]={p:id,h:0};S.pending=null;log(p.name+' compra '+NAMES[i])}
 else if(a==='auction'&&S.pending!=null){auction(S.pending);S.pending=null}
 else if(a==='end'&&S.rolled&&!S.again&&p.money>=0&&S.pending==null)nextTurn();
}
