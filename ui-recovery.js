(() => {
 'use strict';
 let panel;
 function mount(){
   const dialog=document.querySelector('dialog[open] .sheet-inner');
   const header=dialog?.querySelector('.sheet-head')??document.querySelector('main > header');
   if(header)header.after(panel);
   else (dialog??document.querySelector('main')??document.body).prepend(panel);
 }
 function report(error){
   if(error?.name==='AbortError')return;
   if(!document.body){document.addEventListener('DOMContentLoaded',()=>report(error),{once:true});return;}
   if(!panel){
     panel=document.createElement('aside');
     panel.className='runtime-feedback';
     panel.innerHTML='<p role="alert"></p><div><button type="button" data-reload>حدّث الصفحة</button> <button type="button" data-dismiss>إخفاء</button></div>';
     panel.querySelector('[data-reload]').onclick=()=>location.reload();
     panel.querySelector('[data-dismiss]').onclick=()=>panel.remove();
   }
   if(!panel.isConnected)mount();
   const message='حصلت مشكلة في الشاشة. جرّب الإجراء تاني، ولو الشاشة وقفت حدّث الصفحة.';
   const label=panel.querySelector('p');
   if(label.textContent!==message)label.textContent=message;
 }
 window.addEventListener('error',event=>{
   if(event.target===window||event.target instanceof HTMLScriptElement)report(event.error);
 },true);
 window.addEventListener('unhandledrejection',event=>report(event.reason));
 document.addEventListener('close',event=>{
   if(panel?.isConnected&&event.target.contains(panel))mount();
 },true);
})();
