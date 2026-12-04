import assert from 'node:assert/strict';
import {test} from 'node:test';

const origin=process.env.GAME_URL??'http://127.0.0.1:8787';
async function request(body,status=200){
 const response=await fetch(new URL('/api',origin),{
   method:'POST',
   headers:{'Content-Type':'application/json'},
   body:JSON.stringify(body),
   signal:AbortSignal.timeout(12000)
 });
 const data=await response.json();
 assert.equal(response.status,status,JSON.stringify(data));
 return data;
}
async function createRoom(mode,rounds=6,settings={}){
 const host=await request({action:'create',mode,rounds,name:'QA host',...settings});
 const {id,token}=host;
 const join=(name,code=host.state.inviteCode,status=200)=>request({action:'join',id,code,name},status);
 const action=(seat,action,fields={},status=200)=>request({action,id,token:seat,...fields},status).then(data=>data.state);
 const act=(actionName,fields)=>action(token,actionName,fields);
 return {join,action,act,host};
}

test('Room invitation, returning players and twelve-player capacity',async()=>{
 const room=await createRoom('classic');
 await room.join('Unauthorized','000000000000',403);
 const original=await room.act('start');
 assert.equal(original.phase,'wait');
 const joiners=await Promise.all(Array.from({length:11},(_,i)=>room.join('QA '+(i+1))));
 assert.deepEqual(joiners.map(guest=>guest.state.i).sort((a,b)=>a-b),Array.from({length:11},(_,i)=>i+1));
 await room.join('Player thirteen',undefined,409);
 const started=await room.act('start');
 assert.equal(started.names.length,12);
 assert.equal(started.phase,'play');
 const guest=joiners[0];
 const resumed=await room.action(guest.token,'state');
 assert.equal(resumed.i,guest.state.i);
 assert.equal(resumed.round,0);
});

test('Six and twelve round surprise decks rotate the activity and keep the same room',async()=>{
 for(const rounds of [6,12]){
   const room=await createRoom('surprise',rounds);
   const guest=await room.join('QA guest');
   let state=await room.act('start');
   const modes=[];
   for(let round=0;round<rounds;round++){
     assert.equal(state.round,round);
     assert.equal(state.phase,'play');
     modes.push(state.kind);
     if(state.kind==='memory')assert.ok(state.peekUntil>state.serverTime);
     if(state.kind==='sketch')assert.equal(state.art,null);
     const close=state.kind==='sketch'?'sketch-pass':'close';
     assert.equal((await room.act(close,{round})).phase,'reveal');
     state=await room.act('advance',{round});
   }
   assert.equal(state.phase,'end');
   assert.ok(modes.every((kind,index)=>kind!==modes[index-1]));
   for(let block=0;block<rounds;block+=6){
     const kinds=modes.slice(block,block+6);
     assert.equal(new Set(kinds).size,6);
     for(const kind of ['word','sketch','code','memory','story'])assert.ok(kinds.includes(kind));
   }
   const asked=await room.action(guest.token,'again',{mode:'sketch'});
   assert.equal(asked.phase,'end');
   const rematch=await room.act('again',{mode:'word'});
   assert.equal(rematch.match,1);
   assert.equal(rematch.mode,'word');
   assert.equal(rematch.kind,'word');
   const rejoined=await room.action(guest.token,'state');
   assert.equal(rejoined.match,1);
   assert.equal(rejoined.kind,'word');
 }
});

test('Words stay private, Arabic variations match, and the next prompt differs',async()=>{
 const room=await createRoom('word');
 const guest=await room.join('QA guest');
 const first=await room.act('start');
 const invalid=await room.act('word-send',{round:0,word:'كلمتين هنا'});
 assert.equal(invalid.selected,null);
 const host=await room.act('word-send',{round:0,word:'أَسَد'});
 assert.equal(host.selected,'أَسَد');
 const untilReveal=await room.action(guest.token,'state');
 assert.equal(untilReveal.selected,null);
 assert.equal(untilReveal.words,undefined);
 const answered=await room.action(guest.token,'word-send',{round:0,word:'اسد'});
 assert.equal(answered.phase,'reveal');
 assert.deepEqual(answered.words,['أَسَد','اسد']);
 assert.equal(answered.score,2);
 const next=await room.act('advance',{round:0});
 assert.notEqual(next.prompt,first.prompt);
});

