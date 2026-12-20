const sketchColors=['#201836','#d23669','#236da7','#1c7b56','#d0770e'];
const sketchTools={pen:'قلم',line:'خط',rectangle:'مستطيل',ellipse:'دايرة',eraser:'ممحاة',move:'حرّك',stretch:'مطّ'};
const sketchSizes=[7,3,14];
let sketchDraft={key:null,strokes:[],ink:0,tool:'pen',size:0,history:[],selected:-1,enhanced:false};
let sketchView={key:null,zoom:1,left:0,top:0};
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
 const board=(active||s.art)?'<div class="sketch-viewport"><canvas id="sketch-board" width="640" height="480" class="sketch-board'+(active?' sketch-edit':'')+'" aria-label="'+(active?'لوحة الرسم':'رسمة الجولة')+'"></canvas></div>'+
   '<div class="sketch-view-tools" role="group" aria-label="عرض الرسمة"><button type="button" data-sketch-zoom="1">تكبير</button><button type="button" data-sketch-zoom="-1">تصغير</button><button type="button" data-sketch-zoom="0" aria-label="إرجاع الزوم إلى الحجم الأصلي">١٠٠٪</button>'+
   (active?'<button type="button" data-sketch-tool="pan" aria-pressed="false" hidden>حرّك اللوحة</button><button type="button" data-action="sketch-enhance" aria-pressed="false">تحسين بالذكاء الاصطناعي · جديد</button>':'')+'</div>'+
   (active?'<p id="sketch-preview-status" role="status"></p>':''):'';
 const title='<h2 class="mode-label">ارسم وخمّن</h2>';
 if(reveal){
   const result=s.winner===null?'محدش وصل للعبارة.':safe(s.names[s.winner])+' عرفها وكسبتوا نقطتين.';
   return title+'<p>'+result+'</p><div class="clue"><small>المطلوب من الرسّام</small><strong class="sketch-answer">'+safe(s.sketchPrompt)+'</strong></div>'+board+
     (s.attempts.some(Boolean)?'<ul class="answers">'+s.attempts.map((guess,i)=>guess?'<li><strong>'+safe(s.names[i])+'</strong><span>'+safe(guess)+'</span></li>':'').join('')+'</ul>':'');
 }
 if(active)return '<p class="bluff-name">ارسم وخمّن</p><h2 class="question sketch-prompt">'+safe(s.sketchPrompt)+'</h2><p class="sketch-help">ارسم من غير حروف أو أرقام.</p>'+board+
   '<div class="sketch-shapes" role="group" aria-label="أدوات الرسم">'+Object.entries(sketchTools).map(([value,label])=>
     '<button type="button" data-sketch-tool="'+value+'" aria-pressed="false">'+label+'</button>').join('')+
     '<label>السُمك <select id="sketch-size" aria-label="سُمك القلم"><option value="1">رفيع</option><option value="0">وسط</option><option value="2">تخين</option></select></label></div>'+
   '<div class="sketch-tools" role="group" aria-label="ألوان الرسم">'+['أسود','وردي','أزرق','أخضر','برتقالي'].map((label,i)=>'<button type="button" class="ink" data-ink="'+i+'" style="--ink-chip:'+sketchColors[i]+'" aria-label="'+label+'" aria-pressed="false"></button>').join('')+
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
function sketchGeometry(stroke){
 const points=[];
 for(let i=1;i<stroke.length;i+=4)points.push([parseInt(stroke.slice(i,i+2),16),parseInt(stroke.slice(i+2,i+4),16)]);
 const xs=points.map(point=>point[0]),ys=points.map(point=>point[1]);
 return {points,left:Math.min(...xs),top:Math.min(...ys),right:Math.max(...xs),bottom:Math.max(...ys)};
}
function sketchHit(point,geometry,outline=false){
 const [x,y]=point;
 if(x<geometry.left-7||x>geometry.right+7||y<geometry.top-7||y>geometry.bottom+7)return false;
 if(!outline)return true;
 return geometry.points.some(([ax,ay],index)=>{
   const [bx,by]=geometry.points[index+1]??[ax,ay];
   const dx=bx-ax,dy=by-ay,length=dx*dx+dy*dy;
   const along=length?Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/length)):0;
   return Math.hypot(x-ax-along*dx,y-ay-along*dy)<=7;
 });
}
function paintSketch(canvas,strokes,preview,selected=-1){
 const ctx=canvas.getContext('2d');
 ctx.clearRect(0,0,canvas.width,canvas.height);
 ctx.lineCap=ctx.lineJoin='round';
 for(const stroke of preview?[...strokes,preview]:strokes){
   const code=parseInt(stroke[0],16);
   ctx.globalCompositeOperation=code===15?'destination-out':'source-over';
   ctx.strokeStyle=sketchColors[code%5];
   ctx.lineWidth=code===15?22:sketchSizes[Math.floor(code/5)];
   ctx.beginPath();
   for(let pos=1;pos<stroke.length;pos+=4){
     const x=parseInt(stroke.slice(pos,pos+2),16)*canvas.width/255;
     const y=parseInt(stroke.slice(pos+2,pos+4),16)*canvas.height/255;
     if(pos===1){ctx.moveTo(x,y);ctx.lineTo(x+.01,y);}
     else ctx.lineTo(x,y);
   }
   ctx.stroke();
 }
 ctx.globalCompositeOperation='source-over';
 if(selected>=0&&strokes[selected]){
   const {left,top,right,bottom}=sketchGeometry(strokes[selected]);
   const x=left*canvas.width/255,y=top*canvas.height/255;
   const w=(right-left)*canvas.width/255,h=(bottom-top)*canvas.height/255;
   ctx.save();
   ctx.strokeStyle='#007c73';
   ctx.lineWidth=2;
   ctx.setLineDash([6,4]);
   ctx.strokeRect(x-4,y-4,w+8,h+8);
   ctx.fillStyle='#007c73';
   ctx.fillRect(x+w-4,y+h-4,8,8);
   ctx.restore();
 }
}
function classifySketchContour(points,left,top,width,height){
 let ellipseError=0,rectangleError=0;
 for(const [px,py] of points){
   const a=Math.abs(2*(px-left)/width-1),b=Math.abs(2*(py-top)/height-1);
   ellipseError+=Math.abs(Math.hypot(a,b)-1);
   rectangleError+=1-Math.max(a,b);
 }
 const ellipse=10*ellipseError/points.length,rectangle=10*rectangleError/points.length;
 // Multinomial logistic regression trained on synthetic noisy ellipses, rectangles and irregular contours.
 const weights=[[2.155,-5.072,1.276],[.844,3.145,-4.188],[-2.999,1.926,2.912]];
 const scores=weights.map(([bias,e,r])=>Math.exp(bias+e*ellipse+r*rectangle));
 const total=scores.reduce((sum,score)=>sum+score,0);
 if(scores[0]/total>=.8)return 'ellipse';
 if(scores[1]/total>=.8)return 'rectangle';
 return null;
}
function paintSketchEnhancement(canvas,strokes){
 const ctx=canvas.getContext('2d');
 ctx.clearRect(0,0,canvas.width,canvas.height);
 ctx.lineCap=ctx.lineJoin='round';
 for(const stroke of strokes){
   const code=parseInt(stroke[0],16);
   const {points,left,top,right,bottom}=sketchGeometry(stroke);
   const width=right-left,height=bottom-top;
   const color=sketchColors[code%5];
   const x=value=>value*canvas.width/255;
   const y=value=>value*canvas.height/255;
   ctx.globalCompositeOperation=code===15?'destination-out':'source-over';
   ctx.strokeStyle=color;
   ctx.lineWidth=code===15?22:sketchSizes[Math.floor(code/5)];
   ctx.beginPath();
   const first=points[0],last=points.at(-1);
   const closed=code!==15&&points.length>=5&&width>=8&&height>=8&&Math.hypot(first[0]-last[0],first[1]-last[1])<=Math.min(width,height)*.26;
   const shape=closed?classifySketchContour(points,left,top,width,height):null;
   if(shape==='ellipse')ctx.ellipse(x(left+width/2),y(top+height/2),x(width/2),y(height/2),0,0,Math.PI*2);
   else if(shape==='rectangle')ctx.rect(x(left),y(top),x(width),y(height));
   else{
     ctx.moveTo(x(first[0]),y(first[1]));
     for(let i=1;i<points.length-1;i++){
       const [px,py]=points[i], [nx,ny]=points[i+1];
       ctx.quadraticCurveTo(x(px),y(py),x((px+nx)/2),y((py+ny)/2));
     }
     ctx.lineTo(x(last[0])+.01,y(last[1]));
   }
   if(shape){
     const shade=ctx.createLinearGradient(x(left),y(top),x(right),y(bottom));
     shade.addColorStop(0,color+'12');shade.addColorStop(.65,color+'32');shade.addColorStop(1,color+'66');
     ctx.fillStyle=shade;
     ctx.fill();
   }
   ctx.stroke();
 }
 ctx.globalCompositeOperation='source-over';
}
function applySketchView(canvas){
 const viewport=canvas.parentElement;
 canvas.style.width=(sketchView.zoom*100)+'%';
 viewport.style.aspectRatio='4 / 3';
 viewport.scrollLeft=sketchView.left;
 viewport.scrollTop=sketchView.top;
 viewport.toggleAttribute('data-sketch-pan',canvas.classList.contains('sketch-edit')&&sketchDraft.tool==='pan');
 const zoom=screen.querySelector('[data-sketch-zoom="0"]');
 zoom.textContent=digit(sketchView.zoom*100)+'٪';
 screen.querySelector('[data-sketch-zoom="1"]').disabled=sketchView.zoom>=3;
 screen.querySelector('[data-sketch-zoom="-1"]').disabled=sketchView.zoom===1;
 const pan=screen.querySelector('[data-sketch-tool="pan"]');
 if(pan)pan.hidden=sketchView.zoom===1;
}
function refreshSketchTools(){
 const strokes=sketchDraft.strokes;
 screen.querySelectorAll('[data-ink]').forEach(button=>button.setAttribute('aria-pressed',String(Number(button.dataset.ink)===sketchDraft.ink)));
 screen.querySelectorAll('[data-sketch-tool]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.sketchTool===sketchDraft.tool)));
 const size=screen.querySelector('#sketch-size');
 if(size)size.value=String(sketchDraft.size);
 const undo=screen.querySelector('[data-action="sketch-undo"]');
 const publish=screen.querySelector('[data-action="sketch-publish"]');
 if(undo)undo.disabled=!sketchDraft.history.length;
 if(publish)publish.disabled=!strokes.length;
 const enhance=screen.querySelector('[data-action="sketch-enhance"]');
 if(enhance){
   enhance.disabled=!strokes.some(stroke=>stroke[0]!=='f');
   enhance.setAttribute('aria-pressed',String(sketchDraft.enhanced));
   const previewStatus=screen.querySelector('#sketch-preview-status');
   const message=sketchDraft.enhanced?'معاينة ليك بس. دوس على التحسين تاني عشان ترجع للأصل وتكمّل الرسم.':'';
   if(previewStatus.textContent!==message)previewStatus.textContent=message;
 }
}
function bindSketch(s){
 refreshSketchWaiting(s);
 const canvas=screen.querySelector('#sketch-board');
 if(!canvas||canvas===sketchBoard)return;
 sketchBoard=canvas;
 const key=guessRoundKey(s);
 if(sketchView.key!==key)sketchView={key,zoom:1,left:0,top:0};
 const viewport=canvas.parentElement;
 viewport.onscroll=()=>{sketchView.left=viewport.scrollLeft;sketchView.top=viewport.scrollTop;};
 if(sketchDraft.key!==key){sketchDraft={key,strokes:[],ink:0,tool:'pen',size:0,history:[],selected:-1,enhanced:false};}
 applySketchView(canvas);
 if(s.art){paintSketch(canvas,s.art.split('.'));return;}
 const strokes=sketchDraft.strokes;
 let drag=null,frame=0;
 const sizeControl=screen.querySelector('#sketch-size');
 if(sizeControl)sizeControl.onchange=()=>{sketchDraft.size=Number(sizeControl.value);};
 const pointOf=event=>{
   const rect=canvas.getBoundingClientRect();
   const quantize=value=>Math.round(Math.max(0,Math.min(1,value))*255);
   return [quantize((event.clientX-rect.left)/rect.width),quantize((event.clientY-rect.top)/rect.height)];
 };
 const encode=point=>point.map(value=>value.toString(16).padStart(2,'0')).join('');
 const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
 const transform=()=>{
   const {geometry:{points,left,top,right,bottom},from,to,tool,code}=drag;
   const dx=to[0]-from[0],dy=to[1]-from[1];
   if(tool==='move'){
     const shiftX=clamp(dx,-left,255-right),shiftY=clamp(dy,-top,255-bottom);
     return code+points.map(([x,y])=>encode([x+shiftX,y+shiftY])).join('');
   }
   const width=right-left,height=bottom-top;
   const scaleX=width?clamp(width+dx,Math.min(2,width),255-left)/width:1;
   const scaleY=height?clamp(height+dy,Math.min(2,height),255-top)/height:1;
   return code+points.map(([x,y])=>encode([Math.round(left+(x-left)*scaleX),Math.round(top+(y-top)*scaleY)])).join('');
 };
 const preview=()=>{
   if(!drag)return null;
   if(drag.tool==='pen'||drag.tool==='eraser')return drag.stroke;
   const {tool,from:[x,y],to:[endX,endY]}=drag;
   let points=[[x,y],[endX,endY]];
   if(tool==='rectangle')points=[[x,y],[endX,y],[endX,endY],[x,endY],[x,y]];
   if(tool==='ellipse'){
     const rx=(endX-x)/2,ry=(endY-y)/2;
     points=Array.from({length:33},(_,i)=>{
       const angle=i*Math.PI/16;
       return [Math.round(x+rx+rx*Math.cos(angle)),Math.round(y+ry+ry*Math.sin(angle))];
     });
   }
   return drag.code+points.map(encode).join('');
 };
 const repaint=()=>{
   if(frame)return;
   frame=requestAnimationFrame(()=>{
     frame=0;
     if(!canvas.isConnected)return;
     if(drag?.geometry){
       const draft=[...strokes];
       draft[drag.index]=transform();
       paintSketch(canvas,draft,null,drag.index);
     }else paintSketch(canvas,strokes,preview(),sketchDraft.selected);
   });
 };
 const move=event=>{
   if(drag?.id!==event.pointerId)return;
   if(drag.tool==='pan'){
     viewport.scrollLeft=drag.left+drag.x-event.clientX;
     viewport.scrollTop=drag.top+drag.y-event.clientY;
     return;
   }
   const point=pointOf(event);
   const coded=encode(point);
   if(encode(drag.to)===coded)return;
   drag.to=point;
   if((drag.tool==='pen'||drag.tool==='eraser')&&strokes.join('.').length+drag.stroke.length+5<=12288)drag.stroke+=coded;
   noteSketchActivity(drag.geometry?'editing':'drawing');
   repaint();
 };
 canvas.onpointerdown=event=>{
   if(drag||event.button!==0)return;
   const {tool,ink,size}=sketchDraft;
   if(tool==='pan'){
     try{canvas.setPointerCapture(event.pointerId);}catch{}
     drag={id:event.pointerId,tool,left:viewport.scrollLeft,top:viewport.scrollTop,x:event.clientX,y:event.clientY};
     return;
   }
   if(sketchDraft.enhanced)return;
   const from=pointOf(event);
   if(tool==='move'||tool==='stretch'){
     const selected=sketchDraft.selected;
     const find=outline=>strokes.findLastIndex(stroke=>stroke[0]!=='f'&&sketchHit(from,sketchGeometry(stroke),outline));
     let index=tool==='stretch'&&strokes[selected]&&sketchHit(from,sketchGeometry(strokes[selected]))?selected:find(true);
     if(index<0)index=find(false);
     sketchDraft.selected=index;
     repaint();
     if(index<0)return;
     const stroke=strokes[index];
     try{canvas.setPointerCapture(event.pointerId);}catch{}
     drag={id:event.pointerId,from,to:from,tool,index,code:stroke[0],geometry:sketchGeometry(stroke)};
     return;
   }
   if(strokes.length>=140||strokes.join('.').length+6>12288)return;
   sketchDraft.selected=-1;
   try{canvas.setPointerCapture(event.pointerId);}catch{}
   const code=(tool==='eraser'?15:ink+size*5).toString(16);
   drag={id:event.pointerId,from,to:from,tool,code,stroke:code+encode(from)};
   noteSketchActivity('drawing');
   repaint();
 };
 canvas.onpointermove=move;
 canvas.onpointerup=event=>{
   if(drag?.id!==event.pointerId)return;
   move(event);
   if(drag.tool==='pan'){drag=null;return;}
   if(drag.geometry){
     const stroke=transform(),previous=strokes[drag.index];
     if(stroke!==previous){
       sketchDraft.history.push({index:drag.index,previous});
       strokes[drag.index]=stroke;
     }
   }else{
     const stroke=preview();
     if(strokes.join('.').length+stroke.length+1<=12288){
       sketchDraft.history.push({index:strokes.length});
       strokes.push(stroke);
     }else screen.querySelector('#sketch-status').textContent='الرسمة جاهزة للإرسال. لو عايز تغيّر حاجة اضغط تراجع.';
   }
   drag=null;
   refreshSketchTools();
   repaint();
 };
 canvas.onpointercancel=canvas.onlostpointercapture=event=>{
   if(drag?.id!==event.pointerId)return;
   const panning=drag.tool==='pan';
   drag=null;
   if(!panning)repaint();
 };
 canvas.toggleAttribute('data-sketch-preview',sketchDraft.enhanced);
 if(sketchDraft.enhanced)paintSketchEnhancement(canvas,strokes);
 else paintSketch(canvas,strokes,null,sketchDraft.selected);
 refreshSketchTools();
}
function handleSketchClick(button){
 if(button.dataset.sketchZoom!==undefined){
   const viewport=sketchBoard.parentElement;
   const step=Number(button.dataset.sketchZoom),previous=sketchView.zoom;
   const zoom=step?Math.min(3,Math.max(1,previous+step*.5)):1;
   const ratio=zoom/previous;
   sketchView.zoom=zoom;
   sketchView.left=(viewport.scrollLeft+viewport.clientWidth/2)*ratio-viewport.clientWidth/2;
   sketchView.top=(viewport.scrollTop+viewport.clientHeight/2)*ratio-viewport.clientHeight/2;
   if(zoom===1&&sketchDraft.tool==='pan'){sketchDraft.tool='pen';button.focus();}
   applySketchView(sketchBoard);
   refreshSketchTools();
   return true;
 }
 if(button.dataset.action==='sketch-enhance'){
   sketchDraft.enhanced=!sketchDraft.enhanced;
   if(sketchDraft.enhanced)paintSketchEnhancement(sketchBoard,sketchDraft.strokes);
   else paintSketch(sketchBoard,sketchDraft.strokes,null,sketchDraft.selected);
   sketchBoard.toggleAttribute('data-sketch-preview',sketchDraft.enhanced);
   refreshSketchTools();
   return true;
 }
 if(button.dataset.sketchTool){
   sketchDraft.tool=button.dataset.sketchTool;
   sketchBoard.parentElement.toggleAttribute('data-sketch-pan',sketchDraft.tool==='pan');
   if(sketchDraft.tool==='pan'){refreshSketchTools();return true;}
   sketchDraft.enhanced=false;
   sketchBoard.removeAttribute('data-sketch-preview');
   const moving=sketchDraft.tool==='move',stretching=sketchDraft.tool==='stretch';
   if(!moving&&!stretching)sketchDraft.selected=-1;
   paintSketch(sketchBoard,sketchDraft.strokes,null,sketchDraft.selected);
   screen.querySelector('#sketch-status').textContent=moving?'امسك أي شكل واسحبه.':stretching?'امسك شكل واسحب عشان تغيّر عرضه وطوله.':'';
   refreshSketchTools();
   return true;
 }
 if(button.dataset.ink!==undefined){
   sketchDraft.ink=Number(button.dataset.ink);
   if(sketchDraft.tool==='eraser')sketchDraft.tool='pen';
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
   const action=sketchDraft.history.pop();
   if(!action)return true;
   sketchDraft.enhanced=false;
   sketchBoard.removeAttribute('data-sketch-preview');
   if(action.previous)sketchDraft.strokes[action.index]=action.previous;
   else sketchDraft.strokes.splice(action.index,1);
   sketchDraft.selected=-1;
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
