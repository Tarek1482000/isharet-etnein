import assert from 'node:assert/strict';
import {test} from 'node:test';
import {newDrive,driveStep,driveScore,newRace,raceStep,boardPlay,boardMoves,botMove,levels,dailyChallenge} from '../arcade.mjs';
import {newTableGame,moveTableGame} from '../arcade.mjs';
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
test('Parking detects collisions and requires a correct position, heading and stop',()=>{
 const state=newDrive('parking');state.x=110;state.y=195;state.a=0;state.v=70;driveStep(state,{up:true},.05);assert.equal(state.hits,1);assert.equal(state.x,110);
 for(let i=0;i<levels.length;i++){const s=newDrive('parking',i);[s.x,s.y,s.a]=s.target;s.a+=Math.PI/2;driveStep(s,{},.01);assert.equal(s.done,false);s.a-=Math.PI/2;driveStep(s,{},.01);assert.equal(s.done,true);}
 assert.ok(driveScore({mode:'parking',time:10,hits:1})<driveScore({mode:'parking',time:10,hits:0}));
});
test('Delivery requires checkpoints in order and completing all three',()=>{
 const s=newDrive('delivery');[s.x,s.y]=s.deliveries[2];driveStep(s,{},.01);assert.equal(s.checkpoint,0);
 for(const target of s.deliveries){[s.x,s.y]=target;driveStep(s,{},.01);}assert.equal(s.done,true);assert.equal(s.checkpoint,3);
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
