const challengeScenes=[
 'مكتبة على القمر','كافيه جوّه قطار','متحف للأصوات','حديقة بتفتح بالليل',
 'مطعم للبطاريق','مدينة بتتحرك على عجلات','مهرجان للسحاب','مدرسة للسحرة المبتدئين',
 'قرية فوق شجرة','سوق للحاجات اللي بتتكلم','سينما تحت البحر','رحلة في مركب من ورق',
 'محطة مواصلات للروبوتات','مخبز بيبيع أكل بألوان المطر','متحف للحاجات اللي بننساها',
 'مكتبة متنقلة على ضهر سلحفاة','فندق على جزيرة عايمة','ملاهي من غير كهربا',
 'فصل دراسي فوق السحاب','مطار للطائرات الورق','مصنع بيعمل فقاقيع عملاقة',
 'مقهى للقطط الفضولية','مهرجان للطائرات الورق','سباق لعربيات لعبة',
 'بيت كل أوضه فيه فصل من فصول السنة','متحف للآلات الموسيقية الغريبة',
 'جزيرة كل حاجة فيها بحجم صغير','متجر للهدايا الخيالية','حديقة مليانة نباتات بتنور',
 'مطبخ كل أدواته بتغنّي','قلعة معمولة من مخدات','ملعب للجاذبية الخفيفة'
];

const challengeFormats=[
 ['اختيار','لو معاك ساعة تزور المكان ده، تبدأ بإيه وليه؟'],
 ['اختيار','تروح المكان ده في أول اليوم ولا آخره؟ اختار وقول ميزة واحدة.'],
 ['اختيار','تفضّل تتفرّج من بعيد ولا تجرّب نشاط فيه؟ اختار وقول نشاط واحد.'],
 ['اختيار','لو لازم تختار للمكان لونين، تختار إيه وليه؟'],
 ['اختيار','تحب يبقى المكان هادي ولا مليان موسيقى؟ اوصف الصوت اللي تختاره.'],
 ['خيال','اخترع اسم قصير للمكان وجملة ترحيب للزوار.'],
 ['خيال','تخيّل لافتة على الباب. اكتب عليها قاعدة لطيفة وغريبة.'],
 ['خيال','صمّم تذكرة دخول بالكلام. شكلها إيه ومكتوب عليها إيه؟'],
 ['خيال','اختار شخصية كرتونية من خيالك ترشد الزوار، واديها اسم.'],
 ['خيال','اخترع هدية تذكارية من المكان ووصفها في جملة.'],
 ['تمثيل بالكلام','اتخيّل إنك المرشد. رحّب بأول مجموعة زوار في جملة واحدة.'],
 ['تمثيل بالكلام','قول جملة تشجّع حد يزور المكان.'],
 ['تمثيل بالكلام','تخيّل خبر حصل في المكان. قول عنوانه.'],
 ['تمثيل بالكلام','لو روبوت بيستقبلك في المكان، هيقول لك إيه؟'],
 ['سرعة بديهة','قول تلات حاجات ممكن تشوفها في المكان، حتى لو كانت خيالية.'],
 ['سرعة بديهة','اوصف المكان بتلات كلمات من غير ما تكرر كلمة من اسمه.'],
 ['سرعة بديهة','اخترع اسمين لنشاطين الزوار ممكن يعملوهم في المكان.'],
 ['حكاية قصيرة','ابدأ حكاية بتحصل في المكان وتبدأ بـ «أول ما الباب اتفتح…».'],
 ['حكاية قصيرة','اختم حكاية عن زيارة للمكان بجملة تبدأ بـ «ومن ساعتها…».'],
 ['حكاية قصيرة','حاجة ضاعت في المكان. قول في جملة إزاي رجعت لصاحبها.']
];

const challengePenalties=[
 'اخترع شعار مضحك للأوضة في خمس كلمات.',
 'قول أو اكتب عنوان فيلم خيالي عن الجولة.',
 'سمّي فريقكم على اسم أكلة وكوكب.',
 'اعمل إعلان من جملة واحدة لقلم سحري.',
 'اخترع تحية مكتوبة لسكان القمر.',
 'قول أو اكتب جملة فيها بطريق وجرس ومظلة.',
 'اخترع اسم جائزة لأطرف إجابة في الماتش.',
 'اوصف نهاية الماتش بتلات كلمات لطيفة.'
];

const challengeCardCount=challengeScenes.length*challengeFormats.length;

