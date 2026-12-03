const puzzles = [
 ['سطح العمارة','هات حاجة بتشيل صورة السما حتى لو مفيش فيها سحاب. الحاجة دي بتنور بالانعكاس.',['مراية','شمعة','راديو','مفتاح'],0],
 ['كافيه على النيل','الإشارة جوّه حاجة بتتحرك كتير وهي واقفة مكانها. بتقيس الوقت ومش بتطلع صوت إلا على رأس الساعة.',['مروحة','ساعة حائط','ركنة قهوة','كرسي هزّاز'],1],
 ['مكتب البريد','اختار حاجة بتسافر باسم صاحبها، وليها لسان بيتقفل من غير كلام.',['طابع','دفتر','ظرف جواب','شنطة سفر'],2],
 ['محطة الترام','العلامة عند حاجة عليها أسنان، وبتفتح طريق، ومينفعش تاكل بيها.',['مشط','شوكة','منشار','مفتاح'],3],
 ['حديقة القمر','الإشارة عند حاجة كل ما تاخد منها الأرض، حجمها يكبر.',['حفرة','شجرة','بركة','جبل'],0],
 ['معمل التسجيل','اختار حاجة بترد عليك بنفس كلامك، ولو سكتّ هي كمان تسكت. مكانها المفضل الأماكن الواسعة والفاضية.',['مكالمة','صدى الصوت','أغنية','تسجيل قديم'],1],
 ['سينما آخر الليل','الحاجة المطلوبة بتتحرك معاك لما النور موجود، ومبتقدرش تسبقها في كل اتجاه.',['ستارة','تذكرة','ظل','مصباح'],2],
 ['أوضة الخرائط','فيها بلاد من غير ناس، وطرق من غير عربيات، وممكن تلفها بإيدك.',['شباك','دليل تليفونات','ساعة','خريطة ورق'],3],
 ['المكتبة','الكود هو عدد الحروف المختلفة في كلمة «ليل». الحرف المكرر بيتحسب مرة واحدة.',['١','٢','٣','٤'],1],
 ['مركب الورق','اختار الحاجة اللي ليها عين واحدة ومبتشوفش، والخيط لازم يعدّي من خلالها.',['زرار','فانوس','إبرة','عقدة'],2],
 ['الشباك الأخير','رقم الإشارة أكبر من ٥، أصغر من ٩، وزوجي.',['٨','٩','٥','٧'],0],
 ['الرصيف الهادي','الحاجة دي بتمشي مع اتجاه الهوا وهي مربوطة في إيدك.',['مظلة','بالون مياه','كشاف','طيارة ورق'],3],
];
const matches = [
 ['لو قدامكم خروجة دلوقتي تختاروا إيه؟',['فطار على البحر','سينما بالليل','تمشية في شارع جديد','سفرة مفاجئة']],
 ['لو هتعملوا كبسولة زمن تفتحوها بعد سنة، تحطوا فيها إيه؟',['صورة مطبوعة','جواب لبعض','تذكرة من خروجة','قائمة أغاني']],
 ['لو يومكم فيلم، تحبوا يبقى من أي نوع؟',['كوميدي','مغامرة','رومانسي','غموض']],
 ['لو هتسافروا بالليل، إيه أهم حاجة في العربية؟',['أغاني بنحبها','سناكس كتير','قهوة','خريطة فيها أماكن سرية']],
 ['لو عندكم ساعة فاضية مع بعض، تفضّلوا إيه؟',['نطبخ حاجة','نلعب لعبة','نتمشى','نتفرج على مسلسل']],
 ['لو ليكم كافيه صغير مع بعض، هيبقى فين؟',['فوق سطح','جنب محطة قطر','قدام البحر','جوه مكتبة']],
];

