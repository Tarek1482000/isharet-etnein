const friendsPanel=document.querySelector('#friends-panel');
const friendsButton=document.querySelector('#friends-button');
const friendsList=document.querySelector('#friends-list');
const friendsNotice=document.querySelector('#friends-notice');
let socialData={contacts:[],invites:[]};
let socialLoading=null,socialBusy=false,socialTimer=0,socialAccount='';
const sentRoomInvites=new Map();
const roomInviteLabels={
 'room-invite-duplicate':'الدعوة اتبعتت',
 'room-invite-declined':'الدعوة اترفضت',
 'room-invite-expired':'الدعوة انتهت',
 'room-invite-accepted':'الدعوة اتقبلت',
 'room-invite-present':'موجود في الأوضة'
};
function resetSocial(){
 const active=profile?.username??'';
 if(socialAccount!==active){
   socialAccount=active;
   socialData={contacts:[],invites:[]};
   sentRoomInvites.clear();
   friendsNotice.textContent='';
 }
 renderSocial();
 scheduleSocial(0);
}
function renderSocial(){
 const pending=socialData.contacts.filter(row=>row.state==='pending'&&!row.outgoing);
 const total=pending.length+socialData.invites.length;
 friendsButton.textContent=total?'الأصحاب · '+digit(total):'الأصحاب';
 friendsButton.setAttribute('aria-label',total?'الأصحاب. عندك '+digit(total)+' طلب أو دعوة':'الأصحاب');
 renderRecentMatch();
 renderRoomContacts();
 if(openDialog!==friendsPanel)return;
 const canInvite=!state||(state.phase==='wait'&&state.i===0&&state.canInviteFriends);
 const entries=socialData.contacts.map(row=>{
   const username=safe(row.username);
   let buttons='';
   if(row.state==='accepted'){
     const sent=sentRoomInvites.get(roomContactInviteKey(row.username));
     buttons=(canInvite?(sent?'<small role="status">'+sent+'</small>':'<button type="button" data-social="room-invite" data-user="'+username+'">'+(state?'ابعت دعوة':'العب معاه')+'</button>'):'')+
       '<button type="button" data-social="friend-remove" data-user="'+username+'" aria-label="احذف '+username+' من الأصحاب">حذف</button>';
   }else if(row.outgoing)buttons='<small>مستني الموافقة</small>';
   else buttons='<button type="button" data-social="friend-accept" data-user="'+username+'">اقبل الإضافة</button>'+
     '<button type="button" data-social="friend-decline" data-user="'+username+'">ارفض</button>';
   const status=row.presence==='online'?'online':row.presence==='offline'?'offline':'unknown';
   const title=status==='online'?'متصل':'مش متصل';
   const presence=row.state==='accepted'
     ?'<span data-player-presence data-status="'+status+'"><span class="presence-dot" aria-hidden="true"></span><small>'+(status==='unknown'?'الحالة مش معروفة':title+' · '+lastSeenLabel(row.lastSeenMs))+'</small></span>'
     :'';
   return '<li><div class="friend-identity"><strong>'+avatarMarkup(row.avatar,row.username)+'<bdi>'+username+'</bdi></strong>'+presence+'</div><div>'+buttons+'</div></li>';
 }).join('');
 const invites=socialData.invites.map(row=>'<li><strong dir="auto">'+safe(row.username)+'</strong><div>'+
   '<button type="button" class="primary" data-social="room-accept" data-room="'+safe(row.room)+'">اقبل وادخل</button>'+
   '<button type="button" data-social="room-decline" data-room="'+safe(row.room)+'">ارفض</button></div></li>').join('');
 const markup=(invites?'<h3>دعوات اللعب</h3><ul class="friends-items">'+invites+'</ul>':'')+
   (entries?'<h3>الأصحاب وطلبات الإضافة</h3><ul class="friends-items">'+entries+'</ul>':'<p>ضيف صاحبك باسم المستخدم اللي سجّل بيه.</p>');
 if(friendsList.dataset.markup!==markup){friendsList.dataset.markup=markup;friendsList.innerHTML=markup;}
}
function refreshSocial(showErrorMessage=false){
 if(!socialAccount||document.hidden)return;
 if(socialLoading)return socialLoading;
 const active=socialAccount;
 socialLoading=(async()=>{
   try{
     const data=await api('social-list');
     if(socialAccount!==active)return;
     socialData=data;
     renderSocial();
   }catch(error){
     if(showErrorMessage&&socialAccount===active)setFeedback(friendsNotice,userFacingError(error,'اقفل قائمة الأصحاب وافتحها تاني.'));
   }finally{socialLoading=null;}
 })();
 return socialLoading;
}
function scheduleSocial(delay=6500){
 clearTimeout(socialTimer);
 if(!socialAccount||document.hidden)return;
 socialTimer=setTimeout(async()=>{await refreshSocial();scheduleSocial();},delay);
}
function showFriends(opener){
 if(!profile){openSheet(accountPanel,opener);accountNotice.textContent='سجّل دخول عشان تضيف أصحاب وتقبل دعواتهم.';return;}
 friendsNotice.textContent='';
 openSheet(friendsPanel,opener);
 renderSocial();
 refreshSocial(true);
}
async function socialCommand(action,extra={},feedback=friendsNotice,roomSettings=null){
 if(socialBusy)return false;
 socialBusy=true;
 setFeedback(feedback,'');
 try{
   if(action==='room-accept'){
     if(!await run('join',{id:extra.id,direct:true}))return false;
     if(openDialog===friendsPanel)dismissSheet();
   }else{
     if(action==='room-invite'&&(!state||roomSettings&&state.phase==='end')){
       const settings=roomSettings??readGameSettings(new FormData(screen.querySelector('#start')));
       if(!settings||!await run('create',{...settings,recent}))return false;
     }
     await api(action,action==='room-invite'?{...extra,id:invite}:extra);
     if(action==='room-invite')sentRoomInvites.set(roomContactInviteKey(extra.username),'الدعوة اتبعتت');
     setFeedback(feedback,({
       'friend-request':'طلب الإضافة اتبعت. هيظهر عند صاحبك في «الأصحاب».',
       'friend-accept':'بقيتوا أصحاب. تقدروا تدعوا بعض للعب.',
       'friend-decline':'طلب الإضافة اترفض.',
       'friend-remove':'الحساب اتشال من أصحابك.',
       'room-invite':'الدعوة اتبعتت. صاحبك يقدر يقبلها من «الأصحاب».',
       'room-decline':'دعوة اللعب اترفضت.'
     })[action]??'','success');
   }
   renderSocial();
   await socialLoading;
   await refreshSocial();
   return true;
 }catch(error){
   if(action==='room-invite'&&Object.hasOwn(roomInviteLabels,error?.code)){
     sentRoomInvites.set(roomContactInviteKey(extra.username),roomInviteLabels[error.code]);
     renderSocial();
   }
   setFeedback(feedback,userFacingError(error));
   return false;
 }finally{socialBusy=false;}
}
friendsButton.onclick=()=>showFriends(friendsButton);
document.querySelector('#friends-add').addEventListener('submit',async event=>{
 event.preventDefault();
 const form=event.currentTarget;
 if(await socialCommand('friend-request',{username:form.elements.username.value}))form.reset();
});
friendsList.addEventListener('click',event=>{
 const button=event.target.closest('[data-social]');
 if(!button)return;
 const {social,user,room}=button.dataset;
 socialCommand(social,{username:user,id:room??invite});
});
const contactKey=username=>username?.normalize('NFKC').toLowerCase()??'';
const roomContactInviteKey=username=>(state?.phase==='wait'?invite:'')+':'+contactKey(username);
const recentMatchKey=()=> 'lamma:online-match:'+(profile?'account:'+contactKey(profile.username):'guest');
function readRecentMatch(){
 try{
   const match=JSON.parse(localStorage.getItem(recentMatchKey()));
   if(match&&Array.isArray(match.players)&&Number.isFinite(match.finished))return match;
 }catch{}
 return null;
}
function recordRecentMatch(room){
 if(room?.phase!=='end'||!invite||offlineAccount||document.documentElement.hasAttribute('data-lan-guest'))return;
 if(profile&&(!room.playerRegistered?.[room.i]||contactKey(room.names[room.i])!==contactKey(profile.username)))return;
 if(!profile&&room.playerRegistered?.[room.i])return;
 const id=invite+':'+room.match;
 if(readRecentMatch()?.id===id)return;
 const players=room.names.flatMap((username,i)=>i===room.i?[]:[{username,registered:room.playerRegistered?.[i]===true}]);
 try{localStorage.setItem(recentMatchKey(),JSON.stringify({id,mode:room.mode,rounds:room.total,players,finished:Date.now()}));}catch{}
}
function renderRecentMatch(){
 const section=document.querySelector('#recent-online-match');
 if(!section)return;
 const match=readRecentMatch();
 section.hidden=!match;
 if(!match){delete section.dataset.match;section.replaceChildren();return;}
 if(section.dataset.match===match.id)return;
 section.dataset.match=match.id;
 const date=new Intl.DateTimeFormat('ar-EG',{dateStyle:'medium',timeStyle:'short'}).format(match.finished);
 const players=match.players.map(({username,registered},i)=>'<li><bdi>'+safe(username)+'</bdi>'+
   (registered?'<div data-room-contact="recent" data-seat="'+i+'"></div>':'')+'</li>').join('');
 section.innerHTML='<h2>آخر ماتش أونلاين</h2><p>'+safe(modeTitles[match.mode]??'أوضة اللعب')+' · '+safe(date)+'</p>'+
   '<ul class="player-list" aria-label="اللي لعبوا معاك">'+players+'</ul>';
}
function roomContact(node){
 const seat=Number(node.dataset.seat);
 if(node.dataset.roomContact==='recent'){
   const player=readRecentMatch()?.players[seat];
   return player?.registered?player.username:null;
 }
 return state&&seat!==state.i&&state.playerRegistered?.[seat]?state.names[seat]:null;
}
function renderRoomContacts(){
 const contacts=new Map(socialData.contacts.map(row=>[contactKey(row.username),row]));
 for(const node of document.querySelectorAll('[data-room-contact]')){
   const username=roomContact(node);
   const row=contacts.get(contactKey(username));
   let markup='';
   if(username&&contactKey(username)!==contactKey(profile?.username)){
     let action='friend-request',label='ضيف صاحب';
     if(!profile){action='sign-in';label='سجّل دخول عشان تضيف';}
     else if(row?.state==='accepted'){
       const isRecent=node.dataset.roomContact==='recent';
       const sent=isRecent&&sentRoomInvites.get(roomContactInviteKey(username));
       action=isRecent&&!sent?'room-invite':'';
       label=sent||(action?'ابعت دعوة':'صاحبك');
     }else if(row?.state==='pending'){
       action=row.outgoing?'':'friend-accept';
       label=row.outgoing?'الطلب اتبعت':'اقبل الإضافة';
     }
     markup=action?'<button type="button" data-room-social="'+action+'" aria-label="'+label+' '+safe(username)+'">'+label+'</button>':'<small role="status">'+label+'</small>';
   }
   if(node.dataset.markup!==markup){node.dataset.markup=markup;node.innerHTML=markup;}
 }
}
document.addEventListener('click',async event=>{
 const button=event.target.closest('button[data-room-social]');
 if(!button||socialBusy)return;
 const username=roomContact(button.closest('[data-room-contact]'));
 if(!username)return;
 const action=button.dataset.roomSocial;
 if(action==='sign-in'){showFriends(button);return;}
 if(!profile)return;
 const match=action==='room-invite'?readRecentMatch():null;
 const settings=match?{mode:match.mode,rounds:match.rounds}:null;
 button.disabled=true;
 button.setAttribute('aria-busy','true');
 try{await socialCommand(action,{username},notice,settings);}
 finally{button.removeAttribute('aria-busy');button.disabled=false;}
});
document.addEventListener('visibilitychange',()=>scheduleSocial(0));
