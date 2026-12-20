import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

// Use the real worker's local D1 adapter; run after npm run build:
// node --import ./tests/local-worker.mjs --test tests/multiplayer-extra-qa.mjs
const origin=process.env.GAME_URL??'http://127.0.0.1:8787';
async function request(body,status=200){
  const res=await fetch(new URL('/api',origin),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(12000)});
  const data=await res.json();
  assert.equal(res.status,status,JSON.stringify(data));
  return data;
}
async function roomFor(size,mode='bluff',rounds=3,settings={}){
  const host=await request({action:'create',mode,rounds,name:'QA host',...settings});
  const joined=await Promise.all(Array.from({length:size-1},(_,i)=>(request({action:'join',name:'QA player '+(i+1),id:host.id,code:host.state.inviteCode}))));
  const seats=[host,...joined].sort((a,b)=>a.state.i-b.state.i);
  assert.deepEqual(seats.map(p=>p.state.i),Array.from({length:size},(_,i)=>i));
  const act=(seat,action,fields={},status=200)=>request({id:host.id,token:seats[seat].token,action,...fields},status).then(data=>data.state);
  return {act,start:()=>act(0,'start'),size};
}
function unrevealed(state){
  assert.equal(state.correct,undefined,'truth index remains hidden until reveal');
  assert.equal(state.answers,undefined,'option authors remain hidden until reveal');
  assert.equal(state.results,undefined,'results remain hidden until reveal');
}
function checkWrite(state,count=0){
  assert.equal(state.kind,'bluff');assert.equal(state.phase,'play');assert.equal(state.stage,'write');
  assert.equal(state.count,count);assert.equal(state.options,undefined);assert.equal(state.ownChoices,undefined);
  unrevealed(state);
}
function checkVote(state,count=0){
  assert.equal(state.kind,'bluff');assert.equal(state.phase,'play');assert.equal(state.stage,'vote');
  assert.equal(state.count,count);assert.ok(Array.isArray(state.options));assert.ok(state.options.length>=3);
  assert.equal(new Set(state.options).size,state.options.length);unrevealed(state);
}
function answerBank(){return vm.runInNewContext(readFileSync(new URL('../multiplayer-extra.mjs',import.meta.url),'utf8')+'\nbluffCards;');}

