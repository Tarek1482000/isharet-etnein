const sketchColors=['#201836','#d23669','#236da7','#1c7b56','#d0770e'];
let sketchDraft={key:null,strokes:[],ink:0};
let sketchBoard=null;
let editingSketchGuess=null;
let sketchActivity=null;
function noteSketchActivity(kind){
 if(state?.kind==='sketch'&&state.phase==='play'&&state.artist===state.i&&!state.art)
   sketchActivity={key:guessRoundKey(state),kind,at:Date.now()};
}
function sketchActivityFields(s){
 if(s?.kind!=='sketch'||s.phase!=='play'||s.artist!==s.i||s.art||
   sketchActivity?.key!==guessRoundKey(s)||Date.now()-sketchActivity.at>5000)return {};
 return {match:s.match,round:s.round,sketchActivity:sketchActivity.kind};
}
function sketchWaitingLabel(s){
 return ({drawing:'بيحرّك القلم دلوقتي',editing:'بيعدّل الرسمة',idle:'مفيش حركة قلم من شوية',waiting:'في انتظار أول حركة قلم'})[s.artistActivity]??'لسه الرسمة ما اتبعتتش';
}
function refreshSketchWaiting(s,connectionLost=false){
 const status=screen.querySelector('#sketch-wait-status');
 if(!status)return;
 const label=connectionLost?'مش قادرين نحدّث حالة الرسام دلوقتي':sketchWaitingLabel(s);
 if(status.textContent!==label)status.textContent=label;
 status.dataset.activity=!connectionLost&&['drawing','editing'].includes(s.artistActivity)?'active':'waiting';
}
const guessRoundKey=s=>invite+':'+s.match+':'+s.round;
function sketchMarkup(s){
 const artist=s.artist===s.i;
 const reveal=s.phase==='reveal';
 const active=artist&&!s.art&&!reveal;
 const board=(active||s.art)?'<canvas id="sketch-board" width="640" height="480" class="sketch-board'+(active?' sketch-edit':'')+'" aria-label="'+(active?'لوحة الرسم':'رسمة الجولة')+'"></canvas>':'';
 const title='<h2 class="mode-label">ارسم وخمّن</h2>';
 if(reveal){
   const result=s.winner===null?'محدش وصل للعبارة.':safe(s.names[s.winner])+' عرفها وكسبتوا نقطتين.';
   return title+'<p>'+result+'</p><div class="clue"><small>المطلوب من الرسّام</small><strong class="sketch-answer">'+safe(s.sketchPrompt)+'</strong></div>'+board+
     (s.attempts.some(Boolean)?'<ul class="answers">'+s.attempts.map((guess,i)=>guess?'<li><strong>'+safe(s.names[i])+'</strong><span>'+safe(guess)+'</span></li>':'').join('')+'</ul>':'');
 }
 if(active)return title+'<p class="clue"><strong>'+safe(s.sketchPrompt)+'</strong><small class="sketch-help">ارسم بإصبعك. خليك في الرسم من غير حروف أو أرقام.</small></p>'+board+
   '<div class="sketch-tools" role="group" aria-label="أدوات الرسم">'+['أسود','وردي','أزرق','أخضر','برتقالي'].map((label,i)=>'<button type="button" class="ink" data-ink="'+i+'" style="--ink-chip:'+sketchColors[i]+'" aria-label="'+label+'" aria-pressed="false"></button>').join('')+
   '</div><p id="sketch-status" role="status"></p><div class="round-actions"><button type="button" data-action="sketch-undo">تراجع</button><button type="button" class="primary" data-action="sketch-publish">ابعت الرسمة</button></div>'+
   '<details class="round-tools"><summary>خيارات الجولة</summary><button type="button" data-action="sketch-pass">عدّي الجولة</button></details>';
 if(!s.art)return title+'<section class="sketch-wait" aria-label="انتظار الرسمة"><div class="sketch-wait-paper" aria-hidden="true"><span></span><span></span><span></span></div><strong>'+safe(s.names[s.artist])+' لسه في دور الرسم</strong><p id="sketch-wait-status" role="status" aria-atomic="true"></p><small>الرسمة مخفية لحد ما تتبعت. جهّز نفسك للتخمين!</small></section>';
 if(artist){
   const guesses=s.attempts.map((guess,i)=>guess?'<li><span><strong>'+safe(s.names[i])+'</strong><br>'+safe(guess)+'</span><div class="sketch-judge"><button type="button" data-sketch-winner="'+i+'" aria-pressed="'+(s.markedWinner===i)+'">'+(s.markedWinner===i?'اتحدد ✓':'صح ✓')+'</button><button type="button" data-sketch-retry="'+i+'">خليه يحاول تاني</button></div></li>':'').join('');
   return title+board+
     (guesses?'<ul class="answers sketch-attempts">'+guesses+'</ul>':'')+
     (s.markedWinner!=null?'<p>التخمين اتحدد. النتيجة هتظهر لما الباقي يجاوبوا، أو تقدر تعرضها دلوقتي.</p><button type="button" data-action="sketch-end">اعرض النتيجة دلوقتي</button>':'<button type="button" data-action="sketch-pass">اكشف العبارة من غير نقاط</button>');
 }
 if(editingSketchGuess&&(editingSketchGuess.key!==guessRoundKey(s)||editingSketchGuess.previous!==s.selected))editingSketchGuess=null;
 const editing=editingSketchGuess!==null;
 if(s.selected!==null&&!editing)return title+board+'<p class="clue">تخمينك <strong>'+safe(s.selected)+'</strong></p><button type="button" data-action="sketch-edit-guess">صحّح تخمينك</button>';
 return title+board+'<form id="sketch-guess"><label for="sketch-text">'+(editing?'عدّل تخمينك':'الرسمة دي بتقول إيه؟')+'</label><input id="sketch-text" name="guess" maxlength="90" placeholder="اكتب تخمينك" autocomplete="off" value="'+safe(editing?editingSketchGuess.previous:'')+'" required><button class="primary">'+(editing?'ابعت التصحيح':s.retryRequested?'ابعت تخمين جديد':'ابعت التخمين')+'</button>'+(editing?'<button type="button" data-action="sketch-cancel-edit">إلغاء التصحيح</button>':'')+'</form>';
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
 refreshSketchWaiting(s);
 const canvas=screen.querySelector('#sketch-board');
 if(!canvas||canvas===sketchBoard)return;
 sketchBoard=canvas;
 if(s.art){paintSketch(canvas,s.art.split('.'));return;}
 const key=guessRoundKey(s);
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
   noteSketchActivity('drawing');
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
 if(button.dataset.sketchWinner!==undefined||button.dataset.sketchRetry!==undefined){
   const winner=Number(button.dataset.sketchWinner??button.dataset.sketchRetry);
   run(button.dataset.sketchRetry===undefined?'sketch-pick':'sketch-retry',{round:state.round,winner,previous:state.attempts[winner]});
   return true;
 }
 if(button.dataset.action==='sketch-edit-guess'||button.dataset.action==='sketch-cancel-edit'){
   editingSketchGuess=button.dataset.action==='sketch-edit-guess'?{key:guessRoundKey(state),previous:state.selected}:null;
   draw();
   screen.querySelector(editingSketchGuess?'#sketch-text':'[data-action="sketch-edit-guess"]')?.focus();
   return true;
 }
 if(button.dataset.action==='sketch-undo'){
   sketchDraft.strokes.pop();
   noteSketchActivity('editing');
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
