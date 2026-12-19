const voiceLeaseMs=135000;
const voiceSignalMs=35000;
const voiceSessionId=value=>typeof value==='string'&&/^[a-f0-9]{32}$/.test(value);
function activeVoiceMembers(r,now){
 return Object.entries(r.voice?.members??{}).flatMap(([seat,entry])=>
  now-entry.seen<voiceLeaseMs?[{seat:Number(seat),session:entry.session}]:[]);
}
function voiceResponse(r,seat,session,now){
 const members=activeVoiceMembers(r,now);
 return {
  members,
  signals:(r.voice?.signals??[]).filter(entry=>entry.to===seat&&entry.target===session&&
   now-entry.at<voiceSignalMs&&members.some(member=>member.seat===entry.from&&member.session===entry.source))
    .map(({from,source,type,sdp})=>({from,source,type,sdp}))
 };
}
function updateRoomVoice(r,seat,body,now){
 const {kind,session}=body;
 if(!voiceSessionId(session)||!['enter','poll','leave','offer','answer'].includes(kind)){
  return {error:'طلب الصوت مش صالح. اقفل الصوت وافتحه تاني.',status:400};
 }
 const existing=r.voice?.members[seat];
 if(kind!=='enter'&&(existing?.session!==session||now-existing.seen>=voiceLeaseMs)){
  if(kind==='leave')return {changed:false};
  if(existing&&existing.session!==session&&now-existing.seen<voiceLeaseMs)
   return {error:'الصوت شغّال في تبويب تاني. دوس على السماعة لو عايز تنقله هنا.',status:409,code:'voice-session-replaced'};
  return {error:'اتصال الصوت انتهى. هنحاول نوصّلك تاني.',status:409,code:'voice-session-ended'};
 }
 if(kind==='poll'&&now-existing.seen<12000)return {changed:false};
 const {members,signals}=r.voice??={members:{},signals:[]};
 if(kind==='leave')delete members[seat];
 else members[seat]={session,seen:now};
 const active=activeVoiceMembers(r,now);
 for(const [index] of Object.entries(members)){
  if(!active.some(member=>member.seat===Number(index)))delete members[index];
 }
 r.voice.signals=signals.filter(entry=>now-entry.at<voiceSignalMs&&
  members[entry.from]?.session===entry.source&&members[entry.to]?.session===entry.target);
 if(kind==='offer'||kind==='answer'){
  const {to,target,sdp}=body;
  if(!Number.isInteger(to)||to===seat||!voiceSessionId(target)||members[to]?.session!==target){
   return {error:'اللاعب خرج من الصوت. استنى لما يدخل تاني.',status:409,code:'voice-peer-left'};
  }
  if((kind==='offer'&&seat>to)||(kind==='answer'&&seat<to)||typeof sdp!=='string'||sdp.length>12000||
   !/^v=0\r?\n/.test(sdp)||!/^m=audio /m.test(sdp)||(sdp.match(/^m=/gm)?.length??0)!==1){
   return {error:'المتصفح ما قدرش يبدأ اتصال صوت صالح.',status:400};
  }
  r.voice.signals=r.voice.signals.filter(entry=>entry.from!==seat||entry.to!==to);
  r.voice.signals.push({from:seat,to,source:session,target,type:kind,sdp,at:now});
 }
 return {changed:true};
}
