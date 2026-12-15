/* ---- core ideas, by position ---- */
const OFFI={free:['Find the free player','If two red players come to the ball, somebody on your team is free. Look for her before the ball reaches you.','Who has the most room?'],
  split:['Pass through the lines','A pass between red players takes all of them out of the play at once. Look for the gap, not only the near player.','Is there a gap between two red players?'],
  switch:['Switch the field','They all slide toward the ball. So the open grass is on the other side. Move it there.','Which side has fewer red players?'],
  draw:['Dribble to draw','If nobody comes to you, dribble at them. When one steps out to stop you, the player she left is open.','Is anyone pressing you?'],
  angle:['Make a passing angle','Your teammate is stuck. Move until she can see you with no red player in between, but stay behind the ball.','Can she see you?'],
  keeper:['Use your keeper','Your keeper is an extra player they forget about. Going back is not losing. It makes them run and opens up space.','Is everyone in front of you covered?']};
const IDEASET={
 cb:{def:{press:['Close the ball down','If nobody is pressing the player with the ball, she can pick any pass she wants. Get close fast, then slow down and stay on your feet.','Is anyone pressing the ball?'],
  screen:['Block the passing lane','You do not always have to stand next to a player. Standing between her and the ball works too.','Is there a straight line from the ball to her?'],
  delay:['Slow her down','You are the last one back. Get between the ball and your goal, back up, and make her wait until help comes. Do not dive in.','Is anyone between the ball and your goal?'],
  drop:['Drop before the kick','When the passer has time and looks up, the ball can go over you. Move back early, before she kicks it.','Is anyone pressing the passer?'],
  step:['Step up tight','When an attacker comes short for the ball, get close behind her so she cannot turn and face your goal.','Who is free between you and your midfielders?'],
  slide:['Slide with the ball','When the ball goes to one side, the whole back line moves that way. The far side can wait, because the ball takes longest to get there.','Which side is the ball on?'],
  cover:['Cover your teammate','When an outside back goes to the ball, you move behind her and inside. If she is beaten, you are there.','Who went to the ball, and who is behind her?'],
  runner:['Leave nobody free','Before you move, count. Every red player near your goal needs someone. The one without anybody is yours.','Who has nobody next to her?']},off:OFFI},
 dm:{def:{press:['Close the ball down','If nobody is pressing the player with the ball, she can pick any pass she wants. Get close fast, then slow down and stay on your feet.','Is anyone pressing the ball?'],
  screen:['Block the passing lane','You are the shield in front of the back line. Stand where the pass to their attackers has to go, and it never gets there.','Can you see both the ball and the player behind you?'],
  delay:['Slow her down','She is running at your back line. Get in front of her, stay on your feet, and make her wait until help comes.','Who is in front of the player with the ball?'],
  drop:['Drop in and help','When they can play it in behind, run back toward your own goal and help the center backs. Go early.','Is there a hole next to your center backs?'],
  step:['Get tight','When a red player gets the ball in front of you, be close enough that she cannot turn around.','Who could turn and run at your back line?'],
  slide:['Slide with the ball','You stay between the ball and the middle of your goal. When the ball goes wide, slide across with it.','Are you between the ball and the goal?'],
  cover:['Cover your teammate','When an outside back goes to the ball, fill the space she left, behind her and inside.','Who went to the ball, and what did she leave open?'],
  runner:['Leave nobody free','Midfielders run from deep and nobody sees them. Look over your shoulder, count, and pick up the one who has nobody.','Who has nobody next to her?']},
  off:{...OFFI,
  split:['Pass through the lines','You are in the best place to find a forward pass. Look between two red players for a teammate behind them.','Is there a gap between two red players?'],
  switch:['Switch the field','You are in the middle, so you can turn the attack around. If one side is crowded, send it to the other.','Which side has fewer red players?'],
  angle:['Show for the ball','Your teammate is stuck. Find a spot between red players where she can see you. You are the link to everyone else.','Can she see you?'],
  keeper:['Play it back and start again','If everything in front is covered, go back to a defender. It keeps the ball and pulls them out of place.','Is everyone in front of you covered?']}}};

