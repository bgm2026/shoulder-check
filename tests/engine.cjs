/* Solves every position, both ways round, and checks that the best move works and every grade matches what then happens.
   node tests/engine.cjs [cfg]            check only, fails if any position no longer holds
   node tests/engine.cjs [cfg] --write    also merge data/new-*.json, drop positions that fail, rewrite the banks */
const fs=require('fs'),path=require('path'),root=path.join(__dirname,'..'),src=f=>fs.readFileSync(path.join(root,'src',f),'utf8'),bankFile=c=>path.join(root,'data','bank-'+c+'.json');const WRITE=process.argv.includes('--write'),ONLY=process.argv[2]&&process.argv[2][0]!=='-'?process.argv[2]:'';eval(src('engine.js')+src('styles.js')+`;
const raw={};for(const c of['9cb','9dm','11cb','11dm']){raw[c]=JSON.parse(fs.readFileSync(bankFile(c)));if(WRITE)for(const f of fs.readdirSync(path.join(root,'data')).filter(f=>/^new-.*json$/.test(f))){const b=JSON.parse(fs.readFileSync(path.join(root,'data',f)));if(b[c])raw[c]=raw[c].concat(b[c])}}
for(const cfg in raw){if(ONLY&&cfg!==ONLY)continue;const f=cfg[0]==='9'?9:11,r=cfg.slice(-2);useGame(f,r);const keep=[],a={in:raw[cfg].length,out:0,best:0,bestFail:0,okFail:0,noWins:0,leftFree:0,freeWrong:0,chainFail:0},cov={};let ms=0;
 for(const e of raw[cfg]){const side=e.s[0]==='d'?'def':'off',D=side==='def',I=roster(OURS[f][e.o],STYLES[side][e.s.slice(1)].f),all=Object.keys(I);
  const ord=e.k?e.k.split(','):all;
  const q={s:e.s,o:e.o,c:e.c,t:e.t,p:all.flatMap(i=>{const k=ord.indexOf(i);return[e.p[k*2],e.p[k*2+1]]})};
  const v=[false,true].map(fl=>{const S=unpack(q,fl),t=performance.now(),A=D?solveD(S):solveO(S);ms=Math.max(ms,performance.now()-t);return[S,A]});if(!v[0][1]||!v[1][1]||v[0][1].tag!==v[1][1].tag)continue;
  const rp=(s,A,o,d)=>D?replyD(s,o,d):replyO(s,A,o,d),F=x=>x.end==='bad'||x.end==='lost';let bad=0;
  for(const[S,A]of v){for(const o of A.opts)if(F(rp(S,A,o,1))!==(o.g==='no'))bad=1;let s=S,B=A,d=1;for(;;){const x=rp(s,B,B.best,d);if(x.end){if(F(x)){a.chainFail++;bad=1}break}s=x.next;B=x.A;d++}}
  if(bad)continue;q.t=v[0][1].tag;keep.push(q);cov[side+' '+q.t]=(cov[side+' '+q.t]||0)+1;cov[q.s]=cov[q.s]||{};cov[q.s][q.t]=(cov[q.s][q.t]||0)+1;
  for(const[S,A]of v){a.best++;if(F(rp(S,A,A.best,1)))a.bestFail++;if(D&&loose(S,A.best.Q))a.leftFree++;for(let k=0;k<2;k++){const o=(D?freeD:freeO)(S,A,[rnd(4,W-4),rnd(4,H*.6)]);if((o.g==='no')!==F(rp(S,A,o,1)))a.freeWrong++}}}
 a.out=keep.length;if(WRITE)fs.writeFileSync(bankFile(cfg),JSON.stringify(keep));else if(a.out!==a.in||a.bestFail||a.leftFree||a.freeWrong||a.chainFail){process.exitCode=1;console.log('FAIL '+cfg)}console.log(cfg,JSON.stringify(a),'ms',Math.round(ms));console.log('  ',JSON.stringify(cov))}`);
