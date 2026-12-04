const sketchColors=['#201836','#d23669','#236da7','#1c7b56','#d0770e'];
let sketchDraft={key:null,strokes:[],ink:0};
let sketchBoard=null;
function sketchMarkup(s){
 const artist=s.artist===s.i;
 const reveal=s.phase==='reveal';
 const active=artist&&!s.art&&!reveal;
 const board=(active||s.art)?'<canvas id="sketch-board" width="640" height="480" class="sketch-board'+(active?' sketch-edit':'')+'" aria-label="'+(active?'لوحة الرسم':'رسمة الجولة')+'"></canvas>':'';
 const title='<h2 class="mode-label">ارسمها من غير كلام</h2>';
 if(reveal){
   const result=s.winner===null?'محدش وصل للعبارة.':safe(s.names[s.winner])+' عرفها وكسبتوا نقطتين.';
   return title+'<p class="clue">'+result+' العبارة كانت <strong>'+safe(s.sketchPrompt)+'</strong>.</p>'+board+
     (s.attempts.some(Boolean)?'<ul class="answers">'+s.attempts.map((guess,i)=>guess?'<li><strong>'+safe(s.names[i])+'</strong><span>'+safe(guess)+'</span></li>':'').join('')+'</ul>':'');
 }
 if(active)return title+'<p class="turn-banner">دورك ترسم</p><p class="clue"><strong>'+safe(s.sketchPrompt)+'</strong><small class="sketch-help">ارسم بإصبعك. خليك في الرسم من غير حروف أو أرقام.</small></p>'+board+
   '<div class="sketch-tools" role="group" aria-label="أدوات الرسم">'+['أسود','وردي','أزرق','أخضر','برتقالي'].map((label,i)=>'<button type="button" class="ink" data-ink="'+i+'" style="--ink-chip:'+sketchColors[i]+'" aria-label="'+label+'" aria-pressed="false"></button>').join('')+
   '<button type="button" data-action="sketch-undo">تراجع</button></div><p id="sketch-status" role="status"></p><button class="primary" data-action="sketch-publish">ابعت الرسمة</button>'+
   '<button type="button" class="spaced" data-action="sketch-pass">عدّي الجولة</button>';
 if(!s.art)return title+'<p class="turn-banner">'+safe(s.names[s.artist])+' بيرسم…</p><p>لما الرسمة توصل، خمّن العبارة بكلامك.</p>';
 if(artist){
   const guesses=s.attempts.map((guess,i)=>guess?'<li><span><strong>'+safe(s.names[i])+'</strong><br>'+safe(guess)+'</span><button type="button" data-sketch-winner="'+i+'">صح ✓</button></li>':'').join('');
   return title+'<p class="turn-banner">اختار التخمين الصح أو الأقرب</p>'+board+
     (guesses?'<ul class="answers sketch-attempts">'+guesses+'</ul>':'<p>مستنيين أول تخمين.</p>')+
     '<button type="button" data-action="sketch-pass">اكشف العبارة من غير نقاط</button>';
 }
 return title+board+(s.selected!==null?'<p class="clue">تخمينك اتبعت <strong>'+safe(s.selected)+'</strong></p>':
   '<form id="sketch-guess"><label for="sketch-text">الرسمة دي بتقول إيه؟</label><input id="sketch-text" name="guess" maxlength="90" placeholder="اكتب تخمينك" autocomplete="off" required><button class="primary">ابعت التخمين</button></form>');
}
function paintSketch(canvas,strokes){
 const ctx=canvas.getContext('2d');
 ctx.clearRect(0,0,canvas.width,canvas.height);
 ctx.lineWidth=7;
 ctx.lineCap=ctx.lineJoin='round';
 for(const stroke of strokes){
   ctx.strokeStyle=sketchColors[Number(stroke[0])];
   ctx.beginPath();
   for(let pos=1;pos<stroke.length;pos+=4){
     const x=parseInt(stroke.slice(pos,pos+2),16)*canvas.width/255;
     const y=parseInt(stroke.slice(pos+2,pos+4),16)*canvas.height/255;
     if(pos===1){ctx.moveTo(x,y);ctx.lineTo(x+.01,y);}
     else ctx.lineTo(x,y);
   }
   ctx.stroke();
 }
}
function refreshSketchTools(){
 const strokes=sketchDraft.strokes;
 screen.querySelectorAll('[data-ink]').forEach(button=>button.setAttribute('aria-pressed',String(Number(button.dataset.ink)===sketchDraft.ink)));
 const undo=screen.querySelector('[data-action="sketch-undo"]');
 const publish=screen.querySelector('[data-action="sketch-publish"]');
 if(undo)undo.disabled=!strokes.length;
 if(publish)publish.disabled=!strokes.length;
}
function bindSketch(s){
 const canvas=screen.querySelector('#sketch-board');
 if(!canvas||canvas===sketchBoard)return;
 sketchBoard=canvas;
 if(s.art){paintSketch(canvas,s.art.split('.'));return;}
 const key=invite+':'+s.round+':'+s.dueAt;
 if(sketchDraft.key!==key)sketchDraft={key,strokes:[],ink:0};
 const strokes=sketchDraft.strokes;
 let pointer=null;
 function addPoint(event){
   if(pointer!==event.pointerId)return;
   const rect=canvas.getBoundingClientRect();
   const quantize=value=>Math.round(Math.max(0,Math.min(1,value))*255).toString(16).padStart(2,'0');
   const point=quantize((event.clientX-rect.left)/rect.width)+quantize((event.clientY-rect.top)/rect.height);
   const last=strokes.at(-1);
   if(last.length>1&&last.endsWith(point))return;
   if(strokes.join('.').length+4>12288){screen.querySelector('#sketch-status').textContent='الرسمة جاهزة للإرسال. لو عايز تغيّر حاجة اضغط تراجع.';return;}
   strokes[strokes.length-1]+=point;
   paintSketch(canvas,strokes);
 }
 canvas.onpointerdown=event=>{
   if(pointer!==null||event.button!==0||strokes.length>=140||strokes.join('.').length+6>12288)return;
   canvas.setPointerCapture(event.pointerId);
   pointer=event.pointerId;
   strokes.push(String(sketchDraft.ink));
   addPoint(event);
   refreshSketchTools();
 };
 canvas.onpointermove=addPoint;
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=event=>{
   if(pointer===event.pointerId)pointer=null;
 };
 paintSketch(canvas,strokes);
 refreshSketchTools();
}
function handleSketchClick(button){
 if(button.dataset.ink!==undefined){
   sketchDraft.ink=Number(button.dataset.ink);
   refreshSketchTools();
   return true;
 }
 if(button.dataset.sketchWinner!==undefined){
   run('sketch-pick',{round:state.round,winner:Number(button.dataset.sketchWinner)});
   return true;
 }
 if(button.dataset.action==='sketch-undo'){
   sketchDraft.strokes.pop();
   paintSketch(sketchBoard,sketchDraft.strokes);
   screen.querySelector('#sketch-status').textContent='';
   refreshSketchTools();
   return true;
 }
 if(button.dataset.action==='sketch-publish'){
   run('sketch-publish',{round:state.round,art:sketchDraft.strokes.join('.')});
   return true;
 }
 return false;
}