// Card ids below this boundary still belong to matches created before tap-to-answer.
const quickChallengeStart=challengeCardCount;
const quickScenes=[
 'خروجة على البحر','يوم في الملاهي','فسحة في الحديقة','زيارة حديقة الحيوان',
 'رحلة للأقصر','يوم في إسكندرية','فسحة على النيل','يوم في السخنة',
 'زيارة للمتحف','مشوار للقرية','يوم في نادي رياضي','زيارة معرض الكتب',
 'خروجة في وسط البلد','يوم في الساحل','رحلة لسيوة','يوم في الفيوم',
 'خروجة في رمضان','يوم في الجونة','رحلة لأسوان','يوم في دهب',
 'خروجة يوم الجمعة','رحلة للأهرامات','يوم في بورسعيد','زيارة قلعة قديمة',
 'يوم في الغردقة','فسحة في حديقة كبيرة','رحلة للواحات','يوم في دمياط',
 'خروجة في العيد','فسحة آخر الأسبوع','يوم في مدينة أول مرة تزورها','خروجة مع أصحابك'
];
const quickQuestions=[
 ['تبدأ الخروجة إمتى؟','بدري الصبح','بعد العصر'],
 ['تروح إزاي؟','بالعربية','بالمواصلات'],
 ['تاخد تشرب إيه؟','مياه','عصير'],
 ['تاخد سناك إيه؟','فاكهة','بسكوت'],
 ['تشغّل إيه في الطريق؟','أغاني','بودكاست'],
 ['تقعد جنب إيه في الطريق؟','الشباك','الممر'],
 ['تجهّز إيه من بالليل؟','الشنطة','اللبس'],
 ['تروح مع مين؟','صاحب واحد','الشلة كلها'],
 ['تاخد صور إيه؟','صور للناس','صور للمكان'],
 ['تلبس إيه؟','كوتشي','صندل'],
 ['هتعمل إيه أول ما توصل؟','ألفّ في المكان','أقعد شوية'],
 ['تحب ترتّب اليوم إزاي؟','نخطط من قبلها','نشوف لما نوصل'],
 ['تفضّل الغدا يبقى إيه؟','سندوتش خفيف','وجبة كاملة'],
 ['تاخد إيه تفتكر بيه اليوم؟','صورة','تذكار صغير'],
 ['تحب تقعد قد إيه؟','ساعتين','اليوم كله'],
 ['لو معاك نص ساعة زيادة، تعمل إيه؟','أتمشّى','أجيب آيس كريم'],
 ['تاخد إيه زيادة؟','باور بانك','نضارة شمس'],
 ['لو الجو حر، تختار إيه؟','أقعد في الضل','أشرب حاجة ساقعة'],
 ['تحب يومك يبقى هادي ولا مليان حركة؟','هادي','مليان حركة'],
 ['تختم اليوم بإيه؟','أكلة حلوة','صورة جماعية']
];
const quickChallengeCount=quickScenes.length*quickQuestions.length;

function challengeCard(id){
 if(id<quickChallengeStart){
  const [category,prompt]=challengeFormats[id%challengeFormats.length];
  return {category,prompt,scene:challengeScenes[Math.floor(id/challengeFormats.length)]};
 }
 const index=id-quickChallengeStart;
 const [prompt,...options]=quickQuestions[index%quickQuestions.length];
 return {prompt,options,scene:quickScenes[Math.floor(index/quickQuestions.length)]};
}

function challengeDeck(rounds,seen=[]){
 const played=seen.filter(id=>id>=quickChallengeStart);
 const recent=new Set(played);
 const ids=Array.from({length:quickChallengeCount},(_,id)=>quickChallengeStart+id);
 const fresh=shuffled(ids.filter(id=>!recent.has(id)));
 return {order:fresh.concat(shuffled(played.slice(0,-12))).slice(0,rounds)
  .map(id=>['challenge',id])};
}

function resetChallenge(r,id){
 let cycle=r.challengeCycle;
 if(cycle?.seats.length!==r.names.length||cycle.cursor===r.names.length){
  const seats=shuffled(r.names.map((_,seat)=>seat));
  if(seats[0]===r.challengePair?.from)seats.push(seats.shift());
  cycle=r.challengeCycle={seats,cursor:0,offset:between(1,seats.length-1)};
 }
 const {seats,offset,cursor}=cycle;
 r.challengePair={from:seats[cursor],to:seats[(cursor+offset)%seats.length]};
 cycle.cursor++;
 if(id>=quickChallengeStart){
  const seen=(r.challengeSeen??[]).filter(previous=>previous>=quickChallengeStart);
  const played=seen.length>=quickChallengeCount?seen.slice(-12):seen;
  r.challengeSeen=[...played.filter(previous=>previous!==id),id];
 }
 r.challengeChoice=null;
 r.challengeCustom=null;
 r.challengeReady=false;
 r.challengePenaltyDecision=null;
 r.challengeOutcome=null;
 r.challengePenalty=challengePenalties[between(0,challengePenalties.length-1)];
}

function challengeOptionWriter(r){
 const {from,to}=r.challengePair;
 const another=(from+1)%r.names.length;
 return r.names.length===2?from:another===to?(another+1)%r.names.length:another;
}

function challengePenaltyOptions(r){
 const start=Math.max(0,challengePenalties.indexOf(r.challengePenalty));
 return [0,1,2].map(offset=>challengePenalties[(start+offset)%challengePenalties.length]);
}

