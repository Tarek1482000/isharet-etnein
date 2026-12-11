const maxChatMedia=8*1024*1024;
const maxRoomMedia=40*1024*1024;
const mediaChunk=768*1024;
const mediaTypes=new Set(['image/jpeg','image/png','image/webp','image/gif','video/mp4','video/webm','video/quicktime']);

function hasMediaSignature(bytes,type){
 const header=String.fromCharCode(...bytes.subarray(0,16));
 if(type==='image/jpeg')return bytes[0]===255&&bytes[1]===216&&bytes[2]===255;
 if(type==='image/png')return header.startsWith('\x89PNG\r\n\x1a\n');
 if(type==='image/webp')return header.startsWith('RIFF')&&header.slice(8,12)==='WEBP';
 if(type==='image/gif')return /^GIF8[79]a/.test(header);
 if(type==='video/webm')return bytes[0]===26&&bytes[1]===69&&bytes[2]===223&&bytes[3]===163;
 return ['ftyp','moov','mdat','wide'].includes(header.slice(4,8));
}
async function readChatMedia(request,limit=maxChatMedia){
 if(!request.body||Number(request.headers.get('Content-Length'))>limit)return null;
 const reader=request.body.getReader();
 const blocks=[];
 let size=0;
 for(;;){
   const {value,done}=await reader.read();
   if(done)break;
   size+=value.byteLength;
   if(size>limit){await reader.cancel().catch(()=>{});return null;}
   blocks.push(value);
 }
 const bytes=new Uint8Array(size);
 let offset=0;
 for(const block of blocks){bytes.set(block,offset);offset+=block.byteLength;}
 return bytes;
}
async function mediaContext(db,room,token){
 const row=await db.prepare('SELECT data,version FROM rooms WHERE id=? AND expires>=?').bind(room,Date.now()).first();
 if(!row)return null;
 const state=JSON.parse(row.data);
 const player=state.keys.indexOf(token);
 return player>=0?{state,version:row.version,player}:null;
}
async function downloadMedia(db,room,mediaId,state,player){
 const allowed=state.chat.some(entry=>entry.mediaId===mediaId&&
   (entry.to==null||entry.i===player||entry.to===player));
 if(!allowed)return json({error:'الملف مش متاح.'},404);
 const file=await db.prepare('SELECT mime,bytes FROM room_media WHERE id=? AND room_id=?').bind(mediaId,room).first();
 if(!file)return json({error:'الملف مش متاح.'},404);
 const chunks=Math.ceil(file.bytes/mediaChunk);
 let index=0;
 const stream=new ReadableStream({
   async pull(controller){
     try{
       const chunk=await db.prepare('SELECT data FROM room_media_chunks WHERE media_id=? AND idx=?')
         .bind(mediaId,index++).first();
       if(!chunk)throw new Error('Missing media');
       controller.enqueue(Uint8Array.fromBase64(chunk.data));
       if(index===chunks)controller.close();
     }catch(error){controller.error(error);}
   }
 });
 return new Response(stream,{
   headers:{'Content-Type':file.mime,'Content-Length':String(file.bytes),'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}
 });
}
async function uploadMedia(request,db,room,token,mediaId,access){
 const {state,player}=access;
 const duplicate=state.chat.find(entry=>entry.mediaId===mediaId&&entry.i===player);
 if(duplicate)return json({state:view(state,player)});
 const rawTo=request.headers.get('X-Chat-To');
 const to=rawTo===null?null:Number(rawTo);
 if(state.names.length<2||to!==null&&(!/^\d+$/.test(rawTo)||to>=state.names.length||to===player)){
   return json({error:'اختار لاعب موجود في الأوضة.'},400);
 }
 const mime=request.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase();
 if(!mediaTypes.has(mime))return json({error:'اختار صورة JPG أو PNG أو WebP أو GIF، أو فيديو MP4 أو WebM أو MOV.'},415);
 const bytes=await readChatMedia(request);
 if(!bytes)return json({error:'الحد الأقصى للملف ٨ ميجابايت.'},413);
 if(bytes.length<16||!hasMediaSignature(bytes,mime))return json({error:'الملف مش صورة أو فيديو صالح.'},400);
 const inserted=await db.prepare(`
   INSERT OR IGNORE INTO room_media (id,room_id,sender,mime,bytes)
   SELECT ?,?,?,?,? WHERE
     COALESCE((SELECT SUM(bytes) FROM room_media WHERE room_id=?),0)+?<=?
 `).bind(mediaId,room,player,mime,bytes.length,room,bytes.length,maxRoomMedia).run();
 if(!inserted.meta.changes)return json({error:'مساحة مرفقات الأوضة خلصت أو الملف بيتبعت بالفعل.'},409);
 let posted=false;
 try{
   const chunks=[];
   for(let offset=0;offset<bytes.length;offset+=mediaChunk){
     chunks.push(db.prepare('INSERT INTO room_media_chunks (media_id,idx,data) VALUES (?,?,?)')
       .bind(mediaId,chunks.length,bytes.subarray(offset,offset+mediaChunk).toBase64()));
   }
   await db.batch(chunks);
   for(let attempt=0;attempt<12;attempt++){
     const current=await mediaContext(db,room,token);
     if(!current)break;
     appendChat(current.state,{i:player,to,kind:'media',mediaId,mime,bytes:bytes.length});
     const changed=await db.prepare('UPDATE rooms SET data=?, version=version+1 WHERE id=? AND version=?')
       .bind(JSON.stringify(current.state),room,current.version).run();
     if(changed.meta.changes){
       posted=true;
       return json({state:view(current.state,player)});
     }
   }
   return json({error:'الأوضة مشغولة. جرّب تبعت الملف تاني.'},503);
 }finally{
   if(!posted)await db.prepare('DELETE FROM room_media WHERE id=? AND room_id=?').bind(mediaId,room).run().catch(()=>{});
 }
}
async function chatMediaRoute(request,db,path){
 if(request.method!=='POST')return json({error:'الطلب غير متاح.'},405);
 const room=request.headers.get('X-Chat-Room')??'';
 const token=request.headers.get('Authorization')?.match(/^Bearer ([a-f0-9]{48})$/)?.[1];
 const mediaId=request.headers.get('X-Chat-Media')??'';
 if(!token||!/^[a-f0-9]{16}$/.test(room)||!/^[a-f0-9]{24}$/.test(mediaId)){
   return json({error:'الدخول للملف محتاج الأوضة.'},403);
 }
 const access=await mediaContext(db,room,token);
 if(!access)return json({error:'الملف مش متاح.'},404);
 if(path==='/chat-media/file')return downloadMedia(db,room,mediaId,access.state,access.player);
 try{return await uploadMedia(request,db,room,token,mediaId,access);}
 catch{return json({error:'الملف ما اتبعتش. جرّب تاني.'},503);}
}
async function removeChatFile(db,room,entry){
 if(entry.mediaId)await db.prepare('DELETE FROM room_media WHERE id=? AND room_id=? AND sender=?').bind(entry.mediaId,room,entry.i).run();
 if(entry.imageId)await db.prepare('DELETE FROM room_stickers WHERE id=? AND room_id=? AND sender=?').bind(entry.imageId,room,entry.i).run();
}
