const $=i=>document.getElementById(i),cv=$('cv'),g=cv.getContext('2d'),esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* ---- four players: kept in this browser and, when available, with the app itself so they follow her to other devices ---- */
const KEY='shoulder-check-saves',ROLES={cb:'Center back',dm:'Defensive mid (6)'};
let saves={slots:[null,null,null,null],active:null},slot=null,db=null,synced=false,syncNote='';
const clean=d=>d&&typeof d==='object'?{name:String(d.name||'Player').slice(0,16),field:d.field===11?11:9,role:d.role==='dm'?'dm':'cb',our:d.our&&typeof d.our==='object'?{...d.our}:{},guide:d.guide!==false,view:d.view==='full'?'full':'zoom',prog:Object.fromEntries(Object.entries(d.prog||{}).filter(([k,v])=>/^\w{3,30}$/.test(k)&&Number.isFinite(v)).map(([k,v])=>[k,clamp(v,0,6)])),done:+d.done||0,best:+d.best||0,epoch:+d.epoch||0,updated:+d.updated||0,deleted:!!d.deleted}:null;
try{const j=JSON.parse(localStorage.getItem(KEY)||'null');if(j&&Array.isArray(j.slots))saves={slots:[0,1,2,3].map(i=>clean(j.slots[i])),active:j.active??null};
  else{const o=JSON.parse(localStorage.getItem('shoulder-check')||'null');if(o&&o.v2&&Object.keys(o.v2).length)saves.slots[0]=clean({name:'Player 1',guide:o.guide,prog:Object.fromEntries(Object.entries(o.v2).map(([k,v])=>['9cb'+k,v])),epoch:1,updated:Date.now()})}}catch(e){}
const live=i=>saves.slots[i]&&!saves.slots[i].deleted?saves.slots[i]:null,me_=()=>live(slot);
const keepLocal=()=>{try{localStorage.setItem(KEY,JSON.stringify(saves))}catch(e){syncNote='This browser is not letting the app save.'}};
const pend={},busy={};
async function push(i){if(!db||!synced)return;if(busy[i]){pend[i]=1;return}busy[i]=1;try{await db.doc('players/p'+(i+1)).set(clone(saves.slots[i]));syncNote=''}catch(e){syncNote='Saved on this device only right now.'}busy[i]=0;if(pend[i]){pend[i]=0;push(i)}}
const clone=o=>JSON.parse(JSON.stringify(o)),timers={};
function save(i=slot){const s=saves.slots[i];if(!s)return;s.updated=Date.now();keepLocal();clearTimeout(timers[i]);timers[i]=setTimeout(()=>push(i),700)}
/* same player changed in two places: a reset wins, otherwise keep the best of both */
function merge(a,b){if(!a)return b;if(!b)return a;if(a.epoch!==b.epoch)return a.epoch>b.epoch?a:b;const n=a.updated>=b.updated?a:b,o=n===a?b:a,prog={...n.prog};if(!synced)for(const k in o.prog)prog[k]=Math.max(prog[k]||0,o.prog[k]);return{...n,prog,done:Math.max(a.done,b.done),best:Math.max(a.best,b.best)}}
async function connect(){try{db=window.claude&&claude.use?await claude.use('db'):null}catch(e){db=null}if(!db)return;
  db.collection('players').onSnapshot(q=>{if(q.metadata.fromCache)return;const got=[null,null,null,null];for(const d of q.docs){const m=/^p([1-4])$/.exec(d.id);if(m)got[m[1]-1]=clean(d.data())}
    const up=[];for(let i=0;i<4;i++){const was=JSON.stringify(saves.slots[i]),m=merge(saves.slots[i],got[i]);saves.slots[i]=m;if(!synced&&m&&JSON.stringify(m)!==JSON.stringify(got[i]))up.push(i)}
    const first=!synced;synced=true;keepLocal();if(first)up.forEach(push);if(slot!=null&&!live(slot)){start()}else if(['start','home','side'].includes(V.mode))panel()},()=>{db=null;synced=false;syncNote='Saved on this device only right now.';if(V.mode==='start')panel()})}

const cfg=()=>{const p=me_();return p.field+p.role},ourShape=()=>{const p=me_(),l=OURS[p.field];return l.includes(p.our[cfg()])?p.our[cfg()]:l[0]},pk=k=>cfg()+k;
const guide=()=>false,starN=v=>Math.min(3,Math.floor((v||0)/2)),stars=k=>starN(me_().prog[pk(k)]),allStars=p=>Object.entries(p.prog).filter(([k])=>k.startsWith(p.field+p.role)).reduce((a,[,v])=>a+starN(v),0);
let V={mode:'start',P:null};const SIDE={def:'Defense',off:'Offense'},banks={};
async function loadBank(c){if(!banks[c]){const r=await fetch('data/bank-'+c+'.json');if(!r.ok)throw 0;banks[c]=await r.json()}return banks[c]}

/* ---- start screen and players ---- */
function start(){slot=null;V={mode:'start'};panel()}
function edit(i){V={mode:'edit',i,ask:null};panel()}
function setup(i,fresh){const p=live(i);V={mode:'setup',i,fresh,d:p?{name:p.name,field:p.field,role:p.role}:{name:'',field:9,role:'cb'}};panel();const n=$('nm');if(n&&fresh)n.focus()}
async function enterGame(i){const p=live(i);if(!p)return start();slot=i;saves.active=i;keepLocal();useGame(p.field,p.role);used.length=0;makePosition.last=null;V={mode:'load'};panel();try{BANK=await loadBank(cfg());if(slot===i)home()}catch(e){V={mode:'load',err:1};panel()}}
function commit(){const d=V.d,i=V.i,nm_=($('nm')?.value||d.name||'').trim().slice(0,16)||'Player '+(i+1),now=Date.now(),old=live(i);saves.slots[i]=old?{...old,name:nm_,field:d.field,role:d.role}:clean({name:nm_,field:d.field,role:d.role,guide:false,epoch:now});save(i);enterGame(i)}
function resetPlayer(i){const p=saves.slots[i];Object.assign(p,{prog:{},done:0,best:0,epoch:Date.now()});save(i);V={mode:'edit',i,msg:'Progress cleared. Name and settings are kept.'};panel()}
function removePlayer(i){saves.slots[i]=clean({name:'',deleted:true,epoch:Date.now()});save(i);if(saves.active===i)saves.active=null;start()}

