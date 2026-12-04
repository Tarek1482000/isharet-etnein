const wordScenes=[
 'صاحبك طلب مفاجأة لعيد ميلاده','وصلتوا جزيرة فاضية','الأسانسير وقف وإنتوا جواه','فتحتوا تلاجة بيت مهجور',
 'اتأخرتوا على فرح','لازم تسافروا حالًا','هتفتحوا كافيه غريب','لقيتوا كنز ومفيش مفتاح','فجأة بقوا بيسمعوكم في الراديو',
 'الشاحن ضاع والبطارية ١٪','قابلتوا فضائي في الشارع','هتعيشوا أسبوع من غير نت','لقيتوا قطة بتكلمكم',
 'دخلتوا مطعم مفيهوش منيو','أول يوم في مدرسة سحر','راكبين قطر رايح مكان مجهول','هتعملوا رحلة في الزمن',
 'عندكم ساعة قبل الشروق','مطلوب منكم تخبّوا هدية ضخمة','اتحطيتوا جوه لعبة فيديو','وصلتكم رسالة من المستقبل',
 'هتبدّلوا شغلكم ليوم واحد','طالعين رحلة والشنطة ضاعت','البيت كله صحي على صوت غريب','مفيش غير تذكرة واحدة'
];
const wordAngles=['أول حاجة تدور عليها إيه؟','إيه الحاجة اللي ممكن تنقذ الموقف؟','أول حاجة تتوقع تحصل إيه؟','تحتاج إيه فورًا؟'];
const roomModes=['classic','surprise','story','word','sketch',...patternModes];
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
function matchDeck(mode,rounds,r,web){
 if(mode==='sketch')return sketchDeck(rounds,r.sketchSeen);
 if(mode==='code'||mode==='memory')return patternDeck(mode,rounds,r[mode+'Seen']??(r.mode===mode?r.patternSeen:undefined));
 if(mode==='story')return storyDeck(rounds,r.storySeen);
 if(mode==='word')return wordDeck(rounds,r.wordSeen);
 if(mode==='classic')return sequence(r.recent??[],rounds,r.topics,web);
 const count=rounds===6?1:2;
 const sketch=sketchDeck(count,r.sketchSeen);
 const words=wordDeck(count,r.wordSeen);
 const stories=storyDeck(count,r.storySeen);
 const code=patternDeck('code',count,r.codeSeen??(r.mode==='code'?r.patternSeen:undefined));
 const memory=patternDeck('memory',count,r.memorySeen??(r.mode==='memory'?r.patternSeen:undefined));
 const kinds=shuffled(['puzzle','match','quiz','estimate','vote','order']).slice(0,count);
 const classic=sequence(r.recent??[],6,null,{},kinds);
 const order=[];
 for(let block=0;block<count;block++){
   const activities=shuffled([sketch.order[block],words.order[block],code.order[block],memory.order[block],stories.order[block],classic.order[block]]);
   if(order.at(-1)?.[0]===activities[0][0])activities.push(activities.shift());
   order.push(...activities);
 }
 return {order,recent:classic.recent,sketchSeen:sketch.sketchSeen,wordSeen:words.wordSeen,storySeen:stories.storySeen,codeSeen:code.patternSeen,memorySeen:memory.patternSeen};
}
function roleTurns(r,kind){
 const offset=r.roleOffsets?.[kind]??r.turnOffset??0;
 const turns=r.order.slice(0,r.round).filter((_,index)=>cardAt(r,index)[0]===kind).length;
 return offset+turns;
}
function nextRoleOffsets(r){
 return Object.fromEntries(['puzzle','sketch','code','story'].map(kind=>[kind,roleTurns(r,kind)%r.names.length]));
}
