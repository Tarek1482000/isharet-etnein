const friendsPanel=document.querySelector('#friends-panel');
const friendsButton=document.querySelector('#friends-button');
const friendsList=document.querySelector('#friends-list');
const friendsNotice=document.querySelector('#friends-notice');
let socialData={contacts:[],invites:[]};
let socialLoading=false,socialBusy=false,socialTimer=0,socialAccount='';
function resetSocial(){
 const active=profile?.username??'';
 if(socialAccount!==active){
   socialAccount=active;
   socialData={contacts:[],invites:[]};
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
 if(openDialog!==friendsPanel)return;
 const canInvite=!state||(state.phase==='wait'&&state.i===0&&state.canInviteFriends);
 const entries=socialData.contacts.map(row=>{
   const username=safe(row.username);
   let buttons='';
   if(row.state==='accepted'){
     buttons=(canInvite?'<button type="button" data-social="room-invite" data-user="'+username+'">'+(state?'ابعت دعوة':'العب معاه')+'</button>':'')+
       '<button type="button" data-social="friend-remove" data-user="'+username+'" aria-label="احذف '+username+' من الأصحاب">حذف</button>';
   }else if(row.outgoing)buttons='<small>مستني الموافقة</small>';
   else buttons='<button type="button" data-social="friend-accept" data-user="'+username+'">اقبل الإضافة</button>'+
     '<button type="button" data-social="friend-decline" data-user="'+username+'">ارفض</button>';
   const status=row.presence==='online'?'online':row.presence==='offline'?'offline':'unknown';
   const title=status==='online'?'متصل في الأوضة':status==='offline'?'مش متصل في الأوضة':'الحالة برّه الأوضة مش معروفة';
   const presence=row.state==='accepted'
     ?'<span data-player-presence data-status="'+status+'"><span class="presence-dot" role="img" aria-label="'+title+'" title="'+title+'"></span><small>'+lastSeenLabel(row.lastSeenMs)+'</small></span>'
     :'';
   return '<li><div class="friend-identity"><strong dir="auto">'+username+'</strong>'+presence+'</div><div>'+buttons+'</div></li>';
 }).join('');
 const invites=socialData.invites.map(row=>'<li><strong dir="auto">'+safe(row.username)+'</strong><div>'+
   '<button type="button" class="primary" data-social="room-accept" data-room="'+safe(row.room)+'">اقبل وادخل</button>'+
   '<button type="button" data-social="room-decline" data-room="'+safe(row.room)+'">ارفض</button></div></li>').join('');
 const markup=(invites?'<h3>دعوات اللعب</h3><ul class="friends-items">'+invites+'</ul>':'')+
   (entries?'<h3>الأصحاب وطلبات الإضافة</h3><ul class="friends-items">'+entries+'</ul>':'<p>ضيف صاحبك باسم المستخدم اللي سجّل بيه.</p>');
 if(friendsList.dataset.markup!==markup){friendsList.dataset.markup=markup;friendsList.innerHTML=markup;}
}
async function refreshSocial(showErrorMessage=false){
 if(!socialAccount||socialLoading||document.hidden)return;
 const active=socialAccount;
 socialLoading=true;
 try{
   const data=await api('social-list');
   if(socialAccount!==active)return;
   socialData=data;
   renderSocial();
 }catch(error){
   if(showErrorMessage&&socialAccount===active)friendsNotice.textContent=error.httpStatus?error.message:'الاتصال اتأخر. جرّب تاني.';
 }finally{socialLoading=false;}
}
function scheduleSocial(delay=6500){
 clearTimeout(socialTimer);
 if(!socialAccount||document.hidden)return;
 socialTimer=setTimeout(async()=>{await refreshSocial();scheduleSocial();},delay);
}
function showFriends(){
 if(!profile){openSheet(accountPanel);accountNotice.textContent='سجّل دخول عشان تضيف أصحاب وتقبل دعواتهم.';return;}
 friendsNotice.textContent='';
 openSheet(friendsPanel);
 renderSocial();
 refreshSocial(true);
}
async function socialCommand(action,extra={}){
 if(socialBusy)return false;
 socialBusy=true;
 friendsNotice.textContent='';
 try{
   if(action==='room-accept'){
     if(!await run('join',{id:extra.id,direct:true})){friendsNotice.textContent=notice.textContent;return false;}
     dismissSheet();
   }else{
     if(action==='room-invite'&&!state){
       const fields=new FormData(screen.querySelector('#start'));
       const settings=readGameSettings(fields);
       if(!settings||!await run('create',{...settings,recent})){friendsNotice.textContent=notice.textContent;return false;}
     }
     await api(action,action==='room-invite'?{...extra,id:invite}:extra);
     friendsNotice.textContent=({
       'friend-request':'طلب الإضافة اتبعت. هيظهر عند صاحبك في «الأصحاب».',
       'friend-accept':'بقيتوا أصحاب. تقدروا تدعوا بعض للعب.',
       'friend-decline':'طلب الإضافة اترفض.',
       'friend-remove':'الحساب اتشال من أصحابك.',
       'room-invite':'الدعوة اتبعتت. صاحبك يقدر يقبلها من «الأصحاب».',
       'room-decline':'دعوة اللعب اترفضت.'
     })[action]??'';
   }
   await refreshSocial();
   return true;
 }catch(error){
   friendsNotice.textContent=error.httpStatus?error.message:'الاتصال اتأخر. جرّب تاني.';
   return false;
 }finally{socialBusy=false;}
}
friendsButton.onclick=showFriends;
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
document.addEventListener('visibilitychange',()=>scheduleSocial(0));
