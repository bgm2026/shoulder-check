/* ---- geometry ---- */
const R=Math.random,rnd=(a,b)=>a+R()*(b-a),any=a=>a[Math.floor(R()*a.length)],clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),lerp=(a,b,k)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k],toward=(a,b,d)=>{const l=dist(a,b)||1;return lerp(a,b,d/l)},step_=(a,b,m)=>dist(a,b)<=m?[...b]:toward(a,b,m);
/* field size and the position she plays; everything below reads these */
let W=47,H=70,CX=23.5,K=1,FIELD=9,ROLE='cb',GOAL=[23.5,0],OGOAL=[23.5,70];
function setGame(field,role){FIELD=field;ROLE=role;[W,H]=field===11?[64,100]:[47,70];CX=W/2;K=W/47;GOAL=[CX,0];OGOAL=[CX,H]}
const inb=p=>[clamp(p[0],1.5,W-1.5),clamp(p[1],1.5,H-3)],cp=P=>{const o={};for(const i in P)o[i]=[...P[i]];return o};
const segD=(p,a,b)=>{const l=dist(a,b)**2||1,t=clamp(((p[0]-a[0])*(b[0]-a[0])+(p[1]-a[1])*(b[1]-a[1]))/l);return dist(p,lerp(a,b,t))};

/* ---- shapes: x across the field as the team looks at it from its own left (0) to right (47) ---- */
const SH={
 '3-2-3':[[3,'LB',8,'D'],[4,'CB',23.5,'D'],[2,'RB',39,'D'],[6,'CM',16,'M'],[8,'CM',31,'M'],[11,'LW',6,'F'],[9,'ST',23.5,'F'],[7,'RW',41,'F']],
 '3-3-2':[[3,'LB',8,'D'],[4,'CB',23.5,'D'],[2,'RB',39,'D'],[11,'LM',7,'M'],[6,'CM',23.5,'M'],[7,'RM',40,'M'],[9,'ST',17,'F'],[10,'ST',30,'F']],
 '3-1-3-1':[[3,'LB',8,'D'],[4,'CB',23.5,'D'],[2,'RB',39,'D'],[6,'DM',23.5,'M'],[11,'LM',7,'A'],[10,'AM',23.5,'A'],[7,'RM',40,'A'],[9,'ST',23.5,'F']],
 '2-3-3':[[4,'CB',15,'D'],[5,'CB',32,'D'],[8,'CM',10,'M'],[6,'CM',23.5,'M'],[10,'CM',37,'M'],[11,'LW',6,'F'],[9,'ST',23.5,'F'],[7,'RW',41,'F']],
 '4-3-1':[[3,'LB',6,'D'],[4,'CB',17,'D'],[5,'CB',30,'D'],[2,'RB',41,'D'],[8,'CM',12,'M'],[6,'CM',23.5,'M'],[10,'CM',35,'M'],[9,'ST',23.5,'F']],
 '2-4-2':[[4,'CB',15,'D'],[5,'CB',32,'D'],[11,'LM',6,'M'],[6,'CM',17,'M'],[8,'CM',30,'M'],[7,'RM',41,'M'],[9,'ST',17,'F'],[10,'ST',30,'F']],
 /* 11v11, 64 wide */
 '4-3-3':[[3,'LB',8,'D'],[5,'CB',23,'D'],[4,'CB',41,'D'],[2,'RB',56,'D'],[6,'DM',32,'M'],[8,'CM',19,'A'],[10,'CM',45,'A'],[11,'LW',8,'F'],[9,'ST',32,'F'],[7,'RW',56,'F']],
 '4-4-2':[[3,'LB',8,'D'],[5,'CB',23,'D'],[4,'CB',41,'D'],[2,'RB',56,'D'],[11,'LM',8,'M'],[6,'CM',24,'M'],[8,'CM',40,'M'],[7,'RM',56,'M'],[9,'ST',25,'F'],[10,'ST',39,'F']],
 '4-2-3-1':[[3,'LB',8,'D'],[5,'CB',23,'D'],[4,'CB',41,'D'],[2,'RB',56,'D'],[6,'DM',24,'M'],[8,'DM',40,'M'],[11,'LW',8,'A'],[10,'AM',32,'A'],[7,'RW',56,'A'],[9,'ST',32,'F']],
 '4-5-1':[[3,'LB',8,'D'],[5,'CB',23,'D'],[4,'CB',41,'D'],[2,'RB',56,'D'],[11,'LM',7,'M'],[8,'CM',20,'M'],[6,'CM',32,'M'],[10,'CM',44,'M'],[7,'RM',57,'M'],[9,'ST',32,'F']],
 '5-4-1':[[3,'LB',6,'D'],[5,'CB',19,'D'],[4,'CB',32,'D'],[6,'CB',45,'D'],[2,'RB',58,'D'],[11,'LM',10,'M'],[8,'CM',24,'M'],[10,'CM',40,'M'],[7,'RM',54,'M'],[9,'ST',32,'F']],
 '4-1-3-2':[[3,'LB',8,'D'],[5,'CB',23,'D'],[4,'CB',41,'D'],[2,'RB',56,'D'],[6,'DM',32,'M'],[8,'CM',19,'A'],[10,'AM',32,'A'],[7,'CM',45,'A'],[9,'ST',25,'F'],[11,'ST',39,'F']]};