/* ---- flow ---- */
function home(){V={mode:'home',our:1};demo('def','wings');panel()}
function side(s){V={mode:'side',side:s};demo(s,s==='def'?'wings':'press');panel()}
function demo(s,st){let S=null;for(let i=0;i<400&&!S;i++)S=s==='def'?makeD(st,ourShape()):makeO(st,ourShape(),false);V.S=S;V.P=cp(S.P);V.ball=feet(S.P,S.c);frame_(1)}
const needs=(s,idea)=>{const n={};for(const e of BANK)if(e.s[0]===s[0]&&e.t===idea){const k=e.s.slice(1);n[k]=(n[k]||0)+1}return Object.keys(n).sort((a,b)=>n[b]-n[a]).slice(0,3)};
function intro(s,sel){V={mode:'intro',side:s,sel};demo(s,sel.style||needs(s,sel.idea)[0]);panel()}
/* a lesson is a short set of different positions from one section, then a summary */
const LESSON=8,sections=s=>[{},...Object.keys(IDEAS[s]).filter(k=>BANK.filter(e=>e.s[0]===s[0]&&e.t===k).length>5).map(idea=>({idea})),...Object.keys(STYLES[s]).map(style=>({style}))];
const secName=(s,x)=>x.style?STYLES[s][x.style].n:x.idea?IDEAS[s][x.idea][0]:'Mixed practice',sameSec=(a,b)=>a.idea===b.idea&&a.style===b.style;
function begin(s,sel){const n=BANK.filter(e=>e.s[0]===s[0]&&(!sel.style||e.s.slice(1)===sel.style)&&(!sel.idea||e.t===sel.idea)).length;
  V={mode:'think',side:s,sel,n:0,log:[],S:V.S,P:V.P,ball:V.ball,les:{n:clamp(n,1,LESSON),seen:[],best:0,moves:0,clean:0}};nextPos()}
function nextLesson(){const s=V.side,l=sections(s),k=l.findIndex(x=>sameSec(x,V.sel)),x=l[(k+1)%l.length];if(x.idea||x.style)intro(s,x);else begin(s,x)}
function nextPos(){const L=V.les;if(L&&V.n>=L.n){V.mode='done';V.hot=null;chip('');return panel()}const M=makePosition(V.side,{...V.sel,our:ourShape(),avoid:L?L.seen:[]});if(!M){V.sel={};return nextPos()}if(L){L.seen.push(M.i);L.first=1}V.n++;V.tries=0;V.depth=1;V.line=[];enter(M.S,M.A,1)}
function enter(S,A,fresh){const from=V.P&&!fresh?V.P:null;A.opts=[...A.opts].sort((a,b)=>a.pt[0]-b.pt[0]);A.opts.forEach((o,i)=>o.l='ABCDE'[i]);Object.assign(V,{mode:'think',S,A,P:cp(S.P),ball:feet(S.P,S.c),c:S.c,res:null,segs:null,pick:null,my:null,hot:null});frame_(fresh);chip('');panel()}
const feet=(P,c)=>[P[c][0]+.2,P[c][1]+(isO(c)?-1.1:1.1)];
/* quiz: a tap only selects; Submit plays it */
function select(o){if(V.mode!=='think'||!o)return;V.my=o;panel()}
function submit(){if(V.mode==='think'&&V.my)choose(V.my)}
function choose(o){
  if(V.mode!=='think')return;const S=V.S,A=V.A,r=V.side==='def'?replyD(S,o,V.depth):replyO(S,A,o,V.depth);
  V.pick=o;V.my=o;V.hot=null;V.before={S,A};V.r=r;V.log.push([o.name,o.g]);V.mode='play';V.trail=V.side==='def'||!A.ball?[S.P.me,o.pt]:null;
  V.segs=r.seg.map(s=>({...s}));V.si=0;V.st=0;V.fp=cp(V.P);V.fb=[...V.ball];panel()}
function segEnd(s,k){return Array.isArray(s.b)?s.b:feet(s.P,s.b)}
function tick(dt){
  if(V.mode!=='play')return;const s=V.segs[V.si];if(V.st===0&&s.cap)chip(s.cap);V.st+=dt;const k=clamp(V.st/s.d),e=V.si===0||s.shot?k:k*k*(3-2*k);
  for(const i in s.P)V.P[i]=lerp(V.fp[i]||s.P[i],s.P[i],e);V.ball=lerp(V.fb,segEnd(s),k);
  if(k>=1){V.fp=cp(V.P);V.fb=[...V.ball];V.si++;V.st=0;if(V.si>=V.segs.length)done()}}
function score(ok){const L=V.les;if(L&&!V.tries){L.moves++;if(V.pick.g==='best')L.best++;else L.first=0}const p=me_(),tag=V.side+V.before.A.tag,st=V.side+V.before.S.st,d=ok?(V.tries?0:2):-1;for(const k of[tag,st])p.prog[pk(k)]=clamp((p.prog[pk(k)]||0)+d,0,6);p.done++;if(V.pick.g==='best')p.best++;save()}
const PRAISE=['Nice!','Yes!','Good read!','Smart!'];
function done(){
  const r=V.r,o=V.pick,ok=o.g!=='no';score(ok);
  if(!r.end&&o.g==='best'){V.depth++;V.tries=0;const t=any(PRAISE);enter(r.next,r.A);chip(`${t} Next move.`,1.6);return}
  if(!r.end){V.mode='review';panel();return}
  if(V.les&&!V.tries&&ok&&V.les.first)V.les.clean++;
  const T={won:r.who==='me'?'You won the ball!':'We won the ball!',back:'They had to go back',keep:'We keep the ball',broke:'You broke them open!',bad:'They got through',lost:'We lost it'}[r.end];
  V.res={ok,h:ok&&o.g==='safe'&&V.side==='def'?'It worked this time':T,t:ok?o.why:o.why};V.mode='result';panel()}
function onward(){const r=V.r;V.depth++;V.tries=0;enter(r.next,r.A)}
function back(){const b=V.before;V.tries++;if(V.les)V.les.first=0;V.depth=Math.max(1,V.depth);V.log.pop();enter(b.S,b.A)}

/* ---- words ---- */
function wants(){const S=V.S,A=V.A,t=A.threat;
  if(V.side==='def'){const c=Cap(nm(S,S.c));return t.t==='dribble'?`${c} has the ball with nobody in front of her. She wants to run at your goal.`:t.t==='behind'?`${c} has time to look up. She wants to kick it past you for ${nm(S,t.to)}.`:`${c} has the ball. She wants to find ${nm(S,t.to)}, who is free.`}
  if(A.ball){const p=A.press,b=A.bad;return`${p.d<9?`${Cap(nm(S,p.id))} is ${yd(p.d)} away and coming.`:'Nobody is close to you yet.'}${b.no==='cut'?` ${Cap(nm(S,b.who))} is waiting to steal a pass to ${nm(S,b.to)}.`:''}`}
  return`${Cap(nm(S,A.press.id))} is right on top of ${nm(S,S.c)}. They want her to have nobody to pass to.`}
