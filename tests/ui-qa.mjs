import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import vm from 'node:vm';
import worker from '../dist/server/index.js';

test('Code feedback counts each symbol once and matches the reported three attempts',()=>{
 const source=readFileSync(new URL('../patterns.mjs',import.meta.url),'utf8');
 const score=vm.runInNewContext(source+'\n;scoreCodeGuess');
 for(const [guess,exact,misplaced] of [['2140',1,2],['1235',0,3],['2145',1,3],['2451',4,0]]){
   const result=score('2451',guess);
   assert.equal(result.exact,exact);
   assert.equal(result.misplaced,misplaced);
 }
 const duplicate=score('0123','1011');
 assert.equal(duplicate.exact,0);
 assert.equal(duplicate.misplaced,2);
 const disjoint=score('0123','4455');
 assert.equal(disjoint.exact+disjoint.misplaced,0);
});

test('Code shows the latest attempt first, labels all counts, and credits the solver',()=>{
 const source=readFileSync(new URL('../pattern-client.mjs',import.meta.url),'utf8');
 const render=vm.runInNewContext(source+'\n;patternsMarkup',{
   digit:String,safe:String,modeTitles:{code:'فك الشفرة'}
 });
 const round={
   kind:'code',phase:'play',i:0,turn:1,names:['نور','tarek'],
   guesses:[{pattern:'2140',exact:1,misplaced:2,i:0},{pattern:'1235',exact:0,misplaced:3,i:1}]
 };
 const play=render(round);
 assert.match(play,/محاولة 3 من ٦/);
 assert.ok(play.indexOf('محاولة 2 · <bdi>tarek')<play.indexOf('محاولة 1 · <bdi>نور'));
 assert.match(play,/<dt>في مكانه الصح<\/dt><dd>0<\/dd>.*<dt>في مكان تاني<\/dt><dd>3<\/dd>.*<dt>مش في الشفرة<\/dt><dd>1<\/dd>/);
 assert.doesNotMatch(play,/data-action="pattern-submit"/);
 round.guesses.push({pattern:'2451',exact:4,misplaced:0,i:0});
 const reveal=render({...round,phase:'reveal',earned:2,pattern:'2451'});
 assert.match(reveal,/<bdi>نور<\/bdi> فكّ الشفرة في محاولة 3/);
});

test('Room notifications auto-start only after granted permission and respect opt-out',()=>{
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 const code=html.slice(html.indexOf('function autoRoomPush(){'),html.indexOf('async function registerNotifications(){'));
 const calls=[];
 const environment={
  Notification:{permission:'default'},document:{hidden:false},pushSupported:true,
  pushBusy:false,pushManager:{},serverPushKey:'public-key',state:{},invite:'room-a',key:'seat',
  pushAutoAttempt:'',pushEnabled:()=>false,pushPreference:()=>null,
  setRoomPush:turnOff=>calls.push(turnOff)
 };
 const auto=vm.runInNewContext(code+'\nautoRoomPush',environment);
 auto();
 environment.Notification.permission='granted';
 environment.pushPreference=()=> 'off';
 auto();
 assert.deepEqual(calls,[]);
 environment.pushPreference=()=>null;
 auto();
 auto();
 assert.deepEqual(calls,[false]);
 environment.invite='room-b';
 auto();
 assert.deepEqual(calls,[false,false]);
});