test('Bluff two-player stage gating, private writing, anonymous voting, and author points',async()=>{
  const room=await roomFor(2);
  assert.equal((await room.act(1,'start')).phase,'wait','guest cannot start the room');
  const first=await room.start();checkWrite(first);assert.equal(first.selected,null);
  const round=first.round;
  const premature=await room.act(1,'bluff-vote',{round,choice:0});checkWrite(premature);
  const empty=await room.act(0,'bluff-write',{round,text:'   '});checkWrite(empty);
  const text='QA lie green umbrella';
  const hostWritten=await room.act(0,'bluff-write',{round,text});checkWrite(hostWritten,1);assert.equal(hostWritten.selected,text);
  const guestPrivate=await room.act(1,'state');checkWrite(guestPrivate,1);assert.equal(guestPrivate.selected,null);
  assert.ok(!JSON.stringify(guestPrivate).includes(text),'other player writing is not shown prematurely');
  assert.equal((await room.act(0,'bluff-write',{round,text:'QA replacement'})).selected,text,'submission is immutable');
  const second='QA lie orange lantern';
  const vote=await room.act(1,'bluff-write',{round,text:second});checkVote(vote);assert.equal(vote.selected,null);
  const hostVote=await room.act(0,'state');checkVote(hostVote);
  assert.deepEqual(hostVote.options,vote.options,'every player sees identical anonymous choices');
  const hostOption=vote.options.indexOf(text),guestOption=vote.options.indexOf(second);
  assert.ok(hostOption>=0&&guestOption>=0&&hostOption!==guestOption);
  assert.ok(hostVote.ownChoices.includes(hostOption));assert.ok(vote.ownChoices.includes(guestOption));
  assert.equal((await room.act(0,'bluff-vote',{round,choice:hostOption})).selected,null,'own choice is not voteable');
  assert.equal((await room.act(0,'bluff-vote',{round,choice:vote.options.length})).selected,null,'out-of-range choice is rejected');
  assert.equal((await room.act(0,'bluff-vote',{round:round+1,choice:guestOption})).selected,null,'stale round action has no effect');
  assert.equal((await room.act(0,'bluff-write',{round,text:'QA too late'})).selected,null);
  const cast=await room.act(0,'bluff-vote',{round,choice:guestOption});checkVote(cast,1);assert.equal(cast.selected,guestOption);
  const guestView=await room.act(1,'state');checkVote(guestView,1);assert.equal(guestView.selected,null);
  assert.deepEqual(guestView.roundPlayerStatus,['done','pending']);
  const revealed=await room.act(1,'bluff-vote',{round,choice:hostOption});assert.equal(revealed.phase,'reveal');
  assert.equal(revealed.earned,0);assert.equal(revealed.score,0);
  assert.deepEqual(revealed.roundPlayerStatus,['next','next']);
  assert.deepEqual(revealed.results.map(({pick,correct,fooled,points})=>({pick,correct,fooled,points})),[
    {pick:guestOption,correct:false,fooled:1,points:1},{pick:hostOption,correct:false,fooled:1,points:1}
  ]);
  assert.deepEqual(revealed.answers[hostOption].authors,[0]);assert.deepEqual(revealed.answers[guestOption].authors,[1]);
  assert.equal(revealed.answers[revealed.correct].truth,true);
  assert.deepEqual(revealed.leaderboard,[{player:0,points:1},{player:1,points:1}]);
  const client=readFileSync(new URL('../multiplayer-extra-client.mjs',import.meta.url),'utf8');
  const render=vm.runInNewContext(client+'\nbluffMarkup;', {safe:String,digit:String});
  const waiting=render(cast);
  assert.match(waiting,/صوتك اتسجّل/);
  assert.doesNotMatch(waiting,/bluff-vote-form|اختار الإجابة الصح/);
  const roundResult=render(revealed);
  assert.doesNotMatch(roundResult,/<details[^>]* open/);
  assert.match(roundResult,/<b>نقطك في الجولة 1<\/b>/);
  assert.match(roundResult,/الفريق جاب 0 من ٢/);
  assert.ok(roundResult.indexOf('نقطك في الجولة')<roundResult.indexOf('الفريق جاب'));
  const next=await room.act(0,'advance',{round});checkWrite(next);assert.equal(next.round,round+1);assert.equal(next.selected,null);
});