const SHOUT={press:'"I have ball!"',screen:'"No middle!"',delay:'"I have her! Get back!"',drop:'"Drop!"',step:'"Step up!"',slide:'"Slide!"',cover:'"I am behind you!"',runner:'"I have her!"',free:'the name of the player you pass to',split:'"Turn!"',switch:'"Switch!"',draw:'"Time!"',angle:'"Yes! I am open!"',keeper:'"Keeper!"'};
const LAB={best:'Best',good:'Good',safe:'Risky',no:'No'},lab=k=>k==='safe'&&V.side==='off'?'OK':LAB[k];
const starRow=k=>`<span class="st" aria-label="${stars(k)} of 3 stars">${[0,1,2].map(i=>`<svg viewBox="0 0 24 24" class="${i<stars(k)?'on':''}"><path d="M12 2l3 6.600 7.200.8-5.400 4.800 1.600 7.100L12 17.600 5.600 21.300l1.600-7.100L1.800 9.400 9 8.600z"/></svg>`).join('')}</span>`;
const planBox=(tag)=>{const Y=STYLES[V.side][V.S.st];return`<div class="sec"><h3>Game plan against ${Y.n.toLowerCase()}</h3><ol class="plan">${Y.plan.map(p=>`<li class="${p[1]===tag?'on':''}">${p[0]}${p[1]===tag?' <em>now</em>':''}</li>`).join('')}</ol></div>`};
const tools=()=>`<div class="row"><button id="shape" aria-pressed="${!!V.shape}">${V.shape?'Hide shape':'Show their shape'}</button><button id="menu">${SIDE[V.side]} menu</button></div>`;
const card=h=>{$('card').innerHTML=h};
const rv=()=>V.mode==='review'||V.mode==='result'||V.mode==='done',bad=()=>V.mode==='result'&&!V.res.ok;/* done shows the last decision again */
const goes=(o,P,A)=>V.side==='off'&&A.ball&&o.id!=='carry'&&P[o.id]?P[o.id]:o.pt;
const HEAD=pk=>pk.g==='best'?'Best move':pk.g==='good'?'Good move':V.side==='off'?'OK, but there was better':'Risky move';
function allMoves(A,pk){const mine=A.opts.includes(pk);return`<div class="sec"><h3>All the moves</h3><p class="sub">Tap one to see it on the field.</p>${mine?'':row({...pk,l:''},pk)}${A.opts.map(q=>row(q,pk)).join('')}</div>`}
const row=(q,pk)=>`<button class="opt ${q.g}${q===pk||!q.l?' mine':''}" ${q.l?`data-o="${q.l}"`:''}><b>${q.l}</b><span>${q.name}${q===pk||!q.l?' <i>Your pick</i>':''}<small>${q.why}</small></span><em>${lab(q.g)}</em></button>`;
function chip(t,s){const c=$('chip');c.hidden=!t;c.textContent=t||'';clearTimeout(chip.t);if(t)chip.t=setTimeout(()=>c.hidden=true,(s||2.2)*1000)}
function bar(){const w=$('ev');const on=['think','play','review','result','done'].includes(V.mode)&&V.A;w.hidden=!on;if(!on)return;let v;if(V.side==='def'){const t=V.pick?V.pick.top.v:V.A.danger;v=1-clamp(t/.55,.06,.94)}else v=clamp(V.pick?(V.pick.g==='no'?.08:(V.pick.v2??V.pick.v)+.15):.45,.06,.94);$('evi').style.width=v*100+'%';$('moves').innerHTML=V.log.slice(-5).map((l,i)=>`<span class="${l[1]}">${V.log.length-Math.min(5,V.log.length)+i+1}. ${l[0]} <em>${lab(l[1])}</em></span>`).join('')||'<span>Your moves show up here.</span>'}
function panel(){
  const m=V.mode;document.body.dataset.m=['start','setup','edit','load'].includes(m)?'menu':'play';if(menus(m))return;if(['home','side','intro'].includes(m))chip('');const G=guide(),o=$('over');o.hidden=!['result','review','done'].includes(m);fit();$('view').textContent=viewNow()==='full'?'Zoom in':'Full field';$('view').hidden=['home','side','intro'].includes(m);
  const pl=me_();$('who').hidden=false;$('who').textContent=`${pl.name}, ${pl.field}v${pl.field} ${pl.role==='dm'?'No. 6':'CB'}`;document.body.dataset.v=m;$('where').textContent=V.side?SIDE[V.side]+(V.sel?V.sel.style?': '+STYLES[V.side][V.sel.style].n:V.sel.idea?': '+IDEAS[V.side][V.sel.idea][0]:': mixed':''):'';bar();
  if(m==='home')return card(`<h2>You are the ${ROLES[me_().role].toLowerCase()}</h2><p>Play it like chess. Look at the field, see what they want, then pick your next move.</p>
   <div class="doors"><button data-side="def" class="dd"><b>Defense</b><span>Stop what they want to do</span></button><button data-side="off" class="do"><b>Offense</b><span>${me_().role==='dm'?'Connect the team':'Start attacks from the back'}</span></button></div>
   <div class="sec"><h3>Your team's shape</h3><div class="row">${OURS[FIELD].map(f=>`<button data-our="${f}" aria-pressed="${f===ourShape()}">${f}</button>`).join('')}</div></div><div class="row"><button id="change">Change field or position</button><button id="manage">Reset or rename</button><button id="players">Switch player</button></div>`);
  if(m==='side'){const s=V.side;return card(`<h2>${SIDE[s]}</h2><button class="go" data-go="mix">Mixed practice</button>
   <div class="sec"><h3>Core ideas</h3><div class="list">${Object.entries(IDEAS[s]).filter(([k])=>BANK.filter(e=>e.s[0]===s[0]&&e.t===k).length>5).map(([k,v])=>`<button data-idea="${k}"><span>${v[0]}</span>${starRow(s+k)}</button>`).join('')}</div></div>
   <div class="sec"><h3>${s==='def'?'How they attack':'How they defend'}</h3><div class="list">${Object.entries(STYLES[s]).map(([k,v])=>`<button data-style="${k}"><span>${v.n}<small>${v.f}</small></span>${starRow(s+k)}</button>`).join('')}</div></div>
   <div class="row"><button id="home">Back</button></div>`)}
  if(m==='intro'){const s=V.side,x=V.sel;if(x.style){const Y=STYLES[s][x.style];return card(`<h2>${Y.n}</h2><p><b>Their shape: ${Y.f}.</b> That is ${Y.f.split('-')[0]} at the back and ${Y.f.split('-').pop()} up front.</p><div class="sec them"><h3>What they want</h3><p>${Y.want}</p></div><div class="sec"><h3>${s==='def'?'How to stop it':'How to break it'}</h3><p>${Y.weak}</p></div><div class="sec"><h3>Your game plan</h3><ol class="plan">${Y.plan.map(p=>`<li>${p[0]}</li>`).join('')}</ol></div><button class="go" id="begin">Start</button><div class="row"><button id="menu">Back</button></div>`)}
    const I=IDEAS[s][x.idea],ag=needs(s,x.idea).map(k=>STYLES[s][k].n.toLowerCase());return card(`<h2>${I[0]}</h2><p>${I[1]}</p><div class="sec best"><h3>Ask yourself</h3><p>${I[2]}</p></div><p>You need this most against: ${ag.join(', ')}.</p><button class="go" id="begin">Start</button><div class="row"><button id="menu">Back</button></div>`)}
  if(m==='done'){const L=V.les,nx=sections(V.side)[(sections(V.side).findIndex(x=>sameSec(x,V.sel))+1)%sections(V.side).length];
    o.innerHTML=`<h2>Lesson done!</h2><p>${L.clean===V.n?'Every question right the first time.':`${L.clean} of ${V.n} questions right the first time.`}</p><div class="row"><button class="go" id="nextl">Next lesson</button><button id="again">Play it again</button></div>`;
    return card(`<h2 class="good">How you did</h2><p>${secName(V.side,V.sel)}: ${plural(V.n,'question')}.</p><div class="sec best"><h3>${L.best} of ${plural(L.moves,'move')} ${L.moves===1?'was':'were'} the best move</h3><p>${L.best===L.moves?'You read every play. Great work.':L.best*2>=L.moves?'Good reading. Play it again to find every best move.':'Keep going. Each time, look at what they want first.'}</p></div><p>Next up: <b>${secName(V.side,nx)}</b>.</p><div class="row"><button id="menu">${SIDE[V.side]} menu</button></div>`)}
  const A=V.A,tag=A.tag;
  if(m==='review'){const pk=V.pick,b=V.before.A.best;o.innerHTML=`<h2>It worked, but there was better</h2><div class="row"><button class="go" id="nextm">Next move</button></div>`;
    return card(`<h2 class="good">${HEAD(pk)}</h2><p>${pk.name}. ${pk.why}</p><p class="tip"><b>Best was ${b.l}: ${b.name.toLowerCase()}.</b> ${b.why}</p>${allMoves(V.before.A,pk)}${planBox(V.before.A.tag)}${tools()}`)}
  if(m==='play')return card(`<h2>${V.pick.name}</h2><p>Watch their answer.</p>${planBox(tag)}${tools()}`);
  if(m==='result'){const r=V.res,b=V.before.A.best,pk=V.pick;o.innerHTML=`<h2>${r.h}</h2><p>${r.t}</p><div class="row">${r.ok?'':'<button class="go" id="back">Take it back</button>'}<button class="${r.ok?'go':''}" id="nextp">${V.les&&V.n>=V.les.n?'Finish lesson':'Next question'}</button></div>`;
    return card(`<h2 class="${r.ok?'good':'bad'}">${r.ok?HEAD(pk):'Look again'}</h2><p>${pk.name}. ${pk.why}</p>${pk.g==='best'?'':`<p class="tip"><b>Best was ${b.l?b.l+': ':''}${b.name.toLowerCase()}.</b> ${b.why}</p>`}${allMoves(V.before.A,pk)}
     <div class="sec best"><h3>${IDEAS[V.side][V.before.A.tag][0]}</h3><p>${IDEAS[V.side][V.before.A.tag][1]}</p></div><p class="tip"><b>Say it in a game:</b> ${SHOUT[V.before.A.tag]}</p>${planBox(V.before.A.tag)}${tools()}`)}
  card(`${V.les?`<p class="qn">Question ${V.n} of ${V.les.n}</p>`:''}<h2>${V.side==='def'?'Where do you go?':A.ball?'Your ball. What now?':'Help your teammate. Where do you go?'}</h2>
   <div class="sec them"><h3>What they want</h3><p>${wants()}</p></div>
   <div class="sec"><h3>Your moves</h3><p class="sub">Pick one, or tap the field. Then press Submit.</p>${A.opts.map(q=>`<button class="opt ${G?q.g:''}" data-o="${q.l}" aria-pressed="${V.my===q}"><b>${q.l}</b><span>${q.name}${G?`<small>${q.why}</small>`:''}</span>${G?`<em>${lab(q.g)}</em>`:''}</button>`).join('')}
   ${V.my&&!A.opts.includes(V.my)?`<p class="tip"><b>Your pick:</b> ${V.my.name.toLowerCase()}.</p>`:''}<button class="go" id="submit" ${V.my?'':'disabled'}>${V.my?`Submit${V.my.l?' '+V.my.l:''}`:'Submit'}</button></div>
   ${tools()}`)}

