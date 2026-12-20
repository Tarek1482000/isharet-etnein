import {mkdir,readFile,writeFile,copyFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {topicPacks} from './topics.mjs';
const labels=Object.fromEntries(Object.entries(topicPacks).map(([key,pack])=>[key,pack[0]]));
const sound = (await readFile('audio.mjs','utf8')).replaceAll('export function ','function ');
const voiceClient=await readFile('voice-client.mjs','utf8');
const voiceServer=await readFile('room-voice.mjs','utf8');
const socialClient = await readFile('social-client.mjs','utf8');
const patternClient = await readFile('pattern-client.mjs','utf8');
const sketchClient = await readFile('sketch-client.mjs','utf8');
const multiplayerExtraClient = await readFile('multiplayer-extra-client.mjs','utf8');
const homeClient = await readFile('home-enhancements.mjs','utf8');
const recovery = '<style>'+await readFile('ui-recovery.css','utf8')+'</style><script>'+await readFile('ui-recovery.js','utf8')+'</script>';
const connectControls = '<style>'+await readFile('connect-controls.css','utf8')+'</style><script>'+await readFile('connect-controls.js','utf8')+'</script>';
const withRecovery = page => page.replace('</head>',()=>recovery+connectControls+'</head>');
const homeCss = await readFile('home-enhancements.css','utf8');
const stickerLimit = 160_000;
const guide = (await readFile('round-guide.mjs','utf8')).replace('export function ','function ');
const html = withRecovery(await readFile('index.html','utf8')).replace('__TOPIC_LABELS__',JSON.stringify(labels)).replace('__SOUND_ENGINE__',()=>sound).replace('__SKETCH_CLIENT__',()=>sketchClient).replace('__PATTERN_CLIENT__',()=>patternClient).replace('__ROUND_GUIDE__',()=>guide).replace('__SOCIAL_CLIENT__',()=>socialClient).replace('__VOICE_CLIENT__',()=>voiceClient).replace('__MULTIPLAYER_EXTRA_CLIENT__',()=>multiplayerExtraClient).replace('__HOME_CLIENT__',()=>homeClient).replace('__HOME_CSS__',()=>homeCss).replace('__STICKER_LIMIT__',String(stickerLimit));
const game = await readFile('game.mjs','utf8');
const push = await readFile('push.mjs','utf8');
const webTopics = await readFile('web-topics.mjs','utf8');
const media = await readFile('chat-media.mjs','utf8');
const story = await readFile('story.mjs','utf8');
const challenge=await readFile('challenge.mjs','utf8');
const prediction = await readFile('prediction.mjs','utf8');
const party = await readFile('party.mjs','utf8');
const patterns = await readFile('patterns.mjs','utf8');
const duel = await readFile('duel.mjs','utf8');
const multiplayerExtra = await readFile('multiplayer-extra.mjs','utf8');
const sketch = await readFile('sketch.mjs','utf8');
const social = await readFile('social.mjs','utf8');
const accounts = await readFile('accounts.mjs','utf8');
const accountEmail = await readFile('account-email.mjs','utf8');
const onlineAdmin=await readFile('admin.mjs','utf8');
const onlineAdminPage=(await readFile('local/admin.html','utf8'))
 .replaceAll('إدارة لمّة لعب اللوكال','إدارة لمّة لعب')
 .replace('بيانات النسخة اللي شغالة على الجهاز ده','حسابات وأوض الموقع الأونلاين')
 .replace('<button type="button" id="backup" class="primary">احفظ نسخة احتياطية</button>','<button type="button" id="backup" hidden>النسخ الاحتياطي</button>');
const supabaseQueries = await readFile('supabase-queries.mjs','utf8');
const supabaseDb = await readFile('supabase-db.mjs','utf8');
const paths = [
  ['/manifest.webmanifest','manifest.webmanifest','application/manifest+json'],
  ['/sw.js','sw.js','text/javascript; charset=utf-8'],
  ...['192','512','maskable','apple'].map(name=>['/icons/'+name+'.png',name+'.png','image/png'])
];
const assets = Object.fromEntries(await Promise.all(paths.map(async ([url,file,type])=>
  [url,[type,await readFile('pwa/'+file,'base64')]]
)));
const arcade = withRecovery(await readFile('arcade.html','utf8'));
assets['/arcade']=['text/html; charset=utf-8',Buffer.from(arcade).toString('base64')];
const arcadeEngine=await readFile('arcade.mjs','base64');
assets['/arcade.mjs']=['text/javascript; charset=utf-8',arcadeEngine];
const standalone=arcade
 .replace('<html ', '<html data-offline ')
 .replace("from '/arcade.mjs'", "from 'data:text/javascript;base64,"+arcadeEngine+"'")
 .replace('<!-- OFFLINE_ONLINE_LINK -->','<a id="offline-online-link" class="link" href="https://tarek1482000.github.io/isharet-etnein/">العب أونلاين ←</a>');
assets['/lamma-offline.html']=['text/html; charset=utf-8',Buffer.from(standalone).toString('base64')];
const offlineManifest={
 ...JSON.parse(await readFile('pwa/manifest.webmanifest','utf8')),
 id:'./',name:'لمّة لعب أوفلاين',short_name:'لمّة لعب أوفلاين',
 description:'ألعاب فردية وضد الكمبيوتر وعلى نفس الجهاز من غير إنترنت.',
 start_url:'./?launch=offline',scope:'./'
};
offlineManifest.icons=offlineManifest.icons.map(icon=>({...icon,src:'.'+icon.src}));
const offlineStyle=await readFile('pwa/offline-install.css','utf8');
const offlineInstall=await readFile('pwa/offline-install.html','utf8');
const offlineScript=await readFile('pwa/offline-install.js','utf8');
const offlineHTML=standalone
 .replace('<html data-offline ','<html data-offline data-offline-app ')
 .replace('<title>أركيد | لمّة لعب</title>','<title>لمّة لعب أوفلاين</title>')
 .replace('<strong class="brand">✦ لمّة لعب</strong>','<strong class="brand">✦ لمّة لعب أوفلاين</strong>')
 .replace('<!-- OFFLINE_APP_INSTALL -->',()=>offlineInstall)
 .replace('</head>',()=>'<link rel="manifest" href="./manifest.webmanifest"><link rel="apple-touch-icon" href="./icons/apple.png"><meta name="apple-mobile-web-app-title" content="لمّة لعب أوفلاين"><style>'+offlineStyle+'</style></head>')
 .replace('</body>',()=>'<script>'+offlineScript+'</script></body>');
const offlineAssets={
 '/offline/':['text/html; charset=utf-8',Buffer.from(offlineHTML).toString('base64')],
 '/offline/manifest.webmanifest':['application/manifest+json',Buffer.from(JSON.stringify(offlineManifest)).toString('base64')]
};
for(const name of ['192','512','maskable','apple'])offlineAssets['/offline/icons/'+name+'.png']=assets['/icons/'+name+'.png'];
const offlineWorker=await readFile('pwa/offline-sw.js','utf8');
const offlineVersion=createHash('sha256').update(JSON.stringify(offlineAssets)).update(offlineWorker).digest('hex').slice(0,16);
offlineAssets['/offline/sw.js']=['text/javascript; charset=utf-8',Buffer.from(offlineWorker.replace('__OFFLINE_VERSION__',offlineVersion)).toString('base64')];
Object.assign(assets,offlineAssets);
assets['/offline/index.html']=offlineAssets['/offline/'];

await mkdir('dist/server',{recursive:true});
const serverCode=[supabaseQueries,supabaseDb,push,webTopics,media,accounts,accountEmail,onlineAdmin,social,sketch,patterns,duel,multiplayerExtra,party,prediction,challenge,story,voiceServer,game].join('\n');
const normalizeLineEndings=value=>value.replaceAll('\r\n','\n');
const revisionAssets=paths.map(([path,,type])=>[
 path,type,type.startsWith('image/')?assets[path][1]:normalizeLineEndings(Buffer.from(assets[path][1],'base64').toString('utf8'))
]);
const otherRevisionSources=[arcade,Buffer.from(arcadeEngine,'base64').toString('utf8'),offlineWorker,offlineStyle,offlineInstall,offlineScript,onlineAdminPage].map(normalizeLineEndings);
const revision=createHash('sha256').update(normalizeLineEndings(html)).update(normalizeLineEndings(serverCode))
 .update(JSON.stringify([revisionAssets,topicPacks,otherRevisionSources])).digest('hex').slice(0,24);
const version=JSON.stringify({revision});
const versionedHtml=html.replace('__APP_REVISION__',revision);
assets['/app-version.json']=['application/json; charset=utf-8',Buffer.from(version).toString('base64')];
const payload = 'const HTML = '+JSON.stringify(versionedHtml.replace('__PAGES_API_ORIGIN__','null'))+';\nconst ADMIN_HTML = '+JSON.stringify(onlineAdminPage)+';\nconst ASSETS = '+JSON.stringify(assets)+';\nconst TOPICS = '+JSON.stringify(topicPacks)+';\nconst maxStickerData = '+stickerLimit+';\n';
await writeFile('dist/server/index.js',payload+serverCode);
// The Pages artifact contains UI/assets only. Never include the Worker/database code or secrets.
const pagesBase='/isharet-etnein/';
const pagesApiOrigin='https://isharet-etnein.tarekahmed0128.workers.dev';
function pagesPaths(text){return text.replace(/\b(href|src)="\//g,`$1="${pagesBase}`).replaceAll(pagesBase+'arcade?',pagesBase+'arcade/?').replaceAll(pagesBase+'arcade"',pagesBase+'arcade/"')
 .replaceAll("'/arcade.mjs'",`'${pagesBase}arcade.mjs'`).replaceAll("'/arcade'",`'${pagesBase}arcade/'`).replaceAll("'/sw.js'",`'${pagesBase}sw.js'`)
 .replaceAll("'/icons/",`'${pagesBase}icons/`).replaceAll("'/?room=",`'${pagesBase}?room=`);}
await mkdir('dist/pages/arcade',{recursive:true});
await mkdir('dist/pages/icons',{recursive:true});
await mkdir('dist/pages/offline/icons',{recursive:true});
for(const [path,[,contents]] of Object.entries(offlineAssets)){
 const target=path.endsWith('/')?path+'index.html':path;
 await writeFile('dist/pages'+target,Buffer.from(contents,'base64'));
}

await writeFile('dist/pages/index.html',pagesPaths(versionedHtml.replace('__PAGES_API_ORIGIN__',JSON.stringify(pagesApiOrigin))).replace('<head>','<head><meta name="referrer" content="no-referrer">'));
await writeFile('dist/pages/app-version.json',version);
await writeFile('dist/pages/arcade/index.html',pagesPaths(arcade));
await writeFile('dist/pages/lamma-offline.html',standalone);
await copyFile('arcade.mjs','dist/pages/arcade.mjs');
await writeFile('dist/pages/sw.js',pagesPaths(await readFile('pwa/sw.js','utf8')).replaceAll('lamma-arcade-','lamma-pages-arcade-'));
const manifest=JSON.parse(await readFile('pwa/manifest.webmanifest','utf8'));
manifest.id=manifest.scope=manifest.start_url=pagesBase;for(const icon of manifest.icons)icon.src=pagesBase+icon.src.slice(1);
await writeFile('dist/pages/manifest.webmanifest',JSON.stringify(manifest));
for(const name of ['192','512','maskable','apple'])await copyFile('pwa/'+name+'.png','dist/pages/icons/'+name+'.png');
await writeFile('dist/pages/.nojekyll','');
if (!process.argv.includes('--standalone')) {
  await mkdir('dist/.openai',{recursive:true});
  await copyFile('.openai/hosting.json','dist/.openai/hosting.json');
}