test('Bluff twelve-player room, duplicate choices, all-correct score and cumulative leaderboard',async()=>{
  // Load answer bank as a server-side test fixture, not from a playing client's view.
  const cards=answerBank();
  assert.ok(cards.length>=12);
  const room=await roomFor(12);let state=await room.start();checkWrite(state);
  for(let round=0;round<2;round++){
    assert.equal(state.round,round);const truth=cards.find(card=>card[0]===state.prompt)?.[1];assert.ok(truth);
    for(let i=0;i<12;i++){
      const text=i<3?'QA shared fictional response':`QA fictional response ${i} round ${round}`;
      const written=await room.act(i,'bluff-write',{round,text});
      if(i<11)checkWrite(written,i+1);else checkVote(written);
    }
    const views=await Promise.all(Array.from({length:12},(_,i)=>room.act(i,'state')));
    const truthIndex=views[0].options.indexOf(truth);assert.ok(truthIndex>=0);
    const duplicateIndex=views[0].options.indexOf('QA shared fictional response');assert.ok(duplicateIndex>=0);
    assert.equal(views[0].options.filter(x=>x==='QA shared fictional response').length,1);
    for(let i=0;i<12;i++){
      checkVote(views[i]);assert.deepEqual(views[i].options,views[0].options);
      assert.equal(views[i].ownChoices.includes(duplicateIndex),i<3);
      assert.ok(!views[i].ownChoices.includes(truthIndex));
    }
    for(let i=0;i<12;i++)state=await room.act(i,'bluff-vote',{round,choice:truthIndex});
    assert.equal(state.phase,'reveal');assert.equal(state.correct,truthIndex);assert.equal(state.earned,2);
    assert.equal(state.score,(round+1)*2);assert.equal(state.results.length,12);
    assert.deepEqual(state.answers[duplicateIndex].authors,[0,1,2]);
    assert.ok(state.results.every(row=>row.correct&&row.points===2&&row.fooled===0));
    assert.deepEqual(state.leaderboard,Array.from({length:12},(_,player)=>({player,points:(round+1)*2})));
    state=await room.act(0,'advance',{round});checkWrite(state);assert.equal(state.selected,null);
  }
  // Half correct gives one team point; everyone who authored the shared lie earns
  // one personal point per other player fooled by it, not one point for the lie itself.
  const truth=cards.find(card=>card[0]===state.prompt)?.[1];assert.ok(truth);
  for(let i=0;i<12;i++)state=await room.act(i,'bluff-write',{round:2,text:i<3?'QA shared response final':`QA final response ${i}`});
  checkVote(state);const truthIndex=state.options.indexOf(truth),lieIndex=state.options.indexOf('QA shared response final');
  assert.ok(truthIndex>=0&&lieIndex>=0);
  for(let i=0;i<12;i++)state=await room.act(i,'bluff-vote',{round:2,choice:i<6?truthIndex:lieIndex});
  assert.equal(state.phase,'reveal');assert.equal(state.earned,1);assert.equal(state.score,5);
  for(let i=0;i<12;i++){
    assert.deepEqual(state.results[i],{pick:i<6?truthIndex:lieIndex,correct:i<6,fooled:i<3?6:0,points:i<3?8:i<6?2:0});
    assert.deepEqual(state.leaderboard[i],{player:i,points:i<3?12:i<6?6:4});
  }
});

test('Bluff canonicalizes Arabic duplicate lies and accepts writing the truth without changing stage rules',async()=>{
  const room=await roomFor(3);const start=await room.start();checkWrite(start);
  const truth=answerBank().find(card=>card[0]===start.prompt)?.[1];assert.ok(truth);
  const wroteTruth=await room.act(0,'bluff-write',{round:0,text:truth});checkWrite(wroteTruth,1);assert.equal(wroteTruth.selected,truth);
  const arabicA='إِجَابَة خَيَالِيَّة ١٢',arabicB='اجابه خياليه 12';
  await room.act(1,'bluff-write',{round:0,text:arabicA});const vote=await room.act(2,'bluff-write',{round:0,text:arabicB});checkVote(vote);
  const truthIndex=vote.options.indexOf(truth),lieIndex=vote.options.indexOf(arabicA.normalize('NFKC'));
  assert.ok(truthIndex>=0&&lieIndex>=0);assert.ok(!vote.options.includes(arabicB));
  assert.deepEqual((await room.act(0,'state')).ownChoices,[]);assert.deepEqual((await room.act(1,'state')).ownChoices,[lieIndex]);assert.deepEqual(vote.ownChoices,[lieIndex]);
  for(let i=0;i<3;i++)await room.act(i,'bluff-vote',{round:0,choice:truthIndex});
  const reveal=await room.act(0,'state');assert.equal(reveal.phase,'reveal');assert.deepEqual(reveal.answers[truthIndex].authors,[]);assert.deepEqual(reveal.answers[lieIndex].authors,[1,2]);assert.equal(reveal.earned,2);
});

