import {mkdir,readFile,writeFile,copyFile} from 'node:fs/promises';
const html = await readFile('index.html','utf8');
const game = await readFile('game.mjs','utf8');
const paths = [
  ['/manifest.webmanifest','manifest.webmanifest','application/manifest+json'],
  ['/sw.js','sw.js','text/javascript; charset=utf-8'],
  ...['192','512','maskable','apple'].map(name=>['/icons/'+name+'.png',name+'.png','image/png'])
];
const assets = Object.fromEntries(await Promise.all(paths.map(async ([url,file,type])=>
  [url,[type,await readFile('pwa/'+file,'base64')]]
)));
await mkdir('dist/server',{recursive:true});
const payload = 'const HTML = '+JSON.stringify(html)+';\nconst ASSETS = '+JSON.stringify(assets)+';\n';
await writeFile('dist/server/index.js',payload+game);
if (!process.argv.includes('--standalone')) {
  await mkdir('dist/.openai',{recursive:true});
  await copyFile('.openai/hosting.json','dist/.openai/hosting.json');
}
