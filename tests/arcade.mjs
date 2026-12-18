import assert from 'node:assert/strict';
import {test} from 'node:test';
import {drivingMaxSpeed,newDrive,driveStep,driveScore,newRace,raceStep,boardPlay,boardMoves,botMove,levels,dailyChallenge} from '../arcade.mjs';
import {newTableGame,moveTableGame,stoneBotMove} from '../arcade.mjs';
test('Sliding numbers only move into an adjacent space and finish on the ordered board',()=>{
 const slide=newTableGame('slide',1,32);
 assert.deepEqual(slide.board,newTableGame('slide',1,32).board);
 assert.equal(new Set(slide.board).size,9);
 slide.board=[1,2,3,4,5,6,7,0,8];
 assert.equal(moveTableGame(slide,4),true);
 assert.equal(moveTableGame(slide,0),false);
 assert.equal(moveTableGame(slide,7),true);
 assert.equal(moveTableGame(slide,8),true);
 assert.equal(slide.done,true);
});
test('Last Stone rotates local players and the computer can take the last stones',()=>{
 const stones=newTableGame('stones',4,17);
 assert.equal(moveTableGame(stones,4),false);
 for(let i=0;i<6;i++)assert.equal(moveTableGame(stones,3),true);
 assert.equal(stones.turn,2);
 assert.equal(stoneBotMove(stones),3);
 assert.equal(moveTableGame(stones,3),true);
 assert.deepEqual(stones.scores,[0,0,1,0]);
 assert.equal(moveTableGame(stones,1),false);
});
test('Panel puzzles are seeded and can be solved by undoing the generated presses',()=>{
 const seed=32,game=newTableGame('panels',1,seed);
 assert.deepEqual(game.board,newTableGame('panels',1,seed).board);
 assert.ok(game.board.some(Boolean));
 assert.equal(moveTableGame(game,16),false);
 let state=seed;
 for(let i=0;i<5&&!game.done;i++){
   state=(Math.imul(state,1664525)+1013904223)>>>0;
   moveTableGame(game,state>>>28);
 }
 assert.equal(game.done,true);
});
test('Pairs gives a matched pair to the current player and passes a miss to the next of six',()=>{
 const g=newTableGame('pairs',6,21);
 assert.equal(new Set(g.cards).size,8);
 assert.equal(moveTableGame(g,0),true);
 assert.equal(moveTableGame(g,0),false);
 const match=g.cards.findIndex((value,i)=>i>0&&value===g.cards[0]);
 moveTableGame(g,match);
 assert.equal(g.scores[0],1);assert.equal(g.turn,0);
 const first=g.matched.findIndex(value=>!value);
 const miss=g.cards.findIndex((value,i)=>!g.matched[i]&&value!==g.cards[first]);
 moveTableGame(g,first);moveTableGame(g,miss);
 assert.equal(moveTableGame(g,match),false);
 assert.equal(moveTableGame(g,'next'),true);
 assert.equal(g.turn,1);
});
test('Pairs supports quick, classic, and challenge decks and awards every pair once',()=>{
 for(const count of [4,8,12]){
   const g=newTableGame('pairs',1,42,count);
   assert.equal(g.cards.length,count*2);
   assert.deepEqual(g.cards,newTableGame('pairs',1,42,count).cards);
   assert.equal(moveTableGame(g,count*2),false);
   for(let card=0;card<count;card++){
     const indices=g.cards.flatMap((value,index)=>value===card?[index]:[]);
     assert.equal(indices.length,2);
     for(const index of indices)assert.equal(moveTableGame(g,index),true);
   }
   assert.equal(g.done,true);
   assert.equal(g.scores[0],count);
   assert.equal(g.moves,count);
 }
 assert.equal(newTableGame('pairs',1,42,99).cards.length,16);
});
test('Stars rotates all four players and awards only exact landing tiles',()=>{
 const g=newTableGame('stars',4);
 for(let i=0;i<7;i++)assert.ok(moveTableGame(g,3));
 assert.deepEqual(g.scores,[0,0,1,0]);
 assert.equal(g.done,true);
 assert.equal(moveTableGame(g,1),false);
});
test('Daily arcade challenge is stable, rotates and always produces a valid seed/level',()=>{
 const choices=Array.from({length:6},(_,i)=>dailyChallenge(20000+i));assert.equal(new Set(choices.map(x=>x.game)).size,6);
 assert.deepEqual(dailyChallenge(20000),dailyChallenge(20000));
 for(const challenge of choices){assert.ok(challenge.seed>=0&&challenge.seed<=0xffffffff);assert.ok(challenge.level>=0&&challenge.level<3);}
});
test('Driving accelerates, steers, reverses and brakes with bounded simulation steps',()=>{
 const state=newDrive('parking');const start=state.y;
 for(let i=0;i<40;i++)driveStep(state,{up:true},.025);assert.ok(state.y<start);assert.ok(state.v>0);
 const angle=state.a;for(let i=0;i<10;i++)driveStep(state,{up:true,right:true},.025);assert.notEqual(state.a,angle);
 for(let i=0;i<60;i++)driveStep(state,{brake:true},.025);assert.ok(Math.abs(state.v)<1);
 const t=state.time;driveStep(state,{},10);assert.ok(state.time-t<=.051);
});
test('Parking pedals build speed gradually, release coasts to a stop, and brake beats gas',()=>{
 const step=(state,input,frames)=>{for(let i=0;i<frames;i++) driveStep(state,input,.02);};
 const s=newDrive('parking');
 step(s,{up:true},10);assert.ok(s.v>5&&s.v<20);
 step(s,{up:true},70);assert.ok(s.v>60&&s.v<85);
 const brake={...s};
 const y=s.y;
 step(s,{},30);step(brake,{up:true,brake:true},30);
 assert.equal(s.v,0);assert.equal(brake.v,0);assert.ok(s.y<y);assert.ok(brake.y>s.y);
 step(s,{down:true},60);assert.ok(s.v<0&&s.v>-50);assert.ok(s.y>y);
});
test('Steering alone turns stationary cars in both directions without accelerating',()=>{
 for(const mode of ['parking','delivery']){
   for(const direction of ['right','left']){
     const state=newDrive(mode);
     const {a,x,y}=state;
     for(let frame=0;frame<12;frame++)driveStep(state,{[direction]:true},.02);
     assert.ok(direction==='right'?state.a>a:state.a<a);
     assert.deepEqual([state.x,state.y,state.v,state.hits],[x,y,0,0]);
   }
 }
 const state=newDrive('parking');
 const {a,x,y}=state;
 driveStep(state,{steer:.5},.05);
 assert.ok(state.a>a);
 assert.deepEqual([state.x,state.y],[x,y]);
});

