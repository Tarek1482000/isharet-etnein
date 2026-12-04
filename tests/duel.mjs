import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {test} from 'node:test';
const engine=vm.runInNewContext(readFileSync(new URL('../duel.mjs',import.meta.url),'utf8')+'\n;({duelReset,duelLine,duelPlayers,duelTurn,updateDuel,duelDeck})',{
 finishRound:(r,earned)=>{r.phase='reveal';r.earned=earned;},answerWindow:()=>60000
});
function room(kind,n=2){const r={round:0,names:Array(n).fill('QA'),phase:'play'};engine.duelReset(r,kind);return r;}
function move(r,kind,cell,i=engine.duelTurn(r),step=r.duel.moves){return engine.updateDuel(r,i,{action:'duel-move',step,cell},100,kind);}
test('XO win, occupied cell, wrong player, stale step and spectator',()=>{
 const r=room('xo',3);assert.equal(move(r,'xo',0,2),false);assert.equal(move(r,'xo',0,1),false);
 assert.equal(move(r,'xo',0),true);assert.equal(move(r,'xo',0),false);assert.equal(move(r,'xo',8,1,0),false);
 for(const cell of [3,1,4,2])assert.equal(move(r,'xo',cell),true);
 assert.equal(r.duel.winner,0);assert.equal(r.phase,'reveal');assert.equal(r.duel.moves,5);
 r.round++;assert.equal(engine.duelPlayers(r).join(','),'1,2');
});
test('XO draw',()=>{
 const r=room('xo');for(const cell of [0,1,2,4,3,5,7,6,8])assert.equal(move(r,'xo',cell),true);
 assert.equal(r.phase,'reveal');assert.equal(r.duel.winner,null);assert.equal(r.duel.moves,9);
});
test('Connect four gravity, full column, vertical and horizontal wins',()=>{
 const r=room('connect4');for(let i=0;i<6;i++)assert.equal(move(r,'connect4',0),true);
 assert.equal(move(r,'connect4',0),false);assert.equal(move(r,'connect4',7),false);
 assert.equal(r.duel.board[35],0);assert.equal(r.duel.board[0],1);
 for(const cells of [[0,1,0,1,0,1,0],[0,0,1,1,2,2,3]]){
   const match=room('connect4');for(const cell of cells)assert.equal(move(match,'connect4',cell),true);
   assert.equal(match.duel.winner,0);assert.equal(match.duel.line.length,4);
 }
});
test('Both diagonal directions, no wraparound',()=>{
 for(const indices of [[0,8,16,24],[3,9,15,21]]){
   const board=Array(42).fill(null);for(const index of indices)board[index]=0;
   assert.equal(engine.duelLine(board,6,7,4,indices[0]).length,4);
 }
 const board=Array(42).fill(null);for(const index of [5,6,7,8])board[index]=0;
 assert.equal(engine.duelLine(board,6,7,4,6).length,0);
});