test('Story turns keep the full story hidden until the finish',async()=>{
 const room=await createRoom('story');
 const guest=await room.join('QA story guest');
 const first=await room.act('start');
 assert.equal(first.steps,3);
 assert.equal(first.turn,0);
 assert.ok(first.twist);
 const initialGuest=await room.action(guest.token,'state');
 assert.equal(initialGuest.keyword,undefined);
 assert.equal(initialGuest.twist,undefined);
 assert.equal(initialGuest.lines,undefined);
 const invalid=await room.act('story-add',{round:0,step:0,line:'جملة من غير المطلوب'});
 assert.equal(invalid.step,0);
 const openingLine='دخلنا ولقينا ال'+first.keyword+' في النص.';
 await room.act('story-add',{round:0,step:0,line:openingLine});
 const second=await room.action(guest.token,'state');
 assert.equal(second.turn,1);
 assert.equal(second.previous,openingLine);
 assert.notEqual(second.twist,first.twist);
 const secondLine='ظهر '+second.keyword+' من السما.';
 await room.action(guest.token,'story-add',{round:0,step:1,line:secondLine});
 const third=await room.act('state');
 assert.equal(third.previous,secondLine);
 assert.match(third.twist,/^(اختمها|اقفل الحكاية)/);
 assert.equal(third.lines,undefined);
 assert.equal((await room.act('story-pass',{round:0,step:0})).step,2);
 const final=await room.act('story-add',{round:0,step:2,line:'السر كله كان في '+third.keyword+'.'});
 assert.equal(final.phase,'reveal');
 assert.equal(final.earned,2);
 assert.deepEqual(final.lines.map(entry=>entry.i),[0,1,0]);
 const next=await room.act('advance',{round:0});
 assert.equal(next.turn,1);
 const skip=await room.action(guest.token,'story-pass',{round:1,step:0});
 assert.equal(skip.step,1);
});

test('Custom activities and round length follow the host through a rematch',async()=>{
 const room=await createRoom('surprise',3,{activities:['word','story','word','invalid']});
 const guest=await room.join('QA custom guest');
 let state=await room.act('start');
 assert.equal(state.total,3);
 assert.deepEqual(state.activities,['word','story']);
 const kinds=[];
 for(let round=0;round<3;round++){
   kinds.push(state.kind);
   assert.ok(['word','story'].includes(state.kind));
   assert.equal((await room.act('close',{round})).phase,'reveal');
   state=await room.act('advance',{round});
 }
 assert.notEqual(kinds[0],kinds[1]);
 assert.notEqual(kinds[1],kinds[2]);
 const request=await room.action(guest.token,'again',{rounds:12,activities:['memory']});
 assert.equal(request.phase,'end');
 const next=await room.act('again',{mode:'surprise',rounds:6,activities:['quiz']});
 assert.equal(next.total,6);
 assert.equal(next.kind,'quiz');
 assert.deepEqual(next.activities,['quiz']);
 const quick=await createRoom('classic',3);
 assert.equal(quick.host.state.total,3);
});

test('Reply window applies to the round and resets for the next storyteller',async()=>{
 const room=await createRoom('story',3,{replyMinutes:5});
 await room.join('QA timer guest');
 const first=await room.act('start');
 assert.equal(first.replyMinutes,5);
 assert.ok(first.dueAt-first.serverTime>295000&&first.dueAt-first.serverTime<=300000);
 const next=await room.act('story-add',{round:0,step:0,line:'وفجأة شوفنا '+first.keyword+' عند الباب.'});
 assert.equal(next.turn,1);
 assert.ok(next.dueAt-next.serverTime>295000&&next.dueAt-next.serverTime<=300000);
 const standard=await createRoom('word');
 await standard.join('QA default timer guest');
 const normal=await standard.act('start');
 assert.equal(normal.replyMinutes,2);
 assert.ok(normal.dueAt-normal.serverTime>115000&&normal.dueAt-normal.serverTime<=120000);
});
import {roundGuide} from '../round-guide.mjs';

test('Round instructions tell guests whether to wait, act or continue',()=>{
 const guest={phase:'play',i:1,names:['QA host','QA guest'],selected:null,round:0,total:3,ready:[false,false]};
 for(const kind of ['word','quiz','match','vote','estimate','order']){
   assert.doesNotMatch(roundGuide({...guest,kind}).heading,/استنى|العب الجولة/);
   assert.match(roundGuide({...guest,kind,selected:0}).heading,/اتسجّلت/);
 }
 const solver={...guest,kind:'puzzle',role:'solve',solver:1};
 assert.equal(roundGuide(solver).heading,'مستني التلميح');
 assert.equal(roundGuide(solver,{hint:{}}).heading,'دورك تخمّن');
 const guide={...guest,kind:'puzzle',role:'guide',solver:0};
 assert.equal(roundGuide(guide).heading,'دورك تبعت التلميح');
 assert.equal(roundGuide(guide,{hintSent:true}).heading,'التلميح وصل');
 const code={...guest,kind:'code',turn:0};
 assert.match(roundGuide(code).heading,/QA host/);
 assert.match(roundGuide({...code,turn:1}).detail,/أكد الترتيب/);
 assert.match(roundGuide({...guest,kind:'memory'},{peeking:true}).heading,/احفظ/);
 assert.match(roundGuide({...guest,kind:'memory'}).heading,/رجّع/);
 assert.match(roundGuide({...guest,kind:'story',turn:0}).detail,/استنى/);
 assert.match(roundGuide({...guest,kind:'story',turn:1}).detail,/ضيف جملتك/);
 assert.match(roundGuide({...guest,kind:'sketch',artist:0,art:null}).detail,/استنى/);
 assert.match(roundGuide({...guest,kind:'sketch',artist:0,art:'art'}).heading,/تخمّن/);
 assert.match(roundGuide({...guest,kind:'word',phase:'reveal',round:2}).detail,/شوف نتيجة الماتش/);
});

