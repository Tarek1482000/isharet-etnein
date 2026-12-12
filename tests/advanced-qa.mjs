import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {test} from 'node:test';
import * as arcade from '../arcade.mjs';

// Deterministic randomized runs make any failure repeatable.
function random(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2**32;};}
function pick(list,rng){return list[Math.floor(rng()*list.length)];}
const duel=vm.runInNewContext(readFileSync(new URL('../duel.mjs',import.meta.url),'utf8')+'\n;({duelReset,duelLine,duelPlayers,duelTurn,updateDuel})',{
 finishRound:(room,earned)=>{room.phase='reveal';room.earned=earned;},answerWindow:()=>60000
});
const local=(v)=>JSON.parse(JSON.stringify(v));

test('Hard XO computer never loses against every legal human continuation',()=>{
 const visited=new Set();let endings=0;
 function visit(board){
   const key=board.map(v=>v===null?'-':String(v)).join('');
   if(visited.has(key))return;visited.add(key);
   for(const move of arcade.boardMoves('xo',board)){
     const player=arcade.boardPlay('xo',board,move,0);
     assert.notEqual(player.winner,0,`Human wins from ${key} at ${move}`);
     if(player.done){endings++;continue;}
     const response=arcade.botMove('xo',player.board,true);
     assert.ok(arcade.boardMoves('xo',player.board).includes(response));
     const cpu=arcade.boardPlay('xo',player.board,response,1);
     if(cpu.done)endings++;else visit(cpu.board);
   }
 }
 visit(Array(9).fill(null));assert.ok(endings>0);assert.ok(visited.size>10);
});

test('Solo and multiplayer board engines agree over 200 complete seeded matches',()=>{
 const rng=random(0xdec04);
 for(const kind of ['xo','connect4'])for(let game=0;game<100;game++){
   const [rows,cols]=arcade.boardSize(kind),n=2+Math.floor(rng()*11);
   const room={names:Array.from({length:n},(_,i)=>`Player ${i}`),round:game%12,match:Math.floor(game/12),phase:'play'};
   duel.duelReset(room,kind);let board=Array(rows*cols).fill(null),moves=0;
   for(;;){
     const move=pick(arcade.boardMoves(kind,board),rng),seat=duel.duelTurn(room),mark=moves%2;
     const before=board.slice(),next=arcade.boardPlay(kind,board,move,mark);
     assert.deepEqual(board,before,'Solo move must not mutate source board');
     assert.equal(duel.updateDuel(room,seat,{action:'duel-move',step:moves,cell:move},100,kind),true);
     moves++;board=next.board;
     assert.deepEqual(local(room.duel.board),board,`${kind}, game ${game}, move ${moves}`);
     assert.equal(room.duel.moves,moves);
     assert.equal(room.phase==='reveal',next.done);
     assert.deepEqual(local(room.duel.line).sort((a,b)=>a-b),next.line.slice().sort((a,b)=>a-b));
     if(next.done){assert.equal(room.duel.winner,next.winner===null?null:seat);break;}
     assert.ok(moves<rows*cols);
   }
 }
});

test('Duel seat rotation covers every player and resetting the next round discards the old board',()=>{
 for(let n=2;n<=12;n++){
   const room={names:Array(n).fill('QA'),round:0,match:1,phase:'play'};
   const starters=new Set(),seconds=new Set();
   for(let i=0;i<n;i++){
     room.round=i;room.phase='play';duel.duelReset(room,'connect4');
     const [first,second]=duel.duelPlayers(room);starters.add(first);seconds.add(second);
     assert.notEqual(first,second);assert.ok(room.duel.board.every(v=>v===null));
     assert.equal(room.duel.moves,0);assert.equal(room.duel.winner,null);assert.equal(room.duel.line.length,0);
     assert.equal(duel.updateDuel(room,first,{action:'duel-move',step:0,cell:0},100,'connect4'),true);
     assert.equal(duel.duelTurn(room),second);
   }
   assert.equal(starters.size,n);assert.equal(seconds.size,n);
 }
});

