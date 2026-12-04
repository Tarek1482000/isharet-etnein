import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import vm from 'node:vm';
import worker from '../dist/server/index.js';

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
