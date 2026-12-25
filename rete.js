function sync(){checkAuction();for(const id in conns)conns[id].send({s:S,me:+id});try{localStorage.setItem('carcopoly-'+code,JSON.stringify(S))}catch(e){}render()}
function act(a,v){if(host){apply(me,a,v);sync()}else conn.send({a,v})}
function start(isHost){
 const name=$('name').value.trim();code=$('code').value.trim().toLowerCase().replace(/[^a-z0-9]/g,'');
 if(!name||!code)return $('msg').textContent='Scrivi nome e codice (lettere e numeri).';
 $('msg').textContent='Connessione…';host=isHost;
 if(peer)peer.destroy();
 const room='carcopoly-'+code;
 peer=host?new Peer(room):new Peer();
 peer.on('error',e=>$('msg').textContent=e.type==='unavailable-id'?'Codice già in uso: cambialo.':e.type==='peer-unavailable'?'Stanza non trovata. Controlla il codice.':'Errore di connessione: '+e.type);
 peer.on('open',()=>{
  if(host){
   try{S=JSON.parse(localStorage.getItem('carcopoly-'+code))}catch(e){}
   if(!S||S.players[0].name!==name||S.winner!=null)S={players:[],own:{},turn:0,log:[],doubles:0,queue:[]};
   if(!S.players.length)S.players.push(newP(0,name));
   me=0;sync();
  }else{
   conn=peer.connect(room,{reliable:true});
   conn.on('open',()=>conn.send({join:name}));
   conn.on('data',d=>{if(d.err)return $('msg').textContent=d.err;S=d.s;me=d.me;render()});
   conn.on('close',()=>alert('Collegamento perso. Ricarica la pagina e rientra con lo stesso nome.'));
  }
 });
 if(host)peer.on('connection',c=>{
  let id=null;
  c.on('data',d=>{
   if(d.join!=null){
    const n=String(d.join).slice(0,12);let p=S.players.find(q=>q.name===n);
    if(p&&(p.id===0||conns[p.id]?.open))return c.send({err:'Nome già usato.'});
    if(!p){if(S.on||S.players.length>=6)return c.send({err:'Partita già iniziata o piena.'});p=newP(S.players.length,n);S.players.push(p)}
    id=p.id;conns[id]=c;sync();
   }else if(id!==null){apply(id,d.a,d.v);sync()}
  });
 });
}
$('create').onclick=()=>start(true);$('join').onclick=()=>start(false);