/* ---- camera: zoomed on the action, or the whole field ---- */
let U=10,T=10,cam=null,goalCam=null;const X=x=>(x-cam.x)*U,Y=y=>(cam.y-y)*U,dpr=()=>Math.min(2,devicePixelRatio||1);
const viewNow=()=>['home','side','intro'].includes(V.mode)?'full':me_()?me_().view:'zoom';
function fit(){const f=viewNow()==='full'&&!['home','side','intro'].includes(V.mode),a=f||viewNow()==='full'?(W+4)/(H+8):1,p=$('pitch');const s=a.toFixed(3)+(a<1);if(p.dataset.a===s)return;p.dataset.a=s;p.style.setProperty('--a',a);p.classList.toggle('tall',a<1);size();cam=null}
function size(){const r=cv.clientWidth,h=cv.clientHeight;if(!r||!h)return;cv.width=Math.round(r*dpr());cv.height=Math.round(h*dpr())}
function target(){ // what the camera should show, in field yards: left, top, width
  const ar=cv.width/cv.height||1;if(viewNow()==='full'){const h=Math.max(H+8,(W+4)/ar);return{x:CX-h*ar/2,y:H+4,w:h*ar}}
  const res=rv(),bd=bad(),S=res?V.before.S:V.S,A=res?V.before.A:V.A,P=res?S.P:V.P,b=res?feet(P,S.c):V.ball,must=[P.me,b],nice=[];
  if(A&&(V.mode==='think'||res)){must.push(A.best.id==='carry'||V.side==='def'||!A.ball?A.best.pt:P[A.best.id]);if(V.my)must.push(goes(V.my,P,A));if(V.side==='def'){const t=bd&&V.pick.top?V.pick.top:A.threat;must.push(t.pt);must.push(P[t.to]);if(A.tag==='cover'&&A.pr)must.push(P[A.pr])}else must.push(P[A.press.id]);for(const o of A.opts)nice.push(o.pt)}
  const box=l=>[Math.min(...l.map(p=>p[0])),Math.max(...l.map(p=>p[0])),Math.min(...l.map(p=>p[1])),Math.max(...l.map(p=>p[1]))],m=box(must),n=box([...must,...nice]),lo=clamp(cv.clientWidth/15,FIELD===11?34:30,FIELD===11?44:36),hi=lo+(FIELD===11?14:12);
  const need=q=>Math.max(q[1]-q[0]+9,q[3]-q[2]+11),w=clamp(need(n),Math.min(hi,Math.max(lo,need(m))),Math.max(hi,need(m))),h=w/ar;
  let cx=(n[0]+n[1])/2,cy=(n[2]+n[3])/2;cx=clamp(cx,m[1]+4-w/2,m[0]-4+w/2);cy=clamp(cy,m[3]+4.5-h/2,m[2]-5+h/2);
  cx=w>=W+4?CX:clamp(cx,w/2-2,W+2-w/2);let y=clamp(cy+h/2,h-4,H+4);if(res&&matchMedia('(min-width:660px)').matches)y-=h*.22;return{x:cx-w/2,y,w}}