test('Bluff host close skips missing writes, keeps skipped seats eligible, then reveals safely',async()=>{
  const room=await roomFor(3);const start=await room.start();checkWrite(start);
  assert.equal((await room.act(1,'close',{round:0})).stage,'write');
  const long='a'.repeat(73);assert.equal((await room.act(1,'bluff-write',{round:0,text:long})).selected,null);
  const vote=await room.act(0,'close',{round:0});checkVote(vote);assert.equal(vote.selected,null);
  const guest=await room.act(2,'state');checkVote(guest);assert.deepEqual(guest.ownChoices,[]);
  const cast=await room.act(2,'bluff-vote',{round:0,choice:0});checkVote(cast,1);assert.equal(cast.selected,0);
  const revealed=await room.act(0,'close',{round:0});assert.equal(revealed.phase,'reveal');assert.equal(revealed.results.length,3);
  assert.equal(revealed.results[0].pick,null);assert.equal(revealed.results[1].pick,null);assert.equal(revealed.results[2].pick,0);
  assert.equal(revealed.earned,0,'one correct vote cannot reach half of a three-player room');
  const advanced=await room.act(0,'advance',{round:0});checkWrite(advanced);assert.equal(advanced.selected,null);
});

test('Bluff appears in surprise rotation and rematch resets a clean state',async()=>{
  const room=await roomFor(2,'surprise',6,{activities:['bluff','word']});let state=await room.start();const kinds=[];
  for(let round=0;round<6;round++){
    assert.equal(state.phase,'play');assert.equal(state.round,round);kinds.push(state.kind);
    if(state.kind==='bluff'){
      checkWrite(state);const vote=await room.act(0,'close',{round});checkVote(vote);
      const reveal=await room.act(0,'close',{round});assert.equal(reveal.phase,'reveal');assert.equal(reveal.earned,0);
    }else{assert.equal(state.kind,'word');assert.equal((await room.act(0,'close',{round})).phase,'reveal');}
    state=await room.act(0,'advance',{round});
  }
  assert.equal(state.phase,'end');assert.equal(kinds.filter(k=>k==='bluff').length,3);assert.equal(kinds.filter(k=>k==='word').length,3);
  assert.ok(kinds.every((kind,index)=>index===0||kind!==kinds[index-1]));
  const again=await room.act(0,'again',{mode:'bluff',rounds:3});checkWrite(again);assert.equal(again.match,1);assert.equal(again.score,0);assert.equal(again.round,0);assert.equal(again.selected,null);
});

test('Room voice signaling is restricted to active room seats and intended peers',async()=>{
  const post=async(body,status=200,source=origin)=>{
    const res=await fetch(new URL('/api',origin),{method:'POST',headers:{'Content-Type':'application/json',Origin:source},body:JSON.stringify(body)});
    const data=await res.json();
    assert.equal(res.status,status,JSON.stringify(data));
    return data;
  };
  const host=await post({action:'create',mode:'code',rounds:3,name:'Voice host'});
  const guest=await post({action:'join',name:'Voice player',id:host.id,code:host.state.inviteCode});
  const spectator=await post({action:'join',name:'Voice spectator',id:host.id,code:host.state.inviteCode});
  const players=[host,guest,spectator];
  const sessions=players.map(()=>crypto.randomUUID().replaceAll('-',''));
  const voice=(seat,kind,extra={},status=200,source=origin)=>post({
    action:'room-voice',id:host.id,token:players[seat].token,session:sessions[seat],kind,...extra
  },status,source);
  await voice(0,'enter',{},403,'https://example.invalid');
  for(const seat of [0,1,2])await voice(seat,'enter');
  const sdp='v=0\r\nm=audio 9 UDP/TLS/RTP/SAVPF 111\r\n';
  await voice(0,'offer',{to:1,target:sessions[1],sdp});
  assert.deepEqual((await voice(1,'poll')).signals,[{from:0,source:sessions[0],type:'offer',sdp}]);
  assert.deepEqual((await voice(2,'poll')).signals,[]);
  await voice(1,'answer',{to:0,target:sessions[0],sdp});
  assert.deepEqual((await voice(0,'poll')).signals,[{from:1,source:sessions[1],type:'answer',sdp}]);
  await voice(1,'leave');
  assert.deepEqual((await voice(0,'poll')).members.map(member=>member.seat),[0,2]);
  assert.deepEqual((await voice(0,'poll')).signals,[]);
  assert.equal((await voice(1,'poll',{},409)).code,'voice-session-ended');
  const replacement=crypto.randomUUID().replaceAll('-','');
  await voice(0,'enter',{session:replacement});
  assert.equal((await voice(0,'poll',{},409)).code,'voice-session-replaced');
  assert.equal((await voice(0,'poll',{session:replacement})).members[0].session,replacement);
});

