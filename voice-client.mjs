const voicePanel=document.querySelector('#voice-panel');
const voiceBar=document.querySelector('#room-voice');
const voiceOpen=document.querySelector('#voice-open');
const voiceSpeaker=document.querySelector('#voice-speaker');
const voiceInlineStatus=document.querySelector('#voice-inline-status');
const voiceNotificationButton=document.querySelector('#voice-notification-enable');
const voiceNotificationStatus=document.querySelector('#voice-notification-status');
const roomDock=document.querySelector('.room-dock');
const voiceMic=document.querySelector('#voice-mic');
const voiceHold=document.querySelector('#voice-hold');
const voiceVolume=document.querySelector('#voice-volume');
const voiceStatus=document.querySelector('#voice-status');
const voiceTalkers=document.querySelector('#voice-talkers');
const voiceAudioClass=window.AudioContext||window.webkitAudioContext;
const voiceIce=[{urls:'stun:stun.cloudflare.com:3478'}];
let voiceRoom=null,voiceContext=null,voiceOutput=null,voiceMicTrack=null,voiceMeter=null,voiceMicRequest=null;
let voiceTimer=0,voiceMonitor=0,voiceSynching=false,voiceJoining=false,voiceLive=false,voiceHeld=false,voicePointer=null;
let voiceMemberKey='',voiceStatusMessage='',voiceSettingsKey='',voiceNextAttempt=0;
let voiceListening=true;
const voicePeers=new Map();
let backgroundMicNotice=null;
const dockSize=new ResizeObserver(([entry])=>{
 const height=entry.borderBoxSize?.[0]?.blockSize??roomDock.getBoundingClientRect().height;
 document.documentElement.style.setProperty('--room-dock-height',Math.ceil(height)+'px');
});
dockSize.observe(roomDock,{box:'border-box'});