function frame_(now){if(now)cam=null}
const line=(c,w,d=[])=>{g.strokeStyle=c;g.lineWidth=w*U;g.setLineDash(d.map(n=>n*U))},circ=(p,r)=>{g.beginPath();g.arc(X(p[0]),Y(p[1]),r*U,0,7)};
function field_(){const B=FIELD===11?{bw:40,bd:17,gw:20,gd:6,r:10,g:8}:{bw:28,bd:12,gw:13,gd:4.5,r:7,g:7};g.fillStyle='#2f8f46';g.fillRect(0,0,cv.width,cv.height);g.fillStyle='#389c50';for(let y=0;y<H+6;y+=10)g.fillRect(0,Y(y+5),cv.width,5*U);
  line('#ffffffd0',.22);g.strokeRect(X(0),Y(H),W*U,H*U);g.beginPath();g.moveTo(X(0),Y(H/2));g.lineTo(X(W),Y(H/2));g.stroke();circ([CX,H/2],B.r);g.stroke();
  for(const t of[0,1]){line('#ffffffd0',.22);g.strokeRect(X(CX-B.bw/2),Y(t?H:B.bd),B.bw*U,B.bd*U);g.strokeRect(X(CX-B.gw/2),Y(t?H:B.gd),B.gw*U,B.gd*U);g.fillStyle='#ffffff40';const y=Y(t?H+2.2:0);g.fillRect(X(CX-B.g/2),y,B.g*U,2.2*U);line('#fff',.4);g.strokeRect(X(CX-B.g/2),y,B.g*U,2.2*U)}}
const face={};
function player(i,p,I){const o=isO(i),k=T*.95,b=V.ball||[CX,30],t=Math.atan2(b[1]-p[1],b[0]-p[0]);face[i]=(face[i]??t)+Math.atan2(Math.sin(t-(face[i]??t)),Math.cos(t-(face[i]??t)))*.15;g.save();g.translate(X(p[0]),Y(p[1]));g.setLineDash([]);
  g.fillStyle='#0a2a3d55';g.beginPath();g.ellipse(.35*k,.45*k,1.25*k,.95*k,0,0,7);g.fill();g.rotate(-face[i]);g.fillStyle=i==='gk'?'#ffd93b':i==='ogk'?'#ffb13b':o?'#e8412b':'#7fd3ff';g.strokeStyle=o?'#5e1206':'#0a2a3d';g.lineWidth=.14*k;g.beginPath();g.ellipse(0,0,.72*k,1.3*k,0,0,7);g.fill();g.stroke();
  g.fillStyle=o?'#3a2015':'#6b3f1d';g.beginPath();g.ellipse(-.75*k,0,.5*k,.2*k,0,0,7);g.fill();g.beginPath();g.arc(0,0,.6*k,0,7);g.fill();g.fillStyle='#f0c49b';g.beginPath();g.arc(.2*k,0,.4*k,0,7);g.fill();g.restore()}
function text(s,x,y,f,fill,st){g.setLineDash([]);g.font=`800 ${f}px "Barlow Condensed",sans-serif`;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';if(st){g.lineWidth=f*.25;g.strokeStyle=st;g.strokeText(s,x,y)}g.fillStyle=fill;g.fillText(s,x,y)}
function arrow(a,b,c,w,d=[],gap=1.8){if(dist(a,b)<gap+2)return;const e=toward(b,a,gap),s=toward(a,b,1.6),t=-Math.atan2(b[1]-a[1],b[0]-a[0]);line(c,w,d);g.beginPath();g.moveTo(X(s[0]),Y(s[1]));g.lineTo(X(e[0]),Y(e[1]));g.stroke();g.setLineDash([]);g.save();g.translate(X(e[0]),Y(e[1]));g.rotate(t);const h=.7+w*.9;g.fillStyle=c;g.beginPath();g.moveTo(h*U,0);g.lineTo(-.5*h*U,-.8*h*U);g.lineTo(-.5*h*U,.8*h*U);g.fill();g.restore()}
function pill(s,x,y,f,bg,fg){g.font=`800 ${f}px "Barlow Condensed",sans-serif`;const w=g.measureText(s).width+f*1.1,h=f*1.5;x=clamp(x,w/2+4,cv.width-w/2-4);y=clamp(y,h/2+4,cv.height-h/2-4);g.setLineDash([]);g.fillStyle=bg;g.beginPath();g.rect(x-w/2+h*.3,y-h/2,w-h*.6,h);g.rect(x-w/2,y-h/2+h*.3,w,h*.4);for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]]){g.moveTo(x+a*(w/2-h*.3)+h*.3,y+b*h*.2);g.arc(x+a*(w/2-h*.3),y+b*h*.2,h*.3,0,7)}g.fill('nonzero');text(s,x,y+f*.06,f,fg)}
function badge(o,p,G,on){const x=X(p[0]),y=Y(p[1]),r=1.1*T,no=G&&o.g==='no',be=G&&o.g==='best';g.setLineDash([]);if(on){g.beginPath();g.arc(x,y,r*1.5,0,7);g.fillStyle='#1268a3';g.fill()}g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=be?'#ffd93b':no?'#c9301c':'#fff';g.fill();g.lineWidth=r*.2;g.strokeStyle='#0a2a3d';g.stroke();text(o.l,x,y+r*.06,r*1.45,no?'#fff':'#0a2a3d')}
/* where a move's letter goes: on its spot if that is clear, otherwise the nearest clear place, and it stays put while the camera moves */
function spot(o,to,marks,placed,k,clip){const R=1.1*k,cost=c=>{let s=0;for(const[m,r]of marks)s+=Math.max(0,R+r-dist(c,m));for(const b of placed)s+=Math.max(0,2.35*k-dist(c,b))*2;return s},at=d=>clip([to[0]+d[0]*k,to[1]+d[1]*k]);
  if(o.off){const c=at(o.off);if(cost(c)<.05*k)return c}let best=null,bc=1e9;
  for(const d of[0,1.7,2.4,3.1,3.9,4.8,5.8])for(let a=0;a<(d?16:1);a++){const off=[d*Math.cos(a*Math.PI/8+Math.PI/2),d*Math.sin(a*Math.PI/8+Math.PI/2)],c=at(off),v=cost(c)+d*.04*k;if(v<bc){bc=v;best=off}if(bc<.05*k+d*.04*k)break}
  o.off=best;return at(best)}
