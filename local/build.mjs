import {cp,mkdir,readFile,writeFile} from 'node:fs/promises';

const target=new URL('../dist/local/',import.meta.url);
await mkdir(target,{recursive:true});
const online=await readFile(new URL('../dist/server/index.js',import.meta.url),'utf8');
const pushImport="import {buildPushPayload} from '@block65/webcrypto-web-push';";
if(!online.includes(pushImport))throw new Error('Could not locate the push transport in the Worker bundle.');
await writeFile(new URL('worker.mjs',target),online.replace(pushImport,"const buildPushPayload=()=>{throw new Error('Push is unavailable offline.');};"));
for(const name of ['server.mjs','admin.mjs','admin.html','Start-Lamma.cmd','Start-LAN.cmd','README.md']){
 await cp(new URL(name,import.meta.url),new URL(name,target));
}
await cp(new URL('../migrations/',import.meta.url),new URL('migrations/',target),{recursive:true});
await cp(new URL('../dist/pages/lamma-offline.html',import.meta.url),new URL('lamma-offline.html',target));