test('Driving drag can steer and meter speed independently of the pedals',()=>{
 const s=newDrive('parking');
 const startAngle=s.a;
 for(let i=0;i<65;i++) driveStep(s,{throttle:.35,steer:.3},.02);
 assert.ok(s.v>25&&s.v<30);
 assert.ok(s.a>startAngle+.2);
 for(let i=0;i<15;i++) driveStep(s,{throttle:1,brake:true},.02);
 assert.equal(s.v,0);
 const race=newRace();
 race.obstacles=[];
 for(let i=0;i<80;i++) raceStep(race,{lane:2,throttle:.5},.02);
 assert.equal(race.lane,2);
 assert.ok(race.speed>130&&race.speed<145);
 for(let i=0;i<60;i++) raceStep(race,{lane:0,throttle:-.5},.02);
 assert.equal(race.lane,0);
 assert.ok(race.speed>65&&race.speed<75);
});
test('Touch heading initially turns in place and moves toward the screen direction from a reversed heading',()=>{
 for(const mode of ['parking','delivery']){
  for(const heading of [-Math.PI/2,0,Math.PI/2,Math.PI]){
   const car=newDrive(mode);
   car.x=300;car.y=210;car.a=heading+Math.PI;car.walls=[];
   const {x,y}=car;
   for(let i=0;i<22;i++)driveStep(car,{heading,throttle:.45},.02);
   assert.deepEqual([car.x,car.y,car.v],[x,y,0],'No movement while facing away from the drag');
   for(let i=0;i<70;i++)driveStep(car,{heading,throttle:.45},.02);
   const dx=car.x-x,dy=car.y-y;
   assert.ok(dx*Math.cos(heading)+dy*Math.sin(heading)>18);
   assert.ok(Math.abs(dx*Math.sin(heading)-dy*Math.cos(heading))<2);
  }
 }
});
test('Holding the accelerator against one wall counts as one impact',()=>{
 const s=newDrive('parking');
 s.x=104;s.y=195;s.a=0;s.v=75;
 for(let i=0;i<100;i++) driveStep(s,{up:true},.02);
 assert.equal(s.hits,1);
 assert.equal(s.v,0);
 for(let i=0;i<25;i++) driveStep(s,{down:true},.02);
 assert.ok(s.x<104);
 for(let i=0;i<100;i++) driveStep(s,{up:true},.02);
 assert.equal(s.hits,2);
});
test('The driving limiter caps full throttle, responds while moving and still allows braking',()=>{
 for(const mode of ['parking','delivery','race']){
  const race=mode==='race',s=race?newRace():newDrive(mode);
  const advance=race?raceStep:driveStep;
  const speed=()=>race?s.speed:s.v;
  if(race)s.obstacles=[];
  else s.walls=[];
  const hold=(input,frames=48)=>{for(let i=0;i<frames;i++)advance(s,input,.025);};
  hold({up:true,speedLimit:.35});
  assert.equal(speed(),drivingMaxSpeed(mode)*.35);
  hold({up:true,speedLimit:1});
  assert.ok(speed()>drivingMaxSpeed(mode)*.8);
  hold({up:true,speedLimit:.5});
  assert.equal(speed(),drivingMaxSpeed(mode)*.5);
  hold({up:true,brake:true,speedLimit:.5});
  assert.equal(speed(),race?32:0);
 }
});
test('Race slows on pedal release and responds to braking without a speed boost',()=>{
 const s=newRace();s.obstacles=[];
 const step=(input,frames)=>{for(let i=0;i<frames;i++) raceStep(s,input,.025);};
 step({},40);assert.ok(s.speed>60&&s.speed<120);
 step({up:true},50);const fast=s.speed;assert.ok(fast>145&&fast<190);
 step({},50);const cruise=s.speed;assert.ok(cruise<fast&&cruise>85);
 step({up:true,brake:true},40);assert.ok(s.speed<cruise/2);
});
test('Parking detects collisions and requires a correct position, heading and stop',()=>{
 const state=newDrive('parking');state.x=110;state.y=195;state.a=0;state.v=70;driveStep(state,{up:true},.05);assert.equal(state.hits,1);assert.equal(state.x,110);
 for(let i=0;i<levels.length;i++){const s=newDrive('parking',i);[s.x,s.y,s.a]=s.target;s.a+=Math.PI/2;driveStep(s,{},.01);assert.equal(s.done,false);s.a-=Math.PI/2;driveStep(s,{},.01);assert.equal(s.done,true);}
 assert.ok(driveScore({mode:'parking',time:10,hits:1})<driveScore({mode:'parking',time:10,hits:0}));
});
test('Delivery requires checkpoints in order and completing all three',()=>{
 const s=newDrive('delivery');[s.x,s.y]=s.deliveries[2];driveStep(s,{},.01);assert.equal(s.checkpoint,0);
 for(const target of s.deliveries){[s.x,s.y]=target;driveStep(s,{},.01);}assert.equal(s.done,true);assert.equal(s.checkpoint,3);
});
test('Completed parking and delivery retain points after a long run with bumps',()=>{
 for(const mode of ['parking','delivery']){
  const state=newDrive(mode);
  state.time=300;
  state.hits=30;
  if(mode==='parking'){
   [state.x,state.y,state.a]=state.target;
   driveStep(state,{},.01);
  }else{
   for(const target of state.deliveries){
    [state.x,state.y]=target;
    driveStep(state,{},.01);
   }
  }
  assert.equal(state.done,true,mode);
  assert.ok(driveScore(state)>0,mode+' must award points when completed');
 }
});
test('Race has a finite finish, collision penalty and lane bounds',()=>{
 const s=newRace();s.distance=122;s.x=s.lane=0;s.speed=125;raceStep(s,{},.025);assert.equal(s.hits,1);assert.equal(s.speed,48);
 for(let i=0;i<40;i++)raceStep(s,{left:true},.025);assert.equal(s.lane,0);
 const win=newRace();win.obstacles=[];for(let i=0;i<1500&&!win.done;i++)raceStep(win,{up:true},.02);assert.equal(win.won,true);
 const loss=newRace();for(let i=0;i<1500&&!loss.done;i++)raceStep(loss,{brake:true},.02);assert.equal(loss.won,false);
});
test('Hard XO bot wins and blocks forced wins; occupied moves are rejected',()=>{
 const b=[1,1,null,0,0,null,null,null,null];assert.equal(botMove('xo',b),2);
 const block=[0,0,null,null,1,null,null,null,null];assert.equal(botMove('xo',block),2);assert.equal(boardPlay('xo',block,0,1),null);
 assert.equal(boardPlay('xo',b,2,1).winner,1);
});
test('Connect Four bot takes wins and blocks while respecting gravity',()=>{
 const b=Array(42).fill(null);b[35]=0;b[36]=0;b[37]=0;assert.equal(botMove('connect4',b),3);
 b[35]=b[36]=b[37]=1;assert.equal(botMove('connect4',b),3);assert.equal(boardPlay('connect4',b,3,1).winner,1);
 for(let i=0;i<6;i++)b[i*7]=i%2;assert.ok(!boardMoves('connect4',b).includes(0));
});
