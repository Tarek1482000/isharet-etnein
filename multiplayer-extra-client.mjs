function bluffRankingMarkup(s,rows,heading){
 if(!rows?.length)return '';
 const leader=rows[0].points;
 return '<h3 class="question">'+safe(heading)+'</h3><ul class="answers">'+rows.map(row=>
   '<li'+(row.points===leader&&leader>0?' class="good"':'')+'><strong>'+(row.points===leader&&leader>0?'👑 ':'')+safe(s.names[row.player])+(row.player===s.i?' · إنت':'')+'</strong><span>'+digit(row.points)+' نقطة</span></li>'
 ).join('')+'</ul>';
}

function bluffMatchMarkup(s){
 const rounds=(s.recap??[]).filter(round=>round?.kind==='bluff'&&Array.isArray(round.bluffScores));
 if(!rounds.length)return '';
 const rows=s.names.map((_,player)=>({player,points:rounds.reduce((sum,round)=>sum+(round.bluffScores[player]??0),0)}))
   .sort((a,b)=>b.points-a.points||a.player-b.player);
 return bluffRankingMarkup(s,rows,'🎭 ترتيب اللاعبين بالنقاط الشخصية');
}

function bluffMarkup(s){
 const header='<h2 class="mode-label">🎭 كذبة ولا حقيقة؟</h2><h3 class="question">'+safe(s.prompt)+'</h3>';
 if(s.phase==='reveal'){
   const truth=s.answers[s.correct];
   const count=s.results.filter(row=>row.correct).length;
   const responses=s.answers.map((option,index)=>{
     const votes=s.results.filter(row=>row.pick===index).length;
     const attribution=option.truth?'✅ الإجابة الصح':option.authors.length?'من خيال '+option.authors.map(player=>s.names[player]).join('، '):'إجابة وهمية من اللعبة';
     return '<li'+(option.truth?' class="good"':'')+'><div><strong>'+safe(option.text)+'</strong><p>'+safe(attribution)+' · '+digit(votes)+' صوت</p></div></li>';
   }).join('');
   const results=s.results.map((row,player)=>'<li'+(row.correct?' class="good"':'')+'><div><strong>'+safe(s.names[player])+'</strong><p>اختار '+safe(row.pick===null?'ما جاوبش':s.answers[row.pick]?.text??'')+(row.correct?' ✓':'')+' · ضحك على '+digit(row.fooled)+' لاعب</p></div><span>'+digit(row.points)+' نقطة</span></li>').join('');
   const personal=s.results[s.i].points;
   return header+'<p class="tag">نقاطك الشخصية في الجولة: <strong>'+digit(personal)+'</strong></p>'+
     '<p class="clue">الحقيقة: <strong>'+safe(truth.text)+'</strong>.<br>'+safe(s.explanation)+'</p><p>الفريق جاب '+digit(s.earned)+' من ٢ · '+digit(count)+' من '+digit(s.names.length)+' عرفوا الحقيقة.</p>'+
     '<details class="answer-review" open><summary>مين اخترع أنهي إجابة؟</summary><ul class="answers prediction-results">'+responses+'</ul></details>'+
     '<details class="answer-review"><summary>اختيارات اللاعبين ونقاطهم الشخصية</summary><ul class="answers prediction-results">'+results+'</ul></details>'+
     bluffRankingMarkup(s,s.leaderboard,'🏆 الترتيب بالنقاط الشخصية حتى دلوقتي');
 }
 const counter='<p class="tag" id="response-count" aria-live="polite"></p>';
 if(s.stage==='write'){
   const intro='<p class="tag">المرحلة ١ من ٢ · اختلق إجابة</p><p class="clue">اكتب إجابة غلط بس ممكن حد يصدّقها. ما تكتبش الحقيقة!</p>';
   return header+intro+counter+(s.selected!==null?'<p>إجابتك السرّية: <strong>'+safe(s.selected)+'</strong>. استنى التصويت.</p>':
     '<form id="bluff-write-form"><label for="bluff-text">إجابتك الوهمية</label><input id="bluff-text" name="text" maxlength="72" placeholder="اختلق إجابة مقنعة…" autocomplete="off" required><button class="primary">ثبّت الكذبة 🎭</button></form>');
 }
 const intro='<p class="tag">المرحلة ٢ من ٢ · اكشف الحقيقة</p><p>اختار الإجابة اللي شايفها حقيقية. +٢ للحقيقة، و+١ لكل لاعب صدّق كذبتك.</p>';
 if(s.selected!==null)return header+intro+counter+'<p>صوّتّ لـ <strong>'+safe(s.options[s.selected])+'</strong>. استنى النتيجة.</p>';
 const choices=s.options.map((option,index)=>{
   const owned=s.ownChoices.includes(index);
   return '<label class="pick"><input type="radio" name="choice" value="'+index+'" '+(owned?'disabled':'required')+'><strong>'+safe(option)+'</strong>'+(owned?'<small>دي إجابتك، ماينفعش تصوّت لها</small>':'')+'</label>';
 }).join('');
 return header+intro+counter+'<form id="bluff-vote-form"><fieldset class="round-pick"><legend>فين الحقيقة؟</legend><div class="prediction-options">'+choices+'</div></fieldset><button class="primary">ثبّت صوتك</button></form>';
}

function bluffSubmit(form,fields){
 if(form.id==='bluff-write-form'){
   const text=String(fields.get('text')??'').trim().normalize('NFKC').replace(/[\p{Cc}\p{Cf}]/gu,' ').replace(/\s+/g,' ').trim();
   if(!text||text.length>72||!/[\p{L}\p{Nd}]/u.test(text)){showError('اكتب إجابة فيها حروف أو أرقام، لحد ٧٢ حرف.');return true;}
   run('bluff-write',{round:state.round,text});return true;
 }
 if(form.id==='bluff-vote-form'){
   const choice=fields.get('choice');
   if(choice===null)return true;
   const index=Number(choice);
   if(!Number.isInteger(index)||index<0||index>=state.options.length||state.ownChoices.includes(index)){showError('اختار إجابة غير إجابتك.');return true;}
   run('bluff-vote',{round:state.round,choice:index});return true;
 }
 return false;
}