const LONG={GK:'keeper',RB:'right back',LB:'left back',CB:'center back',CM:'center mid',DM:'holding mid',AM:'attacking mid',LM:'left mid',RM:'right mid',RW:'right wing',ST:'striker',LW:'left wing'};
const isO=i=>i[0]==='o';
function roster(our,their){const I={gk:{n:1,p:'GK',l:'G'},ogk:{n:1,p:'GK',l:'G'}};
  SH[our].forEach(([n,p,x,l])=>{const id=(ROLE==='dm'?n===6:n===4)?'me':p==='LB'?'lb':p==='RB'?'rb':p==='CB'?'c'+n:'u'+n;I[id]={n,p,x,l}});
  SH[their].forEach(([n,p,x,l])=>I['o'+n]={n,p,x:W-x,l});return I}
const nm=(S,i)=>i==='me'?'you':`${isO(i)?'their':'your'} ${LONG[S.I[i].p]} (${S.I[i].n})`,Cap=s=>s[0].toUpperCase()+s.slice(1);
const ours=P=>Object.keys(P).filter(i=>!isO(i)),theirs=P=>Object.keys(P).filter(isO),field=ids=>ids.filter(i=>i!=='gk'&&i!=='ogk');
const closest=(P,ids,p)=>{let b=null,d=999;for(const i of ids){const q=dist(P[i],p);if(q<d){d=q;b=i}}return{id:b,d}};

/* ---- can a foe reach the ball before it arrives? ---- */
function lane(P,a,b,foes,v=15){const L=dist(a,b),T=Math.max(.01,L/v);let margin=9,who=null,hit=null;
  for(const o of foes){if(segD(P[o],a,b)-Math.max(0,T-.3)*4.8-1>Math.min(margin,3))continue;for(let t=.1;t<=T;t+=.1){const q=lerp(a,b,t/T),m=dist(P[o],q)-(Math.max(0,t-.3)*4.8+1);if(m<margin){margin=m;who=o;hit=q}}}
  return{L,T,margin,who,hit}}

/* ================= DEFENSE =================
   A move = she runs to a spot while everyone else also moves once. Then their best attack from there is measured. */
const REACH=8.5,OPEN=.4,SOLID=.27;
function mateMoves(S){ // where her teammates go: one to the ball, the rest to the closest attacker
  const P=S.P,c=S.c,T={},us=field(ours(P)).filter(i=>i!=='me'),busy={};for(const a of field(theirs(P)))if(a!==c&&S.I[a].l!=='D'&&P[a][1]<P[c][1]+6){const n=closest(P,us,P[a]);if(n.d<8)busy[n.id]=1}const cost=i=>dist(P[i],P[c])+(P[i][1]>P[c][1]+1?3:0)+(busy[i]?6:0);
  let pr=[...us].sort((a,b)=>cost(a)-cost(b))[0];if(dist(P[pr],P[c])>12)pr=null;T.press=pr;T.to={};T.mark={};
  if(pr)T.to[pr]=step_(P[pr],toward(P[c],GOAL,1.5),7);
  const atk=field(theirs(P)).filter(i=>i!==c&&S.I[i].l!=='D'&&P[i][1]<P[c][1]+14),pool=us.filter(i=>i!==pr).concat('me'),pairs=[];
  for(const a of atk)for(const d of pool){const q=dist(P[a],P[d]);if(q<13)pairs.push([q+(P[d][1]>P[a][1]+3?4:0)+dist(P[a],GOAL)*.3,a,d])}pairs.sort((x,y)=>x[0]-y[0]);const ua={},ud={};
  for(const[,a,d]of pairs){if(ua[a]||ud[d])continue;ua[a]=d;ud[d]=a}
  T.mine=ud.me||null;
  for(const d of us){if(d===pr)continue;const a=ud[d];if(a){T.mark[d]=a;const g=toward(P[a],GOAL,2);T.to[d]=step_(P[d],lerp(g,P[c],.08),6)}else T.to[d]=step_(P[d],[P[d][0]+(P[c][0]-P[d][0])*.2,Math.max(9,Math.min(P[d][1],P[c][1]-2))],5)}
  for(const d in T.to)if(P[d][1]<P[c][1]&&T.to[d][1]>P[c][1]-1)T.to[d]=[T.to[d][0],Math.max(P[d][1],P[c][1]-1)];
  return T}
function after(S,pt){ // the position once everybody has moved
  const M=S.M||(S.M=mateMoves(S)),Q=cp(S.P),c=S.c;for(const i in M.to)Q[i]=inb(M.to[i]);Q.me=[...pt];
  Q.gk=[CX+(S.P[c][0]-CX)*.12,clamp(S.P[c][1]*.1,2,5)];
  const line=Math.min(...field(ours(Q)).map(i=>Q[i][1])),free=!M.press||dist(Q[M.press],S.P[c])>3.5;
  for(const a of field(theirs(Q))){const l=S.I[a].l,p=S.P[a];if(a===c){if(free)Q[a]=toward(p,GOAL,2.5);continue}
    const run=l==='F'?3.2:l==='A'?2.6:l==='M'?1.8:.8;let q=toward(p,[p[0]*.75+CX*.25,0],run);const on=Math.min(line,S.P[c][1],H/2);if(q[1]<on)q[1]=on;Q[a]=inb(q)}
  return Q}