test('Completed driving state and completed race state remain unchanged after further controls',()=>{
 const parking=arcade.newDrive('parking',0);[parking.x,parking.y,parking.a]=parking.target;arcade.driveStep(parking,{},.01);assert.ok(parking.done);
 const parked=local(parking);for(let i=0;i<100;i++)arcade.driveStep(parking,{up:true,left:true},.05);assert.deepEqual(parking,parked);
 const race=arcade.newRace();race.obstacles=[];for(let i=0;i<3000&&!race.done;i++)arcade.raceStep(race,{up:true},.02);assert.ok(race.done);
 const finished=local(race);for(let i=0;i<100;i++)arcade.raceStep(race,{up:true,right:true},.05);assert.deepEqual(race,finished);
});

test('Each simulated parking level and delivery route stays finite and bounded through prolonged random controls',()=>{
 const rng=random(0x65b);const control=['up','down','left','right','brake'];
 for(const [mode,level] of [...arcade.levels.map((_,i)=>['parking',i]),['delivery',0]]){
   const state=arcade.newDrive(mode,level);
   for(let i=0;i<3000&&!state.done;i++){
     const input=Object.fromEntries(control.map(k=>[k,rng()<.3]));
     arcade.driveStep(state,input,rng()*.06);
     assert.ok([state.x,state.y,state.a,state.v,state.time].every(Number.isFinite));
     assert.ok(state.x>=0&&state.x<=arcade.W&&state.y>=0&&state.y<=arcade.H);
     assert.ok(state.hits>=0&&Number.isInteger(state.hits));
     assert.ok(arcade.driveScore(state)>=0);
   }
 }
});

test('Delivery checkpoints cannot skip ahead or count the same stop twice',()=>{
 const s=arcade.newDrive('delivery');
 const [a,b,c]=s.deliveries;
 [s.x,s.y]=b;arcade.driveStep(s,{},.02);assert.equal(s.checkpoint,0);
 [s.x,s.y]=a;arcade.driveStep(s,{},.02);assert.equal(s.checkpoint,1);
 for(let i=0;i<50;i++)arcade.driveStep(s,{},.02);assert.equal(s.checkpoint,1);
 [s.x,s.y]=c;arcade.driveStep(s,{},.02);assert.equal(s.checkpoint,1);
 [s.x,s.y]=b;arcade.driveStep(s,{},.02);assert.equal(s.checkpoint,2);
 [s.x,s.y]=c;arcade.driveStep(s,{},.02);assert.ok(s.done);
});

test('Race can be won on the complete obstacle-filled track without altering the course',()=>{
 const s=arcade.newRace();const totalObstacles=s.obstacles.length;
 for(let i=0;i<5000&&!s.done;i++){
   // An ordinary player control heuristic: avoid cars about to come into view.
   const upcoming=s.obstacles.filter(o=>o.at>=s.distance-28&&o.at<s.distance+130&&!o.hit);
   const safe=[0,1,2].filter(l=>!upcoming.some(o=>o.lane===l));
   const target=safe.includes(s.lane)?s.lane:safe.sort((a,b)=>Math.abs(a-s.lane)-Math.abs(b-s.lane))[0]??s.lane;
   arcade.raceStep(s,{up:true,left:target<s.lane,right:target>s.lane},.02);
 }
 assert.ok(s.done);assert.equal(s.won,true);assert.equal(s.obstacles.length,totalObstacles);
 assert.ok(s.hits<totalObstacles);assert.equal(s.hits,s.obstacles.filter(o=>o.hit).length);
 assert.equal(s.botHits,s.obstacles.filter(o=>o.botHit).length);
 assert.ok(s.bot>0);assert.ok(s.botLane>=0&&s.botLane<=2);
});

test('Race CPU difficulty affects the opponent without changing player controls',()=>{
 const easy=arcade.newRace('easy'),hard=arcade.newRace('hard');
 for(let i=0;i<200;i++){arcade.raceStep(easy,{up:true},.02);arcade.raceStep(hard,{up:true},.02);}
 assert.equal(easy.distance,hard.distance);assert.ok(hard.bot>easy.bot);
 assert.notEqual(easy.obstacles,hard.obstacles);
});