test('Chat mentions preserve the private audience and support a public mention',async()=>{
  const room=await roomFor(3,'code');
  const publicText=await room.act(0,'say',{message:'Hi everyone',mention:1});
  assert.equal(publicText.chat.at(-1).mention,1);
  assert.equal((await room.act(2,'state')).chat.at(-1).message,'Hi everyone');
  await room.act(0,'say',{message:'Private message',mention:1,to:1});
  assert.equal((await room.act(1,'state')).chat.at(-1).message,'Private message');
  assert.equal((await room.act(2,'state')).chat.at(-1).message,'Hi everyone');
});

test('The artist can signal activity without sharing a sketch or the prompt',async()=>{
  const room=await roomFor(2,'sketch');
  const play=await room.start();
  const actor=play.artist,guest=1-actor;
  await room.act(guest,'state',{round:0,match:play.match,sketchActivity:'drawing'});
  assert.equal((await room.act(guest,'state')).artistActivity,'waiting');
  await room.act(actor,'state',{round:0,match:play.match,sketchActivity:'drawing'});
  const waiting=await room.act(guest,'state');
  assert.equal(waiting.artistActivity,'drawing');
  assert.equal(waiting.sketchPrompt,undefined);
  assert.equal(waiting.art,null);
  const art='a20204040.f20202028';
  const drawn=await room.act(actor,'sketch-publish',{round:0,art});
  assert.equal(drawn.art,art);
  assert.equal((await room.act(guest,'state')).artistActivity,undefined);
});