const near01=q=>{const d=dist(q,GOAL);return clamp((37-d)/25)*(1-.4*clamp((Math.abs(q[0]-CX)-9*K)/(13*K)))};
function guarded(Q,q,T=0){let m=99,w=null;for(const d of field(ours(Q))){if(dist(Q[d],GOAL)>dist(q,GOAL)+1)continue;const g=dist(Q[d],q)-T*2.3;if(g<m){m=g;w=d}}return{f:m<2.2?.2:m<5?.2+(m-2.2)/2.8*.5:m<9?.7+(m-5)/4*.3:1,w,m}}
function threats(S,Q){ // every way they can hurt us from here, strongest first
  const c=S.c,b=Q[c],us=ours(Q),pr=closest(Q,field(us),b).d,tight=pr<2.6,out=[];
  for(const a of field(theirs(Q))){if(a===c)continue;
    const L=lane(Q,b,Q[a],us);if(L.L<(tight?17:32)&&L.L>3){const g=guarded(Q,Q[a],L.T);out.push({t:'pass',to:a,pt:Q[a],v:L.margin<0?0:near01(Q[a])*g.f*(.75+.25*clamp(L.margin/2)),raw:near01(Q[a])*g.f,L,g})}
    if(!tight&&Q[a][1]<b[1]+2&&(S.I[a].l!=='D')){const q=inb(toward(Q[a],[Q[a][0]*.6+CX*.4,0],7)),T=Math.max(dist(b,q)/17,dist(Q[a],q)/5.2);if(dist(b,q)<36&&q[1]>3){let reach=false,w=null;for(const d of us)if(dist(Q[d],q)<T*4.9-(d==='gk'?0:.4)){reach=true;w=w||d}const g=guarded(Q,q,T);out.push({t:'behind',to:a,pt:q,v:reach?0:near01(q)*Math.max(.5,g.f)*.95,raw:near01(q),L:{who:w,margin:reach?-1:1},g})}}}
  const e=toward(b,GOAL,6.5);let m=99,w=null;for(const d of field(us)){if(dist(Q[d],GOAL)>dist(b,GOAL)+.3)continue;const q=segD(Q[d],b,e);if(q<m){m=q;w=d}}
  out.push({t:'dribble',to:c,pt:e,v:near01(e)*(m<1.8?.15:m<4?.15+(m-1.8)/2.2*.55:m<6?.8:1),raw:near01(e),L:{who:w},g:{w,m}});
  return out.sort((x,y)=>y.v-x.v)}
/* hard rule: nobody near our goal may be left without a defender goal side of her */
function loose(S,Q){let w=null,over=0;for(const a of field(theirs(Q))){if(a===S.c||dist(Q[a],GOAL)>33||S.I[a].l==='D')continue;const g=guarded(Q,Q[a]),lim=Math.abs(Q[a][0]-CX)>14*K?7.5:5;if(ROLE==='dm'&&g.m<9&&g.w!=='me'&&segD(Q.me,Q[S.c],Q[a])<1.9&&dist(Q.me,Q[S.c])<dist(Q[a],Q[S.c])-1.8)continue; // the 6 cuts off the pass and a defender is close behind
  if(g.m-lim>over){over=g.m-lim;w=a}}return w}
function scoreD(S,pt){const Q=after(S,pt),t=threats(S,Q),lo=loose(S,Q);return{lo,pt,Q,t,top:t[0],s:t[0].v+.18*(t[1]?t[1].v:0)+.1*(t[2]?t[2].v:0)+dist(S.P.me,pt)*.0035+(lo?.15:0)}}
function bestSpot(S){let b=null;const me=S.P.me;const tryp=p=>{if(dist(p,me)>REACH||p[0]<3||p[0]>W-3||p[1]<3||p[1]>H*.63)return;const e=scoreD(S,p);if(!b||e.s<b.s)b=e};
  tryp([...me]);for(let r=2.8;r<=REACH;r+=2.8)for(let k=0;k<12;k++)tryp([me[0]+Math.cos(k*.5236)*r,me[1]+Math.sin(k*.5236)*r]);
  const p=b.pt;for(let x=-1.4;x<=1.4;x+=1.4)for(let y=-1.4;y<=1.4;y+=1.4)tryp([p[0]+x,p[1]+y]);return b}
/* the number 6 screens first: if standing in the passing lane is as safe as marking, choose the lane */
function shield(S,stay,b){const t=stay.top;if(ROLE!=='dm'||t.t!=='pass'||S.I[t.to].l==='M')return b;let z=null;const a=stay.Q[S.c],q=stay.Q[t.to];
  for(const k of[.4,.5,.6,.7]){const p=lerp(a,q,k);if(dist(p,S.P.me)>REACH||dist(p,a)<3||p[1]>S.P[S.c][1])continue;const e=scoreD(S,p);if(!e.lo&&e.top.v<=SOLID&&e.s<b.s+.14&&(!z||e.s<z.s))z=e}return z||b}