function challengeText(value,max){
 const text=typeof value==='string'?value.trim():'';
 return text.length>0&&text.length<=max?text:null;
}

function challengeView(r,result,id){
 const {from,to}=r.challengePair;
 const draft=r.challengeCustom;
 const selecting=r.challengeReady===false&&!draft;
 const card=draft?{prompt:draft.prompt,options:draft.options}:selecting?{}:challengeCard(id);
 const deciding=r.challengeOutcome==='passed'&&r.challengePenaltyDecision==null;
 return {...result,kind:'challenge',challenge:{
  from,to,...card,outcome:r.challengeOutcome,choice:r.challengeChoice??null,
  ...(selecting&&r.phase==='play'?{selecting:true}:{}),
  ...(draft?{optionWriter:challengeOptionWriter(r),preparing:!draft.options}:{}),
  ...(deciding?{penaltyWaiting:true}:{}),
  ...(deciding&&result.i===from?{penaltyOptions:challengePenaltyOptions(r)}:{}),
  ...(deciding&&result.i===to?{penaltyPending:true}:{}),
  ...(result.i===to&&r.challengePenaltyDecision?.text?{penalty:r.challengePenaltyDecision.text}:{}),
  ...(result.i===from&&r.challengePenaltyDecision?.text?{penaltySent:true}:{})
 }};
}

function updateChallengePenalty(r,i,b){
 if(r.challengeOutcome!=='passed'||r.challengePenaltyDecision!=null)return false;
 if(i!==r.challengePair.from&&!(i===0&&b.dismiss===true))return false;
 if(b.dismiss===true){
  r.challengePenaltyDecision={text:null};
  return true;
 }
 const text=Number.isInteger(b.preset)?challengePenaltyOptions(r)[b.preset]:challengeText(b.text,140);
 if(!text)return false;
 r.challengePenaltyDecision={text};
 return true;
}

function updateChallenge(r,i,b,now){
 const {from,to}=r.challengePair;
 if(b.action==='challenge-question'&&i===from&&!r.challengeCustom&&r.challengeReady!==true){
  const prompt=challengeText(b.prompt,140);
  if(!prompt)return false;
  r.challengeCustom={prompt,options:null};
  r.challengeReady=false;
  r.dueAt=null;
  return true;
 }
 if(b.action==='challenge-options'&&r.challengeCustom&&!r.challengeCustom.options&&i===challengeOptionWriter(r)){
  const first=challengeText(b.first,60),second=challengeText(b.second,60);
  if(!first||!second||first.normalize('NFKC').toLowerCase()===second.normalize('NFKC').toLowerCase())return false;
  r.challengeCustom.options=[first,second];
  r.challengeReady=true;
  r.dueAt=now+answerWindow(r);
  r.reminded=false;
  return true;
 }
 const preparing=r.challengeReady===false||Boolean(r.challengeCustom&&!r.challengeCustom.options);
 if(b.action==='challenge-use-ready'&&i===from&&preparing){
  r.challengeCustom=null;
  r.challengeReady=true;
  r.dueAt=now+answerWindow(r);
  r.reminded=false;
  return true;
 }
 if(preparing&&!(b.action==='close'&&i===0))return false;
 const quick=r.challengeCustom?Boolean(r.challengeCustom.options):r.order[r.round][1]>=quickChallengeStart;
 const choosing=b.action==='challenge-choice'&&quick&&[0,1].includes(b.choice);
 const complete=i===to&&(choosing||b.action==='challenge-done'&&!r.challengeCustom);
 const skip=(b.action==='challenge-skip'&&(i===from||i===to))||(b.action==='close'&&i===0);
 if(!complete&&!skip)return false;
 if(complete&&choosing)r.challengeChoice=b.choice;
 r.challengeOutcome=complete?'done':b.action==='challenge-skip'&&i===to?'passed':'skipped';
 finishRound(r,complete?1:0);
 return true;
}
function challengeMatchResult(r){
 const record=r.names.map(()=>({done:0,attempts:0}));
 for(const round of r.recap??[]){
  const challenge=round?.challenge;
  if(!challenge||challenge.outcome==='skipped')continue;
  const row=record[challenge.to];
  row.attempts++;
  if(challenge.outcome==='done')row.done++;
 }
 const ranked=record.map((row,seat)=>({...row,seat})).filter(row=>row.attempts)
  .sort((a,b)=>b.done*a.attempts-a.done*b.attempts);
 const lowest=ranked.at(-1);
 const isLowest=row=>row.done*lowest.attempts===lowest.done*row.attempts;
 const seats=lowest&&!isLowest(ranked[0])?ranked.filter(isLowest).map(row=>row.seat):[];
 const penalty=challengePenalties[(challengePenalties.indexOf(r.challengePenalty)+1)%challengePenalties.length];
 return {ranked,seats,penalty};
}
