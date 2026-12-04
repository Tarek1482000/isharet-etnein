const wordScenes=[
 'صاحبك طلب مفاجأة لعيد ميلاده','وصلتوا جزيرة فاضية','الأسانسير وقف وإنتوا جواه','فتحتوا تلاجة بيت مهجور',
 'اتأخرتوا على فرح','لازم تسافروا حالًا','هتفتحوا كافيه غريب','لقيتوا كنز ومفيش مفتاح','فجأة بقوا بيسمعوكم في الراديو',
 'الشاحن ضاع والبطارية ١٪','قابلتوا فضائي في الشارع','هتعيشوا أسبوع من غير نت','لقيتوا قطة بتكلمكم',
 'دخلتوا مطعم مفيهوش منيو','أول يوم في مدرسة سحر','راكبين قطر رايح مكان مجهول','هتعملوا رحلة في الزمن',
 'عندكم ساعة قبل الشروق','مطلوب منكم تخبّوا هدية ضخمة','اتحطيتوا جوه لعبة فيديو','وصلتكم رسالة من المستقبل',
 'هتبدّلوا شغلكم ليوم واحد','طالعين رحلة والشنطة ضاعت','البيت كله صحي على صوت غريب','مفيش غير تذكرة واحدة'
];
const wordAngles=['أول حاجة تدور عليها إيه؟','إيه الحاجة اللي ممكن تنقذ الموقف؟','أول حاجة تتوقع تحصل إيه؟','تحتاج إيه فورًا؟'];
const roomModes=['classic','surprise','story','word','predict','bluff','sketch',...patternModes,...duelModes];
function wordDeck(rounds,seen=[]){
 const all=wordScenes.flatMap((_,scene)=>wordAngles.map((_,angle)=>scene*wordAngles.length+angle));
 const selected=shuffled(all.filter(id=>!seen.includes(id))).concat(shuffled(all.filter(id=>seen.includes(id)))).slice(0,rounds);
 return {order:selected.map(id=>['word',id]),wordSeen:[...new Set([...seen.filter(id=>!selected.includes(id)),...selected])].slice(-88)};
}
function wordPrompt(id){
 return wordScenes[Math.floor(id/wordAngles.length)]+'. '+wordAngles[id%wordAngles.length];
}
function wordKey(value){
 return value.normalize('NFKC').toLowerCase().replace(/[\u064b-\u065f\u0670\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي');
}
function updateWords(r,i,b,id){
 if(b.action==='close'&&i===0){finishRound(r,wordPoints(r));return true;}
 if(b.action!=='word-send'||typeof b.word!=='string'||r.answers[i]!==null)return false;
 const word=b.word.trim().normalize('NFKC');
 if(!/^(?:\p{L}|\p{M}|\p{Nd}){1,24}$/u.test(word)||!/[\p{L}\p{Nd}]/u.test(word))return false;
 r.answers[i]=word;
 if(r.answers.every(Boolean))finishRound(r,wordPoints(r));
 return true;
}
function wordPoints(r){
 const words=r.answers.filter(Boolean).map(wordKey);
 const largest=Math.max(0,...words.map(word=>words.filter(other=>other===word).length));
 return largest===r.names.length?2:largest>=2?1:0;
}
function wordView(r,i,result,id){
 const reveal=r.phase==='reveal';
 return {...result,kind:'word',prompt:wordPrompt(id),count:r.answers.filter(Boolean).length,selected:r.answers[i],
   ...(reveal?{earned:r.earned,words:r.answers}:{})};
}
const defaultActivities=['sketch','word','code','memory','story','wild'];
const classicActivities=['puzzle','match','quiz','estimate','vote','order'];
function mixActivities(value){
 const choices=Array.isArray(value)?[...new Set(value.filter(kind=>kind==='predict'||kind==='bluff'||duelModes.includes(kind)||defaultActivities.includes(kind)||classicActivities.includes(kind)))]:[];
 return choices.length?choices:defaultActivities;
}
function surpriseDeck(rounds,r){
 const choices=mixActivities(r.activities);
 const plan=[];
 while(plan.length<rounds){
   const batch=shuffled(choices);
   if(batch.length>1&&plan.at(-1)===batch[0])batch.push(batch.shift());
   plan.push(...batch.slice(0,rounds-plan.length));
 }
 const eligibleClassic=classicActivities.filter(kind=>!choices.includes(kind));
 const resolved=plan.map((kind,index)=>{
   if(kind!=='wild')return kind;
   const avoid=[plan[index-1],plan[index+1]];
   const options=(eligibleClassic.length?eligibleClassic:classicActivities).filter(candidate=>!avoid.includes(candidate));
   return shuffled(options)[0];
 });
 const deck={activities:choices};
 const queues={};
 const classic=resolved.filter(kind=>classicActivities.includes(kind));
 if(classic.length){
   const batch=sequence(r.recent??[],classic.length,null,{},classic);
   deck.recent=batch.recent;
   for(const entry of batch.order)(queues[entry[0]]??=[]).push(entry);
 }
 for(const kind of new Set(resolved.filter(kind=>!classicActivities.includes(kind)))){
   const count=resolved.filter(candidate=>candidate===kind).length;
   const batch=matchDeck(kind,count,r,{});
   queues[kind]=batch.order;
   if(patternModes.includes(kind))deck[kind+'Seen']=batch.patternSeen;
   else Object.assign(deck,Object.fromEntries(Object.entries(batch).filter(([key])=>key!=='order')));
 }
 return {...deck,order:resolved.map(kind=>queues[kind].shift())};
}
function matchDeck(mode,rounds,r,web){
 if(duelModes.includes(mode))return duelDeck(mode,rounds);
 if(mode==='sketch')return sketchDeck(rounds,r.sketchSeen);
 if(mode==='code'||mode==='memory')return patternDeck(mode,rounds,r[mode+'Seen']??(r.mode===mode?r.patternSeen:undefined));
 if(mode==='predict')return predictionDeck(rounds,r.predictionSeen);
 if(mode==='bluff')return bluffDeck(rounds,r.bluffSeen);
 if(mode==='story')return storyDeck(rounds,r.storySeen);
 if(mode==='word')return wordDeck(rounds,r.wordSeen);
 if(mode==='classic')return sequence(r.recent??[],rounds,r.topics,web);
 return surpriseDeck(rounds,r);
}
function roleTurns(r,kind){
 const offset=r.roleOffsets?.[kind]??r.turnOffset??0;
 const turns=r.order.slice(0,r.round).filter((_,index)=>cardAt(r,index)[0]===kind).length;
 return offset+turns;
}
function nextRoleOffsets(r){
 return Object.fromEntries(['puzzle','sketch','code','story'].map(kind=>[kind,roleTurns(r,kind)%r.names.length]));
}