const gradeD=v=>v>=OPEN?'no':v>SOLID+.04?'safe':'good';
const leftFree=(S,e)=>{const t=e.top,n=Cap(nm(S,t.to));return t.t==='dribble'?`${n} can dribble straight at your goal.`:t.t==='behind'?`The ball goes past you and ${nm(S,t.to)} runs onto it.`:`${n} is left free.`};
function solveD(S){ // options, best move and the idea behind it
  S.M=mateMoves(S);const me=S.P.me,c=S.c,stay=scoreD(S,[...me]);if(stay.top.v<OPEN)return null;const far=scoreD(S,[-99,-99]);let un=0;for(const a of field(theirs(S.P))){if(a===S.c||S.I[a].l==='D'||dist(far.Q[a],GOAL)>33)continue;if(guarded(far.Q,far.Q[a]).m>(Math.abs(far.Q[a][0]-CX)>14*K?7.5:5))un++}if(un>1)return null;const b=shield(S,stay,bestSpot(S)),dx=b.pt[0]-me[0],dy=b.pt[1]-me[1],t=stay.top,bp=S.P[c],wide=Math.abs(bp[0]-CX)>11.5*K;
  if(b.lo||b.top.v>SOLID||stay.top.v<OPEN||dist(me,b.pt)<3)return null;
  const cutBy=t.t==='pass'&&b.t.find(x=>x.t==='pass'&&x.to===t.to),pr=S.M.press,back=pr==='lb'||pr==='rb';let tag;
  const dT=dist(b.pt,b.Q[t.to]),inLane=(()=>{const a=b.Q[c],z=b.Q[t.to],l=dist(a,z);return segD(b.pt,a,z)<1.9&&dist(b.pt,a)<l-1.8})(),blocks=cutBy&&cutBy.L.margin<0&&cutBy.L.who==='me'&&inLane;
  if(t.t==='dribble')tag='delay';else if(dist(b.pt,bp)<4.6)tag='press';else if(blocks&&(ROLE==='dm'||dT>5)&&S.I[t.to].l!=='M')tag='screen';else if(t.t==='behind'&&dy<-1.8&&-dy>Math.abs(dx)*.55)tag='drop';else if(wide&&back&&bp[1]<27&&Math.sign(dx)===Math.sign(bp[0]-me[0]))tag='cover';else if(Math.abs(bp[0]-CX)>7*K&&Math.abs(dx)>3.2&&Math.abs(b.pt[0]-bp[0])<Math.abs(me[0]-bp[0])&&Math.abs(dx)>Math.abs(dy)*1.15&&Math.sign(dx)===Math.sign(bp[0]-me[0]))tag='slide';else if(dy>2.6&&dy>Math.abs(dx)*.8&&t.to!==c)tag='step';else tag='runner';
  if((tag==='step'||tag==='runner')&&dT>6.5)return null;
  const T=nm(S,t.to),NAME={press:'Close down '+nm(S,c),screen:'Block the pass to '+T,delay:'Get in front of '+T,drop:'Drop back',cover:`Cover behind ${nm(S,pr||'lb')}`,slide:`Slide over to the ${dx<0?'left':'right'}`,step:'Step up on '+T,runner:'Pick up '+T},
  WHY={press:`She has no time to look up, so the ball never gets to ${T}.`,screen:`You stand in the lane, so the ball cannot reach ${T}.`,delay:ROLE==='dm'?`${Cap(T)} has open grass in front of her. Now you are in it.`:`Nobody is between ${T} and the goal. You are.`,drop:`Now you get there before ${T}.`,cover:`If ${pr?nm(S,pr):'she'} gets beaten, you are there. ${Cap(T)} is covered too.`,slide:`The line moves with the ball. ${Cap(T)} is not free anymore.`,step:`${Cap(T)} cannot turn and run at you.`,runner:`Everybody else has someone. ${Cap(T)} was free.`};
  const O=[{...b,id:'best',g:'best',name:NAME[tag],why:WHY[tag]}],add=(id,pt,name)=>{pt=inb(dist(pt,me)>REACH?toward(me,pt,REACH):pt);if(O.some(o=>dist(o.pt,pt)<3.3))return;const e=scoreD(S,pt),g0=gradeD(e.top.v),g=g0==='good'&&e.lo?'safe':g0;O.push({...e,id,g,name,why:g==='no'?leftFree(S,e):g==='good'?`Works too. Nobody is free.`:`It holds for now, but ${e.lo?nm(S,e.lo)+' has nobody close to her':e.top.t==='dribble'?`${nm(S,c)} has room to run`:`${nm(S,e.top.to)} has some room`}.`})};
  add('stay',[...me],'Stay where you are');add('ball',toward(bp,GOAL,1.2),`Go to the ball`);
  const near=field(theirs(S.P)).filter(a=>a!==c&&a!==t.to&&S.I[a].l!=='D').sort((x,y)=>dist(S.P[x],me)-dist(S.P[y],me))[0];if(near)add('mark',toward(S.P[near],GOAL,1.8),`Mark ${nm(S,near)}`);
  add('goal',[CX,6],'Run back to your goal');
  const opts=[O[0],...O.slice(1).sort((x,y)=>(x.g==='no'?0:1)-(y.g==='no'?0:1)).slice(0,3)];if(!opts.some(o=>o.g==='no'))return null;
  const A={side:'def',tag,opts,best:O[0],stay,threat:t,danger:t.v,pr,mates:S.M.to};return soundD(S,A)?A:null}
