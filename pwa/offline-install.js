const install=document.querySelector('#offline-install');
const ready=document.querySelector('#offline-app-status');
const instructions=document.querySelector('#offline-install-instructions');
const button=document.querySelector('#offline-install-button');
const retry=document.querySelector('#offline-app-retry');
const displayMode=matchMedia('(display-mode: standalone)');
let installPrompt=null;

function showInstallation(){
 const installed=displayMode.matches||navigator.standalone===true;
 button.hidden=installed;
 if(installed)instructions.open=false;
}
window.addEventListener('beforeinstallprompt',event=>{
 event.preventDefault();
 installPrompt=event;
 showInstallation();
});
window.addEventListener('appinstalled',()=>{
 installPrompt=null;
 button.hidden=true;
 instructions.open=false;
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
   if(choice.outcome==='accepted')button.hidden=true;
   else instructions.open=true;
 }catch{
   instructions.open=true;
 }
};
retry.onclick=()=>prepareOffline();

async function activeWorker(registration){
 if(registration.active)return;
 const worker=registration.installing??registration.waiting;
 if(!worker)throw Error('Offline worker unavailable');
 await new Promise((resolve,reject)=>{
   function status(){
     if(worker.state==='activated'||worker.state==='redundant'){
       worker.removeEventListener('statechange',status);
       if(worker.state==='activated')resolve();
       else reject(Error('Offline cache setup failed'));
     }
   }
   worker.addEventListener('statechange',status);
   status();
 });
}
async function prepareOffline(){
 retry.hidden=true;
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
   await activeWorker(registration);
   if(!(await caches.match(target)))throw Error('Offline app shell missing');
   install.dataset.ready='true';
   ready.textContent='الألعاب جاهزة من غير إنترنت.';
 }catch{
   delete install.dataset.ready;
   ready.textContent='التجهيز لسه ما خلصش. افتح الصفحة مرة بالنت وبعدين جرّب تاني.';
   retry.hidden=false;
 }
}
prepareOffline();
