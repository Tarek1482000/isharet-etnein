import {readFile,writeFile,mkdir} from 'node:fs/promises';
import vm from 'node:vm';
// Generate a migration with only the explicitly listed static operations. No dynamic SQL from RPC inputs.
const source=await readFile('supabase-queries.mjs','utf8');
const specs=vm.runInNewContext(source+'\n;supabaseQueries');
const branches=specs.map(([id,sqlite,types,postgres])=>{
 let n=0;
 let sql=(postgres??sqlite).replace(/\?/g,()=>{
   const index=n++,type=types[index];
   if(!type)throw Error('Missing type for '+id);
   return type==='a'?`(args->${index})`:type==='n'?`(args->>${index})::bigint`:`(args->>${index})`;
 });
 if(n!==types.length)throw Error('Argument mismatch: '+id);
 const select=/^SELECT /i.test(sql);
 if(!select&&!/\bRETURNING\b/i.test(sql))sql+=' RETURNING 1 AS changed';
 const lock=['register','rename','account_remove'].includes(id)?'PERFORM pg_advisory_xact_lock(1940527);':['media_insert','sticker_insert','push_add','friend_request'].includes(id)?'PERFORM pg_advisory_xact_lock(1940526);':'';
 return `WHEN '${id}' THEN\n IF jsonb_array_length(args) <> ${types.length} THEN RAISE EXCEPTION 'Invalid operation arguments'; END IF;\n ${lock}\n ${select?'':'WITH q AS ('+sql+') ' }SELECT coalesce(jsonb_agg(to_jsonb(q)), '[]'::jsonb), count(*) INTO rows, affected FROM ${select?'('+sql+') q':'q'};`;
});
const schema=await readFile('supabase-schema.sql','utf8');
const rpc=`\n-- Only the backend service role may execute this function. The browser gets no database access.\nCREATE OR REPLACE FUNCTION public.lamma_db_batch(operations jsonb) RETURNS jsonb\nLANGUAGE plpgsql SECURITY INVOKER SET search_path = lamma, pg_catalog AS $$\nDECLARE operation jsonb; args jsonb; rows jsonb; affected bigint; result jsonb := '[]'::jsonb;\nBEGIN\n IF jsonb_typeof(operations) <> 'array' OR jsonb_array_length(operations)>32 THEN RAISE EXCEPTION 'Invalid batch'; END IF;\n FOR operation IN SELECT value FROM jsonb_array_elements(operations) LOOP\n args := operation->'args';\n IF jsonb_typeof(args) <> 'array' THEN RAISE EXCEPTION 'Invalid args'; END IF;\n CASE operation->>'id'\n ${branches.join('\n')}\n ELSE RAISE EXCEPTION 'Unknown operation'; END CASE;\n result:=result||jsonb_build_array(jsonb_build_object('results',rows,'meta',jsonb_build_object('changes',affected)));\n END LOOP; RETURN result;\nEND; $$;\nREVOKE ALL ON FUNCTION public.lamma_db_batch(jsonb) FROM PUBLIC,anon,authenticated;\nGRANT EXECUTE ON FUNCTION public.lamma_db_batch(jsonb) TO service_role;\n`;
await mkdir('dist/supabase',{recursive:true});
await writeFile('dist/supabase/001_lamma.sql',schema+rpc);