function freeD(S,A,p){const me=S.P.me;p=inb(dist(p,me)>REACH?toward(me,p,REACH):p);const e=scoreD(S,p);let g=gradeD(e.top.v);if(g==='good')g=e.lo?'safe':dist(p,A.best.pt)<2.2?'best':g;return{...e,id:'free',g,name:'Your own spot',why:g==='no'?leftFree(S,e):g==='safe'?`It holds for now, but ${nm(S,e.lo||e.top.to)} has some room.`:'Nobody is free. Good spot.'}}
/* their reply */
function replyD(S,o,depth,tries=0){
  const Q=o.Q,c=S.c,t=o.top;
  if(o.g==='no'){const end=t.pt,who=t.to,Z=cp(Q);Z[who]=[...end];const seg=[{d:1.5,P:Q,b:c}];seg.push(t.t==='dribble'?{d:1,P:Z,b:c,cap:`${Cap(nm(S,c))} dribbles through`}:{d:Math.max(.5,dist(Q[c],end)/17),P:Z,b:who,cap:`${Cap(nm(S,c))} finds ${nm(S,who)}`});
    const W=cp(Z),near=dist(end,GOAL)>15?toward(end,GOAL,dist(end,GOAL)-12):end;W[who]=near;if(near!==end)seg.push({d:.9,P:W,b:who});seg.push({d:.45,P:W,shot:1,b:[near[0]<CX?CX+2.1:CX-2.1,-1.2],cap:'Shot!'});return{end:'bad',seg}}
  const us=ours(Q),opt=[];
  for(const a of theirs(Q)){if(a===c)continue;const L=lane(Q,Q[c],Q[a],us);if(L.margin>.25&&L.L>4&&L.L<27)opt.push({a,L})}
  const wantEnd=depth>=3;
  if(!wantEnd)for(const{a,L}of shuffle(opt).slice(0,7)){if(a==='ogk')continue;const N={...S,P:cp(Q),c:a,M:null};const A=solveD(N);if(!A)continue;return{end:null,next:N,A,seg:[{d:1.5,P:Q,b:c},{d:Math.max(.45,L.L/15),P:Q,b:a,cap:`${Cap(nm(S,c))} passes to ${nm(S,a)}`}]}}
  /* nothing on: they force it and lose it, or go back */
  const cut=threats(S,Q).filter(x=>x.t!=='dribble'&&x.v===0&&x.L.who&&x.L.hit).sort((x,y)=>(y.L.who==='me')-(x.L.who==='me')||y.raw-x.raw)[0];
  const bk=opt.sort((x,y)=>Q[y.a][1]-Q[x.a][1])[0];
  if(cut&&!(bk&&cut.L.who!=='me'&&R()<.5)){const Z=cp(Q);Z[cut.L.who]=[...cut.L.hit];return{end:'won',who:cut.L.who,seg:[{d:1.5,P:Q,b:c},{d:Math.max(.4,dist(Q[c],cut.L.hit)/15),P:Z,b:cut.L.who,cap:cut.L.who==='me'?'You win it!':`${Cap(nm(S,cut.L.who))} wins it`}]}}
  if(bk)return{end:'back',seg:[{d:1.5,P:Q,b:c},{d:Math.max(.45,bk.L.L/15),P:Q,b:bk.a,cap:`${Cap(nm(S,c))} has to go back to ${nm(S,bk.a)}`}]};
  const pr=closest(Q,field(us),Q[c]).id,Z=cp(Q);Z[pr]=toward(Q[c],GOAL,.6);return{end:'won',who:pr,seg:[{d:1.5,P:Q,b:c},{d:.5,P:Z,b:pr,cap:pr==='me'?'You win it!':`${Cap(nm(S,pr))} wins it`}]}}
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};

/* ================= OFFENSE =================
   A pass counts only if it arrives, the receiver has room after they react, and she has somewhere to go next. */
function react(S,P,at,T){ // how they move while the ball travels
  const Q=cp(P),o=field(theirs(P)),s=o.slice().sort((a,b)=>dist(P[a],at)-dist(P[b],at)),m=Math.min(7,3.9*(T+.45));
  s.forEach((i,k)=>{Q[i]=k===0?step_(P[i],toward(at,OGOAL,dist(P[i],at)>2?1.6:.01),Math.max(0,Math.min(m,dist(P[i],at)-1.6))):k===1?step_(P[i],toward(at,OGOAL,5),m*.6):inb([P[i][0]+(at[0]-P[i][0])*.1,P[i][1]+(at[1]>P[i][1]?1.2:0)])});return Q}
/* offside: in their half, past the ball and past their last defender */
const isOff=(P,i,from)=>P[i][1]>H/2&&P[i][1]>P[from][1]+.3&&P[i][1]>Math.max(...field(theirs(P)).map(k=>P[k][1]))+.4;
function passO(S,P,from,to,deep=1){
  const a=P[from],b=P[to],fo=field(theirs(P)),L=lane(P,a,b,fo),e={id:to,to,L:L.L,T:L.T,who:L.who,hit:L.hit,margin:L.margin,pt:b};
  e.far=FIELD===11?32:28;if(to!=='gk'&&isOff(P,to,from)){e.v=0;e.no='offside';e.beaten=0;return e}e.beaten=fo.filter(o=>P[o][1]>a[1]-.5&&P[o][1]<b[1]-1).length;if(L.margin<0){e.v=0;e.no='cut';return e}if(L.L>e.far){e.v=.1;e.no='far';return e}if(L.L<4){e.v=.15;e.no='close';return e}
  const n=closest(P,fo,b);e.near=n.id;e.space=Math.max(0,n.d-L.T*3.4);const Q=react(S,P,b,L.T);e.Q=Q;let on=0;
  if(deep){for(const i of ours(Q)){if(i===to)continue;const x=passO(S,Q,to,i,0);if(x.v>on){on=x.v;e.next=i}}}else on=.5;e.on=on;
  if(e.space<1.6&&(on<.42||b[1]<30)){e.v=.14;e.no='trap';return e}
  e.v=.16+.16*clamp(L.margin/2.5)+.2*clamp(e.space/7)+.3*clamp(e.beaten/5)+.2*clamp(on/.7)-(to==='gk'?.06:0);if(e.space<3)e.v=Math.min(e.v,.4);return e}
function carryO(S,P,k){const a=P.me,b=inb([a[0]+Math.cos(k)*7,a[1]+Math.sin(k)*7]),fo=field(theirs(P)),e={id:'carry',pt:b,L:dist(a,b)};let hit=null;
  for(let t=.1;t<=1.6;t+=.1){const q=lerp(a,b,t/1.6);for(const o of fo)if(dist(P[o],q)<Math.max(0,t-.3)*4+1.3){hit=o;break}if(hit)break}
  if(hit){e.v=0;e.no='tackle';e.who=hit;return e}
  const Q=react(S,P,b,.9);Q.me=b;e.Q=Q;let m=0;for(const i of ours(Q)){if(i==='me')continue;const x=passO(S,Q,'me',i,1);if(x.v>m){m=x.v;e.next=i;e.nb=x.beaten}}
  e.space=closest(Q,fo,b).d;const n=closest(P,fo,b);e.drew=n.id;e.v=m*.97-(b[1]<a[1]?.06:0)-(b[1]<9?.1:0);return e}
