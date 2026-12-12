// Run the existing API smoke suite without a network listener or Cloudflare credentials.
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,readdirSync} from 'node:fs';
import worker from '../dist/server/index.js';
// Cloudflare's runtime supports these typed-array methods even on older Node releases.
Uint8Array.prototype.toHex??=function(){return Buffer.from(this).toString('hex');};
Uint8Array.fromHex??=value=>new Uint8Array(Buffer.from(value,'hex'));
const sqlite=new DatabaseSync(':memory:');
const migrations=new URL('../migrations/',import.meta.url);
for(const path of readdirSync(migrations).sort())sqlite.exec(readFileSync(new URL(path,migrations),'utf8'));
function prepare(sql,args=[]){
 return {bind:(...values)=>prepare(sql,values),first:async()=>sqlite.prepare(sql).get(...args)??null,
   all:async()=>({results:sqlite.prepare(sql).all(...args)}),run:async()=>/^SELECT /i.test(sql)?{results:sqlite.prepare(sql).all(...args),meta:{changes:0}}:{meta:sqlite.prepare(sql).run(...args)}};
}
const DB={prepare,batch:async statements=>{
 sqlite.exec('BEGIN');try{const results=await Promise.all(statements.map(statement=>statement.run()));sqlite.exec('COMMIT');return results;}
 catch(error){sqlite.exec('ROLLBACK');throw error;}
}};
export function localWorkerFetch(input,init,bindings={}){
 return worker.fetch(new Request(input,init),{DB,ACCOUNT_PASSWORD_PEPPER:'test-only-not-a-production-secret',...bindings},undefined);
}
globalThis.fetch=(input,init)=>localWorkerFetch(input,init);
process.env.TEST_SOCIAL='1';

export function seedLegacyAccount(username,source){
 sqlite.prepare('INSERT INTO accounts (username_key,username,gender,salt,password_hash) SELECT ?,?,gender,salt,password_hash FROM accounts WHERE username_key=?').run(username,username,source);
}

export function grantTestAdmin(username,email,at){
 sqlite.prepare('INSERT INTO account_emails VALUES (?,?,?)').run(username,email,at);
 sqlite.prepare('INSERT INTO account_admins VALUES (?,?)').run(username,at);
}
