const ZONES={long:[[8,5,31,11]],wings:[[0,8,10,26],[37,8,10,26]],poss:[[11,14,25,10]],middle:[[13,12,21,14]],counter:[[12,9,23,20]],press:[[8,27,31,9]],two:[[0,12,10,18],[37,12,10,18]],one:[[0,10,14,24]],block:[[4,17,39,10]],packed:[[0,14,10,30],[37,14,10,30]]};
const J=(p,r=1.5)=>inb([p[0]+rnd(-r,r),p[1]+rnd(-r,r)]);
function sep(P){const ids=Object.keys(P);for(let n=0;n<6;n++)for(const a of ids)for(const b of ids){if(a>=b)continue;const d=dist(P[a],P[b]);if(d<2.7&&a!=='me'&&b!=='me'){const k=(2.8-d)/2+.05,q=d<.1?[1,0]:[(P[a][0]-P[b][0])/d,(P[a][1]-P[b][1])/d];P[a]=inb([P[a][0]+q[0]*k,P[a][1]+q[1]*k]);P[b]=inb([P[b][0]-q[0]*k,P[b][1]-q[1]*k])}}}
function lanesOf(I,ids,L){return ids.filter(i=>isO(i)&&L.includes(I[i].l))}
function makeD(st,our){
  const Y=styleOf('def',st),I=roster(our,Y.f),P={},S={side:'def',st,our,I,P},ids=Object.keys(I),L=(...l)=>lanesOf(I,ids,l),big=FIELD===11?1.15:1,flip=R()<.5;let c,ball,line;
  const wide=L('F','A','M').sort((a,b)=>I[a].x-I[b].x),xc=(a,b)=>[rnd(CX-a*K,CX+a*K),b],cen=L('A','M','F').filter(i=>Math.abs(I[i].x-CX)<9*K);
  if(st==='long'){c=any([...L('D'),...L('M')]);ball=[clamp(I[c].x+rnd(-5,5),5,W-5),rnd(32,46)*big];line=rnd(17,27)*big}
  else if(st==='wings'){const w=R()<.75;c=w?(flip?wide[0]:wide[wide.length-1]):any(cen);ball=w?[I[c].x<CX?rnd(4,9):W-rnd(4,9),rnd(13,32)]:xc(10,rnd(28,38));line=Math.max(9,Math.min(22*big,ball[1]-rnd(3,8)))}
  else if(st==='counter'){c=any(cen);ball=xc(10,rnd(27,40)*big);line=rnd(14,24)*big}
  else{c=any([...L('M'),...L('M','A'),...(st==='poss'?L('F','A').filter(i=>I[i].p!=='ST'):[])]);const f=I[c].l==='F';ball=[clamp(I[c].x+rnd(-4,4),5,W-5),f?rnd(15,28):rnd(25,38)];line=Math.max(10,Math.min(23*big,ball[1]-rnd(7,12)))}
  line=Math.min(line,ball[1]-2);
  for(const i of ids){const l=I[i].l,x=I[i].x;
    if(i==='gk')P[i]=[CX,3.5];else if(i==='ogk')P[i]=[CX,H-6];
    else if(isO(i)){const y=l==='F'?line+rnd(-.5,4):l==='A'?line+rnd(5,10):l==='M'?Math.max(line+8,ball[1]+rnd(-5,4)):ball[1]+rnd(8,14);P[i]=J([x,Math.min(H-10,y)],2.2)}
    else{const y=l==='D'?line+(i==='me'?-.5:rnd(0,2)):l==='M'?line+rnd(8,12):l==='A'?line+rnd(12,17):line+rnd(20,26);P[i]=J([CX+(x+(ball[0]-CX)*.3-CX)*(st==='middle'&&FIELD===11?(l==='D'?.66:.6):.86),y],1.6)}}
  P[c]=ball;
  if(st==='counter'){const keepers=ROLE==='dm'?['lb','rb','c4','c5'].filter(i=>P[i]).sort(()=>R()-.5).slice(0,FIELD===11?3:2):FIELD===11?['c5',flip?'lb':'rb']:R()<.5?[flip?'lb':'rb']:[];for(const i of field(ours(P)))if(i!=='me'&&!keepers.includes(i))P[i]=inb([P[i][0],Math.min(H-12,ball[1]+rnd(2,11))])}
  if(ROLE==='dm'&&R()<.85){const h=closest(P,field(ours(P)).filter(i=>i!=='me'&&I[i].l!=='D'),ball).id;if(h)P[h]=J(toward(ball,GOAL,rnd(2.8,5)),1.2)}
  P.me=inb([clamp(P.me[0]+rnd(-7,7),8,W-8),clamp(P.me[1]+rnd(-4,6),6,ROLE==='dm'?H*.6:36*big)]);sep(P);
  {const ln=Math.min(...field(ours(P)).map(i=>P[i][1]),H/2);for(const i of field(theirs(P)))if(i!==c&&P[i][1]<Math.min(ln,ball[1])-.3)P[i][1]=Math.min(ln,ball[1])+rnd(-.2,1.5)}
  for(const i in P)if(i!=='me'&&dist(P[i],P.me)<2.6)return null;
  S.c=c;return S}