const dir8=(a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1];return Math.abs(dx)<3?(dy>0?'forward':'back'):dx>0?(dy>2.500?'up the right':'to the right'):dy>2.5?'up the left':'to the left'};
const gradeO=(v,b)=>v<.3?'no':v>=b-.1?'good':'safe',plural=(n,w)=>n+' '+w+(n===1?'':'s'),yd=n=>plural(Math.max(1,Math.round(n)),'yard');
function whyO(S,e){
  if(e.no==='cut')return`${Cap(nm(S,e.who))} gets to that pass first.`;if(e.no==='offside')return'She is offside, past their last defender.';if(e.no==='far')return'Too far to kick it safely.';if(e.no==='close')return'Too close. It does not help.';if(e.no==='trap')return`${Cap(nm(S,e.near))} traps her right away.`;if(e.no==='tackle')return`${Cap(nm(S,e.who))} gets to you first.`;
  if(e.v<.3)return e.id==='carry'?'From there you have nobody good to pass to.':`${Cap(nm(S,e.near))} closes her down and she has nowhere to go.`;
  if(e.id==='carry')return`Open grass. When ${nm(S,e.drew)} comes to you, ${nm(S,e.next)} is open.`;
  return`${e.space<3?'Only ':''}${yd(e.space)} of room.${e.beaten>1?` It gets past ${e.beaten} red players.`:e.pt[1]<S.P.me[1]-4?' Goes backward, but keeps the ball.':''}`}
function solveO(S){
  const P=S.P;
  if(S.c==='me'){
    const ps=ours(P).filter(i=>i!=='me').map(i=>passO(S,P,'me',i)).sort((a,b)=>b.v-a.v);let c=null;if(!ps.some(e=>e.v<.3))return null;for(let k=0;k<12;k++){const e=carryO(S,P,k*Math.PI/6);if(!c||e.v>c.v)c=e}
    const pb=ps[0],pr=closest(P,field(theirs(P)),P.me),useC=c.v>pb.v+.05&&pr.d>7.5,b=useC?c:pb;if(b.v<.46)return null;if(!useC&&b.to!=='gk'&&b.space<3)return null;
    let tag;if(useC)tag='draw';else if(b.to==='gk'||ROLE==='dm'&&b.pt[1]<P.me[1]-4)tag='keeper';else{const left=field(theirs(P)).filter(o=>(P[o][0]<P.me[0])===(b.pt[0]<P.me[0])).length;tag=b.beaten>=3&&Math.abs(b.pt[0]-P.me[0])<16?'split':Math.abs(b.pt[0]-P.me[0])>11&&left<=3?'switch':'free'}
    const O=[],put=(e,g)=>{if(O.length<4&&!O.some(o=>o.id===e.id))O.push({...e,g,name:e.id==='carry'?'Dribble '+dir8(P.me,e.pt):'Pass to '+nm(S,e.to),why:whyO(S,e)})};
    put(b,'best');const bad=ps.filter(e=>e.v<.3).sort((x,y)=>(x.L>25)-(y.L>25)||y.pt[1]-x.pt[1]);if(!bad.length)return null;put(bad[0],'no');for(const e of[...ps,c].filter(e=>e.v>=.3&&e!==b).sort((x,y)=>y.v-x.v).slice(0,1))put(e,gradeO(e.v,b.v));if(bad[1])put(bad[1],'no');else if(!useC&&c.v>.3)put(c,gradeO(c.v,b.v));
    const A={side:'off',ball:1,tag,opts:O,best:O[0],press:pr,ctrl:b.v,bad:bad[0],all:ps};return soundO(S,A)?A:null}
  /* a teammate has it and needs help */
  const r=S.c,at=P[r],fo=field(theirs(P)),oth=ours(P).filter(i=>i!=='me'&&i!==r).map(i=>passO(S,P,r,i)),ob=Math.max(...oth.map(e=>e.v));if(ob>.4)return null;
  const st=fo.filter(o=>S.I[o].l==='F'||S.I[o].l==='A').sort((a,b)=>P[a][1]-P[b][1])[0];
  const ev=p=>{const N=cp(P);N.me=p;const e=passO(S,N,r,'me');const back=field(ours(N)).some(i=>N[i][1]<P[st][1]+1.5&&dist(N[i],P[st])<14);const crowd=field(ours(P)).some(i=>i!=='me'&&i!==r&&dist(P[i],p)<5.2);e.left=!back;e.crowd=crowd;e.v2=e.v-(back?0:.35)-(crowd?.2:0)-(dist(p,at)<6.5?.2:0)-dist(p,P.me)*.003;e.pt=p;return e};
  const stay=ev([...P.me]);if(stay.v2>.3)return null;let b=null;for(let d=0;d<=9;d+=2.25)for(let k=0;k<(d?12:1);k++){const p=inb([P.me[0]+Math.cos(k*.4488)*d,P.me[1]+Math.sin(k*.4488)*d]);if(p[1]<5)continue;const e=ev(p);if(!b||e.v2>b.v2)b=e}
  if(b.v2<.48||dist(b.pt,P.me)<3)return null;
  const O=[{...b,id:'best',g:'best',name:'Get open '+dir8(P.me,b.pt),why:`No red player in the way, and ${yd(b.space)} of room.`}],add=(id,p,name)=>{p=inb(p);if(O.some(o=>dist(o.pt,p)<3.3))return;const e=ev(p),g=e.v2<.3?'no':gradeO(e.v2,b.v2);O.push({...e,id,g,name,why:e.left&&g==='no'&&e.v>=.3?`You leave ${nm(S,st)} alone behind you.`:e.no==='cut'?`${Cap(nm(S,e.who))} blocks the pass to you.`:e.no==='trap'?`${Cap(nm(S,e.near))} traps you there.`:e.no==='close'?'Too close. One red player can guard you both.':e.no==='far'?'Too far away to help.':e.crowd?'A teammate is already there.':g==='no'?'Too close. It does not help her.':`She can find you, with ${yd(e.space)} of room.`})};
  add('stay',[...P.me],'Stay where you are');add('close',toward(at,P.me,3.4),'Run right next to her');add('up',[P.me[0]+(P.me[0]<CX?3:-3),P.me[1]+9],'Run up the field');
  const near=closest(P,fo,at),A={side:'off',ball:0,tag:'angle',opts:O,best:O[0],press:near,ctrl:b.v2,st,stay};return soundO(S,A)?A:null}
