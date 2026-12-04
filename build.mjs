import {mkdir,readFile,writeFile,copyFile} from 'node:fs/promises';
import {topicPacks} from './topics.mjs';
const labels=Object.fromEntries(Object.entries(topicPacks).map(([key,pack])=>[key,pack[0]]));
const sound = (await readFile('audio.mjs','utf8')).replaceAll('export function ','function ');
const socialClient = await readFile('social-client.mjs','utf8');
const patternClient = await readFile('pattern-client.mjs','utf8');
const sketchClient = await readFile('sketch-client.mjs','utf8');
const multiplayerExtraClient = await readFile('multiplayer-extra-client.mjs','utf8');
const homeClient = await readFile('home-enhancements.mjs','utf8');
const homeCss = await readFile('home-enhancements.css','utf8');
const stickerLimit = 160_000;
const guide = (await readFile('round-guide.mjs','utf8')).replace('export function ','function ');
const html = (await readFile('index.html','utf8')).replace('__TOPIC_LABELS__',JSON.stringify(labels)).replace('__SOUND_ENGINE__',()=>sound).replace('__SKETCH_CLIENT__',()=>sketchClient).replace('__PATTERN_CLIENT__',()=>patternClient).replace('__ROUND_GUIDE__',()=>guide).replace('__SOCIAL_CLIENT__',()=>socialClient).replace('__MULTIPLAYER_EXTRA_CLIENT__',()=>multiplayerExtraClient).replace('__HOME_CLIENT__',()=>homeClient).replace('__HOME_CSS__',()=>homeCss).replace('__STICKER_LIMIT__',String(stickerLimit));
const game = await readFile('game.mjs','utf8');
const push = await readFile('push.mjs','utf8');
const webTopics = await readFile('web-topics.mjs','utf8');
const media = await readFile('chat-media.mjs','utf8');
const story = await readFile('story.mjs','utf8');
const prediction = await readFile('prediction.mjs','utf8');
const party = await readFile('party.mjs','utf8');
const patterns = await readFile('patterns.mjs','utf8');
const duel = await readFile('duel.mjs','utf8');
const multiplayerExtra = await readFile('multiplayer-extra.mjs','utf8');
const sketch = await readFile('sketch.mjs','utf8');
const social = await readFile('social.mjs','utf8');
const accounts = await readFile('accounts.mjs','utf8');
const paths = [
  ['/manifest.webmanifest','manifest.webmanifest','application/manifest+json'],
  ['/sw.js','sw.js','text/javascript; charset=utf-8'],
  ...['192','512','maskable','apple'].map(name=>['/icons/'+name+'.png',name+'.png','image/png'])
];
const assets = Object.fromEntries(await Promise.all(paths.map(async ([url,file,type])=>
  [url,[type,await readFile('pwa/'+file,'base64')]]
)));
assets['/arcade']=['text/html; charset=utf-8',await readFile('arcade.html','base64')];
assets['/arcade.mjs']=['text/javascript; charset=utf-8',await readFile('arcade.mjs','base64')];
await mkdir('dist/server',{recursive:true});
const payload = 'const HTML = '+JSON.stringify(html)+';\nconst ASSETS = '+JSON.stringify(assets)+';\nconst TOPICS = '+JSON.stringify(topicPacks)+';\nconst maxStickerData = '+stickerLimit+';\n';
await writeFile('dist/server/index.js',payload+push+'\n'+webTopics+'\n'+media+'\n'+accounts+'\n'+social+'\n'+sketch+'\n'+patterns+'\n'+duel+'\n'+multiplayerExtra+'\n'+party+'\n'+prediction+'\n'+story+'\n'+game);
if (!process.argv.includes('--standalone')) {
  await mkdir('dist/.openai',{recursive:true});
  await copyFile('.openai/hosting.json','dist/.openai/hosting.json');
}
