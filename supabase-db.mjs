// D1-shaped adapter for the server only. SQL is translated to a fixed RPC operation ID.
function databaseEnv(env){
 if(env.DB_PROVIDER!=='supabase')return env;
 const url=new URL(env.SUPABASE_URL??'');
 if(url.protocol!=='https:'||!/^[a-z0-9]+\.supabase\.co$/.test(url.hostname)||url.port||url.username||url.password||url.pathname!=='/'||url.search||url.hash)throw new Error('Invalid Supabase configuration');
 const key=env.SUPABASE_SERVER_KEY;
 if(typeof key!=='string'||!(key.startsWith('sb_secret_')||key.startsWith('eyJ')))throw new Error('Missing server-side Supabase credential');
 async function batchOperations(operations){
   const headers={'Content-Type':'application/json',apikey:key};
   if(key.startsWith('eyJ'))headers.Authorization='Bearer '+key;
   const response=await fetch(new URL('/rest/v1/rpc/lamma_db_batch',url),{method:'POST',headers,body:JSON.stringify({operations}),signal:AbortSignal.timeout(12000)});
   if(!response.ok)throw new Error('Database operation failed');
   const result=await response.json();
   if(!Array.isArray(result)||result.length!==operations.length)throw new Error('Invalid database response');
   return result;
 }
 function prepare(sql,args=[]){
   const operation=()=>supabaseOperation(sql,args);
   const run=async()=>(await batchOperations([operation()]))[0];
   return {bind:(...values)=>prepare(sql,values),run,all:run,first:async()=>(await run()).results[0]??null,operation};
 }
 return {...env,DB:{prepare,batch:statements=>batchOperations(statements.map(statement=>statement.operation()))}};
}
