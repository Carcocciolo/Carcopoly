const RULES_TABS={
  base:`<h3>Obiettivo</h3><ul><li>Accumula patrimonio acquistando caselle, riscuotendo affitti e costruendo edifici in <b>Carcopoly</b> (2–6 giocatori).</li><li>Vince l’ultimo giocatore rimasto in gioco oppure chi ha il patrimonio totale più alto quando l’host chiude la partita.</li></ul><h3>Preparazione e turni</h3><ul><li>All’avvio vengono distribuiti denaro e proprietà iniziali in base al numero di giocatori; chi ottiene il lancio più alto inizia.</li><li>Tira i dadi, muovi in senso orario e ricevi <b>500 €</b> passando dalla Partenza.</li><li>Se fai doppio tiro ripeti il turno; tre doppi consecutivi mandano in Dogana.</li></ul>`,
  props:`<h3>Proprietà e aste</h3><ul><li>Su una casella libera puoi comprarla al prezzo indicato oppure metterla all’asta (rilanci di +5, +25 o +100 €).</li><li>Tocca una casella sul tabellone per visualizzare prezzo, ipoteca, affitti e costo di costruzione.</li></ul><h3>Case, alberghi e ipoteche</h3><ul><li>Puoi costruire solo se possiedi l’intero gruppo colore senza ipoteche (max 4 case, poi albergo).</li><li>L’ipoteca vale la metà del prezzo; il riscatto costa l’ipoteca più il 10% arrotondato per eccesso.</li></ul>`,
  jail:`<h3>Dogana</h3><ul><li>Ci finisci con la casella <i>Fermo!</i>, con carte apposite o con tre doppi di fila.</li><li>Puoi uscire pagando <b>125 €</b>, usando un lasciapassare o facendo doppio ai dadi (obbligatorio dopo 3 tentativi).</li></ul><h3>Mazzi Onde e Maree</h3><ul><li>Pesca effetti positivi, multe, spostamenti verso la Partenza o la Dogana e lasciapassare.</li></ul>`,
  trade:`<h3>Scambi</h3><ul><li>Puoi proporre scambi di proprietà e denaro con gli altri giocatori (nessun edificio sul gruppo colore coinvolto).</li><li>Se una proprietà scambiata è ipotecata, l’acquirente paga subito il 10% dell’ipoteca.</li></ul><h3>Bancarotta</h3><ul><li>Se sei in rosso devi vendere edifici, ipotecare o dichiarare bancarotta; le tue caselle vanno all’asta.</li></ul>`
};
let activeRuleTab='base';
function openRules(tab){
  if(tab)activeRuleTab=tab;
  document.querySelectorAll('#rulesModal .tab').forEach(t=>t.classList.toggle('active',t.dataset.tab===activeRuleTab));
  $('rulesContent').innerHTML=RULES_TABS[activeRuleTab]||RULES_TABS.base;
  $('rulesModal').classList.remove('hide');
}
function closeRules(){$('rulesModal').classList.add('hide')}
$('rulesBtn').onclick=()=>openRules();
$('rulesClose').onclick=closeRules;
$('rulesBackdrop').onclick=closeRules;
document.querySelectorAll('#rulesModal .tab').forEach(t=>t.onclick=()=>openRules(t.dataset.tab));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('rulesModal').classList.contains('hide'))closeRules()});

