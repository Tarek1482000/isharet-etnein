const patternIcons=['🍋','🚀','🐙','🌙','🎈','🧲'];
const patternNames=['ليمونة','صاروخ','أخطبوط','قمر','بالونة','مغناطيس'];
const extraModeNames={sketch:'ارسمها من غير كلام',code:'كود الفريق',memory:'لقطة ذاكرة'};
let patternDraft=[];
let patternDraftKey='';
let peekTimer,peekTimerKey='',closedPeek='';
const peekKey=s=>invite+':'+s.round+':'+s.peekUntil;
function patternIcon(index){
 return '<span role="img" aria-label="'+patternNames[index]+'">'+patternIcons[index]+'</span>';
}
function patternLine(pattern){
 return '<span class="pattern-line" dir="ltr">'+[...pattern].map(patternIcon).join(' ')+'</span>';
}
function patternPad(){
 return '<div class="pattern-slots" dir="ltr" aria-label="اختياراتك">'+Array.from({length:4},()=>'<span>·</span>').join('')+'</div>'+
   '<div class="pattern-keys" role="group" aria-label="الرموز">'+patternIcons.map((icon,i)=>'<button type="button" data-symbol="'+i+'" aria-label="'+patternNames[i]+'">'+icon+'</button>').join('')+'</div>'+
   '<div class="pattern-actions"><button type="button" data-action="pattern-undo">تراجع</button><button type="button" class="primary" data-action="pattern-submit">أكد الترتيب</button></div>';
}
function patternsMarkup(s){
 const title='<h2 class="mode-label">'+extraModeNames[s.kind]+'</h2>';
 const reveal=s.phase==='reveal';
 const code=s.kind==='code';
 if(code){
   const used=s.guesses.length;
   const history=s.guesses.map(guess=>'<li><div>'+patternLine(guess.pattern)+'<small>'+safe(s.names[guess.i])+'</small></div><span>'+digit(guess.exact)+' في مكانه · '+digit(guess.misplaced)+' في مكان تاني</span></li>').join('');
   return title+(reveal?'<p class="clue">'+(s.earned?'فكّيتوا الكود!':'الكود كان')+' '+patternLine(s.pattern)+'</p>':
     '<p class="turn-banner">'+(s.turn===s.i?'دورك تخمّن':'دور '+safe(s.names[s.turn]))+' · محاولة '+digit(used+1)+' من ٦</p>'+
     (s.turn===s.i?'<p>اختار ٤ رموز بالترتيب. كل محاولة هتقول كام رمز في مكانه وكام رمز محتاج يتنقل.</p>'+patternPad():'<p>تابعوا المحاولات وساعدوا بعض في الشات.</p>'))+
     (history?'<ul class="answers pattern-history">'+history+'</ul>':'');
 }
 if(reveal)return title+'<p class="clue">الترتيب الصح '+patternLine(s.pattern)+'</p><ul class="answers pattern-history">'+s.submissions.map((answer,i)=>'<li><strong>'+safe(s.names[i])+'</strong><span>'+(answer?patternLine(answer):'ما جاوبش')+(answer===s.pattern?' ✓':'')+'</span></li>').join('')+'</ul>';
 if(s.pattern&&s.serverTime<s.peekUntil&&closedPeek!==peekKey(s)){
   return title+'<p class="turn-banner">احفظ الرموز من الشمال لليمين</p><div id="memory-peek" class="memory-peek">'+patternLine(s.pattern)+'</div><p>الرموز بتظهر ٧ ثواني من بداية الجولة.</p>';
 }
 return title+(s.selected!==null?'<p class="clue">إجابتك اتبعت. مستنيين باقي اللاعبين.</p>':
   '<p class="turn-banner">رجّع نفس الترتيب من الشمال لليمين</p>'+patternPad());
}
function refreshPatternPad(s){
 const peek=screen.querySelector('#memory-peek');
 if(peek&&peekTimerKey!==peekKey(s)){
   clearTimeout(peekTimer);
   const key=peekKey(s);
   peekTimerKey=key;
   peekTimer=setTimeout(()=>{
     closedPeek=key;
     if(state?.kind==='memory'&&peekKey(state)===key)draw();
   },Math.max(0,s.peekUntil-s.serverTime));
 }
 const slots=screen.querySelectorAll('.pattern-slots > span');
 if(!slots.length)return;
 const key=invite+':'+s.kind+':'+s.round+':'+s.guesses.length;
 if(patternDraftKey!==key){patternDraftKey=key;patternDraft=[];}
 slots.forEach((slot,i)=>{
   const symbol=patternDraft[i];
   slot.innerHTML=symbol===undefined?'·':patternIcon(symbol);
 });
 screen.querySelectorAll('[data-symbol]').forEach(button=>{
   button.disabled=patternDraft.length===4||patternDraft.includes(Number(button.dataset.symbol));
 });
 screen.querySelector('[data-action="pattern-undo"]').disabled=!patternDraft.length;
 screen.querySelector('[data-action="pattern-submit"]').disabled=patternDraft.length!==4;
}
function handlePatternClick(button){
 if(button.dataset.symbol!==undefined){
   const symbol=Number(button.dataset.symbol);
   if(patternDraft.length<4&&!patternDraft.includes(symbol))patternDraft.push(symbol);
 }else if(button.dataset.action==='pattern-undo')patternDraft.pop();
 else if(button.dataset.action==='pattern-submit'){
   const pattern=patternDraft.join('');
   if(pattern.length===4){
     if(state.guesses.some(guess=>guess.pattern===pattern))showError('جربتوا نفس الكود قبل كده. غيّر الترتيب.');
     else run('pattern-submit',{round:state.round,pattern});
   }
 }else return false;
 refreshPatternPad(state);
 return true;
}
