const sketchSubjects=[
 'بطريق','رائد فضاء','قط لابس نضارة','واحد آلي','قطة قبطانة','تمساح','سلحفاة','ديناصور',
 'حوت صغير','شبح','مومياء','روبوت صغير','بومة','قرد','أخطبوط','ضفدع','دبدوب','حلزون'
];
const sketchActions=[
 'بيعمل بيتزا','بيصطاد القمر','بيركب عجلة','بيهدّي تنين','بيرسم نفسه','بيجري ورا أتوبيس','بيطير بطيارة ورق',
 'بيغني في فرح','بيبني بيت تلج','بيجري من نحلة','بيزرع دونات','بيشرب شاي تحت المطر','بيطبّل في مكتبة',
 'بيرقص بالمظلة','بيضرب جزمة طايرة','بيلعب كورة مع نجمة','بيرتب شنطة سفر','بيطلع فوق برج'
];
const maxSketchLength=12288;
function sketchDeck(rounds,seen=[]){
 const ids=sketchSubjects.flatMap((_,subject)=>sketchActions.map((_,action)=>subject*sketchActions.length+action));
 const fresh=ids.filter(id=>!seen.includes(id));
 const cards=shuffled(fresh).concat(shuffled(ids.filter(id=>seen.includes(id)))).slice(0,rounds);
 return {order:cards.map(id=>['sketch',id]),sketchSeen:[...new Set([...seen.filter(id=>!cards.includes(id)),...cards])].slice(-(ids.length-rounds))};
}
function sketchArtist(r){
 return roleTurns(r,'sketch')%r.names.length;
}
const sketchActivityWindow=12000;
const sketchActivityWriteInterval=4000;
// Only accept coarse activity from the current artist in the current round.
function markSketchActivity(r,i,b,now){
 if(r.phase!=='play'||r.art||b.round!==r.round||b.match!==(r.match??0)||
   cardAt(r,r.round)[0]!=='sketch'||i!==sketchArtist(r)||!['drawing','editing'].includes(b.sketchActivity))return false;
 const previous=r.sketchActivity;
 if(previous&&previous.kind===b.sketchActivity&&now-previous.at<sketchActivityWriteInterval)return false;
 r.sketchActivity={kind:b.sketchActivity,at:now};
 return true;
}
function sketchView(r,i,result){
 const artist=sketchArtist(r);
 const reveal=r.phase==='reveal';
 const [,id]=cardAt(r,r.round);
 return {...result,kind:'sketch',artist,art:r.art??null,
   ...(!reveal&&!r.art?{artistActivity:r.sketchActivity&&Date.now()-r.sketchActivity.at<sketchActivityWindow
     ?r.sketchActivity.kind:r.sketchActivity?'idle':'waiting'}:{}),
   selected:r.answers[i],retryRequested:Boolean(r.sketchRetries?.[i]&&r.answers[i]===null),count:r.answers.filter(answer=>answer!==null).length,
   ...(reveal||i===artist?{sketchPrompt:sketchSubjects[Math.floor(id/sketchActions.length)]+' '+sketchActions[id%sketchActions.length]}:{}),
   ...(reveal||i===artist?{attempts:r.answers}:{}),
   ...(i===artist&&!reveal?{markedWinner:r.sketchMarked??null}:{}),
   ...(reveal?{winner:r.sketchWinner??null,earned:r.earned}:{})};
}
function sketchWaiting(r){
 const artist=sketchArtist(r);
 if(!r.art)return [artist];
 const waiting=r.names.flatMap((_,i)=>i!==artist&&r.answers[i]===null?[i]:[]);
 return waiting.length?waiting:[artist];
}
function updateSketch(r,i,b,now){
 const artist=sketchArtist(r);
 if(b.action==='sketch-publish'&&i===artist&&!r.art&&typeof b.art==='string'&&b.art.length<=maxSketchLength){
   const strokes=b.art.split('.');
   if(strokes.length>140||!strokes.every(stroke=>/^[a-f0-9](?:[a-f0-9]{4})+$/.test(stroke)))return false;
   r.art=b.art;
   r.dueAt=now+answerWindow(r);
   r.reminded=false;
   return true;
 }
 if((b.action==='sketch-guess'||b.action==='sketch-correct')&&i!==artist&&r.art&&typeof b.guess==='string'){
   const previous=r.answers[i];
   if(b.action==='sketch-guess'?previous!==null:typeof previous!=='string'||previous!==b.previous)return false;
   const guess=b.guess.trim();
   if(!guess||guess.length>90)return false;
   if(previous!==guess&&i===r.sketchMarked)r.sketchMarked=null;
   r.answers[i]=guess;
   if(sketchWaiting(r)[0]===artist){
     if(r.sketchMarked!=null){r.sketchWinner=r.sketchMarked;finishRound(r,2);}
     else if(previous===null){r.dueAt=now+answerWindow(r);r.reminded=false;}
   }
   return true;
 }
 if((b.action==='sketch-pick'||b.action==='sketch-retry')&&i===artist&&r.art&&Number.isInteger(b.winner)&&typeof r.answers[b.winner]==='string'){
   if((b.action==='sketch-retry'||b.previous!==undefined)&&b.previous!==r.answers[b.winner])return false;
   if(b.action==='sketch-retry'){
     if(b.winner===r.sketchMarked)r.sketchMarked=null;
     r.answers[b.winner]=null;
     r.sketchRetries??=r.names.map(()=>false);
     r.sketchRetries[b.winner]=true;
     r.dueAt=now+answerWindow(r);
     r.reminded=false;
     return true;
   }
   r.sketchMarked=b.winner;
   if(sketchWaiting(r)[0]===artist){r.sketchWinner=b.winner;finishRound(r,2);}
   return true;
 }
 if(b.action==='sketch-end'&&(i===artist||i===0)){
   r.sketchWinner=r.sketchMarked??null;
   finishRound(r,r.sketchWinner===null?0:2);
   return true;
 }
 if(b.action==='sketch-pass'&&(i===artist||i===0)){
   finishRound(r,0);
   return true;
 }
 return false;
}