const zs=([x,y,w,h])=>[x*K,y*(FIELD===11?1.25:1),w*K,h*(FIELD===11?1.25:1)];
function shape(P,I,o,c){const by={};for(const i of(o?theirs(P):ours(P))){const l=I[i].l;if(l!=='G')(by[l]=by[l]||[]).push(P[i])}for(const l in by){const r=by[l].sort((a,b)=>a[0]-b[0]);line(c,.5);g.beginPath();r.forEach((p,k)=>k?g.lineTo(X(p[0]),Y(p[1])):g.moveTo(X(p[0]),Y(p[1])));g.stroke()}}
/* ---- focus: 1 = part of this decision, .6 = nearby and worth a look, .26 = the rest ---- */
const fa={};
function focus(S,A,P,res,bd){
  const f={},set=(i,v)=>{if(i&&P[i]&&(f[i]??0)<v)f[i]=v};for(const i in P)f[i]=.26;set('me',1);
  if(['home','intro','side'].includes(V.mode)||V.shape||!A){for(const i in P)f[i]=1;return f}
  const us=field(ours(P)),th=field(theirs(P));
  if(V.mode==='play'){const k=Math.min(V.si||0,V.segs.length-1);for(const s of V.segs.slice(Math.max(0,k-1),k+2))if(typeof s.b==='string')set(s.b,1);set(S.c,.8);if(V.pick.top)set(V.pick.top.to,.9);for(const i in P)if(dist(P[i],V.ball)<6)set(i,.7);return f}
  set(S.c,1);const hot=V.hot&&A.opts.find(o=>o.l===V.hot);
  if(V.side==='def'){const t=bd&&V.pick.top?V.pick.top:A.threat;set(t.to,1);set(A.pr,.85);
    for(const a of th)if(S.I[a].l!=='D'&&dist(P[a],GOAL)<33){set(a,.6);for(const u of us)if(dist(P[u],P[a])<5)set(u,.6)}if(hot&&hot.g==='no'&&(guide()||res))set(hot.top.to,1)}
  else{set(A.press.id,1);const at=P[S.c];for(const o of A.opts){if(A.ball&&o.id!=='carry')set(o.id,1);const e=A.ball&&o.id!=='carry'?P[o.id]:o.pt;for(const a of th)if(segD(P[a],at,e)<4.5||dist(P[a],e)<5)set(a,.6)}if(hot&&res)set(hot.who||hot.near,1);if(V.my&&V.my.id&&P[V.my.id])set(V.my.id,1)}
  return f}
