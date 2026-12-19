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
 ['تمثيل بالكلام','اتخيّل إنك بتعمل إعلان إذاعي للمكان. قول جملة تجيب زوار.'],
 ['تمثيل بالكلام','اتخيّل إنك بتذيع نشرة أخبار من المكان. قول عنوان خبر لطيف.'],
 ['تمثيل بالكلام','اعمل حوار من سطرين بين زائر وروبوت شغّال في المكان.'],
 ['سرعة بديهة','قول تلات حاجات ممكن تشوفها في المكان، حتى لو كانت خيالية.'],
 ['سرعة بديهة','اوصف المكان بتلات كلمات من غير ما تكرر كلمة من اسمه.'],
 ['سرعة بديهة','اخترع اسمين لنشاطين الزوار ممكن يعملوهم في المكان.'],
 ['حكاية قصيرة','ابدأ حكاية بتحصل في المكان وتبدأ بـ «أول ما الباب اتفتح…».'],
 ['حكاية قصيرة','اختم حكاية عن زيارة للمكان بجملة تبدأ بـ «ومن ساعتها…».'],
 ['حكاية قصيرة','فيه شيء صغير ضاع في المكان. احكي في جملتين إزاي رجع لصاحبه.']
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

function challengeDeck(rounds,seen=[]){
 const recent=new Set(seen);
 const ids=Array.from({length:challengeCardCount},(_,id)=>id);
 const fresh=shuffled(ids.filter(id=>!recent.has(id)));
 return {order:fresh.concat(shuffled(seen.slice(0,-12))).slice(0,rounds)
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
 if(r.challengeSeen?.length===challengeCardCount)r.challengeSeen=r.challengeSeen.slice(-12);
 r.challengeSeen=[...(r.challengeSeen??[]).filter(previous=>previous!==id),id];
 r.challengeOutcome=null;
 r.challengePenalty=challengePenalties[between(0,challengePenalties.length-1)];
}

function challengeView(r,result,id){
 const [category,prompt]=challengeFormats[id%challengeFormats.length];
 return {...result,kind:'challenge',challenge:{
  ...r.challengePair,category,scene:challengeScenes[Math.floor(id/challengeFormats.length)],prompt,outcome:r.challengeOutcome,
  ...(r.challengeOutcome==='passed'?{penalty:r.challengePenalty}:{})
 }};
}

function updateChallenge(r,i,b){
 const {from,to}=r.challengePair;
 const complete=b.action==='challenge-done'&&i===to;
 const skip=(b.action==='challenge-skip'&&(i===from||i===to))||(b.action==='close'&&i===0);
 if(!complete&&!skip)return false;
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
