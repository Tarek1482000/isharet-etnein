const wordScenes=[
 'صاحبك طلب مفاجأة لعيد ميلاده','وصلتوا جزيرة فاضية','الأسانسير وقف وإنتوا جواه','فتحتوا تلاجة بيت مهجور',
 'اتأخرتوا على فرح','لازم تسافروا حالًا','هتفتحوا كافيه غريب','لقيتوا كنز ومفيش مفتاح','فجأة بقوا بيسمعوكم في الراديو',
 'الشاحن ضاع والبطارية ١٪','قابلتوا فضائي في الشارع','هتعيشوا أسبوع من غير نت','لقيتوا قطة بتكلمكم',
 'دخلتوا مطعم مفيهوش منيو','أول يوم في مدرسة سحر','راكبين قطر رايح مكان مجهول','هتعملوا رحلة في الزمن',
 'عندكم ساعة قبل الشروق','مطلوب منكم تخبّوا هدية ضخمة','اتحطيتوا جوه لعبة فيديو','وصلتكم رسالة من المستقبل',
 'هتبدّلوا شغلكم ليوم واحد','طالعين رحلة والشنطة ضاعت','البيت كله صحي على صوت غريب','مفيش غير تذكرة واحدة'
];
const wordAngles=['أول حاجة تدور عليها إيه؟','إيه الحاجة اللي ممكن تنقذ الموقف؟','أول حاجة تتوقع تحصل إيه؟','تحتاج إيه فورًا؟'];
const roomModes=['classic','surprise','story','word','oddword','predict','challenge','bluff','sketch','truth',...patternModes,...duelModes];
const oddWordPrompts=[
 'اسم مناسب لروبوت نزل يبيع كشري.',
 'حاجة ممكن تنقذك لو الأسانسير علق في كوكب تاني.',
 'اسم حيوان لو كان مدير المدرسة.',
 'مكوّن مستحيل تحطه على بيتزا إلا في حلم.',
 'حاجة مضحكة تلاقيها في جيب بطل خارق.',
 'كلمة تخليها باسورد لقلعة معمولة من جبنة.',
 'هدية ممكن تفرّح تنين صغير.',
 'اسم محل ساندوتشات تحت البحر.',
 'حاجة ممكن تتحوّل لمركبة فضائية في كرتون.',
 'حاجة غريبة ينفع تحطها في متحف المستقبل.',
 'اسم فرقة موسيقى بتتمرّن فوق السطوح.',
 'حاجة مبتخطرش على بالك تاخدها على القمر.',
 'اسم كتكوت شايف نفسه محقق.',
 'حاجة تسمع صوتها وتفتكر إن البيت بيتكلم.',
 'حاجة تفتح بيها باب سري غير المفتاح.',
 'اسم تطبيق بيرتّب الأحلام.',
 'حاجة لو اختفت من الدنيا الناس هتلاحظها متأخر.',
 'حاجة بسيطة ممكن تصبح رياضة أولمبية.'
];
function oddWordDeck(rounds,seen=[]){
 const ids=oddWordPrompts.map((_,i)=>i);
 const picked=shuffled(ids.filter(id=>!seen.includes(id))).concat(shuffled(ids.filter(id=>seen.includes(id)))).slice(0,rounds);
 return {order:picked.map(id=>['oddword',id]),oddWordSeen:picked};
}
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
function updateWords(r,i,b,id,kind='word'){
 if(b.action==='close'&&i===0){finishRound(r,wordPoints(r,kind));return true;}
 if(b.action!=='word-send'||typeof b.word!=='string'||r.answers[i]!==null)return false;
 const word=b.word.trim().normalize('NFKC');
 if(!/^(?:\p{L}|\p{M}|\p{Nd}){1,24}$/u.test(word)||!/[\p{L}\p{Nd}]/u.test(word))return false;
 r.answers[i]=word;
 if(r.answers.every(Boolean))finishRound(r,wordPoints(r,kind));
 return true;
}
function uniqueWordSeats(answers){
 const words=answers.map(word=>word?wordKey(word):null);
 return words.map(word=>word!==null&&words.filter(other=>other===word).length===1);
}
function wordPoints(r,kind){
 if(kind==='oddword'){
  const unique=uniqueWordSeats(r.answers).filter(Boolean).length;
  return unique===r.names.length?2:unique>0?1:0;
 }
 const words=r.answers.filter(Boolean).map(wordKey);
 const largest=Math.max(0,...words.map(word=>words.filter(other=>other===word).length));
 return largest===r.names.length?2:largest>=2?1:0;
}
function wordView(r,i,result,id,kind='word'){
 const reveal=r.phase==='reveal';
 return {...result,kind,prompt:kind==='oddword'?oddWordPrompts[id]:wordPrompt(id),count:r.answers.filter(Boolean).length,selected:r.answers[i],
   ...(reveal?{earned:r.earned,words:r.answers,...(kind==='oddword'?{unique:uniqueWordSeats(r.answers)}:{})}:{})};
}
const defaultActivities=['sketch','word','code','memory','story','wild'];
const classicActivities=['puzzle','match','quiz','estimate','vote','order'];
function mixActivities(value){
 const choices=Array.isArray(value)?[...new Set(value.filter(kind=>['predict','challenge','bluff','oddword','truth'].includes(kind)||duelModes.includes(kind)||defaultActivities.includes(kind)||classicActivities.includes(kind)))]:[];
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
const truthCards=[
 ['لو معاك ٨ بلونات وطارت ٣، هيفضلوا ٥.',true,'٨ ناقص ٣ يساوي ٥.'],
 ['مستطيل عرضه ٣ وطوله ٦، مساحته ٩.',false,'المساحة ٣ في ٦، يعني ١٨.'],
 ['تلت الـ١٥ قطعة يطلع ٥ قطع.',true,'١٥ على ٣ يساوي ٥.'],
 ['من الساعة ٩ لحد ١١ ونص عدّوا ساعتين.',false,'عدّت ساعتين ونص.'],
 ['كل مربع عنده ٤ زوايا قايمة.',true,'الأربع زوايا في المربع كل واحدة ٩٠ درجة.'],
 ['لو كل واحد من الـ٤ خد قطعتين، هنحتاج ٦ قطع.',false,'أربعة في اتنين يساوي ٨.'],
 ['لو ركبت ٥ محطات، وبعد ما غيّرت الخط ركبت ٣ كمان، يبقى المجموع ٨ محطات.',true,'خمسة زائد تلاتة يساوي تمانية.'],
 ['نص ساعة وربع ساعة مع بعض ٤٥ دقيقة.',true,'٣٠ زائد ١٥ يساوي ٤٥.'],
 ['٤ صناديق في كل واحد ٤ كتب، يعني ٨ كتب.',false,'٤ في ٤ يساوي ١٦.'],
 ['لو كل التفاح في السلة أحمر، يبقى مفيش تفاحة خضرا فيها.',true,'الجملة بتقول إن كل التفاح أحمر.'],
 ['لو رقمك الترتيب التالت من بين ٧، قدامك ٣ أشخاص.',false,'قدام التالت شخصين.'],
 ['مجموع رقمين فرديين بيطلع زوجي.',true,'مثال، ٣ زائد ٥ يساوي ٨. والقاعدة دي بتشتغل مع أي رقمين فرديين.'],
 ['لو قسمنا ١٢ حبة على ٣ أشخاص بالتساوي، كل واحد ياخد ٣.',false,'كل واحد هياخد ٤ حبات.'],
 ['في سباق، لو عدّيت اللي في المركز التاني تبقى إنت التاني.',true,'إنت خدت مكانه في المركز التاني.'],
 ['لو ضاعفنا ٧ مرتين، الناتج ٢١.',false,'٧ تبقى ١٤، وبعدين ٢٨.'],
 ['لو رجعت خطوتين بعد ما مشيت ٦ لقدّام، إنت ٤ خطوات قدّام البداية.',true,'٦ ناقص ٢ يساوي ٤.']
];
function truthDeck(rounds,seen=[]){
 const ids=truthCards.map((_,i)=>i);
 const picked=shuffled(ids.filter(id=>!seen.includes(id))).concat(shuffled(ids.filter(id=>seen.includes(id)))).slice(0,rounds);
 return {truthSeen:picked,order:picked.map(id=>{
   const [prompt,isTrue,explanation]=truthCards[id];
   return ['quiz',[prompt,['صح','غلط'],isTrue?0:1,explanation]];
 })};
}
function matchDeck(mode,rounds,r,web){
 if(mode==='truth')return truthDeck(rounds,r.truthSeen);
 if(duelModes.includes(mode))return duelDeck(mode,rounds);
 if(mode==='sketch')return sketchDeck(rounds,r.sketchSeen);
 if(mode==='code'||mode==='memory')return patternDeck(mode,rounds,r[mode+'Seen']??(r.mode===mode?r.patternSeen:undefined));
 if(mode==='challenge')return challengeDeck(rounds,r.challengeSeen);
 if(mode==='predict')return predictionDeck(rounds,r.predictionSeen);
 if(mode==='bluff')return bluffDeck(rounds,r.bluffSeen);
 if(mode==='story')return storyDeck(rounds,r.storySeen);
 if(mode==='word')return wordDeck(rounds,r.wordSeen);
 if(mode==='oddword')return oddWordDeck(rounds,r.oddWordSeen);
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