const quizzes = [
 ['أنهي كوكب أقرب للشمس؟',['الأرض','المريخ','عطارد','الزهرة'],2,'عطارد هو أول كوكب من ناحية الشمس.'],
 ['الأخطبوط عنده كام ذراع؟',['٦','٨','١٠','١٢'],1,'الأخطبوط عنده ٨ أذرع.'],
 ['أنهي آلة موسيقية بتعزف عليها عادة بقوس؟',['الكمان','العود','البيانو','الطبلة'],0,'قوس الكمان بيحتك بالأوتار عشان يطلع الصوت.'],
 ['أنهي لون بينتج لما تخلط دهان أحمر وأصفر؟',['أخضر','بنفسجي','أزرق','برتقالي'],3,'الأحمر والأصفر في الدهانات بيعملوا برتقالي.'],
 ['في الشطرنج، أنهي قطعة بتتحرك على شكل حرف L؟',['الملك','الفيل','الحصان','القلعة'],2,'الحصان بيتحرك خطوتين في اتجاه وخطوة في اتجاه عمودي عليه.'],
 ['أنهي واحدة من دي بحر؟',['الأطلسي','المتوسط','الهادي','الهندي'],1,'المتوسط بحر. الباقي أسماء محيطات.'],
 ['أنهي واحد من دول طائر؟',['الدولفين','الخفاش','البطريق','الفقمة'],2,'البطريق طائر من غير طيران.'],
 ['أنهي آلة فيها مفاتيح بيضا وسودا؟',['العود','الطبلة','الكمان','البيانو'],3,'البيانو بيتعزف بلوحة مفاتيح.'],
 ['في نظام ٢٤ ساعة، الساعة ٢١ معناها إيه؟',['٧ مساءً','٨ مساءً','٩ مساءً','١٠ مساءً'],2,'٢١ ناقص ١٢ يساوي ٩ مساءً.'],
 ['أنهي شكل فيه أقطار أكتر؟',['المثلث','المربع','الخماسي','السداسي'],3,'السداسي فيه ٩ أقطار.'],
 ['أنهي كسر أكبر؟',['النصف','الثلث','الربع','الخُمس'],0,'لو قسمنا نفس الحاجة لعدد أجزاء أقل، الجزء الواحد يبقى أكبر.'],
 ['كام ضلع في شكلين سداسيين منفصلين؟',['١٠','١٢','١٤','١٦'],1,'كل سداسي فيه ٦ أضلاع.'],
 ['لو قدامك ٣ صناديق وفي كل صندوق ٤ أكواب، عندك كام كوب؟',['٧','١٠','١٢','١٦'],2,'٣ في ٤ يساوي ١٢.'],
 ['إيه العدد اللي لو ضربته في نفسه يطلع ٤٩؟',['٨','٧','٦','٩'],1,'٧ في ٧ يساوي ٤٩.'],
 ['كام ربع ساعة في ساعتين؟',['٤','٦','٨','١٢'],2,'كل ساعة فيها أربع أرباع.'],
 ['لو عقرب الدقايق لف لفة ونص، عدى قد إيه؟',['٤٥ دقيقة','٦٠ دقيقة','٧٥ دقيقة','٩٠ دقيقة'],3,'لفة كاملة ٦٠ دقيقة ونص لفة ٣٠ دقيقة.'],
];
const estimates = [
 ['كام دقيقة في يوم ونص؟',2160,100,'يوم كامل ونص يوم = ٣٦ ساعة، وكل ساعة ٦٠ دقيقة.'],
 ['كام ثانية في ساعتين وربع؟',8100,250,'ساعتين وربع = ١٣٥ دقيقة، وكل دقيقة ٦٠ ثانية.'],
 ['مجموع الأعداد من ١ لحد ٣٠ كام؟',465,25,'أول وآخر رقم مجموعهم ٣١. عندنا ١٥ زوج مجموع كل واحد ٣١.'],
 ['٢٥ كيس، في كل كيس ١٨ خرزة. كام خرزة؟',450,25,'٢٥ في ١٨ يساوي ٤٥٠.'],
 ['كام دقيقة في أسبوع كامل؟',10080,400,'٧ أيام × ٢٤ ساعة × ٦٠ دقيقة.'],
 ['لو كل درجة في سُلّم ارتفاعها ١٧ سم، ٤٢ درجة ارتفاعهم كام سم؟',714,40,'١٧ في ٤٢ يساوي ٧١٤.'],
 ['مجموع الأعداد الفردية من ١ لحد ١٩ كام؟',100,10,'مجموع أول عشرة أعداد فردية يساوي عشرة في عشرة.'],
 ['كام سم في ١٢ متر ونص؟',1250,70,'المتر فيه ١٠٠ سم.'],
];
const capacity = 12;
const stickers = new Set(['spark','laugh','heart','think','clap','rocket','eyes','fire']);
const duration = 86400000;
const json = (body,status=200) => Response.json(body,{status,headers:{'Cache-Control':'no-store'}});