test('Arcade keeps independent touches held and clears cancelled or interrupted input',()=>{
 const html=readFileSync(new URL('../arcade.html',import.meta.url),'utf8');
 const code=html.slice(html.indexOf('const heldButtons='),html.indexOf("$('pause').onclick="));
 function target(key){
  const node=new EventTarget();
  node.dataset={key};
  node.classList=new Set();
  node.classList.remove=node.classList.delete.bind(node.classList);
  node.setPointerCapture=()=>{};
  node.setAttribute=()=>{};
  node.removeAttribute=()=>{};
  return node;
 }
 const up=target('up'),left=target('left'),window=target(),canvas=target(),document=target();
 const controls={querySelectorAll:()=>[up,left]};
 const api=vm.runInNewContext('let mode="breakout",s={},paused=false,keys={},pulse={};\n'+code+'\n;({keys:()=>keys, selectRace:()=>{mode="race";}})',{
  window,canvas,document,$:()=>controls,isCanvas:()=>true
 });
 const fire=(node,type,pointerId)=>node.dispatchEvent(Object.assign(new Event(type,{cancelable:true}),{pointerId,button:0}));
 fire(up,'pointerdown',1);
 fire(left,'pointerdown',2);
 fire(up,'pointerdown',3);
 fire(window,'pointerup',1);
 assert.equal(api.keys().up,true);
 assert.equal(api.keys().left,true);
 fire(window,'pointercancel',3);
 assert.equal(api.keys().up,undefined);
 assert.equal(up.classList.has('active'),false);
 window.dispatchEvent(new Event('blur'));
 assert.equal(api.keys().left,undefined);
 assert.equal(left.classList.has('active'),false);
 api.selectRace();
 fire(up,'pointerdown',4);
 fire(left,'pointerdown',5);
 assert.equal(api.keys().up,true);
 assert.equal(api.keys().left,true);
 assert.equal(up.classList.has('active'),true);
 fire(window,'pointercancel',5);
 assert.equal(api.keys().left,undefined);
 assert.equal(left.classList.has('active'),false);
 assert.equal(api.keys().up,true);
 fire(window,'pointerup',4);
 assert.equal(api.keys().up,undefined);
 assert.equal(up.classList.has('active'),false);
});