/* ---- ways other teams play: f is their shape in 9v9 and 11v11 ---- */
const ST={
 def:{
  long:{n:'Long ball',f:['3-3-2','4-4-2'],want:'Two fast strikers wait near your back line. The team kicks it over everyone and they race for it.',weak:'It is a race. If you start closer to your goal, you win it every time.',
   cb:[['Drop before the kick','drop'],['Know where both strikers are','runner'],['Slide so there is no gap','slide']],dm:[['Drop in and help the center backs','drop'],['Get to the passer before she kicks','press'],['Find the one nobody has','runner']]},
  wings:{n:'Wing attack',f:['3-2-3','4-3-3'],want:'They get it wide to a winger, beat your outside back, then pass to the middle.',weak:'The sideline helps you. Wide players have nowhere to go if the middle is covered.',
   cb:[['Slide toward the ball together','slide'],['Cover behind your outside back','cover'],['Find the one nobody has','runner']],dm:[['Close down a free passer','press'],['Get in front if she cuts inside','delay'],['Pick up the one in the middle','runner']]},
  poss:{n:'Short passing',f:['2-3-3','4-2-3-1'],want:'Lots of little passes. They want you to chase the ball and leave a hole behind you.',weak:'Short passes in front of you do not hurt. Only the pass behind you does.',
   cb:[['Let them pass in front, guard the gap','runner'],['Get tight when she comes short','step'],['Slide, do not chase','slide']],dm:[['Slow down anyone who turns','delay'],['Drop in if they get behind you','drop'],['Close down a free passer','press']]},
  middle:{n:'Crowd the middle',f:['2-4-2','4-1-3-2'],want:'Midfielders and two strikers pack the center so there is always one extra player.',weak:'They leave the sides empty. Keep them in front and they run out of ideas.',
   cb:[['Count who is free in the middle','runner'],['Drop if nobody presses the ball','drop'],['Slide to close the gap','slide']],dm:[['Close down the free passer','press'],['Drop in if they get behind you','drop'],['Slow down anyone who turns','delay']]},
  counter:{n:'Counterattack',f:['3-1-3-1','4-2-3-1'],want:'They wait until your team is up the field, win it, and run at you before anyone gets back.',weak:'They only have a few seconds. If you slow them down, your team gets back.',
   cb:[['Get in front and slow her down','delay'],['Guard the middle first','runner'],['Drop, do not dive in','drop']],dm:[['Get in front and slow her down','delay'],['Pick up the free runner','runner'],['Run back to help','drop']]}},
 off:{
  press:{n:'High press',f:['3-2-3','4-3-3'],want:'Three forwards run at your back line. They want you to panic and kick it away.',weak:'If they send players forward, there is space behind them and someone is free.',
   cb:[['Find the free player fast','free'],['Use your keeper as the extra player','keeper'],['Go to the side they left','switch']],dm:[['Find the free player fast','free'],['Play it back and start again','keeper'],['Pass through them when there is a gap','split']]},
  two:{n:'Two strikers press',f:['3-3-2','4-4-2'],want:'Two strikers block the pass up the middle and push you to one side.',weak:'Two players cannot guard your whole back line. Someone is open on the outside.',
   cb:[['Get it to the open outside back','free'],['Give your teammate an angle back','angle'],['Go to the other side','switch']],dm:[['Find the free player','free'],['Play back if you are trapped','keeper'],['Pass through when there is a gap','split']]},
  one:{n:'One striker traps',f:['3-1-3-1','4-2-3-1'],want:'One striker chases the ball from the side, so you can only go one way, into the trap.',weak:'She is alone. The other side is open.',
   cb:[['Go the other way','switch'],['Dribble past the first line','draw'],['Find the free player','free']],dm:[['Turn the attack around','switch'],['Find the free player','free'],['Pass through behind her','split']]},
  block:{n:'Low block',f:['4-3-1','5-4-1'],want:'Everybody sits back near their goal. They let you have it and wait for a mistake.',weak:'Nobody presses you. You have time, and they must move every time the ball moves.',
   cb:[['Dribble forward until someone comes','draw'],['Switch sides to make them run','switch'],['Find the free player','free']],dm:[['Switch sides to make them run','switch'],['Show for the ball','angle'],['Find the free player','free']]},
  packed:{n:'Packed middle',f:['2-4-2','4-1-3-2'],want:'Midfielders fill the center and steal passes up the middle.',weak:'The sides are wide open.',
   cb:[['Go around them, not through','switch'],['Find the free outside back','free'],['Give an angle when she is stuck','angle']],dm:[['Go around them, not through','switch'],['Find the free player','free'],['Show for the ball','angle']]}}};
let IDEAS=IDEASET.cb,STYLES=null;
const OURS={9:['3-2-3','3-3-2','3-1-3-1'],11:['4-3-3','4-4-2','4-2-3-1']};
function useGame(field,role){setGame(field,role);IDEAS=IDEASET[role];STYLES={};for(const s in ST){STYLES[s]={};for(const k in ST[s]){const y=ST[s][k];STYLES[s][k]={n:y.n,want:y.want,weak:y.weak,f:y.f[field===11?1:0],plan:y[role]}}}}
const styleOf=(s,st)=>STYLES[s][st];
useGame(9,'cb');

/* ---- checked positions ---- */
let BANK=[];const used=[];
function unpack(e,flip){const side=e.s[0]==='d'?'def':'off',st=e.s.slice(1),our=OURS[FIELD][e.o],I=roster(our,STYLES[side][st].f),all=Object.keys(I),us=all.filter(i=>!isO(i)&&i!=='gk'),th=all.filter(i=>isO(i)&&i!=='ogk'),P={};
  const pair=i=>{if(!flip||i==='me'||I[i].x==null)return i;const j=(isO(i)?th:us).find(j=>I[j].l===I[i].l&&Math.abs(I[j].x-W+I[i].x)<1.6)||i;return j==='me'?i:j};
  const at={};all.forEach((i,k)=>{at[pair(i)]=[flip?W-e.p[k*2]/10:e.p[k*2]/10,e.p[k*2+1]/10]});all.forEach(i=>P[i]=at[i]);return{side,st,our,I,P,c:pair(e.c)}}
function makePosition(side,{style,idea,our,avoid=[]}){
  const o=OURS[FIELD].indexOf(our),all=BANK.map((e,i)=>({e,i})).filter(({e})=>e.s[0]===side[0]&&(!style||e.s.slice(1)===style)&&(!idea||e.t===idea)),pool=all.filter(({e})=>e.o===o),base=pool.length>=(idea?6:1)?pool:all;
  const tags=[...new Set(base.map(x=>x.e.t))],oth=tags.filter(t=>t!==makePosition.last),want=any(oth.length?oth:tags);
  const fresh=x=>!avoid.includes(x.i),ls=[...shuffle(base.filter(x=>x.e.t===want&&!used.includes(x.i)&&fresh(x))),...shuffle(base.filter(x=>!used.includes(x.i)&&fresh(x))),...shuffle(base.filter(fresh)),...shuffle(base)];
  for(const{e,i}of ls){const f=R()<.5;for(const fl of[f,!f]){const S=unpack(e,fl),A=side==='def'?solveD(S):solveO(S);if(!A||idea&&A.tag!==idea)continue;used.push(i);if(used.length>Math.min(60,base.length*.7))used.shift();makePosition.last=A.tag;return{S,A,i}}}
  return null}
