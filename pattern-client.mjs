const patternIcons=['🍋','🚀','🐙','🌙','🎈','🧲'];
const patternNames=['ليمونة','صاروخ','أخطبوط','قمر','بالونة','مغناطيس'];
let patternDraft=[];
let patternDraftKey='';
let peekTimer,peekTimerKey='',closedPeek='';
const peekKey=s=>invite+':'+s.round+':'+s.peekUntil;
function patternIcon(index){
 return '<span role="img" aria-label="'+patternNames[index]+'">'+patternIcons[index]+'</span>';
}
function patternSlot(symbol,index){
 return '<small class="pattern-position" aria-label="خانة '+(index+1)+'">'+(index+1)+'</small>'+
   (symbol===undefined?'<span aria-label="فاضية">·</span>':patternIcon(symbol));
}
function patternLine(pattern,numbered=false){
 return '<span class="pattern-line" dir="ltr">'+[...pattern].map((symbol,index)=>numbered?
   '<span class="pattern-entry">'+patternSlot(symbol,index)+'</span>':patternIcon(symbol)).join(' ')+'</span>';
}
function patternPad(){
 return '<div class="pattern-slots" dir="ltr" aria-label="اختياراتك">'+Array.from({length:4},()=>'<span>·</span>').join('')+'</div>'+
   '<div class="pattern-keys" role="group" aria-label="الرموز">'+patternIcons.map((icon,i)=>'<button type="button" data-symbol="'+i+'" aria-label="'+patternNames[i]+'">'+icon+'</button>').join('')+'</div>'+
   '<div class="pattern-actions"><button type="button" data-action="pattern-undo">تراجع</button><button type="button" class="primary" data-action="pattern-submit">أكد الترتيب</button></div>';
}
function codeAttemptMarkup(s,guess,index){
 const exact=guess.exact, misplaced=guess.misplaced;
 return '<li><div><small>محاولة '+digit(index+1)+' · <bdi>'+safe(s.names[guess.i])+'</bdi></small>'+
   patternLine(guess.pattern,true)+'</div><dl class="code-feedback">'+
   [['في مكانه الصح',exact],['في مكان تاني',misplaced],['مش في الشفرة',4-exact-misplaced]].map(([label,count])=>
     '<div><dt>'+label+'</dt><dd>'+digit(count)+'</dd></div>').join('')+'</dl></li>';
}
function patternsMarkup(s){
 const title='<h2 class="mode-label">'+modeTitles[s.kind]+'</h2>';
 const reveal=s.phase==='reveal';
 const code=s.kind==='code';
 if(code){
   const used=s.guesses.length;
   const history=s.guesses.map((guess,index)=>codeAttemptMarkup(s,guess,index)).reverse().join('');
   const winner=s.earned?s.guesses.at(-1):null;
   return title+(reveal?'<p class="clue">'+(winner?'<bdi>'+safe(s.names[winner.i])+'</bdi> فكّ الشفرة في محاولة '+digit(used)+'.':'الشفرة كانت:')+' '+patternLine(s.pattern,true)+'</p>':
     '<p class="tag">محاولة '+digit(used+1)+' من ٦</p>'+
     (s.turn===s.i?patternPad():''))+
     (history?'<h3 class="code-history-title">المحاولات السابقة</h3><p class="field-hint">النتيجة بتحسب الرموز الأربعة كلها مع بعض.</p><ul class="answers pattern-history">'+history+'</ul>':'');
 }
 if(reveal)return title+'<p class="clue">الترتيب الصح '+patternLine(s.pattern)+'</p><p>'+digit(s.correct)+' من '+digit(s.names.length)+' رجّعوا الترتيب صح.</p><ul class="answers pattern-history">'+s.submissions.map((answer,i)=>'<li><strong>'+safe(s.names[i])+'</strong><span>'+(answer?patternLine(answer):'ما جاوبش')+(answer===s.pattern?' ✓':'')+'</span></li>').join('')+'</ul>';
 if(s.pattern&&s.serverTime<s.peekUntil&&closedPeek!==peekKey(s)){
   return title+'<div id="memory-peek" class="memory-peek">'+patternLine(s.pattern)+'</div><p>الرموز بتظهر ٧ ثواني من بداية الجولة.</p>';
 }
 return title+(s.selected!==null?'':patternPad()+'<button type="button" data-action="memory-pass">فاتتني اللقطة</button>');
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
 const pad=screen.querySelector('.pattern-slots');
 if(!pad)return;
 const key=invite+':'+s.match+':'+s.kind+':'+s.round+':'+s.guesses.length;
 if(patternDraftKey!==key){patternDraftKey=key;patternDraft=[];}
 const signature=key+':'+patternDraft.join('');
 if(pad.dataset.draft===signature)return;
 pad.dataset.draft=signature;
 Array.from(pad.children).forEach((slot,i)=>{
   const symbol=patternDraft[i];
   slot.innerHTML=s.kind==='code'?patternSlot(symbol,i):symbol===undefined?'·':patternIcon(symbol);
 });
 screen.querySelectorAll('[data-symbol]').forEach(button=>{
   button.disabled=patternDraft.length===4||patternDraft.includes(Number(button.dataset.symbol));
 });
 screen.querySelector('[data-action="pattern-undo"]').disabled=!patternDraft.length;
 screen.querySelector('[data-action="pattern-submit"]').disabled=patternDraft.length!==4;
}
function handlePatternClick(button){
 const selecting=button.dataset.symbol!==undefined;
 if(selecting){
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
 if(selecting&&patternDraft.length===4){
   const confirm=screen.querySelector('[data-action="pattern-submit"]');
   const bottom=document.querySelector('.mobile-nav').getBoundingClientRect().top;
   const rect=confirm.getBoundingClientRect();
   if(rect.top<0||rect.bottom>bottom-8)confirm.scrollIntoView({block:'center'});
 }
 return true;
}