function draw(dt){
  if(!V.P||!me_()||document.body.dataset.m==='menu'||!cv.width)return;const q=target();if(!cam)cam=q;else{const k=Math.min(1,dt*4.5);for(const n of['x','y','w'])cam[n]+=(q[n]-cam[n])*k}U=cv.width/cam.w;T=clamp(U,6.6*dpr(),12*dpr());
  const res=rv(),bd=bad(),S=res?V.before.S:V.S,A=res?V.before.A:V.A,P=res?S.P:V.P,I=S.I,G=guide()||res,think=V.mode==='think'||res,vh=cv.height/U,zoom=viewNow()==='zoom';
  const seen=p=>p[0]>cam.x-1&&p[0]<cam.x+cam.w+1&&p[1]<cam.y+1&&p[1]>cam.y-vh-1,edge=p=>[clamp(p[0],cam.x+2,cam.x+cam.w-2),clamp(p[1],cam.y-vh+2,cam.y-2)];
  field_();const fo=focus(S,A,P,res,bd),hot=(V.mode==='think'||res)&&V.hot;for(const i in fo)fa[i]=(fa[i]??fo[i])+(fo[i]-(fa[i]??fo[i]))*Math.min(1,dt*7);const al=v=>g.globalAlpha=v;
  if(V.mode==='intro'&&V.sel.style){const z=ZONES[V.sel.style].map(zs),L=V.side==='def'?'They want this space':'Attack this space',c=V.side==='def'?'#ff3b2199':'#ffd93b99';z.forEach(([x,y,w,h],k)=>{g.fillStyle=c;g.fillRect(X(x),Y(y+h),w*U,h*U)})}
  if(V.mode==='intro'||V.shape)shape(P,I,1,'#ff8a73');if(V.mode==='home')shape(P,I,0,'#bfe9ff');
  const bl=V.mode==='home'?null:res?feet(P,S.c):V.ball;
  if(think&&A){
    if(V.my){const to=goes(V.my,P,A);al(1);arrow(P.me,to,'#7fd3ff',.6,[],V.side==='off'&&A.ball&&V.my.id!=='carry'?1.8:1);if(to===V.my.pt){circ(to,2);line('#7fd3ff',.4);g.stroke()}}
    if(V.side==='def'){const t=A.threat;if(G){for(const i in A.mates)if(dist(P[i],A.mates[i])>2.5){al(i===A.pr?.9:.4*fa[i]+.1);arrow(P[i],A.mates[i],'#bfe9ff',.22,[],.4)}al(1);if(dist(P.me,A.best.pt)>3)arrow(P.me,A.best.pt,'#ffd93b',.75,[],1);circ(A.best.pt,1.6);line('#ffd93b',.35,[.55,.4]);g.stroke()}
      const f=bd&&V.pick.top?V.pick.top:t;arrow(P[S.c],f.t==='dribble'?f.pt:f.t==='behind'?f.pt:P[f.to],'#ff2d1a',.5);if(f.t!=='dribble'){if(f.t==='behind')arrow(P[f.to],f.pt,'#ff2d1a',.3,[.8,.6],.4);circ(P[f.to],2.2);line('#ff2d1a',.4);g.stroke()}}
    else{if(G)for(const o of[...A.opts].sort((a,b)=>(a.g==='best')-(b.g==='best'))){if(A.ball){const to=o.id==='carry'?o.pt:P[o.id],no=o.g==='no';al(hot?o.l===hot?1:.22:o.g==='best'?1:no?.5:.62);no&&o.hit?arrow(P.me,o.hit,'#ff2d1a',.32,[.9,.8],.2):arrow(P.me,to,o.g==='best'?'#ffd93b':no?'#ff2d1a':'#fff',o.g==='best'?.85:no?.32:.45,no?[.9,.8]:[],o.id==='carry'?1.2:1.8)}else if(o.g==='best'){al(1);arrow(P.me,o.pt,'#ffd93b',.75,[],1);circ(o.pt,1.6);line('#ffd93b',.35,[.55,.4]);g.stroke();arrow(P[S.c],o.pt,'#fff',.4,[.8,.7])}}
      al(1);const pr=A.press;if(pr.d<10)arrow(P[pr.id],A.ball?P.me:P[S.c],'#ff2d1a',.4,[],1.4)}}
  circ(P.me,1.75);g.fillStyle='#ffd93b55';g.fill();line('#ffd93b',.35);g.stroke();
  const only=V.mode==='home'?i=>!isO(i):V.mode==='intro'&&V.sel.style?i=>isO(i)||i==='me':()=>true,ids=Object.keys(P).filter(i=>only(i)&&seen(P[i])).sort((a,b)=>P[b][1]-P[a][1]);for(const i of [...ids].sort((a,b)=>fa[a]-fa[b])){al(fa[i]);player(i,P[i],I)}
  /* names: while choosing, only the players that matter, most important first, and never on top of each other */
  const lup={},lab_=[],box=[],f=Math.max(1.55*T,12.5*dpr()),ly=1.35*T+f*.5,ord=[...ids].sort((a,b)=>(b==='me')-(a==='me')||(b===S.c)-(a===S.c)||fa[b]-fa[a]);g.font=`800 ${f}px "Barlow Condensed",sans-serif`;
  for(const i of ord){const p=P[i],k=T/U,up=lup[i]=bl&&dist(bl,p)<2.4*k&&bl[1]<p[1]||ids.some(j=>j!==i&&Math.abs(P[j][0]-p[0])<3.2*k&&p[1]-P[j][1]>.4&&p[1]-P[j][1]<4.2*k)&&!ids.some(j=>j!==i&&Math.abs(P[j][0]-p[0])<3*k&&P[j][1]-p[1]>.4&&P[j][1]-p[1]<3.6*k);
    const s=I[i].n+' '+I[i].p,x=X(p[0]),y=Y(p[1])+(up?-ly:ly),w=g.measureText(s).width/2+f*.2,h=f*.55,quiet=think&&!V.shape;
    if(quiet&&(fa[i]<.55||box.some(b=>Math.abs(b[0]-x)<b[2]+w&&Math.abs(b[1]-y)<b[3]+h)))continue;box.push([x,y,w,h]);lab_.push(i);al(Math.min(1,fa[i]*1.15));text(s,x,y,f,'#fff',isO(i)?'#5e1206':'#0a2a3d')}al(1);
  if(bl){g.setLineDash([]);circ([bl[0]+.15,bl[1]-.2],.75);g.fillStyle='#0a2a3d66';g.fill();circ(bl,.72);g.fillStyle='#fff';g.fill();line('#0a2a3d',.16);g.stroke();circ(bl,.26);g.fillStyle='#0a2a3d';g.fill()}
  if(think&&A){if(V.side==='def'){const f=bd&&V.pick.top?V.pick.top:A.threat;if(f.t!=='dribble'&&(G||bd))pill(bd?'Left free':'Free',X(P[f.to][0]),Y(P[f.to][1])-3.6*T,1.6*T,'#ff2d1a','#fff')}
    const k=T/U,placed=[],marks=[...ids.map(i=>[P[i],1.25*k]),...lab_.map(i=>[[P[i][0],P[i][1]+(lup[i]?ly:-ly)/U],f*1.1/U]),...(bl?[[bl,1.1*k]]:[])];
    for(const o of A.opts){const pl=V.side==='off'&&A.ball&&o.id!=='carry',to=pl?P[o.id]:o.pt,p=spot(o,to,marks,placed,k,zoom?edge:q=>q);placed.push(p);
      al(hot&&o.l!==hot?.35:G&&o.g==='no'?.82:1);if(!pl&&o.id!=='stay'&&dist(p,to)>1.3*k){const c=G&&o.g==='best'?'#ffd93b':G&&o.g==='no'?'#c9301c':'#fff';line(c,.18);g.beginPath();g.moveTo(X(p[0]),Y(p[1]));g.lineTo(X(to[0]),Y(to[1]));g.stroke();circ(to,.4*k);g.fillStyle=c;g.fill();line('#0a2a3d',.1);g.stroke()}
      badge(o,p,G,V.my===o);al(1);o.bp=p}
    if(V.my&&!A.opts.includes(V.my)){const p=goes(V.my,P,A);pill('Your pick',X(p[0]),Y(p[1])-3.4*T,1.5*T,'#1268a3','#fff')}}
  if(V.mode==='intro'&&V.sel.style){const z=zs(ZONES[V.sel.style][0]),L=V.side==='def'?'They want this space':'Attack here';pill(L,X(z[0]+z[2]/2),Y(z[1]+z[3]/2),1.9*T,'#0a2a3d','#ffd93b')}
  if(V.mode==='intro'||V.shape)pill('Their '+STYLES[S.side][S.st].f,cv.width/2,2*T,2*T,'#e8412b','#fff')}
let last=0;function frame(t){const dt=Math.min(.05,(t-last)/1000||0);last=t;tick(dt);draw(dt);requestAnimationFrame(frame)}

/* ---- input ---- */
function tap(p){if(V.mode!=='think')return;const A=V.A,P=V.S.P;for(const o of A.opts)if(o.bp&&dist(o.bp,p)<2*T/U)return select(o);
  if(V.side==='def')return select(freeD(V.S,A,inb(p)));const m=closest(P,ours(P).filter(i=>i!=='me'),p);if(A.ball){if(m.d<3.2)return select(freeO(V.S,A,p,m.id));if(dist(p,P.me)<2.2)return}else if(m.d<1.6)return;select(freeO(V.S,A,p))}
cv.addEventListener('pointerup',e=>{const r=cv.getBoundingClientRect();if(cam)tap([cam.x+(e.clientX-r.left)*dpr()/U,cam.y-(e.clientY-r.top)*dpr()/U])});
function press(b){const d=b.dataset,i=b.id;if(d.slot){const n=+d.slot;live(n)?enterGame(n):setup(n,1)}else if(d.edit)edit(+d.edit);else if(d.field){V.d.name=$('nm')?.value??V.d.name;V.d.field=+d.field;panel()}else if(d.role){V.d.name=$('nm')?.value??V.d.name;V.d.role=d.role;panel()}else if(d.side)side(d.side);else if(d.our){me_().our[cfg()]=d.our;save();home()}else if(d.idea)intro(V.side,{idea:d.idea});else if(d.style)intro(V.side,{style:d.style});else if(d.go)begin(V.side,{});else if(d.o){if(V.mode==='think')select(V.A.opts.find(o=>o.l===d.o));else if(rv())V.hot=d.o}
  else({home,menu:()=>side(V.side),begin:()=>begin(V.side,V.sel),nextp:nextPos,nextm:onward,nextl:nextLesson,again:()=>begin(V.side,V.sel),submit,back,view:()=>{me_().view=me_().view==='full'?'zoom':'full';save();panel()},start,players:start,retry:()=>enterGame(slot),change:()=>setup(slot),manage:()=>edit(slot),who:()=>edit(slot),commit,rename:()=>{const p=live(V.i);p.name=($('nm').value.trim()||p.name).slice(0,16);save(V.i);V.msg='Name saved.';panel()},setupi:()=>setup(V.i),open:()=>enterGame(V.i),askr:()=>{V.ask='reset';V.msg='';panel()},askd:()=>{V.ask='delete';V.msg='';panel()},no:()=>{V.ask=null;panel()},yes:()=>V.ask==='reset'?resetPlayer(V.i):removePlayer(V.i),shape:()=>{V.shape=!V.shape;panel()}}[i]||(()=>{}))()}