function voiceStatusText(message=''){
 voiceStatusMessage=message;
 drawVoice();
}
function voiceMicActive(){return Boolean(voiceMicTrack?.enabled&&!voiceMicTrack.muted&&voiceMicTrack.readyState==='live');}
function drawVoice(){
 voiceBar.hidden=!state;
 voiceBar.toggleAttribute('data-joined',Boolean(voiceRoom));
 voiceMic.disabled=voiceHold.disabled=!voiceRoom;
 voiceSpeaker.setAttribute('aria-pressed',String(voiceListening));
 voiceSpeaker.querySelector('small').textContent=voiceListening?'شغّالة':'مقفولة';
 voiceMic.setAttribute('aria-pressed',String(voiceLive));
 const capturing=voiceMicActive();
 const interrupted=(voiceLive||voiceHeld)&&Boolean(voiceMicTrack?.muted);
 voiceMic.querySelector('small').textContent=voiceLive?(capturing?'مفتوح':interrupted?'متوقف مؤقتًا':'بنفتح المايك…'):'مقفول';
 voiceMic.toggleAttribute('data-speaking',voiceLive&&capturing);
 voiceHold.toggleAttribute('data-speaking',voiceHeld&&capturing);
 const total=[...voicePeers.values()].filter(peer=>peer.pc.connectionState==='connected').length;
 let text=voiceStatusMessage;
 if(!text){
  if(voiceJoining)text='بنوصل صوت الأوضة…';
  else if(!voiceRoom)text='الصوت بيوصل لما حد يدخل الأوضة.';
  else if(interrupted)text='الجهاز وقّف التقاط المايك مؤقتًا.';
  else if(capturing)text=total?'مايكك شغّال في الأوضة.':'مايكك شغّال. مستنيين الاتصال باللاعبين.';
  else if(voiceListening&&voiceContext?.state==='suspended')text='دوس على السماعة عشان تسمع.';
  else if(!voiceListening)text='السماعة مقفولة عندك.';
  else text=total?'الصوت متوصل مع '+digit(total)+' من اللاعبين.':'مستنيين اتصال صوت اللاعبين.';
 }
 for(const status of [voiceStatus,voiceInlineStatus]){
  if(status.textContent!==text)status.textContent=text;
 }
}
function setVoiceOutput(){
 const volume=voiceListening?Number(voiceVolume.value)/100:0;
 // Let the media element play the remote track when a browser pauses Web Audio in the background.
 const useMedia=document.hidden||voiceContext?.state==='interrupted';
 if(voiceOutput)voiceOutput.gain.value=useMedia?0:volume;
 for(const {audio} of voicePeers.values()){
  if(!audio)continue;
  audio.volume=volume;
  audio.muted=!useMedia||volume===0;
  if(!audio.muted&&audio.paused)audio.play().catch(()=>{});
 }
}
function resumeVoiceOutput(){
 if(['suspended','interrupted'].includes(voiceContext?.state))voiceContext.resume().catch(()=>{});
}
function disposeVoicePeer(peer){
 peer.pc.close();
 peer.source?.disconnect();
 peer.analyser?.disconnect();
 if(peer.audio){peer.audio.pause();peer.audio.srcObject=null;}
 voicePeers.delete(peer.seat);
}
function resetVoiceMic(){
 if(voiceMicTrack)voiceMicTrack.enabled=voiceLive||voiceHeld;
 drawVoice();
}
function releaseVoiceHold(){
 voicePointer=null;
 voiceHeld=false;
 resetVoiceMic();
}
function closeRoomVoice(tellServer=true){
 clearBackgroundMicNotice();
 const leaving=voiceRoom;
 voiceRoom=null;
 clearTimeout(voiceTimer);
 clearInterval(voiceMonitor);
 for(const peer of voicePeers.values())disposeVoicePeer(peer);
 voiceMicTrack?.stop();
 voiceMicTrack=null;
 voiceMeter=null;
 voiceMicRequest=null;
 voiceLive=voiceHeld=false;
 voicePointer=null;
 voiceMemberKey='';
 voiceStatusMessage='';
 voiceContext?.close().catch(()=>{});
 voiceContext=null;
 voiceOutput=null;
 voiceTalkers.replaceChildren();
 delete voiceTalkers.dataset.speakers;
 drawVoice();
 if(tellServer&&leaving)apiFetch('/api',{
  method:'POST',headers:{'Content-Type':'application/json'},keepalive:true,
  body:JSON.stringify({action:'room-voice',id:leaving.id,token:leaving.token,session:leaving.session,kind:'leave'})
 }).catch(()=>{});
}
async function voiceCall(room,kind,extra={}){
 const data=await api('room-voice',{id:room.id,token:room.token,session:room.session,kind,...extra});
 if(!Array.isArray(data.members)||!Array.isArray(data.signals))throw new GameReplyError('خدمة صوت الأوضة مش متاحة دلوقتي.',503);
 return data;
}
function voiceMeasure(track,remote){
 const stream=new MediaStream([track]);
 const source=voiceContext.createMediaStreamSource(stream);
 // Keep Chromium's remote stream playing while Web Audio controls audible output.
 const audio=remote?new Audio():null;
 if(audio){
  audio.muted=true;
  audio.srcObject=stream;
  audio.play().catch(()=>{});
 }
 const analyser=voiceContext.createAnalyser();
 analyser.fftSize=512;
 const output=remote?voiceOutput:voiceContext.createGain();
 if(!remote){output.gain.value=0;output.connect(voiceContext.destination);}
 source.connect(analyser);
 analyser.connect(output);
 return {source,analyser,audio,samples:new Float32Array(analyser.fftSize),until:0};
}
function voiceIsSpeaking(meter,now){
 if(!meter?.analyser)return false;
 meter.analyser.getFloatTimeDomainData(meter.samples);
 const energy=meter.samples.reduce((sum,value)=>sum+value*value,0)/meter.samples.length;
 if(energy>.00012)meter.until=now+380;
 return meter.until>now;
}
function updateVoiceTalkers(){
 if(!voiceRoom||!state)return;
 const now=performance.now();
 const active=[...voicePeers.values()].filter(peer=>voiceIsSpeaking(peer,now)).map(peer=>peer.seat);
 if(voiceMicActive()&&voiceIsSpeaking(voiceMeter,now))active.push(voiceRoom.seat);
 active.sort((a,b)=>a-b);
 const signature=JSON.stringify(active.map(seat=>[seat,state.names[seat],state.playerAvatars?.[seat]]));
 if(voiceTalkers.dataset.speakers===signature)return;
 voiceTalkers.dataset.speakers=signature;
 voiceTalkers.innerHTML=active.map(seat=>'<span class="voice-speaker">'+avatarMarkup(state.playerAvatars?.[seat],state.names[seat])+'<bdi>'+safe(state.names[seat])+'</bdi><small>'+ (seat===state.i?'إنت بتتكلم':'بيتكلم')+'</small></span>').join('');
}
async function enableVoiceMic(){
 if(voiceMicTrack)return true;
 if(voiceMicRequest)return voiceMicRequest;
 const room=voiceRoom;
 const request=(async()=>{
  try{
   if(!navigator.mediaDevices?.getUserMedia)throw new GameReplyError('الميكروفون محتاج صفحة HTTPS ومتصفح بيدعمه.',400);
   const stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true},video:false});
   const track=stream.getAudioTracks()[0];
   if(!track)return false;
   if(voiceRoom!==room){track.stop();return false;}
   track.enabled=false;
   voiceMicTrack=track;
   voiceMeter=voiceMeasure(track,false);
   track.addEventListener('mute',drawVoice);
   track.addEventListener('unmute',drawVoice);
   track.addEventListener('ended',()=>{
    if(voiceMicTrack!==track)return;
    voiceMeter?.source.disconnect();
    voiceMeter?.analyser.disconnect();
    voiceMeter=null;voiceMicTrack=null;voiceLive=false;releaseVoiceHold();
    voiceStatusText('الميكروفون اتفصل. افتحه تاني لما يكون متاح.');
   });
   await Promise.allSettled([...voicePeers.values()].map(peer=>peer.sender?.replaceTrack(track)));
   return true;
  }catch(error){
   if(voiceRoom!==room)return false;
   const message=error.name==='NotAllowedError'?'المتصفح مانع الميكروفون. اسمح بيه من إعدادات الموقع.':error.name==='NotFoundError'?'المتصفح مش لاقي ميكروفون متوصل.':error.name==='NotReadableError'?'الميكروفون مش متاح دلوقتي. اقفل التطبيق اللي بيستخدمه وجرّب تاني.':userFacingError(error,'جرّب تفتح الميكروفون تاني.');
   voiceStatusText(message);
   showError(message);
   return false;
  }
 })();
 voiceMicRequest=request;
 try{return await request;}finally{if(voiceMicRequest===request)voiceMicRequest=null;}
}
function waitForVoiceIce(pc){
 if(pc.iceGatheringState==='complete')return Promise.resolve();
 return new Promise(resolve=>{
  const finish=()=>{
   clearTimeout(timer);pc.removeEventListener('icegatheringstatechange',changed);resolve();
  };
  const timer=setTimeout(finish,2200);
  const changed=()=>{if(pc.iceGatheringState==='complete')finish();};
  pc.addEventListener('icegatheringstatechange',changed);
 });
}
async function sendVoiceDescription(room,peer,description){
 await peer.pc.setLocalDescription(description);
 await waitForVoiceIce(peer.pc);
 if(voiceRoom!==room||voicePeers.get(peer.seat)!==peer)return;
 const {type,sdp}=peer.pc.localDescription;
 await voiceCall(room,type,{to:peer.seat,target:peer.session,sdp});
}
function createVoicePeer(room,member){
 const pc=new RTCPeerConnection({iceServers:voiceIce});
 const peer={seat:member.seat,session:member.session,pc,started:Date.now(),busy:false,attempts:1,seenRemote:null};
 voicePeers.set(peer.seat,peer);
 pc.ontrack=event=>{
  if(voiceRoom!==room||voicePeers.get(peer.seat)!==peer||event.track.kind!=='audio')return;
  Object.assign(peer,voiceMeasure(event.track,true));
  setVoiceOutput();
 };
 pc.onconnectionstatechange=()=>{
  if(voicePeers.get(peer.seat)!==peer)return;
  if(pc.connectionState==='connected')voiceStatusMessage='';
  drawVoice();
 };
 return peer;
}
async function negotiateVoicePeer(room,peer,signal){
 if(peer.busy)return;
 const {pc}=peer;
 peer.busy=true;
 try{
  if(room.seat<peer.seat){
   if(!peer.sender){
    peer.sender=pc.addTransceiver('audio',{direction:'sendrecv'}).sender;
    if(voiceMicTrack)await peer.sender.replaceTrack(voiceMicTrack);
    await sendVoiceDescription(room,peer,await pc.createOffer());
   }else if(signal?.type==='answer'&&!peer.seenRemote&&pc.signalingState==='have-local-offer'){
    await pc.setRemoteDescription({type:signal.type,sdp:signal.sdp});
    peer.seenRemote=signal.sdp;
   }
  }else if(signal?.type==='offer'&&signal.sdp!==peer.seenRemote){
   await pc.setRemoteDescription({type:signal.type,sdp:signal.sdp});
   const audio=pc.getTransceivers()[0];
   audio.direction='sendrecv';
   peer.sender=audio.sender;
   if(voiceMicTrack)await peer.sender.replaceTrack(voiceMicTrack);
   await sendVoiceDescription(room,peer,await pc.createAnswer());
   peer.seenRemote=signal.sdp;
  }
 }catch(error){
  if(voiceRoom===room&&voicePeers.get(peer.seat)===peer&&error.code!=='voice-peer-left'){
   voiceStatusText('الصوت ما اتوصلش ببعض اللاعبين. هنحاول تاني.');
   peer.started=0;
  }
 }finally{peer.busy=false;}
}
function useVoiceMembers(room,data){
 if(voiceRoom!==room)return;
 const members=data.members.filter(member=>member.seat!==room.seat);
 for(const [seat,peer] of voicePeers){
  if(!members.some(member=>member.seat===seat&&member.session===peer.session))disposeVoicePeer(peer);
 }
 for(const member of members){
  let peer=voicePeers.get(member.seat);
  const signal=data.signals.find(entry=>entry.from===member.seat&&entry.source===member.session);
  if(!peer)peer=createVoicePeer(room,member);
  else if(!peer.busy&&(peer.pc.connectionState==='failed'||peer.pc.connectionState==='disconnected'||Date.now()-peer.started>16000&&peer.pc.connectionState!=='connected')){
   if(peer.attempts>=3){voiceStatusText('الصوت ما اتوصلش ببعض اللاعبين. لو المشكلة مستمرة، اقفل صوت الأوضة وافتحه تاني.');continue;}
   if(room.seat>peer.seat&&signal?.sdp===peer.seenRemote)continue;
   const attempts=peer.attempts+1;
   disposeVoicePeer(peer);peer=createVoicePeer(room,member);peer.attempts=attempts;
  }
  if(room.seat>peer.seat&&signal?.type==='offer'&&peer.seenRemote&&signal.sdp!==peer.seenRemote&&!peer.busy){
   disposeVoicePeer(peer);peer=createVoicePeer(room,member);
  }
  negotiateVoicePeer(room,peer,signal);
 }
 drawVoice();
}
function scheduleVoiceSync(delay){
 clearTimeout(voiceTimer);
 if(voiceRoom)voiceTimer=setTimeout(pollRoomVoice,delay);
}
async function pollRoomVoice(){
 const room=voiceRoom;
 if(!room||voiceSynching)return;
 voiceSynching=true;
 try{useVoiceMembers(room,await voiceCall(room,'poll'));}
 catch(error){
  if(voiceRoom===room){
   if(error.code==='voice-session-replaced'){
    closeRoomVoice(false);
    voiceNextAttempt=Infinity;
    voiceStatusText(error.message);
   }else if(error.code==='voice-session-ended'){
    for(const peer of voicePeers.values())disposeVoicePeer(peer);
    room.session=crypto.randomUUID().replaceAll('-','');
    try{useVoiceMembers(room,await voiceCall(room,'enter'));}catch{voiceStatusText('الصوت فصل. اقفله وافتحه تاني.');}
   }else voiceStatusText('اتصال الصوت اتأخر. هنحاول تاني.');
  }
 }finally{
  voiceSynching=false;
  if(voiceRoom){
   const connecting=[...voicePeers.values()].some(peer=>peer.attempts<3&&peer.pc.connectionState!=='connected');
   scheduleVoiceSync(connecting?1200:7000);
  }
 }
}
function updateRoomVoiceView(room){
 const settingsKey=room?invite+':'+key:'';
 if(settingsKey!==voiceSettingsKey){
  voiceSettingsKey=settingsKey;
  voiceListening=true;
  voiceNextAttempt=0;
 }
 if(voiceRoom&&(voiceRoom.id!==invite||voiceRoom.token!==key||!room))closeRoomVoice();
 if(room&&voiceRoom){
  const members=room.voiceSeats?.join(',')??'';
  if(members!==voiceMemberKey){voiceMemberKey=members;scheduleVoiceSync(0);}
 }
 if(room?.names.length>=2&&!voiceRoom&&!voiceJoining&&Date.now()>=voiceNextAttempt)joinRoomVoice();
 drawVoice();
}
voiceOpen.onclick=()=>{
 resumeVoiceOutput();
 updateVoiceNotificationSetting();
 openSheet(voicePanel,voiceOpen);
};
function updateVoiceNotificationSetting(){
 const permission=window.Notification?.permission;
 voiceNotificationButton.hidden=permission!=='default'||!navigator.serviceWorker;
 voiceNotificationStatus.textContent=permission==='granted'?'لو خرجت والمايك مفتوح، هيوصلك تنبيه يرجّعك لنفس الأوضة.':
   permission==='denied'?'لو عايز تنبيه المايك، اسمح بالإشعارات من إعدادات الجهاز.':
   'على الآيفون، افتح لمّة لعب من أيقونتها على الشاشة الرئيسية عشان تقدر تفعّل التنبيه.';
}
voiceNotificationButton.onclick=async()=>{
 try{await window.Notification.requestPermission();}catch{}
 updateVoiceNotificationSetting();
};
function showBackgroundMicNotice(){
 if(backgroundMicNotice||!document.hidden||!voiceRoom||!voiceLive||!voiceMicActive()||
   window.Notification?.permission!=='granted'||!navigator.serviceWorker)return;
 const room=voiceRoom.id,tag='lamma-mic-'+crypto.randomUUID();
 const notice={tag,shown:null};
 backgroundMicNotice=notice;
 notice.shown=(async()=>{
   const registration=await navigator.serviceWorker.getRegistration();
   if(backgroundMicNotice!==notice||!registration?.active)return null;
   await registration.showNotification('المايك كان مفتوح وقت ما خرجت',{
     body:'اضغط عشان ترجع لأوضة لمّة لعب وتراجع المايك.',
     icon:'/icons/192.png',tag,data:{room}
   });
   return registration;
 })().catch(()=>null);
}
function clearBackgroundMicNotice(){
 const notice=backgroundMicNotice;
 backgroundMicNotice=null;
 if(!notice)return;
 notice.shown.then(async registration=>{
   if(!registration)return;
   for(const notification of await registration.getNotifications({tag:notice.tag}))notification.close();
 }).catch(()=>{});
}
async function joinRoomVoice(){
 if(voiceRoom||voiceJoining||!state)return;
 voiceNextAttempt=Date.now()+15000;
 if(!voiceAudioClass||!window.RTCPeerConnection||!window.isSecureContext){
  voiceStatusText('الصوت المباشر محتاج متصفح بيدعم الصوت وصفحة HTTPS.');
  return;
 }
 const room={id:invite,token:key,seat:state.i,session:crypto.randomUUID().replaceAll('-','')};
 voiceJoining=true;
 voiceStatusText('');
 try{
  voiceContext=new voiceAudioClass();
  voiceContext.addEventListener('statechange',()=>{setVoiceOutput();drawVoice();});
  resumeVoiceOutput();
  voiceOutput=voiceContext.createGain();
  setVoiceOutput();
  voiceOutput.connect(voiceContext.destination);
  const data=await voiceCall(room,'enter');
  if(room.id!==invite||key!==room.token){closeRoomVoice(false);return;}
  voiceRoom=room;
  useVoiceMembers(room,data);
  scheduleVoiceSync(1100);
  voiceMonitor=setInterval(updateVoiceTalkers,120);
 }catch(error){closeRoomVoice(false);voiceStatusText(userFacingError(error,'جرّب تشغّل صوت الأوضة تاني.'));}
 finally{voiceJoining=false;drawVoice();}
}
voiceSpeaker.onclick=()=>{
 if(!voiceRoom){
  voiceListening=true;
  joinRoomVoice();
 }else if(voiceListening&&voiceContext?.state==='suspended'){
  resumeVoiceOutput();
 }else{
  voiceListening=!voiceListening;
  setVoiceOutput();
  if(voiceListening)resumeVoiceOutput();
 }
 drawVoice();
};
voiceVolume.oninput=setVoiceOutput;
for(const type of ['pointerup','keydown','click']){
 document.addEventListener(type,event=>{
  if(event.isTrusted&&!event.target.closest?.('#voice-speaker'))resumeVoiceOutput();
 },true);
}
async function toggleRoomMic(){
 if(!voiceRoom)return;
 voiceLive=!voiceLive;
 if(!voiceLive)clearBackgroundMicNotice();
 if(voiceLive)voiceStatusMessage='';
 resumeVoiceOutput();
 resetVoiceMic();
 if(voiceLive&&!(await enableVoiceMic()))voiceLive=false;
 resetVoiceMic();
}
voiceMic.onclick=toggleRoomMic;
async function startVoiceHold(){
 if(!voiceRoom||voiceHeld)return;
 voiceHeld=true;
 voiceStatusMessage='';
 resumeVoiceOutput();
 resetVoiceMic();
 if(!(await enableVoiceMic()))releaseVoiceHold();
 else resetVoiceMic();
}
voiceHold.addEventListener('pointerdown',event=>{
 if(event.button!==0||voicePointer!==null)return;
 event.preventDefault();
 voicePointer=event.pointerId;
 try{voiceHold.setPointerCapture(event.pointerId);}catch{}
 startVoiceHold();
});
for(const type of ['pointerup','pointercancel','lostpointercapture'])voiceHold.addEventListener(type,event=>{
 if(event.pointerId===voicePointer)releaseVoiceHold();
});
voiceHold.addEventListener('keydown',event=>{
 if(![' ','Enter'].includes(event.key))return;
 event.preventDefault();
 if(!event.repeat)startVoiceHold();
});
voiceHold.addEventListener('keyup',event=>{
 if(![' ','Enter'].includes(event.key))return;
 event.preventDefault();
 releaseVoiceHold();
});
voiceHold.addEventListener('blur',releaseVoiceHold);
window.addEventListener('blur',releaseVoiceHold);
function restoreRoomVoice(){
 clearBackgroundMicNotice();
 setVoiceOutput();
 resumeVoiceOutput();
 scheduleVoiceSync(0);
 drawVoice();
}
window.addEventListener('pagehide',event=>{
 if(!event.persisted)closeRoomVoice();
 else releaseVoiceHold();
});
window.addEventListener('pageshow',event=>{if(event.persisted)restoreRoomVoice();});
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){
  releaseVoiceHold();
  setVoiceOutput();
  showBackgroundMicNotice();
 }else restoreRoomVoice();
});