function makeO(st,our,support){
  const Y=styleOf('off',st),I=roster(our,Y.f),P={},S={side:'off',st,our,I,P},ids=Object.keys(I),dm=ROLE==='dm';
  const low=st==='block'||st==='packed',by=low?rnd(17,31):rnd(9,20),holders=dm?['lb','rb','c4','c5']:['lb','rb'],c=support?any(holders.filter(i=>I[i])):'me';
  for(const i of ids){if(isO(i)||i==='gk')continue;const l=I[i].l,x=I[i].x;P[i]=J([x,l==='D'?by+(i==='me'?0:rnd(0,5)):l==='M'?by+rnd(9,14):l==='A'?by+rnd(14,20):by+rnd(22,28)],2)}
  P.gk=[CX,clamp(by-11,3.5,8)];P.me=dm?[clamp(I.me.x+rnd(-8,8),CX-12*K,CX+12*K),by+rnd(8,13)]:[clamp(I.me.x+rnd(-8,8),CX-12*K,CX+12*K),by];
  const sd=c==='me'?(R()<.5?-1:1):I[c].x<CX?-1:1;if(c==='lb')P[c]=[rnd(4,9),by+rnd(1,7)];if(c==='rb')P[c]=[W-rnd(4,9),by+rnd(1,7)];const ball=c==='me'?P.me:P[c];P.ogk=[CX,H-4];
  const h={press:[6,14,25],two:[7,16,27],one:[7,17,28],block:[rnd(9,13),rnd(19,23),rnd(28,32)],packed:[rnd(9,12),rnd(16,20),rnd(28,32)]}[st];
  for(const i of ids){if(!isO(i)||i==='ogk')continue;const l=I[i].l;let y=by+(l==='F'?h[0]:l==='A'?13:l==='M'?(st==='one'&&FIELD===9?21:h[1]):h[2]);let p=J([CX+(I[i].x-CX)*(low?.82:.9)+(ball[0]-CX)*.3,Math.min(H-8,y)],1.8);
    const m=closest(P,field(ours(P)).filter(q=>q!=='me'),p);if(m.d<13&&l!=='F')p=lerp(p,toward(P[m.id],ball,l==='D'?-1.5:2.2),st==='press'?.6:.42);P[i]=inb(p)}
  if(st==='one')P.o9=inb([P.me[0]+sd*rnd(4,7),P.me[1]+(dm?rnd(-6,5):rnd(3,6))]);
  if(st==='press'){const f=lanesOf(I,ids,['F']).sort((a,b)=>P[a][0]-P[b][0]),t=field(ours(P)).filter(i=>I[i].l==='D').map(i=>P[i]).sort((a,b)=>a[0]-b[0]);f.forEach((i,k)=>{const q=t[Math.round(k*(t.length-1)/Math.max(1,f.length-1))];P[i]=inb(lerp(P[i],[q[0]*.75+CX*.25,q[1]+rnd(4,7)],.8))})}
  if(support){const o=closest(P,field(theirs(P)),ball).id;P[o]=inb([ball[0]-sd*rnd(1,2.5),ball[1]+rnd(2.5,4)]);const f=field(theirs(P)).filter(i=>i!==o).sort((a,b)=>dist(P[a],P.me)-dist(P[b],P.me))[0];P[f]=J(lerp(ball,P.me,rnd(.4,.7)),1.5)}
  sep(P);for(const i of theirs(P))if(dist(P[i],P.me)<3.6)return null;
  if(theirs(P).some(i=>i!=='ogk'&&dist(P[i],ball)<2.2))return null;
  S.c=c;return S}