function freeO(S,A,p,id){const P=S.P;if(A.ball){let e;if(id&&id!=='me')e=passO(S,P,'me',id);else e=carryO(S,P,Math.atan2(p[1]-P.me[1],p[0]-P.me[0]));const g=A.opts.find(o=>o.id===e.id&&(o.id!=='carry'||dist(o.pt,e.pt)<3));return g||{...e,g:gradeO(e.v,A.best.v),name:e.id==='carry'?'Dribble '+dir8(P.me,e.pt):'Pass to '+nm(S,e.to),why:whyO(S,e)}}
  const N=cp(P);p=dist(p,P.me)>9?toward(P.me,p,9):p;N.me=inb(p);const e=passO(S,N,S.c,'me'),back=field(ours(N)).some(i=>N[i][1]<P[A.st][1]+1.5&&dist(N[i],P[A.st])<14),v=e.v-(back?0:.35),g=dist(p,A.best.pt)<2.2?'best':v<.3?'no':gradeO(v,A.best.v2);return{...e,pt:N.me,id:'free',g,v2:v,name:'Your own spot',why:g!=='no'?`She can find you, with ${yd(e.space||1)} of room.`:e.v>=.3?`You leave ${nm(S,A.st)} alone behind you.`:whyO(S,{...e,near:e.near})}}
function advance(S,Q){ // teammates push up to give options
  const N=cp(Q);for(const i of field(ours(Q))){if(i==='me'||i===S.c)continue;const l=S.I[i].l;const lim=Math.max(H/2,N[S.c]?N[S.c][1]:0,...field(theirs(Q)).map(k=>Q[k][1]));N[i]=inb([Q[i][0],Math.max(Q[i][1],Math.min(H-8,lim-.5,Q[i][1]+(l==='D'?1:2)))])}return N}
function replyO(S,A,o,depth){
  const P=S.P;
  if(A.ball){
    if(o.g==='no'){const w=(o.id==='carry'?o.who:o.no==='cut'?o.who:o.near)||closest(P,field(theirs(P)),o.pt).id,at=o.no==='cut'?o.hit:o.pt,Z=cp(P),seg=[];
      if(o.id==='carry'){Z.me=toward(P.me,o.pt,3);Z[w]=toward(Z.me,P[w],1);seg.push({d:.9,P:Z,b:'me'},{d:.3,P:Z,b:w,cap:`${Cap(nm(S,w))} takes it`})}
      else if(o.no==='cut'){Z[w]=[...at];seg.push({d:Math.max(.5,dist(P.me,at)/14),P:Z,b:w,cap:`${Cap(nm(S,w))} cuts it out`})}
      else if(o.no==='offside'){seg.push({d:Math.max(.5,o.L/15),P:Z,b:o.to,cap:'Offside! It is their ball.'})}
      else if(o.no==='far'||o.no==='close'){const n=closest(P,field(theirs(P)),o.pt).id;Z[n]=toward(o.pt,P[n],.5);seg.push({d:o.no==='far'?1.6:.6,P:Z,b:n,cap:`${Cap(nm(S,n))} gets it`})}
      else{Z[w]=toward(o.pt,P[w],1.4);seg.push({d:Math.max(.5,o.T),P:Z,b:o.to},{d:.6,P:Z,b:w,cap:`${Cap(nm(S,w))} takes it off her`})}
      return{end:'lost',seg}}
    if(o.id==='carry'){const N={...S,P:o.Q,c:'me'},B=solveO(N);const seg=[{d:1.5,P:o.Q,b:'me',cap:'You drive into the space'}];if(B&&depth<3)return{end:null,next:N,A:B,seg};const x=passO(S,o.Q,'me',o.next),Z=x.Q||o.Q;return{end:'keep',to:o.next,seg:[...seg,{d:Math.max(.5,x.T),P:Z,b:o.next,cap:`and ${nm(S,o.next)} is open`}]}}
    const seg=[{d:Math.max(.5,o.T),P:o.Q,b:o.to,cap:o.to==='gk'?'Safe. Now we start again.':`${Cap(nm(S,o.to))} has it`}],N={...S,c:o.to,P:null};N.P=advance(N,o.Q);
    if(o.beaten>=4||o.pt[1]>H*.6)return{end:'broke',n:o.beaten,seg:[...seg,...run(N,o.to)]};
    if(depth<3){const B=solveO(N);if(B)return{end:null,next:N,A:B,seg:[...seg,{d:.6,P:N.P,b:o.to}]}}
    const nx=ours(N.P).filter(i=>i!=='me'&&i!==o.to&&i!=='gk').map(i=>passO(S,N.P,o.to,i)).sort((a,b)=>b.v-a.v)[0];
    if(nx&&nx.v>.42)return{end:'keep',to:nx.to,seg:[...seg,{d:.5,P:N.P,b:o.to},{d:Math.max(.5,nx.T),P:nx.Q,b:nx.to,cap:`Then on to ${nm(S,nx.to)}`}]};
    return{end:'keep',to:o.to,seg:[...seg,{d:.5,P:N.P,b:o.to}]}}
  const N=cp(P);N.me=[...o.pt];const r=S.c;
  if(o.g==='no'){const w=A.press.id,Z=cp(N);Z[w]=toward(P[r],P[w],1.3);const seg=[{d:1.3,P:Z,b:r},{d:.35,P:Z,b:w,cap:`${Cap(nm(S,w))} takes it. She had no one to pass to.`}];
    if(o.left&&o.v>=.3){const st=A.st,Y=cp(Z);Y[st]=toward(P[st],GOAL,6);seg.push({d:1,P:Y,b:st,cap:`${Cap(nm(S,st))} is all alone`})}return{end:'lost',seg}}
  const x=passO(S,N,r,'me'),M={...S,P:x.Q||N,c:'me'},seg=[{d:1.2,P:N,b:r},{d:Math.max(.5,x.T),P:M.P,b:'me',cap:`${Cap(nm(S,r))} finds you`}];if(depth<3){const B=solveO(M);if(B)return{end:null,next:M,A:B,seg}}
  return{end:'keep',to:'me',seg}}