test('Snake seeded food is repeatable, never spawns on body and cannot reverse into itself',()=>{
 const a=arcade.newSnake(1701),b=arcade.newSnake(1701);
 assert.deepEqual(a.food,b.food);assert.ok(!a.body.some(p=>p.x===a.food.x&&p.y===a.food.y));
 const head={...a.body[0]};arcade.snakeStep(a,{left:true},a.interval);
 assert.deepEqual(a.body[0],{x:head.x+1,y:head.y});assert.equal(a.done,false);
 a.food={x:a.body[0].x+1,y:a.body[0].y};const length=a.body.length;
 arcade.snakeStep(a,{right:true},a.interval);assert.equal(a.body.length,length+1);assert.equal(a.score,100);
 assert.ok(a.food&&!a.body.some(p=>p.x===a.food.x&&p.y===a.food.y));
});

test('Snake differentiates vacating tail from occupied body, and freezes at wall collision',()=>{
 const a=arcade.newSnake(7);a.body=[{x:2,y:2},{x:2,y:3},{x:3,y:3},{x:3,y:2}];
 a.dir=a.nextDir={x:0,y:-1};a.food={x:10,y:10};arcade.snakeStep(a,{right:true},a.interval);
 assert.equal(a.done,false);assert.deepEqual(a.body[0],{x:3,y:2});
 const b=arcade.newSnake(7);b.body=[{x:2,y:2},{x:2,y:3},{x:3,y:3},{x:3,y:2},{x:4,y:2}];
 b.dir=b.nextDir={x:0,y:-1};b.food={x:10,y:10};arcade.snakeStep(b,{right:true},b.interval);assert.equal(b.done,true);
 const c=arcade.newSnake(19);c.food={x:0,y:0};for(let i=0;i<100&&!c.done;i++)arcade.snakeStep(c,{right:true},.17);assert.ok(c.done);
 const frozen=local(c);arcade.snakeStep(c,{up:true},.2);assert.deepEqual(c,frozen);
});

test('Snake completing the entire grid wins and does not attempt to spawn food on a full board',()=>{
 const s=arcade.newSnake(12);s.body=[{x:0,y:0}];
 for(let y=0;y<arcade.SNAKE_ROWS;y++)for(let x=0;x<arcade.SNAKE_COLS;x++)if(x!==0||y!==0){if(x===1&&y===0)continue;s.body.push({x,y});}
 s.food={x:1,y:0};arcade.snakeStep(s,{right:true},s.interval);
 assert.ok(s.done);assert.ok(s.won);assert.equal(s.food,null);assert.equal(s.body.length,arcade.SNAKE_COLS*arcade.SNAKE_ROWS);
});

test('Breakout launches only on input, respects paddle bounds, and loses exactly one life per miss',()=>{
 const s=arcade.newBreakout();arcade.breakoutStep(s,{pointer:-100},.03);assert.ok(s.waiting);assert.equal(s.paddleX,68);assert.equal(s.ball.x,s.paddleX);
 arcade.breakoutStep(s,{pointer:9999},.03);assert.equal(s.paddleX,532);assert.equal(s.ball.x,s.paddleX);
 arcade.breakoutStep(s,{up:true},.03);assert.equal(s.waiting,false);assert.ok(s.ball.vy<0);
 s.ball.y=arcade.H+arcade.BREAKOUT_BALL_R+1;s.ball.vy=200;
 arcade.breakoutStep(s,{up:true},.01);assert.equal(s.lives,2);assert.ok(s.waiting);
 for(let i=0;i<50;i++)arcade.breakoutStep(s,{up:true},.03);assert.equal(s.lives,2);assert.ok(s.waiting,'holding launch must not consume another life');
 arcade.breakoutStep(s,{},.01);arcade.breakoutStep(s,{up:true},.01);assert.equal(s.waiting,false);
});

test('Breakout paddle bounces the descending ball and the last brick grants win bonus once',()=>{
 const s=arcade.newBreakout();s.waiting=false;s.ball={x:s.paddleX,y:arcade.BREAKOUT_PADDLE_Y-arcade.BREAKOUT_BALL_R-2,vx:0,vy:220};
 arcade.breakoutStep(s,{},.02);assert.ok(s.ball.vy<0);assert.equal(s.lives,3);
 for(const brick of s.bricks)brick.alive=false;const target=s.bricks[0];target.alive=true;
 s.ball={x:target.x+target.w/2,y:target.y+target.h+arcade.BREAKOUT_BALL_R+1,vx:0,vy:-240};
 arcade.breakoutStep(s,{},.02);assert.equal(target.alive,false);assert.ok(s.done);assert.ok(s.won);
 assert.equal(s.score,50+3*150);const frozen=local(s);arcade.breakoutStep(s,{up:true,right:true},.05);assert.deepEqual(s,frozen);
});