test('A 12-player challenge rotates both roles fairly and keeps prompts fresh on rematch',async()=>{
 const room=await roomFor(12,'challenge',12);
 let state=await room.start();
 const fromSeats=new Set(),toSeats=new Set(),prompts=new Set();
 let skippedPlayer;
 for(let round=0;round<12;round++){
  const {from,to}=state.challenge;
  assert.notEqual(from,to);
  assert.equal(state.roundPlayerStatus[from],'turn');
  assert.equal(state.roundPlayerStatus[to],'queued');
  assert.equal(state.challenge.selecting,true);
  assert.equal(state.challenge.prompt,undefined);
  assert.equal(state.dueAt,undefined);
  await room.act(to,'challenge-use-ready',{round},409);
  await room.act(to,'challenge-choice',{round,choice:0},409);
  const opened=await room.act(from,'challenge-use-ready',{round});
  assert.equal(opened.roundPlayerStatus[to],'turn');
  assert.ok(opened.dueAt>opened.serverTime);
  fromSeats.add(from);
  toSeats.add(to);
  prompts.add(opened.challenge.scene+' '+opened.challenge.prompt);
  const spectator=state.names.findIndex((_,seat)=>seat!==from&&seat!==to);
  assert.equal((await room.act(spectator,'challenge-skip',{round})).phase,'play');
  assert.equal((await room.act(from,'challenge-choice',{round,choice:0})).phase,'play');
  assert.equal((await room.act(to,'challenge-choice',{round,choice:9})).phase,'play');
  const result=await room.act(to,round===0?'challenge-skip':'challenge-choice',{round,choice:1});
  if(round===0){
   skippedPlayer=to;
   assert.equal(result.challenge.outcome,'passed');
   assert.equal(result.challenge.penaltyPending,true);
   assert.equal(result.challenge.penalty,undefined);
   const chooser=await room.act(from,'state');
   assert.equal(chooser.challenge.penaltyOptions.length,3);
   await room.act(spectator,'challenge-penalty',{round,preset:0},409);
   const sent=await room.act(from,'challenge-penalty',{round,preset:0});
   assert.equal(sent.challenge.penaltySent,true);
   assert.equal(sent.challenge.penalty,undefined);
   assert.equal((await room.act(to,'state')).challenge.penalty,chooser.challenge.penaltyOptions[0]);
   assert.equal((await room.act(spectator,'state')).challenge.penalty,undefined);
  }else{
   assert.equal(result.challenge.outcome,'done');
   assert.equal(result.challenge.choice,1);
   assert.equal(result.challenge.options.length,2);
  }
  state=await room.act(0,'advance',{round});
 }
 assert.equal(fromSeats.size,12);
 assert.equal(toSeats.size,12);
 assert.equal(prompts.size,12);
 assert.equal(state.phase,'end');
 assert.deepEqual(state.challengeMatch.seats,[skippedPlayer]);
 const rematch=await room.act(0,'again');
 assert.equal(rematch.kind,'challenge');
 await room.act(rematch.challenge.to,'challenge-done',{round:0,match:state.match},409);
 const fresh=await room.act(rematch.challenge.from,'challenge-use-ready',{round:0});
 assert.equal(prompts.has(fresh.challenge.scene+' '+fresh.challenge.prompt),false);
 assert.equal((await room.act(0,'state')).phase,'play');
});

test('Two players can take turns and the host can skip a stuck round without assigning a penalty',async()=>{
 const room=await roomFor(2,'surprise',3,{activities:['challenge']});
 const first=await room.start();
 assert.equal(first.kind,'challenge');
 const skipped=await room.act(0,'close',{round:0});
 assert.equal(skipped.challenge.outcome,'skipped');
 assert.equal(skipped.challenge.penalty,undefined);
 const second=await room.act(0,'advance',{round:0});
 assert.equal(second.challenge.from,first.challenge.to);
 assert.equal(second.challenge.to,first.challenge.from);
 await room.act(second.challenge.from,'challenge-use-ready',{round:1});
 const done=await room.act(second.challenge.to,'challenge-done',{round:1,match:second.match});
 assert.equal(done.challenge.outcome,'done');
});

test('A third player writes both options and only the responder can choose',async()=>{
 const room=await roomFor(3,'challenge');
 const initial=await room.start();
 const {from,to}=initial.challenge;
 const author=initial.names.findIndex((_,seat)=>seat!==from&&seat!==to);
 const fields={round:0,prompt:'نروح فين؟'};
 await room.act(to,'challenge-question',fields,409);
 const question=await room.act(from,'challenge-question',fields);
 assert.equal(question.challenge.optionWriter,author);
 assert.equal(question.challenge.preparing,true);
 assert.equal(question.dueAt,undefined);
 const options={round:0,first:'البحر',second:'الحديقة'};
 await room.act(to,'challenge-options',options,409);
 await room.act(to,'challenge-choice',{round:0,choice:0},409);
 await room.act(author,'challenge-options',{...options,second:options.first},409);
 const ready=await room.act(author,'challenge-options',options);
 assert.ok(ready.dueAt>ready.serverTime);
 for(const seat of [from,to,author]){
  const state=await room.act(seat,'state');
  assert.deepEqual(state.challenge.options,['البحر','الحديقة']);
 }
 const chosen=await room.act(to,'challenge-choice',{round:0,choice:1});
 assert.equal(chosen.challenge.choice,1);
});
