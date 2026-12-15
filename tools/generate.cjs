/* Makes new positions that pass the engine's own checks: node tools/generate.cjs def|off [seconds per style and shape]
   Then: node tests/engine.cjs --write, npm test, and delete data/new-*.json */
const fs=require('fs'),path=require('path'),root=path.join(__dirname,'..'),src=f=>fs.readFileSync(path.join(root,'src',f),'utf8'),bankFile=c=>path.join(root,'data','bank-'+c+'.json');const SIDE_=process.argv[2]==='off'?'off':'def',SECS=+process.argv[3]||8;eval(src('engine.js')+src('maker.js')+src('styles.js')+`;
const F9={def:ST.def,off:ST.off},jobs=[];for(const[f,r]of[[9,'cb'],[9,'dm'],[11,'cb'],[11,'dm']])for(const side of['def','off'])for(const st in F9[side])for(const o of OURS[f])jobs.push([f,r,side,st,o]);
const round=P=>{for(const i in P)P[i]=[Math.round(P[i][0]*10)/10,Math.round(P[i][1]*10)/10]},out={};
jobs.filter(q=>q[2]===SIDE_).forEach(([f,r,side,st,o])=>{useGame(f,r);const cnt={},names={},t0=Date.now(),LIM=SECS*1000;let tries=0;
 while(Date.now()-t0<LIM){tries++;const S=side==='def'?makeD(st,o):makeO(st,o,R()<.35);if(!S)continue;round(S.P);const A=side==='def'?solveD(S):solveO(S);if(!A)continue;if((cnt[A.tag]||0)>=(A.tag==='press'?3:side==='def'?8:14))continue;const k=A.tag+A.best.name+S.c;if((names[k]||0)>=3)continue;
  let bad=0;for(const q of A.opts){const x=side==='def'?replyD(S,q,1):replyO(S,A,q,1),z=x.end==='bad'||x.end==='lost';if(z!==(q.g==='no'))bad=1}if(bad)continue;
  names[k]=(names[k]||0)+1;cnt[A.tag]=(cnt[A.tag]||0)+1;(out[f+r]=out[f+r]||[]).push({s:side[0]+st,o:OURS[f].indexOf(o),c:S.c,t:A.tag,k:Object.keys(S.P).join(),p:Object.keys(S.P).map(i=>[Math.round(S.P[i][0]*10),Math.round(S.P[i][1]*10)]).flat()})}
 console.log(f+r,side,st,o,JSON.stringify(cnt),tries);fs.writeFileSync(path.join(root,'data','new-'+SIDE_+'.json'),JSON.stringify(out))});console.log('DONE')`);