function cell(i){return i<=10?[11,11-i]:i<=20?[21-i,1]:i<=30?[1,i-19]:[i-29,11]}
function render(){
 $('lobby').className='hide';$('game').className='';
 const p=S.players[me];
 $('board').innerHTML=NAMES.map((n,i)=>{
  const [r,c]=cell(i),o=S.own[i],g=group(i),pr=price(i),corner=[0,10,20,30].includes(i);
  const badge=o?.h?(o.h===5?'🏨':'🏠'.repeat(Math.min(o.h,4))):'';
  return `<div class="c${corner?' corner':''}" data-i="${i}" style="grid-area:${r}/${c};border-top-color:${g>=0?GC[g]:'transparent'};${o?`box-shadow:inset 0 0 0 2px ${PC[o.p]}`:''}"><span>${n}</span>${pr?`<span class="c-price">${pr}€</span>`:''}${badge?`<span class="c-badge">${badge}</span>`:''}${o?.m?'<span class="c-mort">ipot.</span>':''}<div class="t">${S.players.filter(q=>!q.out&&q.pos===i).map(q=>`<i style="background:${PC[q.id]}"></i>`).join('')}</div></div>`;
 }).join('')+`<div id="mid"><div class="mid-title">Carcopoly</div><div class="log-list">${S.log.map(x=>`<div class="log-item">${esc(x)}</div>`).join('')}</div></div>`;

 document.querySelectorAll('.c').forEach(e=>e.onclick=()=>{
  const i=+e.dataset.i;
  if(price(i))alert(NAMES[i]+'
Prezzo: '+price(i)+'
Ipoteca: '+half(i)+(group(i)>=0?'
Affitto: '+[1,5,14,35,45,55].map(m=>m*Math.round(price(i)/10)).join(' / ')+'
Casa o albergo: '+hcost(i):PORTS.includes(i)?'
Affitto: 60 / 120 / 240 / 480':'
Affitto: dadi x10, con entrambi x25'));
 });

 const b=(t,a,v='',cls='')=>`<button type="button" class="${cls}" data-a="${a}" data-v="${v}">${t}</button>`;
 let h=`<div class="panel-head"><div>Stanza: <b>${esc(code)}</b></div><div>Tu: <b style="color:${PC[me]}">${esc(p.name)}</b></div></div>`;
 h+=`<div class="players-grid">`+S.players.map(q=>{
  const active=S.on&&S.turn===q.id;
  return `<div class="p-card${active?' active':''}${q.out?' out':''}"><span><i class="p-dot" style="background:${PC[q.id]}"></i><b>${esc(q.name)}</b>${active?' · turno':''}</span><b>${q.out?'fuori':q.money+' €'}</b></div>`;
 }).join('')+`</div>`;

 const A=S.auction,F=S.offer,nm=i=>i===''?'niente':NAMES[i];
 if(S.winner!=null)h+=`<div class="banner"><h2>Vince ${esc(S.players[S.winner].name)}!</h2></div>`;
 else if(!S.on)h+=host?(S.players.length>1?`<div class="actions">`+b('Inizia la partita','start')+`</div>`:'<p>Aspetta gli amici…</p>'):'<p>Aspetta che la partita inizi.</p>';
 else if(!p.out){
  if(A){
   h+=`<div class="banner"><h3>Asta: ${NAMES[A.i]}, offerta ${A.bid}${A.by!=null?' di '+esc(S.players[A.by].name):''}</h3>`+(A.passed.includes(me)?'<p>Hai passato.</p>':'<div class="actions">'+[5,25,100].map(x=>b('+'+x,'bid',x)).join('')+(A.by===me?'':b('Passo','pass','','ghost-btn'))+'</div>')+`</div>`;
  }else if(S.turn===me){
   const actBtns=[];
   if((!S.rolled||S.again)&&p.money>=0&&S.pending==null)actBtns.push(b('Tira i dadi','roll'));
   if(p.jail&&!S.rolled){actBtns.push(b('Paga 125','pay'));if(p.free)actBtns.push(b('Usa lasciapassare','free','','ghost-btn'))}
   if(S.pending!=null){actBtns.push(b(`Compra ${NAMES[S.pending]} (${price(S.pending)})`,'buy'));actBtns.push(b('Metti all’asta','auction','','ghost-btn'))}
   if(S.rolled&&!S.again&&p.money>=0&&S.pending==null)actBtns.push(b('Fine turno','end','','ghost-btn'));
   if(actBtns.length)h+=`<div class="actions">${actBtns.join('')}</div>`;
  }
  if(p.money<0)h+='<div class="banner">Sei in rosso: vendi, ipoteca o dichiara bancarotta.</div>';

  const owned=Object.keys(S.own).filter(k=>S.own[k].p===me);
  if(owned.length){
   h+='<div class="prop-list">';
   for(const k of owned){
    const i=+k,o=S.own[k],g=group(i),col=g>=0?GC[g]:'#6c8a91';
    const btns=[];
    if(canBuild(i,me))btns.push(b((o.h===4?'Albergo ':'Casa ')+hcost(i),'build',i));
    if(o.h&&canSellH(i))btns.push(b('Vendi edificio','sell',i,'ghost-btn'));
    if(o.m)btns.push(b('Riscatta '+redeem(i),'redeem',i));
    else if(!built(g))btns.push(b('Ipoteca +'+half(i),'mort',i,'ghost-btn'));
    h+=`<div class="prop-row" style="border-left-color:${col}"><span><b>${NAMES[i]}</b>${o.h?` (${o.h===5?'🏨':'🏠'+o.h})`:''}${o.m?' · <i>ipot.</i>':''}</span><div class="prop-actions">${btns.join('')}</div></div>`;
   }
   h+='</div>';
  }

  if(F){
   h+=`<div class="banner"><b>Proposta:</b> ${esc(S.players[F.from].name)} dà ${nm(F.give)} e ${F.money} € a ${esc(S.players[F.to].name)} in cambio di ${nm(F.get)}<div class="actions">`+(F.to===me?b('Accetta','yes')+b('Rifiuta','no','','ghost-btn'):F.from===me?b('Annulla','no','','ghost-btn'):'')+`</div></div>`;
  }else if(!A){
   const others=alive().filter(q=>q.id!==me);
   if(others.length){
    if(!others.some(q=>q.id==T.to))T={to:others[0].id,give:'',get:'',money:0};
    const sel=(k,l)=>`<select data-t="${k}">${l.map(([v,t])=>`<option value="${v}" ${T[k]==v?'selected':''}>${t}</option>`).join('')}</select>`;
    const props=id=>[['','niente'],...Object.keys(S.own).filter(k=>S.own[k].p===id&&valid(k,id)).map(k=>[k,NAMES[k]])];
    h+=`<details id="tr" ${T.open?'open':''}><summary>Proponi uno scambio</summary><div class="trade-grid"><label>Con ${sel('to',others.map(q=>[q.id,esc(q.name)]))}</label><label>Do ${sel('give',props(me))}</label><label>Ricevo ${sel('get',props(+T.to))}</label><label>Soldi aggiunti (+/-) <input data-t="money" type="number" value="${+T.money||0}"></label></div>`+b('Invia','offer')+`</details>`;
   }
  }
  if(!A)h+=`<div class="footer-actions">`+b('Bancarotta','quit','','danger-btn')+(host?b('Chiudi e conta il patrimonio','close','','ghost-btn'):'')+`</div>`;
 }
 $('panel').innerHTML=h;
 const d=$('tr');if(d)d.ontoggle=()=>T.open=d.open;
 document.querySelectorAll('[data-t]').forEach(e=>e.onchange=()=>{T[e.dataset.t]=e.value;if(e.dataset.t==='to'){T.get='';render()}});
 document.querySelectorAll('[data-a]').forEach(e=>e.onclick=()=>{const a=e.dataset.a;if(['quit','close'].includes(a)&&!confirm('Sicuro?'))return;act(a,a==='offer'?T:e.dataset.v)});
}