function run(S,i){const N=cp(S.P),p=S.P[i];N[i]=inb([p[0]+(CX-p[0])*.15,Math.min(H-6,p[1]+6)]);return[{d:1.1,P:N,b:i,cap:`${Cap(nm(S,i))} is away!`}]}

/* ================= SOCCER RULES =================
   A position is only shown if the recommended move also passes these plain coaching checks. */
function soundD(S,A){
  const P=S.P,c=S.c,b=P[c],Q=A.best.Q,pt=A.best.pt,me=P.me,us=field(ours(P)),th=field(theirs(P)),mates=us.filter(i=>i!=='me'),last=Math.min(...us.map(i=>P[i][1]));
  if(th.some(a=>a!==c&&P[a][1]<Math.min(last,b[1],H/2)-.6))return false; // nobody starts offside
  if(pt[1]>b[1]+.8)return false; // stay goal side of the ball
  const from=A.threat.t==='dribble'?b:P[A.threat.to];if(dist(from,GOAL)>35.5)return false; // it has to matter
  if(['press','delay'].includes(A.tag)&&mates.some(i=>P[i][1]<b[1]+1&&dist(P[i],b)+1<dist(me,b)&&dist(P[i],b)<8))return false; // closest player goes
  const inner=i=>Math.abs(Q[i][0]-CX)<11*K&&dist(Q[i],GOAL)<dist(Q[c],GOAL);if(ROLE==='cb'&&!us.some(inner))return false; // middle is never empty
  const pr=Math.min(...mates.map(i=>dist(Q[i],Q[c])));if(A.tag==='step'&&pr>4.8||A.tag==='drop'&&pr<2.4)return false; // step when pressed, drop when free
  if(ROLE==='cb'&&A.tag==='press'&&th.some(a=>a!==c&&dist(Q[a],GOAL)<26&&Math.abs(Q[a][0]-CX)<12*K&&!mates.some(i=>dist(Q[i],Q[a])<4.9&&dist(Q[i],GOAL)<dist(Q[a],GOAL)+1)))return false; // never leave a striker to press
  if(ROLE==='cb'&&A.tag==='press'&&(mates.filter(i=>dist(Q[i],GOAL)<dist(Q[c],GOAL)-2).length<2||dist(b,GOAL)>34))return false; // a center back presses only with cover behind her
  if(us.some(i=>us.filter(j=>j!==i&&dist(Q[i],Q[j])<2).length>1))return false; // no bunching
  return true}
function soundO(S,A){
  const P=S.P,o=A.best,me=P.me,us=field(ours(P)),th=field(theirs(P)),b=P[S.c],gap=(p,q=th)=>Math.min(...q.map(i=>dist(P[i],p)));
  if(us.some(i=>i!=='me'&&i!==S.c&&isOff(P,i,S.c)))return false;
  if(!A.ball)return gap(o.pt)>=4.2&&o.space>=3.6&&dist(o.pt,b)>=6.3&&!us.some(i=>i!=='me'&&i!==S.c&&dist(P[i],o.pt)<5)&&(ROLE!=='cb'||o.pt[1]<=b[1]+1.5);
  if(o.id==='carry'){const cover=us.some(i=>i!=='me'&&P[i][1]<me[1]+1&&Math.abs(P[i][0]-me[0])<18),n=gap(o.pt);return n>=4.2&&(cover||n>=7.2)&&o.pt[1]>=me[1]-1.5&&!(me[1]<14&&Math.abs(o.pt[0]-CX)<7&&n<8.2)}
  const t=P[o.to];if(o.L>(FIELD===11?30:26))return false;
  if((me[0]-CX)*(t[0]-CX)<0&&Math.max(me[1],t[1])<15.2&&th.some(i=>segD(P[i],me,t)<5.1))return false; // not across our own goal
  if(o.to==='gk'?gap(t)<9.2:gap(t)<4.8||o.space<3.6)return false;
  const tight=Math.min(...th.map(i=>segD(P[i],toward(me,t,2.5),t)));if(o.L>14&&tight<3.1)return false; // long passes need a clear lane
  if(o.L>18&&o.pt[1]>me[1]+10&&o.space<6&&us.some(i=>i!=='me'&&i!==o.to&&dist(P[i],me)<19&&gap(P[i])>9&&Math.min(...th.map(j=>segD(P[j],me,P[i])))>4.5))return false; // do not force it when someone is wide open
  if(A.tag==='keeper'&&us.some(i=>i!=='me'&&P[i][1]>me[1]+4&&dist(P[i],me)<24&&!isOff(P,i,'me')&&Math.min(...th.map(j=>segD(P[j],me,P[i])))>4.4&&gap(P[i])>6.9))return false; // look forward first
  return true}
