import {buildPushPayload} from '@block65/webcrypto-web-push';

function parseSubscription(value){
 if(!value||typeof value.endpoint!=='string'||value.endpoint.length>1024)return null;
 let url;
 try{url=new URL(value.endpoint);}catch{return null;}
 const host=url.hostname;
 const supported=(host==='fcm.googleapis.com'&&url.pathname.startsWith('/fcm/send/'))||
   (host.endsWith('.push.apple.com')&&url.pathname.length>1)||
   (host==='updates.push.services.mozilla.com'&&url.pathname.startsWith('/wpush/'))||
   (host.endsWith('.notify.windows.com')&&url.pathname.length>1);
 if(!supported||url.protocol!=='https:'||url.port||url.username||url.password||url.hash)return null;
 const {p256dh,auth}=value.keys??{};
 if(typeof p256dh!=='string'||!/^[A-Za-z0-9_-]{87}$/.test(p256dh)||
    typeof auth!=='string'||!/^[A-Za-z0-9_-]{22}$/.test(auth))return null;
 return {endpoint:url.href,keys:{p256dh,auth}};
}
const canPush=env=>Boolean(env.VAPID_PUBLIC_KEY&&env.VAPID_PRIVATE_KEY&&env.VAPID_SUBJECT);
async function updatePush(env,room,player,action,subscription){
 if(!canPush(env))return json({error:'التنبيهات مش متاحة حاليًا.'},503);
 const sub=parseSubscription(subscription);
 if(!sub)return json({error:'الجهاز ما قدّمش اشتراك تنبيهات صالح.'},400);
 if(action==='push-off'){
   await env.DB.prepare('DELETE FROM room_push WHERE room_id=? AND player=? AND endpoint=?').bind(room,player,sub.endpoint).run();
   return json({enabled:false});
 }
 const row=await env.DB.prepare(`
   INSERT INTO room_push (room_id,player,endpoint,p256dh,auth,active_until)
   SELECT ?,?,?,?,?,? WHERE
     (SELECT COUNT(*) FROM room_push WHERE room_id=? AND player=?)<2 OR
     EXISTS (SELECT 1 FROM room_push WHERE room_id=? AND endpoint=? AND player=?)
   ON CONFLICT(room_id,endpoint) DO UPDATE SET p256dh=excluded.p256dh,auth=excluded.auth,active_until=excluded.active_until
   WHERE room_push.player=excluded.player
 `).bind(room,player,sub.endpoint,sub.keys.p256dh,sub.keys.auth,Date.now()+55000,room,player,room,sub.endpoint,player).run();
 if(!row.meta.changes)return json({error:'التنبيهات متفعّلة للاعب تاني على الجهاز ده أو وصلت للحد.'},409);
 return json({enabled:true});
}

async function setPushPresence(env,room,player,input,now){
 const {endpoint,visible,stamp}=input;
 if(typeof endpoint!=='string'||endpoint.length>1024||typeof visible!=='boolean'||
    !Number.isSafeInteger(stamp)||Math.abs(now-stamp)>86400000)return json({ok:false},400);
 await env.DB.prepare(`
   UPDATE room_push SET active_until=?,presence_version=?
   WHERE room_id=? AND player=? AND endpoint=? AND presence_version<=?
 `).bind(visible?now+55000:0,stamp,room,player,endpoint,stamp).run();
 return json({ok:true});
}

async function notifyPlayers(env,room,message,actor,only){
 if(!canPush(env))return;
 const {results}=await env.DB.prepare('SELECT player,endpoint,p256dh,auth FROM room_push WHERE room_id=? AND active_until<=?')
   .bind(room,Date.now()).all();
 const targets=results.filter(row=>row.player!==actor&&(only===undefined||(Array.isArray(only)?only.includes(row.player):row.player===only)));
 await Promise.allSettled(targets.map(async row=>{
   const subscription=parseSubscription({endpoint:row.endpoint,keys:row});
   if(!subscription)return;
   const payload=await buildPushPayload({data:{room,message},options:{ttl:300,topic:room}},subscription,{
     subject:env.VAPID_SUBJECT,publicKey:env.VAPID_PUBLIC_KEY,privateKey:env.VAPID_PRIVATE_KEY
   });
   const response=await fetch(subscription.endpoint,{...payload,redirect:'manual'});
   if(response.status===404||response.status===410){
     await env.DB.prepare('DELETE FROM room_push WHERE room_id=? AND endpoint=?').bind(room,row.endpoint).run();
   }
 }));
}
function phaseNotice(before,after){
 if(before===after)return null;
 if(after==='play')return before==='wait'?'اللعب بدأ. افتح الأوضة عشان تلحق الجولة.':'في جولة جديدة مستنياك.';
 if(after==='reveal')return 'نتيجة الجولة جاهزة.';
 if(after==='end')return 'الماتش خلص. افتح الأوضة وشوف النتيجة.';
 return null;
}