test('Reaction challenge penalizes early taps, measures valid response, ignores repeated tap and finishes five rounds',()=>{
 const s=arcade.newReaction(99),repeat=arcade.newReaction(99);assert.equal(s.delay,repeat.delay);
 arcade.reactionPress(s);assert.equal(s.falseStarts,1);assert.deepEqual(s.results,[2500]);assert.equal(s.score,0);
 arcade.reactionPress(s);assert.equal(s.results.length,1);
 function advanceTo(phase){for(let i=0;i<1000&&s.phase!==phase;i++)arcade.reactionStep(s,.01);assert.equal(s.phase,phase);}
 advanceTo('wait');advanceTo('go');const t=s.elapsed;
 for(let i=0;i<20;i++)arcade.reactionStep(s,.01);arcade.reactionPress(s);
 assert.ok(s.results[1]>=200&&s.results[1]<=220);assert.ok(s.score>0);assert.ok(s.elapsed<t+.21);
 advanceTo('wait');advanceTo('go');advanceTo('result');assert.equal(s.misses,1);assert.equal(s.results[2],2500);
 for(let i=3;i<arcade.REACTION_ROUNDS;i++){advanceTo('wait');advanceTo('go');arcade.reactionPress(s);}
 advanceTo('finished');assert.ok(s.done);assert.equal(s.results.length,arcade.REACTION_ROUNDS);
 const frozen=local(s);arcade.reactionStep(s,1);arcade.reactionPress(s);assert.deepEqual(s,frozen);
});


test('Reaction gives a slow valid tap points while excluding misses and early taps from reaction times',()=>{
 const state=arcade.newReaction(99);
 arcade.reactionPress(state);
 assert.equal(state.score,0);
 assert.deepEqual(state.hitTimes,[]);
 function advanceTo(phase){
  for(let i=0;i<1000&&state.phase!==phase;i++)arcade.reactionStep(state,.01);
  assert.equal(state.phase,phase);
 }
 advanceTo('go');
 advanceTo('result');
 assert.equal(state.misses,1);
 assert.equal(state.score,0);
 assert.deepEqual(state.hitTimes,[]);
 advanceTo('go');
 for(let i=0;i<150;i++)arcade.reactionStep(state,.01);
 arcade.reactionPress(state);
 assert.equal(state.last.reason,'hit');
 assert.ok(state.last.ms>=1500);
 assert.deepEqual(state.hitTimes,[state.last.ms]);
 assert.ok(state.score>0);
});

test('Duel match summary counts actual wins and labels ties without awarding team points',()=>{
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 const source=html.slice(html.indexOf('function matchRecap(s)'),html.indexOf('__HOME_CLIENT__'));
 const {finalScoreMarkup,matchRecap}=vm.runInNewContext(source+'\n;({finalScoreMarkup,matchRecap})',{
  safe:String,digit:String,modeTitles:{xo:'إكس أو'},classicRoundTitles:{}
 });
 const s={mode:'xo',names:['نور','عمر','مازن'],recap:[
  {kind:'xo',players:[0,1],points:2,winner:0,outcome:'win'},
  {kind:'xo',players:[1,2],points:2,winner:null,outcome:'draw'},
  {kind:'xo',players:[0,2],points:0,winner:null,outcome:'closed'}
 ]};
 assert.match(finalScoreMarkup(s),/الفايز بالماتش نور.*نور<\/strong><span>1 فوز.*عمر<\/strong><span>0 فوز/);
 assert.doesNotMatch(matchRecap(s),/جولات الفريق/);
 const mixed={...s,mode:'surprise',total:4,score:4,recap:[...s.recap,{kind:'quiz',points:0}]};
 assert.match(finalScoreMarkup(mixed),/رصيد الفريق في الجولات الجماعية .*0 من 2.*أكتر لاعب كسب مواجهات نور/);
 s.recap.push({kind:'xo',players:[0,1],points:2,winner:1,outcome:'win'});
 assert.match(finalScoreMarkup(s),/الماتش انتهى بالتعادل بين نور وعمر/);
});