const freshPuzzles = [
 ['مطبخ الشقة','حاجة بتشرب كتير، وكل ما تشرب لازم تعصرها قبل ما تكمل.',['إسفنجة','طبق','خلاط','مصفاة'],0],
 ['ورشة الساعات','إيه اللي بيتكسر بمجرد ما حد يتكلم؟',['الإزاز','الصمت','القفل','العقرب'],1],
 ['الشنطة الغامضة','حاجة فيها سنون فوق بعض، بتقفل الشنطة لما تحرّك اللسان بتاعها.',['المقص','الحزام','السوستة','المشبك'],2],
 ['سطح البحر','راكب وسيلة ماشية، إيه اللي قدامك كل ما تقرّب منه يبعد؟',['المرساة','الدفة','الشراع','الأفق'],3],
 ['أوضة المكتب','بتمسح أثر غيرها، وكل ما تشتغل بتصغر.',['أستيكة','مسطرة','دباسة','براية'],0],
 ['ألبوم الصور','حاجة بتوضح لك مكان شخص في العيلة، وليها فروع حتى وهي على الورق.',['صورة جماعية','شجرة العيلة','ختم العيلة','عنوان البيت'],1],
 ['عزومة متأخرة','في الأول حبات منفصلة، بعد شوية حرارة بتفرقع وتبقى سناكس.',['فول','سمسم','فشار','مكرونة'],2],
 ['الباب السري','حاجة تقدر تديها لحد من غير ما تلمسها، وبعدها دورك تحافظ عليها.',['عجلة','لوحة','إيصال','وعد'],3],
 ['أوضة المزيكا','بتخبط على رقبتها بصوابعك، وتحرّك الأوتار بالإيد التانية.',['جيتار','طبلة','ناي','أكورديون'],0],
 ['الشارع القديم','إيه اللي طوله بيزيد وبيقل حسب مكان الشمس، وهو مش جسم تقدر تمسكه؟',['عمود نور','ضل','سلك','رصيف'],1],
 ['المسرح','قبل الحكاية بيترفع، وبعد آخر مشهد بينزل وبيخبي الخشبة.',['الكشاف','الميكروفون','الستار','مكبر الصوت'],2],
 ['المخبز','حاجة وهي سخنة بتطلع ريحة، فيها قشرة بره ولب طري جوه.',['سكينة','صينية','كيس','عيش'],3],
];
const freshQuizzes = [
 ['في الدومينو، اسم القطعة اللي الناحيتين فيها نفس العدد إيه؟',['دوبل','قفل','نقلة','سترة'],0,'الدوبل فيه عدد واحد على الناحيتين.'],
 ['أنهي كوكب مشهور بالحلقات الواضحة حواليه؟',['المريخ','زحل','عطارد','الأرض'],1,'زحل معروف بحلقاته المكوّنة من جليد وصخر وغبار.'],
 ['أنهي وحدة بنقيس بيها شدة الصوت عادة؟',['متر','وات','ديسيبل','لتر'],2,'مستوى الصوت بيتقاس بالديسيبل.'],
 ['أنهي قطعة بتقدر تتحرك قطريًا لأي عدد من المربعات في الشطرنج؟',['البيدق','الحصان','القلعة','الفيل'],3,'الفيل بيتحرك قطريًا على طول المسار الفاضي.'],
 ['إيه اتجاه شروق الشمس؟',['الشرق','الغرب','الشمال','الجنوب'],0,'الشمس بتشرق من الناحية الشرقية.'],
 ['في الساعة العادية، العقرب الطويل بيقيس إيه؟',['الساعات','الدقايق','الأيام','الشهور'],1,'عقرب الدقايق بيعمل لفة كاملة كل ساعة.'],
 ['أنهي شكل ملوش أضلاع مستقيمة؟',['مربع','مثلث','دايرة','مستطيل'],2,'حدود الدايرة منحنية بالكامل.'],
 ['أنهي كلمة بتدل على عكس «تحت»؟',['ورا','جنب','قدام','فوق'],3,'فوق هي عكس تحت.'],
];
const between=(min,max)=>Math.floor(Math.random()*(max-min+1))+min;
function shuffled(list){
 const copy=[...list];
 for(let i=copy.length-1;i>0;i--){
   const j=between(0,i);
   [copy[i],copy[j]]=[copy[j],copy[i]];
 }
 return copy;
}
const ar=n=>Number(n).toLocaleString('ar-EG');
const pairs=[
 ['في الغردقة','في أسوان','في إسكندرية','في القاهرة','في سيوة','في وسط البلد','في الأقصر','في الميناء','على جزيرة','في شارع هادي','عند محطة القطر','على شط النيل'],
 ['أول الصبح','قبل الغروب','آخر الليل','يوم ممطر','يوم إجازة','في يوم شتوي','في نص الصيف','يوم الجمعة','بعد الفطار','قبل العشا'],
];
const preferences=[
 ['لو فتحتوا مكان سوا','هيبقى إيه؟',['كافيه كتب','محل ألعاب','سينما صغيرة','مخبز']],
 ['لو عندكم تذكرة لحفلة','تختاروا تسمعوا إيه؟',['عود','روك','أغاني زمان','دي جي']],
 ['لو مطلوب منكم تصوروا فيديو','هيكون عن إيه؟',['وصفة سريعة','مغامرة كوميدية','جولة في المكان','تحدي تصوير']],
 ['لو ناويين تجيبوا هدية','تختاروا إيه؟',['جواب بإيدكم','نبات صغير','ألبوم صور','حلوى']],
 ['لو عندكم كام ساعة فاضية','تعملوا إيه؟',['تجربة أكل جديد','لعبة جماعية','مزيكا وتمشية','كوباية قهوة']],
 ['لو المكان ده بقى مسرح سرّي','تدخلوا منين؟',['باب تحت السلم','ورا ستارة','باب على السطح','من صندوق قديم']],
 ['لو هنرتّب ليلة ألعاب','تختاروا تبدأوا بإيه؟',['ألغاز','تمثيل من غير كلام','تحدي سرعة','لعبة كلمات']],
 ['لو هتسمّوا فريقكم','تختاروا اسم إيه؟',['ناس آخر الليل','من غير خريطة','كوكب تاني','فريق الحظ']],
];
function makeMatch(){
 const [lead,question,options]=preferences[between(0,preferences.length-1)];
 return [lead+' '+pairs[0][between(0,pairs[0].length-1)]+' '+pairs[1][between(0,pairs[1].length-1)]+'، '+question,options];
}
function makePuzzle(){
 const variant=between(0,2);
 const a=between(11,78), b=between(3,16);
 if(variant===0){
   const answer=a+3*b;
   return ['لوحة المحطة','على اللوحة مكتوب '+[a,a+b,a+2*b].map(ar).join('، ')+'. لو الفرق ثابت، الرقم الجاي إيه؟',[answer,answer+b,answer-1,answer+1].map(ar),0];
 }
 if(variant===1){
   const answer=a*10+b%10;
   return ['كارت مقلوب','الكود فيه '+ar(a)+' عشرة و'+ar(b%10)+' آحاد. اختار الرقم اللي معناه كده.',[answer,answer+10,answer-10,answer+1].map(ar),0];
 }
 const answer=a+2*b;
 return ['رقم الأسانسير','بدأت من الدور '+ar(a)+'، وطلعت '+ar(b)+' دور مرتين. رقم الدور اللي وصلت له إيه؟',[answer,answer-b,answer+b,answer+2*b].map(ar),0];
}
function makeQuiz(){
 const a=between(5,59), b=between(2,12), kind=between(0,2);
 if(kind===0){
   const answer=a*b;
   return ['لو كل طاولة عليها '+ar(b)+' أكواب وفيه '+ar(a)+' طاولة، المجموع كام؟',[answer,answer+b,answer-b,a+b].map(ar),0,ar(a)+' × '+ar(b)+' = '+ar(answer)+'.'];
 }
 if(kind===1){
   const answer=a*60+b;
   return [ar(a)+' ساعة و'+ar(b)+' دقيقة، الإجمالي كام دقيقة؟',[answer,answer+60,answer-60,answer-b].map(ar),0,'حوّل الساعات لدقايق، وبعدين زوّد '+ar(b)+'.'];
 }
 const answer=a*b+1;
 return ['أنهي رقم ييجي بعد ناتج '+ar(a)+' × '+ar(b)+' على طول؟',[answer,answer-1,answer+1,answer+b].map(ar),0,'ناتج الضرب '+ar(answer-1)+'، وبعده '+ar(answer)+'.'];
}
function makeEstimate(){
 const a=between(11,87), b=between(12,89), kind=between(0,3);
 let prompt,answer,explanation;
 if(kind===0){
   prompt='لو شاحنة شايلة '+ar(a)+' كرتونة، وكل كرتونة فيها '+ar(b)+' علبة، كام علبة؟';
   answer=a*b;
   explanation=ar(a)+' × '+ar(b)+' = '+ar(answer)+'.';
 }else if(kind===1){
   prompt='كام ثانية في '+ar(a)+' دقيقة و'+ar(b%60)+' ثانية؟';
   answer=a*60+b%60;
   explanation='الوقت بالدقايق × ٦٠، وبعدها ضيف الثواني.';
 }else if(kind===2){
   prompt='كام متر في '+ar(a)+' كيلومتر و'+ar(b)+' متر؟';
   answer=a*1000+b;
   explanation='الكيلومتر فيه ١٬٠٠٠ متر. بعدها ضيف باقي المسافة.';
 }else{
   prompt='كام دقيقة في '+ar(a)+' ساعة و'+ar(b%60)+' دقيقة؟';
   answer=a*60+b%60;
   explanation='الساعة فيها ٦٠ دقيقة. بعدها ضيف باقي الدقايق.';
 }
 return [prompt,answer,Math.max(15,Math.round(answer*.06)),explanation];
}
const factories={puzzle:makePuzzle,match:makeMatch,quiz:makeQuiz,estimate:makeEstimate};
const freshBanks={puzzle:freshPuzzles,match:[],quiz:freshQuizzes,estimate:[]};
const legacyBanks={puzzle:puzzles,match:matches,quiz:quizzes,estimate:estimates};
const content=(kind,id)=>Array.isArray(id)?id:legacyBanks[kind][id];
function fingerprint(kind,card){
 const text=kind+':'+card[kind==='puzzle'?1:0];
 let hash=2166136261;
 for(let i=0;i<text.length;i++) hash=Math.imul(hash^text.charCodeAt(i),16777619);
 return (hash>>>0).toString(16).padStart(8,'0');
}
function permute(kind,card){
 const index=kind==='puzzle'?2:1;
 if(kind==='estimate')return card;
 const indexes=shuffled(card[index].map((_,i)=>i));
 const mixed=[...card];
 mixed[index]=indexes.map(i=>card[index][i]);
 if(kind==='puzzle'||kind==='quiz')mixed[index+1]=indexes.indexOf(card[index+1]);
 return mixed;
}
function sanitizeRecent(value){
 return Array.isArray(value)?value.slice(-240).filter(key=>typeof key==='string'&&/^[a-f0-9]{8}$/.test(key)):[];
}
function sequence(recent=[]){
 const seen=new Set(recent);
 const order=['puzzle',...shuffled(['puzzle','puzzle','match','match','match','quiz','quiz','estimate','estimate'])]
   .map(kind=>{
     const unused=shuffled(freshBanks[kind]).filter(card=>!seen.has(fingerprint(kind,card)));
     let card=unused.length&&Math.random()<.7?unused[0]:factories[kind]();
     while(seen.has(fingerprint(kind,card)))card=factories[kind]();
     seen.add(fingerprint(kind,card));
     return [kind,permute(kind,card)];
   });
 return {order,recent:[...seen].slice(-240)};
}
const hex = bytes => [...crypto.getRandomValues(new Uint8Array(bytes))].map(n=>n.toString(16).padStart(2,'0')).join('');
function cardAt(r,round){
 const entry=r.order[round];
 // Existing rooms used numeric indices in a fixed six-round sequence.
 return Array.isArray(entry)?entry:[round===1||round===4?'match':'puzzle',entry];
}
function solver(r){
 const earlier=r.order.slice(0,r.round).filter((_,index)=>cardAt(r,index)[0]==='puzzle').length;
 return (earlier+(r.turnOffset??0))%r.names.length;
}
function tally(r,kind,id){
 const group=r.answers.filter(value=>value!==null);
 const majority=Array.isArray(r.order[0])?Math.ceil(r.names.length*2/3):r.names.length;
 if(kind==='match'){
   const largest=Math.max(0,...[0,1,2,3].map(choice=>group.filter(value=>value===choice).length));
   return largest>=majority?2:0;
 }
 if(kind==='quiz'){
   const correct=group.filter(value=>value===content(kind,id)[2]).length;
   return correct>=majority?2:correct>=Math.ceil(r.names.length/2)?1:0;
 }
 const [,target,margin]=content(kind,id);
 const close=group.filter(value=>Math.abs(value-target)<=margin).length;
 return close>=majority?2:close>=Math.ceil(r.names.length/2)?1:0;
}
const view = (r,i) => {
 const {names,round,phase,score,guesses,chat,ready} = r;
 const visibleChat=chat.filter(message=>message.to==null||message.i===i||message.to===i);
 const result = {names,round,phase,score,guesses,chat:visibleChat,ready,i,total:r.order.length,capacity};
 if(i===0){
   result.recent=r.recent??[];
   if(phase==='wait') result.inviteCode=r.inviteCode;
 }
 if (phase==='wait' || phase==='end') return result;
 const [kind,id]=cardAt(r,round);
 if (kind!=='puzzle') {
   const reveal=phase==='reveal';
   const count=r.answers.filter(value=>value!==null).length;
   const shared={...result,kind,selected:r.answers[i],count,reveal:reveal?r.answers:null,earned:reveal?(r.earned??tally(r,kind,id)):null};
   if (kind==='estimate') {
     const [prompt,target,margin,explanation]=content(kind,id);
     return {...shared,prompt,margin,...(reveal?{target,explanation}:{})};
   }
   const [prompt,options,answer,explanation]=content(kind,id);
   return {...shared,prompt,options,...(reveal&&kind==='quiz'?{answer,explanation}:{})};
 }
 const [title,clue,options,answer]=content(kind,id);
 const player=solver(r);
 return {...result,kind,title,solver:player,role:player===i?'solve':'guide',
   ...(player===i||phase==='reveal'?{options}:{}),
   ...(player!==i||phase==='reveal'?{clue}:{}),
   ...(phase==='reveal'?{answer,success:guesses.includes(answer),earned:r.earned??(guesses.includes(answer)?3-guesses.length:0)}:{})};
};
function finishRound(r,points){
 r.score+=points;
 r.earned=points;
 r.phase='reveal';
}
function resetRound(r){
 r.answers=r.names.map(()=>null);
 r.ready=r.names.map(()=>false);
 r.guesses=[];
 r.earned=0;
}
function update(r,i,b) {
 if(b.action==='start' && i===0 && r.phase==='wait' && r.names.length>=2){
   r.phase='play';
   return true;
 }
 if(['say','sticker','hint'].includes(b.action) && r.names[1]) {
   const to=b.to??null;
   if(to!==null&&(!Number.isInteger(to)||to<0||to>=r.names.length||to===i)) return false;
   const chatEntry={i,to,kind:b.action,id:(r.chatId??0)+1};
   if(b.action==='say'){
     chatEntry.message=typeof b.message==='string'?b.message.trim().slice(0,180):'';
     if(!chatEntry.message) return false;
   }else if(b.action==='sticker'){
     if(!stickers.has(b.sticker)) return false;
     chatEntry.sticker=b.sticker;
   }else{
     if(r.phase!=='play'||b.round!==r.round||i===solver(r)) return false;
     const [kind,id]=cardAt(r,r.round);
     if(kind!=='puzzle') return false;
     chatEntry.message=content(kind,id)[1];
   }
   r.chatId=chatEntry.id;
   r.chat=[...r.chat,chatEntry].slice(-60);
   return true;
 }
 if(b.action==='again' && r.phase==='end'){
   r.ready[i]=true;
   if(i===0||r.ready.every(Boolean)){
     const solved=r.order.filter((_,index)=>cardAt(r,index)[0]==='puzzle').length;
     const recent=r.recent??r.order.map((_,index)=>{
       const [kind,id]=cardAt(r,index);
       return fingerprint(kind,content(kind,id));
     });
     Object.assign(r,{round:0,phase:'play',score:0,...sequence(recent),turnOffset:((r.turnOffset??0)+solved)%r.names.length});
     resetRound(r);
   }
   return true;
 }
 if(b.round!==r.round) return false;
 if((b.action==='next'||(b.action==='advance'&&i===0)) && r.phase==='reveal'){
   r.ready[i]=true;
   if(b.action==='advance'||r.ready.every(Boolean)){
     r.round++;
     r.phase=r.round===r.order.length?'end':'play';
     resetRound(r);
   }
   return true;
 }
 if(r.phase!=='play') return false;
 const [kind,id]=cardAt(r,r.round);
 if(b.action==='close'&&i===0){
   finishRound(r,kind==='puzzle'?0:tally(r,kind,id));
   return true;
 }
 const maxChoice=kind==='estimate'?100000:3;
 if(b.action!=='choose'||!Number.isInteger(b.choice)||b.choice<0||b.choice>maxChoice) return false;
 if(kind!=='puzzle'){
   if(r.answers[i]!==null) return false;
   r.answers[i]=b.choice;
   if(r.answers.every(x=>x!==null)) finishRound(r,tally(r,kind,id));
 } else {
   if(solver(r)!==i || r.guesses.includes(b.choice)) return false;
   r.guesses.push(b.choice);
   if(b.choice===content(kind,id)[3]) finishRound(r,3-r.guesses.length);
   else if(r.guesses.length===2) finishRound(r,0);
 }
 return true;
}
export default {
 async fetch(request,env) {
   const path=new URL(request.url).pathname;
   if(request.method==='GET' && Object.hasOwn(ASSETS,path)){
     const [contentType,base64]=ASSETS[path];
     return new Response(Uint8Array.from(atob(base64),char=>char.charCodeAt(0)),{
       headers:{'Content-Type':contentType,'Cache-Control':path==='/sw.js'?'no-cache':'public, max-age=3600'}
     });
   }
   if(path==='/' && request.method==='GET') return new Response(HTML,{headers:{'Content-Type':'text/html; charset=utf-8','Referrer-Policy':'no-referrer','Cache-Control':'no-store'}});
   if(path!=='/api' || request.method!=='POST') return json({error:'الصفحة مش موجودة.'},404);
   let b;
   try{
     const input=await request.text();
     if(input.length>4096) return json({error:'الرسالة طويلة.'},413);
     b=JSON.parse(input);
     if(!b || typeof b!=='object') throw new Error();
   }catch{return json({error:'الطلب غير صالح.'},400);}
   const db=env.DB;
   const now=Date.now();
   const name=typeof b.name==='string'?b.name.trim().slice(0,22):'';
   if(b.action==='create'){
     if(!name) return json({error:'اكتب اسمك الأول.'},400);
     await db.prepare('DELETE FROM rooms WHERE expires < ?').bind(now).run();
     const id=hex(8), token=hex(24);
     const r={names:[name],keys:[token],inviteCode:hex(6),phase:'wait',round:0,score:0,...sequence(sanitizeRecent(b.recent)),answers:[null],guesses:[],ready:[false],chat:[]};
     await db.prepare('INSERT INTO rooms (id,expires,data) VALUES (?,?,?)').bind(id,now+duration,JSON.stringify(r)).run();
     return json({id,token,state:view(r,0)});
   }
   if(typeof b.id!=='string'||!/^[a-f0-9]{16}$/.test(b.id)) return json({error:'رابط الدعوة مش صحيح.'},400);
   for(let attempt=0;attempt<16;attempt++){
     const row=await db.prepare('SELECT data,version FROM rooms WHERE id=? AND expires>=?').bind(b.id,now).first();
     if(!row) return json({error:'الأوضة انتهت أو الرابط غلط. افتحوا أوضة جديدة.'},404);
     const r=JSON.parse(row.data);
     // Older empty rooms reserved a second seat.
     if(r.phase==='wait' && r.names[1]===null){
       for(const field of ['names','keys','answers','ready']) r[field].pop();
     }
     if(b.action==='join'){
       if(r.phase!=='wait') return json({error:'اللعبة بدأت. افتحوا أوضة جديدة لو عايزين تلعبوا سوا.'},409);
       if(r.names.length>=capacity) return json({error:'الأوضة مليانة. الحد الأقصى ١٢ لاعب.'},409);
       if(!name) return json({error:'اكتب اسمك الأول.'},400);
       if(!r.inviteCode) return json({error:'الدعوة قديمة. اطلب من صاحب الأوضة يفتح أوضة جديدة.'},409);
       const code=typeof b.code==='string'?b.code.trim().toLowerCase():'';
       if(code!==r.inviteCode) return json({error:'رمز الدخول مش صحيح. اطلب الرمز من صاحب الأوضة.'},403);
       const token=hex(24);
       const seat=r.names.length;
       r.names.push(name);r.keys.push(token);r.answers.push(null);r.ready.push(false);
       const saved=await db.prepare('UPDATE rooms SET data=?, version=version+1 WHERE id=? AND version=?').bind(JSON.stringify(r),b.id,row.version).run();
       if(saved.meta.changes) return json({id:b.id,token,state:view(r,seat)});
       continue;
     }
     const i=typeof b.token==='string'?r.keys.indexOf(b.token):-1;
     if(i<0) return json({error:'الدخول للأوضة محتاج رابط الدعوة أو نفس المتصفح اللي دخلت منه.'},403);
     if(b.action==='state'||!update(r,i,b)) return json({state:view(r,i)});
     const saved=await db.prepare('UPDATE rooms SET data=?, version=version+1 WHERE id=? AND version=?').bind(JSON.stringify(r),b.id,row.version).run();
     if(saved.meta.changes) return json({state:view(r,i)});
   }
   return json({error:'الأوضة مشغولة لحظة. جرّب تاني.'},503);
 }
};
