function cell(i){return i<=10?[11,11-i]:i<=20?[21-i,1]:i<=30?[1,i-19]:[i-29,11]}
function render(){
 $('lobby').className='hide';$('game').className='';
 const p=S.players[me];
 $('board').innerHTML=NAMES.map((n,i)=>{const [r,c]=cell(i),o=S.own[i],g=group(i);
  return `<div class="c" data-i="${i}" style="grid-area:${r}/${c};border-top-color:${g>=0?GC[g]:'transparent'};${o?`box-shadow:inset 0 0 0 2px ${PC[o.p]}`:''}">${n}${o?.h?'<br>'+(o.h===5?'🏨':'🏠'+o.h):''}${o?.m?'<br>ipot.':''}<div class="t">${S.players.filter(q=>!q.out&&q.pos===i).map(q=>`<i style="background:${PC[q.id]}"></i>`).join('')}</div></div>`}).join('')+`<div id="mid">${S.log.map(esc).join('<br>')}</div>`;
 document.querySelectorAll('.c').forEach(e=>e.onclick=()=>{const i=+e.dataset.i;if(price(i))alert(NAMES[i]+'\nPrezzo: '+price(i)+'\nIpoteca: '+half(i)+(group(i)>=0?'\nAffitto: '+[1,5,14,35,45,55].map(m=>m*Math.round(price(i)/10)).join(' / ')+'\nCasa o albergo: '+hcost(i):PORTS.includes(i)?'\nAffitto: 60 / 120 / 240 / 480':'\nAffitto: dadi x10, con entrambi x25'))});
 const b=(t,a,v='')=>`<button data-a="${a}" data-v="${v}">${t}</button>`;
 let h=`<p>Stanza: <b>${esc(code)}</b></p>`+S.players.map(q=>`<div style="color:${PC[q.id]}">● <b>${esc(q.name)}</b> ${q.out?'fuori':q.money+' €'}${S.on&&S.turn===q.id?' (di turno)':''}</div>`).join('');
 const A=S.auction,F=S.offer,nm=i=>i===''?'niente':NAMES[i];
 if(S.winner!=null)h+=`<h2>Vince ${esc(S.players[S.winner].name)}!</h2>`;
 else if(!S.on)h+=host?(S.players.length>1?b('Inizia la partita','start'):'<p>Aspetta gli amici…</p>'):'<p>Aspetta che la partita inizi.</p>';
 else if(!p.out){
  if(A)h+=`<h3>Asta: ${NAMES[A.i]}, offerta ${A.bid}${A.by!=null?' di '+esc(S.players[A.by].name):''}</h3>`+(A.passed.includes(me)?'<p>Hai passato.</p>':[5,25,100].map(x=>b('+'+x,'bid',x)).join('')+(A.by===me?'':b('Passo','pass')));
  else if(S.turn===me){
   if((!S.rolled||S.again)&&p.money>=0&&S.pending==null)h+=b('Tira i dadi','roll');
   if(p.jail&&!S.rolled)h+=b('Paga 125','pay')+(p.free?b('Usa lasciapassare','free'):'');
   if(S.pending!=null)h+=b(`Compra ${NAMES[S.pending]} (${price(S.pending)})`,'buy')+b('Metti all’asta','auction');
   if(S.rolled&&!S.again&&p.money>=0&&S.pending==null)h+=b('Fine turno','end');
  }
  if(p.money<0)h+='<p>Sei in rosso: vendi, ipoteca o dichiara bancarotta.</p>';
  for(const k in S.own)if(S.own[k].p===me){const i=+k,o=S.own[k],g=group(i);
   h+=`<div>${NAMES[i]} ${canBuild(i,me)?b((o.h===4?'Albergo ':'Casa ')+hcost(i),'build',i):''}${o.h&&canSellH(i)?b('Vendi edificio','sell',i):''}${o.m?b('Riscatta '+redeem(i),'redeem',i):built(g)?'':b('Ipoteca +'+half(i),'mort',i)}</div>`}
  if(F)h+=`<p><b>Proposta:</b> ${esc(S.players[F.from].name)} dà ${nm(F.give)} e ${F.money} € a ${esc(S.players[F.to].name)} in cambio di ${nm(F.get)}</p>`+(F.to===me?b('Accetta','yes')+b('Rifiuta','no'):F.from===me?b('Annulla','no'):'');
  else if(!A){const others=alive().filter(q=>q.id!==me);if(!others.some(q=>q.id==T.to))T={to:others[0].id,give:'',get:'',money:0};
   const sel=(k,l)=>`<select data-t="${k}">${l.map(([v,t])=>`<option value="${v}" ${T[k]==v?'selected':''}>${t}</option>`).join('')}</select>`;
   const props=id=>[['','niente'],...Object.keys(S.own).filter(k=>S.own[k].p===id&&valid(k,id)).map(k=>[k,NAMES[k]])];
   h+=`<details id="tr" ${T.open?'open':''}><summary>Proponi uno scambio</summary>Con ${sel('to',others.map(q=>[q.id,esc(q.name)]))}<br>Do ${sel('give',props(me))}<br>Ricevo ${sel('get',props(+T.to))}<br>Soldi che aggiungo (negativo se li chiedi) <input data-t="money" type="number" value="${+T.money||0}" size="6">${b('Invia','offer')}</details>`}
  if(!A)h+=b('Bancarotta','quit')+(host?b('Chiudi e conta il patrimonio','close'):'');
 }
 $('panel').innerHTML=h;
 const d=$('tr');if(d)d.ontoggle=()=>T.open=d.open;
 document.querySelectorAll('[data-t]').forEach(e=>e.onchange=()=>{T[e.dataset.t]=e.value;if(e.dataset.t==='to'){T.get='';render()}});
 document.querySelectorAll('[data-a]').forEach(e=>e.onclick=()=>{const a=e.dataset.a;if(['quit','close'].includes(a)&&!confirm('Sicuro?'))return;act(a,a==='offer'?T:e.dataset.v)});
}