const heat=e=>{const b=e.target.closest&&e.target.closest('[data-o]');if(b||V.mode==='think')V.hot=b?b.dataset.o:null};for(const t of['pointerover','focusin'])$('card').addEventListener(t,e=>{if(e.pointerType!=='touch')heat(e)});$('card').addEventListener('pointerleave',e=>{if(V.mode==='think'||e.pointerType!=='touch')V.hot=null});
for(const id of['card','over','screen','pitchbar','who'])$(id).addEventListener('click',e=>{const b=e.target.closest('button');if(b)press(b)});
addEventListener('keydown',e=>{if(e.target.id==='nm'){if(e.key==='Enter')(V.mode==='setup'?commit:()=>$('rename').click())();return}if(V.mode==='think'){if(e.key==='Enter'&&V.my&&!(e.target.closest&&e.target.closest('button'))){submit();return}const o=V.A.opts.find(o=>o.l===e.key.toUpperCase());if(o)select(o)}});
/* ---- menu screens ---- */
const choice=(k,v,cur,t,sub,art)=>`<button class="pick" data-${k}="${v}" aria-pressed="${v===cur}">${art}<b>${t}</b><span>${sub}</span></button>`;
const mini=(n,hl)=>{const r=n===11?[[50,92],[14,74],[38,78],[62,78],[86,74],[50,58],[30,46],[70,46],[16,24],[50,18],[84,24]]:[[50,92],[18,72],[50,76],[82,72],[34,50],[66,50],[18,26],[50,20],[82,26]];return`<svg viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" rx="8" fill="#2f8f46"/><path d="M4 50h92M4 4h92v92H4zM28 96V82h44v14" fill="none" stroke="#ffffffb0" stroke-width="1.500"/>${r.map((p,i)=>`<circle cx="${p[0]}" cy="${p[1]}" r="${hl&&hl.includes(i)?7:4.500}" fill="${hl&&hl.includes(i)?'#ffd93b':'#7fd3ff'}" stroke="#0a2a3d" stroke-width="1.200"/>`).join('')}</svg>`};
function menus(m){const w=$('screen');w.hidden=!['start','setup','edit','load'].includes(m);if(w.hidden)return false;$('who').hidden=true;$('where').textContent='';
  if(m==='load'){w.innerHTML=V.err?'<h2>The positions did not load</h2><p>Check the connection, then try again.</p><div class="row"><button class="go" id="retry">Try again</button><button id="start">Back</button></div>':'<h2>Getting the field ready...</h2>';return true}
  if(m==='start')w.innerHTML=`<h2>Who is playing?</h2><div class="slots">${[0,1,2,3].map(i=>{const p=live(i);return p?`<div class="slot"><button class="open" data-slot="${i}"><b>${esc(p.name)}</b><span>${p.field}v${p.field}, ${ROLES[p.role].toLowerCase()}</span><span>${plural(allStars(p),'star')}, ${plural(p.done,'move')} played</span><i>${p.done?'Continue':'Start'}</i></button><button data-edit="${i}">Reset or rename</button></div>`:`<div class="slot empty"><button class="open" data-slot="${i}"><b>New player</b><span>Empty save ${i+1}</span><i>Create</i></button></div>`}).join('')}</div><p class="sub">${syncNote||(synced?'Progress saves by itself and follows you to other devices.':'Progress saves by itself on this device.')}</p>`;
  else if(m==='setup'){const d=V.d;w.innerHTML=`<h2>${V.fresh?'New player':'Change the game'}</h2><label for="nm">Name</label><input id="nm" maxlength="16" autocomplete="off" value="${esc(d.name)}" placeholder="First name or nickname">
    <h3>Field size</h3><div class="picks">${choice('field',9,d.field,'9v9','Smaller field, three at the back',mini(9))}${choice('field',11,d.field,'11v11','Full field, four at the back',mini(11))}</div>
    <h3>Your position</h3><div class="picks">${choice('role','cb',d.role,'Center back','Number 4. Protect the goal, start attacks.',mini(d.field,d.field===11?[3]:[2]))}${choice('role','dm',d.role,'Defensive mid','Number 6. Shield the back line, connect the team.',mini(d.field,d.field===11?[5]:[4]))}</div>
    ${V.fresh?'':'<p class="sub">Each field size and position keeps its own stars, so nothing is lost when you switch.</p>'}<div class="row"><button class="go" id="commit">${V.fresh?'Create and play':'Play'}</button><button id="${V.fresh?'start':'open'}">Cancel</button></div>`}
  else{const p=live(V.i),n=Object.entries(p.prog).reduce((a,[,v])=>a+starN(v),0);w.innerHTML=`<h2>${esc(p.name)}</h2><p>${plural(n,'star')} in total. ${plural(p.done,'move')} played, ${p.done?Math.round(p.best/p.done*100):0}% were the best move.</p>${V.msg?`<p class="tip">${V.msg}</p>`:''}
    <label for="nm">Name</label><div class="row"><input id="nm" maxlength="16" autocomplete="off" value="${esc(p.name)}"><button id="rename">Save name</button></div>
    ${V.ask?`<div class="sec them"><h3>${V.ask==='reset'?'Reset all progress?':'Delete this player?'}</h3><p>${V.ask==='reset'?`This clears every star and the move count for ${esc(p.name)}. It cannot be undone.`:`This removes ${esc(p.name)} and all her progress, and frees the save. It cannot be undone.`}</p><div class="row"><button class="danger" id="yes">${V.ask==='reset'?'Yes, reset':'Yes, delete'}</button><button id="no">Keep it</button></div></div>`:`<div class="row"><button id="setupi">Change field or position</button><button id="askr">Reset progress</button><button id="askd">Delete player</button></div>`}
    <div class="row"><button class="go" id="open">Play</button><button id="start">All players</button></div>`}
  return true}
new ResizeObserver(()=>{size()}).observe(cv);start();connect();requestAnimationFrame(frame);
window.game={get V(){return V},get saves(){return saves},get cam(){return cam},get U(){return U},dpr,choose,select,submit,onward,nextPos,nextLesson,begin,side,home,tick,tap,back,enterGame,ROLES,get STYLES(){return STYLES},get IDEAS(){return IDEAS}};
