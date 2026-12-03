import {mkdir,readFile,writeFile,copyFile} from 'node:fs/promises';
const html = await readFile('index.html','utf8');
const game = await readFile('game.mjs','utf8');
await mkdir('dist/server',{recursive:true});

await writeFile('dist/server/index.js','const HTML = '+JSON.stringify(html)+';\n'+game);
if (!process.argv.includes('--standalone')) {
  await mkdir('dist/.openai',{recursive:true});
  await copyFile('.openai/hosting.json','dist/.openai/hosting.json');
}