test('Built home and arcade scripts compile, and UI integration has no unresolved placeholders',async()=>{
 for(const path of ['/','/arcade']){
   const response=await worker.fetch(new Request('https://game.test'+path),{},undefined);
   assert.equal(response.status,200);
   const html=await response.text();
   assert.doesNotMatch(html,/__(?:HOME_CLIENT|HOME_CSS|MULTIPLAYER_EXTRA_CLIENT|PATTERN_CLIENT|SKETCH_CLIENT|ROUND_GUIDE)__/);
   const scripts=[...html.matchAll(/<script(?:\s+type="module")?>([\s\S]*?)<\/script>/g)];
   assert.ok(scripts.length>0);
   for(const script of scripts){
     assert.doesNotThrow(()=>execFileSync(process.execPath,['--input-type=module','--check'],{input:script[1],stdio:['pipe','pipe','pipe']}));
   }
 }
});
test('Every multiplayer mode and classic submode has distinguishable inline game artwork',()=>{
 const source=readFileSync(new URL('../home-enhancements.mjs',import.meta.url),'utf8');
 const api=vm.runInNewContext(source+'\n;({gameLogo,homeModePicker,homeIntroMarkup})');
 const ids=['surprise','story','predict','word','sketch','bluff','code','memory','classic','xo','connect4','puzzle','match','quiz','estimate','vote','order'];
 const logos=ids.map(id=>api.gameLogo(id));
 assert.equal(new Set(logos).size,ids.length);
 for(const logo of logos){assert.match(logo,/<svg\b/);assert.match(logo,/aria-hidden="true"/);assert.doesNotMatch(logo,/<script|(?:\bhref|\bsrc)=["']https?:\/\//);}
 const cards=ids.slice(0,11).map(id=>[id,id,'اختبر اللعبة']);
 const markup=api.homeModePicker('surprise','اختاروا اللعبة',cards);
 for(const id of cards.map(card=>card[0]))assert.ok(markup.includes('value="'+id+'"'));
 assert.match(markup,/data-home-query/);assert.match(markup,/data-home-category/);
 assert.match(api.homeIntroMarkup(''),/href="\/arcade"/);
});
test('Every arcade game has its own illustrated vector logo',()=>{
 const html=readFileSync(new URL('../arcade.html',import.meta.url),'utf8');
 const code=html.slice(html.indexOf('const games={'),html.indexOf('const isBoard='));
 const api=vm.runInNewContext(code+'\n;({games,gameLogo})');
 const ids=['parking','delivery','race','snake','breakout','reaction','xo','connect4'];
 const logos=ids.map(id=>api.gameLogo(id));assert.equal(new Set(logos).size,8);
 for(const logo of logos){assert.match(logo,/<svg\b/);assert.doesNotMatch(logo,/undefined|<script/);}
});

test('Every arcade game has a visual example with actionable steps',()=>{
 const html=readFileSync(new URL('../arcade.html',import.meta.url),'utf8');
 const games=html.slice(html.indexOf('const games={'),html.indexOf('// Game emblems'));
 const examples=html.slice(html.indexOf('const demoExamples={'),html.indexOf('const demoSymbols='));
 const api=vm.runInNewContext(games+examples+'\n;({games,demoExamples})');
 assert.deepEqual(Object.keys(api.demoExamples).sort(),Object.keys(api.games).sort());
 for(const frames of Object.values(api.demoExamples)){
  assert.ok(frames.length>=2&&frames.length<=9);
  for(const [index,[grid,caption,action]] of frames.entries()){
   assert.deepEqual(grid.split('/').map(row=>row.length),[5,5,5]);
   assert.ok(caption);
   if(index<frames.length-1)assert.ok(action);
  }
 }
});

test('New-player entry points distinguish solo, creation, and joining',()=>{
 const source=readFileSync(new URL('../home-enhancements.mjs',import.meta.url),'utf8');
 const api=vm.runInNewContext(source+'\n;({homeIntroMarkup})');
 const markup=api.homeIntroMarkup('');
 assert.match(markup,/href="\/arcade"/);
 assert.match(markup,/data-home-play="group"/);
 assert.match(markup,/href="\/\?join=code"/);
});

test('User-facing error feedback preserves known messages and hides raw internal errors',()=>{
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 const start=html.indexOf('class GameReplyError extends Error');
 const end=html.indexOf("document.addEventListener('input'",start);
 assert.ok(start>=0&&end>start);
 const navigator={onLine:true};
 const api=vm.runInNewContext(html.slice(start,end)+'\n;({GameReplyError,userFacingError})',{navigator});
 const known='الغرفة مش موجودة';
 assert.equal(api.userFacingError(new api.GameReplyError(known,404)),known);
 assert.doesNotMatch(api.userFacingError(new Error('internal database failure')),/database|internal/);
 assert.notEqual(api.userFacingError(new api.GameReplyError('rate limit',429)),api.userFacingError(new api.GameReplyError('server failure',500)));
 navigator.onLine=false;
 assert.match(api.userFacingError(new Error('network failure')),/الإنترنت|الاتصال|النت/);
 assert.match(html,/id="notice"[^>]*aria-live="polite"/);
 assert.match(html,/aria-invalid/);
});

test('Sketch waiting markup stays stable across activity updates without exposing the prompt',()=>{
 const source=readFileSync(new URL('../sketch-client.mjs',import.meta.url),'utf8');
 const status={textContent:'',dataset:{}};
 const env={invite:'qa',safe:String,screen:{querySelector:()=>status}};
 const {sketchMarkup,refreshSketchWaiting,sketchActivityFields,noteSketchActivity}=vm.runInNewContext(source+'\n;({sketchMarkup,refreshSketchWaiting,sketchActivityFields,noteSketchActivity})',env);
 const guest={kind:'sketch',phase:'play',i:1,artist:0,names:['QA artist','QA guest'],art:null,sketchPrompt:'secret',match:1,round:0,artistActivity:'waiting'};
 assert.match(sketchMarkup(guest),/QA artist/);
 assert.doesNotMatch(sketchMarkup(guest),/secret|<canvas/);
 assert.equal(sketchMarkup(guest),sketchMarkup({...guest,artistActivity:'drawing'}));
 for(const [activity,text] of [['drawing','بيحرّك القلم دلوقتي'],['editing','بيعدّل الرسمة'],['idle','مفيش حركة قلم من شوية']]){
   refreshSketchWaiting({...guest,artistActivity:activity});
   assert.equal(status.textContent,text);
 }
 env.state={...guest,i:0};noteSketchActivity('drawing');
 assert.equal(sketchActivityFields(env.state).sketchActivity,'drawing');
 assert.equal(sketchActivityFields(guest).sketchActivity,undefined);
 assert.equal(sketchActivityFields({...env.state,round:1}).sketchActivity,undefined);
 assert.equal(sketchActivityFields({...env.state,art:'published'}).sketchActivity,undefined);
});
