import {start} from './fb.js';
const $=i=>document.getElementById(i),say=t=>{$('msg').textContent=t||''},mem={get:k=>{try{return localStorage.getItem(k)}catch{return null}},set:(k,v)=>{try{v===null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch{}}};
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const okNames=n=>Array.isArray(n)&&n.length===4&&n.every(x=>typeof x==='string'&&/^\p{L}{2,20}$/u.test(x));
let run=false;
if(typeof firebaseConfig==='undefined'||!firebaseConfig.apiKey){$('box').innerHTML='<p>Manca il collegamento a Firebase: completa il file config.js come indicato nella guida.</p>'}
else{const F=start(firebaseConfig,window.EMU);
 F.onUser(u=>{if(run)return;u?enter(u):login()});
 function login(){say();$('box').innerHTML='<form id="f"><label>E-mail<input id="mail" type="email" autocomplete="username" required></label><label>Password<input id="pw" type="password" autocomplete="current-password" required></label><button>Entra</button></form>';
  $('f').onsubmit=async e=>{e.preventDefault();say('Accesso in corso…');try{await F.login($('mail').value.trim(),$('pw').value);say()}catch(x){say(/network/.test(x.code)?'Non c\'è connessione.':/too-many/.test(x.code)?'Troppi tentativi: riprova tra qualche minuto.':/invalid|wrong|user-not/.test(x.code)?'E-mail o password non corrette.':'Accesso non riuscito ('+x.code+').')}}}
 async function enter(u){say();$('box').innerHTML='<p>Carico i dati…</p>';let fam;
  try{fam=await F.read('config/family')}catch(x){const p=x.code==='permission-denied';$('box').innerHTML=(p?'<p>Le regole di Firestore non riconoscono questo accesso. L\'UID da scrivere nelle regole è:</p><p style="overflow-wrap:anywhere"><b>'+esc(u.uid)+'</b></p>':'<p>Non riesco a leggere i dati. Controlla la connessione.</p>')+'<button id="re">Riprova</button><button id="out" class="sec">Esci</button>';$('re').onclick=()=>enter(u);$('out').onclick=()=>F.logout();return}
  if(!fam)return load(u);
  if(!okNames(fam.names)){say('I dati della famiglia non sono leggibili.');return}
  const me=mem.get('me');fam.names.includes(me)?open(fam.names,me):who(fam.names)}
 function load(u){$('box').innerHTML='<p>L\'archivio è vuoto. Scegli il file dati-famiglia.json per caricare i dati iniziali.</p><label>File dei dati<input id="file" type="file" accept=".json,application/json"></label>';
  $('file').onchange=async()=>{try{say('Carico…');const j=JSON.parse(await $('file').files[0].text()),k=Object.keys(j.docs||{});if(!okNames(j.names)||!k.length||!k.every(p=>/^(goals|challenges|entries|ascents|nations|regions|townbase|towns)\/[\w-]+$/.test(p)))throw Error('formato');await F.load({...j.docs,'config/family':{names:j.names}});enter(u)}catch(x){say(x.message==='formato'||x instanceof SyntaxError?'Questo non è il file giusto.':'Caricamento non riuscito: '+(x.code||'errore')+'.')}}}
 function who(names){$('box').innerHTML='<p>Di chi è questo telefono?</p>'+names.map(n=>`<button data-n="${esc(n)}">${esc(n)}</button>`).join('');$('box').onclick=e=>{const n=e.target.dataset?.n;if(n){mem.set('me',n);open(names,n)}}}
 async function open(names,me){if(run)return;run=true;let a;try{a=await(await fetch('app.json')).json()}catch{run=false;say('Non riesco ad aprire l\'app: controlla la connessione.');return}
  const put=s=>s.replace(/@@(\d)(l?)@@/g,(_,i,l)=>l?names[i].toLowerCase():names[i]);
  window.ME=me;window.claude={use:async()=>F.db};
  $('gatecss').remove();const st=document.createElement('style');st.textContent=a.css;document.head.append(st);
  document.body.innerHTML=put(a.html);const s=document.createElement('script');s.textContent=put(a.js);document.body.append(s);
  document.getElementById('chi').textContent=me;
  document.getElementById('cambia').onclick=()=>{mem.set('me',null);location.hash='';location.reload()};
  document.getElementById('esci').onclick=async()=>{mem.set('me',null);await F.logout();location.hash='';location.reload()}}
}
