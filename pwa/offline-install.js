const install=document.querySelector('#offline-install');
const ready=document.querySelector('#offline-app-status');
const instructions=document.querySelector('#offline-install-instructions');
const button=document.querySelector('#offline-install-button');
const retry=document.querySelector('#offline-app-retry');
const displayMode=matchMedia('(display-mode: standalone)');
const installedLaunch=new URLSearchParams(location.search).get('launch')==='offline';
const needsBrowser=document.querySelector('#offline-browser-help');
const launchGuide=document.querySelector('#offline-launch-guide');
let installPrompt=null,installedHere=false;

function showInstallation(){
 const standalone=displayMode.matches||navigator.standalone===true;
 const offlineIcon=standalone&&installedLaunch;
 button.hidden=offlineIcon||installedHere||standalone;
 button.disabled=install.dataset.ready!=='true';
 needsBrowser.hidden=!standalone||offlineIcon;
 instructions.hidden=offlineIcon;
 launchGuide.hidden=offlineIcon;
 if(offlineIcon||installedHere)instructions.open=false;
}
function savedShortcut(){
 installedHere=true;
 launchGuide.textContent='افتح أيقونة «لمّة لعب أوفلاين» مرة والنت شغّال، واستنى «الألعاب جاهزة من غير إنترنت» جوّه التطبيق.';
 showInstallation();
}
window.addEventListener('beforeinstallprompt',event=>{
 event.preventDefault();
 installPrompt=event;
 showInstallation();
});
window.addEventListener('appinstalled',()=>{
 installPrompt=null;
 savedShortcut();
});
displayMode.addEventListener('change',showInstallation);
showInstallation();

button.onclick=async()=>{
 if(!installPrompt){
   instructions.open=true;
   instructions.querySelector('summary').focus();
   return;
 }
 const request=installPrompt;
 installPrompt=null;
 try{
   const choice=await request.prompt();
   if(choice.outcome==='accepted')savedShortcut();
   else instructions.open=true;
 }catch{
   instructions.open=true;
 }
};
retry.onclick=()=>prepareOffline();

async function activeWorker(registration){
 const worker=registration.installing??registration.waiting??registration.active;
 if(!worker)throw Error('Offline worker unavailable');
 if(worker.state==='activated')return worker;
 return new Promise((resolve,reject)=>{
   function status(){
     if(worker.state==='activated'||worker.state==='redundant'){
       worker.removeEventListener('statechange',status);
       if(worker.state==='activated')resolve(worker);
       else reject(Error('Offline cache setup failed'));
     }
   }
   worker.addEventListener('statechange',status);
   status();
 });
}
async function confirmCache(worker){
 const channel=new MessageChannel();
 return new Promise((resolve,reject)=>{
   const timeout=setTimeout(()=>{channel.port1.close();reject(Error('Offline cache check timed out'));},5000);
   channel.port1.onmessage=event=>{
     clearTimeout(timeout);
     channel.port1.close();
     if(event.data?.cached===true)resolve();
     else reject(Error('Offline app shell missing'));
   };
   worker.postMessage({type:'offline-cache-check'},[channel.port2]);
 });
}
async function prepareOffline(){
 retry.hidden=true;
 delete install.dataset.ready;
 showInstallation();
 ready.textContent='بنجهّز الألعاب على جهازك… سيب الصفحة مفتوحة لحد ما تظهر علامة الجاهزية.';
 const target=new URL('./',location.href).href;
 try{
   if(!('serviceWorker' in navigator))throw Error('Service workers unavailable');
   let registration;
   try{registration=await navigator.serviceWorker.register('./sw.js',{scope:'./'});}
   catch(error){
     registration=await navigator.serviceWorker.getRegistration(target);
     if(registration?.scope!==target||!registration.active)throw error;
   }
   const worker=await activeWorker(registration);
   await confirmCache(worker);
   install.dataset.ready='true';
   ready.textContent='الألعاب جاهزة من غير إنترنت.';
   showInstallation();
 }catch{
   delete install.dataset.ready;
   ready.textContent='التجهيز لسه ما خلصش. افتح الصفحة مرة بالنت وبعدين جرّب تاني.';
   retry.hidden=false;
 }
}
prepareOffline();