test('Accepted friends can join from an account invite without a room code',{skip:process.env.TEST_SOCIAL!=='1'},async()=>{
 const base=new URL(origin);
 const createAccount=async()=>{
   const username='qa-'+crypto.randomUUID().slice(0,12);
   const body={action:'register',username,password:crypto.randomUUID(),gender:'unsure'};
   const response=await fetch(new URL('/account',base),{
     method:'POST',headers:{Origin:base.origin,'Content-Type':'application/json'},body:JSON.stringify(body)
   });
   assert.equal(response.status,200,await response.clone().text());
   assert.equal((await response.json()).profile.username,username);
   return {username,cookie:response.headers.get('set-cookie').split(';')[0]};
 };
 const as=(account,expected=200)=>async(data,status=expected)=>{
   const response=await fetch(new URL('/api',base),{
     method:'POST',headers:{Origin:base.origin,'Content-Type':'application/json',...(account?{Cookie:account.cookie}:{})},
     body:JSON.stringify(data)
   });
   const body=await response.json();
   assert.equal(response.status,status,JSON.stringify(body));
   return body;
 };
 const [host,guest,stranger]=await Promise.all([createAccount(),createAccount(),createAccount()]);
 const owner=as(host),invitee=as(guest);
 const room=await owner({action:'create',rounds:3,mode:'word'});
 const id=room.id;
 const invite={action:'room-invite',id,token:room.token,username:guest.username};
 await owner(invite,409);
 await owner({action:'friend-request',username:guest.username.toUpperCase()});
 await owner({action:'friend-accept',username:guest.username},409);
 const pending=await invitee({action:'social-list'});
 assert.deepEqual(pending.contacts,[{username:host.username,state:'pending',outgoing:0}]);
 await invitee({action:'friend-accept',username:host.username});
 await owner(invite);
 assert.equal((await invitee({action:'social-list'})).invites[0].room,id);
 const direct={action:'join',id,direct:true};
 await as(null)(direct,403);
 await as(stranger)(direct,403);
 assert.deepEqual((await as(stranger)({action:'social-list'})).invites,[]);
 const [first,second]=await Promise.all([invitee(direct),invitee(direct)]);
 assert.equal(first.token,second.token);
 assert.deepEqual(first.state.names,[host.username,guest.username]);
 assert.equal((await invitee({action:'social-list'})).invites.length,0);
 assert.equal((await owner({action:'start',id,token:room.token})).state.phase,'play');
 const secondRoom=await owner({action:'create',rounds:3,mode:'word'});
 await owner({...invite,id:secondRoom.id,token:secondRoom.token});
 await invitee({action:'room-decline',id:secondRoom.id});
 await invitee({...direct,id:secondRoom.id},403);
 await invitee({action:'friend-remove',username:host.username});
 assert.deepEqual((await owner({action:'social-list'})).contacts,[]);
});

test('Sketch guesses can be corrected, retried and reviewed with the original prompt',async()=>{
 const room=await createRoom('sketch',3);
 const guest=await room.join('QA guesser');
 const secret=await room.act('start');
 assert.ok(secret.sketchPrompt);
 assert.equal((await room.action(guest.token,'state')).sketchPrompt,undefined);
 await room.act('sketch-publish',{round:0,art:'000001010'});
 await room.action(guest.token,'sketch-guess',{round:0,guess:'تمساح'});
 const corrected=await room.action(guest.token,'sketch-correct',{round:0,previous:'تمساح',guess:'بطريق'});
 assert.equal(corrected.selected,'بطريق');
 await room.act('sketch-pick',{round:0,winner:1,previous:'تمساح'}).then(
   ()=>assert.fail('The old guess should not be accepted'),
   error=>assert.match(error.message,/409/)
 );
 assert.equal((await room.act('state')).attempts[1],'بطريق');
 await room.act('sketch-retry',{round:0,winner:1,previous:'بطريق'});
 const again=await room.action(guest.token,'state');
 assert.equal(again.selected,null);
 assert.equal(again.retryRequested,true);
 assert.equal(again.sketchPrompt,undefined);
 await room.action(guest.token,'sketch-guess',{round:0,guess:'بطريق بيرقص'});
 await room.act('sketch-pick',{round:0,winner:1,previous:'بطريق بيرقص'});
 const reveal=await room.action(guest.token,'state');
 assert.equal(reveal.phase,'reveal');
 assert.equal(reveal.sketchPrompt,secret.sketchPrompt);
 assert.equal(reveal.attempts[1],'بطريق بيرقص');
});
