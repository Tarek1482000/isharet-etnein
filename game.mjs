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
const roomHeartbeatInterval=30000;
const roomOnlineWindow=75000;
function markRoomSeen(room,seat,now){
 const seen=room.lastSeen?.[seat];
 if(Number.isFinite(seen)&&now-seen<roomHeartbeatInterval)return false;
 room.lastSeen??=[];
 room.lastSeen[seat]=now;
 return true;
}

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

const voteTraits=[
 'هيضحّك باقي الأوضة في عز الجد','هيعرف طريق الرجوع من غير خريطة','هيتفكّر يجيب سناكس للكل',
 'هيفوز بتحدّي تمثيل من غير كلام','هيألف آخر القصة بسرعة','هيكسب جولة لو الاختيارات كلها شكل بعض',
 'هيختار أغرب حاجة في المنيو','هيلاحظ تفصيلة الكل عداها','هيقترح خروجة في آخر لحظة',
 'هيفتكر اسم الأغنية من أول نغمة','هيعرف يشرح لغز بكلمتين','هيخترع كلمة سر مضحكة'
];
const voteSettings=['في رحلة مفاجئة','لو الفريق ضاع','في يوم إجازة','لو في حملة تصوير','في سهرة عائلية','لو في مسابقة','في خروجة بعيدة','لو معاكم ساعة واحدة','في تحدّي جماعي'];
function makeVote(){
 const scene=voteSettings[between(0,voteSettings.length-1)];
 const trait=voteTraits[between(0,voteTraits.length-1)];
 return [scene+'، مين فينا '+trait+'؟'];
}
const orderCards=[
 ['رتّب مراحل يوم عادي من الأسبق للأحدث.',['الفجر','الظهر','العصر','المغرب'],'الترتيب بيبدأ من الفجر وينتهي بالمغرب.'],
 ['رتّب الأوقات حسب مدتها من الأقصر للأطول.',['ثانية','دقيقة','ساعة','يوم'],'الثانية جزء من الدقيقة، والدقيقة جزء من الساعة.'],
 ['رتّب الأماكن من الأصغر للأكبر.',['أوضة','بيت','شارع','مدينة'],'الأوضة جوّه البيت، والبيت في شارع، والشارع في مدينة.'],
 ['رتّب التواريخ من الأقدم للأحدث.',['٢ يناير','٢٥ يناير','٢ فبراير','١ مارس'],'بنقارن الشهر الأول، وبعده رقم اليوم.'],
 ['رتّب الشهور حسب التقويم من الأول لآخر السنة.',['فبراير','مايو','أغسطس','نوفمبر'],'فبراير الشهر التاني، ونوفمبر الشهر الحداشر.'],
 ['رتّب الحروف دي أبجديًا.',['أ','ب','ت','ث'],'الترتيب الأبجدي هنا أ، ب، ت، ث.'],
 ['رتّب خطوات صورة بالموبايل.',['افتح الكاميرا','وجّه الكاميرا للمشهد','اضغط زر التصوير','افتح الصورة اللي اتصورت'],'لازم الصورة تتلقط قبل ما تتفرج عليها.'],
 ['رتّب المراحل من الأصغر سنًا للأكبر.',['طفولة','مراهقة','شباب','شيخوخة'],'المراحل دي بتمشي من بداية العمر لآخره.'],
];
function makeOrdering(){
 const a=between(11,84), gap=between(3,8);
 const cards=[a,a+gap,a+gap*2,a+gap*3];
 const asc=Math.random()<.5;
 return [(asc?'رتّب من الأقل للأكتر. ':'رتّب من الأكتر للأقل. ')+
   'الأرقام اللي على الكروت '+ar(a)+' و'+ar(a+gap*3)+' وما بينهم.',
   (asc?cards:cards.reverse()).map(ar),'ابدأ من الطرف المطلوب وكمل بالترتيب.'];
}
function encodeOrder(values){
 return values.reduce((code,value)=>code*4+value,0);
}
function isOrderCode(value){
 return new Set([value>>6&3,value>>4&3,value>>2&3,value&3]).size===4;
}

const factories={puzzle:makePuzzle,match:makeMatch,quiz:makeQuiz,estimate:makeEstimate,vote:makeVote,order:makeOrdering};
const freshBanks={puzzle:freshPuzzles,match:[],quiz:freshQuizzes,estimate:[],vote:[],order:orderCards};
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
 if(kind==='estimate'||kind==='vote')return card;
 if(kind==='order'){
   const [prompt,items,explanation]=card;
   const indexes=shuffled(items.map((_,i)=>i));
   return [prompt,indexes.map(i=>items[i]),encodeOrder(items.map((_,i)=>indexes.indexOf(i))),explanation];
 }
 const indexes=shuffled(card[index].map((_,i)=>i));
 const mixed=[...card];
 mixed[index]=indexes.map(i=>card[index][i]);
 if(kind==='puzzle'||kind==='quiz')mixed[index+1]=indexes.indexOf(card[index+1]);
 return mixed;
}
function sanitizeRecent(value){
 return Array.isArray(value)?value.slice(-240).filter(key=>typeof key==='string'&&/^[a-f0-9]{8}$/.test(key)):[];
}

function chosenTopics(value,web={}){
 const valid=Array.isArray(value)?[...new Set(value.filter(key=>typeof key==='string'&&(Object.hasOwn(TOPICS,key)||Object.hasOwn(web,key))))]:[];
 return valid.length?valid:Object.keys(TOPICS);
}
const themedRiddles={"science":["بيبان في السما بالليل. ساعات تشوفه كامل وساعات تشوف منه حتة، وهو بيعكس ضوء الشمس.","القمر","المريخ","سحابة","مذنب"],"egypt":["عندي جسم أسد ورأس إنسان، واقف جنب الأهرامات. أنا مين؟","أبو الهول","رمسيس","فنار إسكندرية","تمثال الكاتب"],"places":["بتفرجك على بلاد وطرق وأنهار في إيدك، وبتقدر تطويها وتحطها في الشنطة.","خريطة ورق","جواز سفر","بوصلة","تذكرة"],"sport":["بتلبسني في إيدك في مباراة ملاكمة، عشان أحمي إيدك وانت بتلعب.","قفاز ملاكمة","حذاء جري","واقي ركبة","عصابة رأس"],"film":["ورا الكواليس. بيقفّل اللقطة بصوت خَبطة، وعليه اسم المشهد والمحاولة.","كلاكيت","كشاف","مكبر صوت","تذكرة"],"food":["أنا بودرة بتضيفها للعجين وتستنى، وبساعده يعلى لما الظروف مناسبة.","خميرة","سكر بودرة","كاكاو","نشا"],"tech":["بتنقل كلامك لجهاز أو مكالمة، وتقدر تكتمه لو مش عايز حد يسمعك.","ميكروفون","شاحن","كاميرا","شاشة"],"words":["اسم علامة فيها خط منحني وتحته نقطة. مكانها المعتاد آخر الكلام اللي بيطلب إجابة.","علامة استفهام","فاصلة","نقطة","علامة تعجب"],"math":["عدد من ١ لحد ١٠. لو ضربته في نفسه يطلع نفس العدد.","١","٢","٥","٩"],"nature":["أفتح جناحات ملونة، وقبل ما أطير كنت يرقة. أنا إيه؟","فراشة","نحلة","بطريق","عصفور"],"art":["معايا دائرة اختيار الألوان في شغل الرسم. الفنان ممكن يحط عليها الألوان عشان يخلطها.","لوحة خلط الألوان","مبراة","برواز","مسطرة"],"daily":["بيديني اتجاه حتى وأنا من غير إنترنت، والإبرة بتشاور ناحية الشمال.","بوصلة","ميزان","ترمومتر","كشاف"]};
const matchPrompts=[
 'تختاروا إيه لو معاكم قرار واحد؟','هتجرّبوا إيه أول مرة؟','تختاروا إيه لحد عيد ميلاده النهاردة؟',
 'تختاروا إيه لو ناويين تعملوا ذكرى جديدة؟','تبدأوا بإيه لو معاكو نص ساعة بس؟','ترشّحوا إيه لضيف أول مرة يخرج معاكم؟'
];
function themedCard(kind,topic,seen){
 const [label,scene,group,item,choices,questions,order]=TOPICS[topic];
 const a=between(11,78), b=between(3,24), when=pairs[1][between(0,pairs[1].length-1)];
 if(kind==='match')return ['في '+scene+' '+when+'، '+matchPrompts[between(0,matchPrompts.length-1)],choices];
 if(kind==='vote')return ['في '+scene+' '+when+'، مين فينا '+voteTraits[between(0,voteTraits.length-1)]+'؟'];
 if(kind==='order'){
   const card=[order[0],order.slice(1),'قارن البداية والنهاية، وبعدها رتّب اللي بينهم.'];
   if(!seen.has(fingerprint(kind,card)))return card;
   const numbers=[a,a+b,a+2*b,a+3*b];
   const asc=Math.random()<.5;
   return ['في '+scene+'، رتّب عدد الـ'+item+' '+(asc?'من الأقل للأكتر':'من الأكتر للأقل')+'، اللي بيبدأ من '+ar(a)+' لحد '+ar(a+3*b)+'.',
     (asc?numbers:numbers.reverse()).map(ar),'المهم تبدأ من الطرف المطلوب، مش من أول كارت ظاهر.'];
 }
 if(kind==='quiz'){
   const bank=shuffled(questions).map(question=>{
     const [prompt,...options]=question.split('|');
     return [prompt,options,0,'الإجابة هي '+options[0]+'.'];
   });
   const available=bank.find(card=>!seen.has(fingerprint(kind,card)));
   if(available)return available;
 }
 const total=a*b;
 const prompt='في '+scene+' فيه '+ar(a)+' × «'+group+'»، وكل واحدة فيها '+ar(b)+' × «'+item+'». العدد الكلي كام؟';
 if(kind==='estimate')return themedEstimate(scene,group,item,a,b);
 if(kind==='quiz')return [prompt,[total,total+b,total-b,total+a].map(ar),0,'اضرب عدد المجموعات في عدد العناصر جوه كل مجموعة.'];
 const [riddle,...alternatives]=themedRiddles[topic];
 const authored=[label,riddle,alternatives,0];
 if(!seen.has(fingerprint(kind,authored)))return authored;
 const clue='الرمز في '+scene+' بيبدأ بـ '+ar(a)+'، وبعدها '+ar(a+b)+'، وبعدها '+ar(a+2*b)+'. نفس الزيادة كل مرة. اختار الرقم اللي بعدهم.';
 const answer=a+3*b;
 return [label,clue,[answer,answer+b,answer-1,answer+1].map(ar),0];
}

function themedEstimate(scene,group,item,a,b){
 const guesses=[
   ['في '+scene+'، لو بدأنا الساعة ٣:٠٠ وكل فقرة بتاخد '+ar(b)+' دقيقة، كام دقيقة بتعدّي في '+ar(a)+' فقرة؟',a*b,'عدد الفقرات × مدة الفقرة.'],
   ['كان عندنا '+ar(a*b)+' من «'+item+'» في '+scene+'، ووزّعنا '+ar(a)+' في كل مرة. كام هيفضل بعد '+ar(Math.floor(b/2))+' مرات توزيع؟',a*(b-Math.floor(b/2)),'اطرح اللي اتوزّع في المرات دي من الإجمالي.'],
   ['في '+scene+'، حطّينا '+ar(a)+' من «'+item+'» في كل «'+group+'»، وبعدين شلنا '+ar(b)+' من كل مجموعة. كام قطعة فضلت في '+ar(b)+' مجموعات؟',Math.abs(a-b)*b,'احسب اللي فاضل في المجموعة واضربه في عدد المجموعات.'],
   ['في '+scene+'، عدّينا '+ar(a)+' من «'+item+'» في أول عشر دقايق. لو المعدل فضل ثابت، كام نتوقّع في '+ar(b*10)+' دقيقة؟',a*b,'كل عشر دقايق بتضيف نفس العدد.']
 ];
 if(a<=b)guesses.splice(2,1);
 const [prompt,answer,explanation]=shuffled(guesses)[0];
 return [prompt,answer,Math.max(5,Math.round(answer*.08)),explanation];
}

function sequence(recent=[],rounds=12,topics=null,web={},selectedKinds){
 const seen=new Set(recent), usedWeb=new Set();
 const modes=['puzzle','match','quiz','estimate','vote','order'];
 const tail=rounds<=6?modes.slice(1):[...modes.slice(1),...modes];
 const webTopics=(topics??[]).filter(topic=>web[topic]);
 const localTopics=(topics??[]).filter(topic=>!web[topic]);
 let topicOrder=shuffled(localTopics);
 const order=(selectedKinds??['puzzle',...shuffled(tail)].slice(0,rounds))
   .map(kind=>{
     if(kind==='quiz'&&webTopics.length){
       const candidates=shuffled(webTopics).flatMap(topic=>shuffled(web[topic].deck).map(card=>({topic,card,key:fingerprint('quiz',card)})))
         .filter(item=>!usedWeb.has(item.key));
       const chosen=candidates.find(item=>!seen.has(item.key))??candidates[0];
       if(chosen){
         usedWeb.add(chosen.key);seen.delete(chosen.key);seen.add(chosen.key);
         return ['quiz',permute('quiz',chosen.card),chosen.topic];
       }
     }
     if(localTopics.length){
       if(!topicOrder.length)topicOrder=shuffled(localTopics);
       const topic=topicOrder.pop();
       let card=themedCard(kind,topic,seen);
       for(let attempt=0;seen.has(fingerprint(kind,card))&&attempt<100;attempt++)card=themedCard(kind,topic,seen);
       if(seen.has(fingerprint(kind,card)))return newGeneralCard(kind,seen);
       seen.add(fingerprint(kind,card));
       return [kind,permute(kind,card),topic];
     }
     return newGeneralCard(kind,seen);
   }).filter(Boolean);
 return {order,recent:[...seen].slice(-240)};
}
function newGeneralCard(kind,seen){
 const unused=shuffled(freshBanks[kind]).filter(card=>!seen.has(fingerprint(kind,card)));
 let card=unused.length&&Math.random()<.7?unused[0]:factories[kind]();
 while(seen.has(fingerprint(kind,card)))card=factories[kind]();
 seen.add(fingerprint(kind,card));
 return [kind,permute(kind,card)];
}
const hex = bytes => [...crypto.getRandomValues(new Uint8Array(bytes))].map(n=>n.toString(16).padStart(2,'0')).join('');
function cardAt(r,round){
 const entry=r.order[round];
 // Existing rooms used numeric indices in a fixed six-round sequence.
 return Array.isArray(entry)?entry:[round===1||round===4?'match':'puzzle',entry];
}
function solver(r){
 return roleTurns(r,'puzzle')%r.names.length;
}
function tally(r,kind,id){
 const group=r.answers.filter(value=>value!==null);
 const majority=Array.isArray(r.order[0])?Math.ceil(r.names.length*2/3):r.names.length;
 if(kind==='match'||kind==='vote'){
   const largest=Math.max(0,...group.map(choice=>group.filter(value=>value===choice).length));
   return largest>=majority?2:largest>=Math.floor(r.names.length/2)+1?1:0;
 }
 if(kind==='quiz'||kind==='order'){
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
 const result = {replyMinutes:replyMinutes(r.replyMinutes),names,round,phase,score,guesses,chat:visibleChat,ready,i,total:r.order.length,capacity,mode:r.mode,match:r.match??0,topics:!r.mode||r.mode==='classic'?r.topics:undefined,webLabels:r.webLabels};
 const now=Date.now();
 result.voiceSeats=activeVoiceMembers(r,now).map(member=>member.seat);
 result.playerLastSeenMs=names.map((_,seat)=>{
   const seen=r.lastSeen?.[seat];
   return Number.isFinite(seen)?Math.max(0,now-seen):null;
 });
 result.playerPresence=names.map((_,seat)=>{
   const seen=r.lastSeen?.[seat];
   return Number.isFinite(seen)?(now-seen<roomOnlineWindow?'online':'offline'):'unknown';
 });
 if(i===0){
   result.canInviteFriends=Boolean(r.accounts?.[0]);
   result.activities=r.activities??defaultActivities;
   result.rounds=r.rounds??r.order.length;
   result.recent=r.recent??[];
   if(phase==='wait') result.inviteCode=r.inviteCode;
 }
 if(phase==='wait')return result;
 result.roundPlayerStatus=roundPlayerStatus(r);
 if(phase==='end')return {...result,recap:r.recap??[],
   ...(r.mode==='challenge'?{challengeMatch:challengeMatchResult(r)}:{})};
 if(phase==='reveal'){
   const reactions=r.roundReactions??[];
   result.reaction=reactions[i]??null;
   result.reactionCounts=Object.fromEntries(roundReactionKeys.map(key=>[key,reactions.filter(value=>value===key).length]));
 }
 if(phase==='play'&&Number.isFinite(r.dueAt)){
   result.dueAt=r.dueAt;
   result.serverTime=Date.now();
 }
 const [kind,id,topic]=cardAt(r,round);
 if(kind==='bluff')return bluffView(r,i,result,id);
 if(duelModes.includes(kind))return duelView(r,result,kind);
 if(kind==='sketch')return sketchView(r,i,result);
 if(kind==='story')return storyView(r,i,result,id);
 if(kind==='challenge')return challengeView(r,result,id);
 if(kind==='predict')return predictionView(r,i,result,id);
 if(kind==='word'||kind==='oddword')return wordView(r,i,result,id,kind);
 if(patternModes.includes(kind))return patternView(r,i,result,kind,id);
 if(topic)result.topic=topic;
 if (kind!=='puzzle') {
   const reveal=phase==='reveal';
   const count=r.answers.filter(value=>value!==null).length;
   const shared={...result,kind,selected:r.answers[i],count,reveal:reveal?r.answers:null,earned:reveal?(r.earned??tally(r,kind,id)):null};
   if (kind==='estimate') {
     const [prompt,target,margin,explanation]=content(kind,id);
     return {...shared,prompt,margin,...(reveal?{target,explanation}:{})};
   }
   const [prompt,options,answer,explanation,source]=content(kind,id);
   if(kind==='vote')return {...shared,prompt,options:names,reveal:null,
     ...(reveal?{votes:names.map((_,index)=>r.answers.filter(value=>value===index).length)}:{})};
   return {...shared,prompt,options,...(reveal&&(kind==='quiz'||kind==='order')?{answer,explanation,source}:{})};
 }
 const [title,clue,options,answer]=content(kind,id);
 const player=solver(r);
 return {...result,kind,title,solver:player,role:player===i?'solve':'guide',
   ...(player===i||phase==='reveal'?{options}:{}),
   ...(player!==i||phase==='reveal'?{clue}:{}),
   ...(phase==='reveal'?{answer,success:guesses.includes(answer),earned:r.earned??(guesses.includes(answer)?3-guesses.length:0)}:{})};
};

const replyDurations=[1,2,3,5];
function replyMinutes(value,fallback=2){return replyDurations.includes(value)?value:fallback;}
function answerWindow(r){return replyMinutes(r.replyMinutes)*60000;}
function waitingPlayers(r){
 const [kind]=cardAt(r,r.round);
 if(kind==='bluff')return bluffWaiting(r);
 if(duelModes.includes(kind))return [duelTurn(r)];
 if(kind==='puzzle')return [solver(r)];
 if(kind==='story')return [storyTurn(r)];
 if(kind==='challenge')return [r.challengeReady===false
   ?r.challengeCustom?challengeOptionWriter(r):r.challengePair.from
   :r.challengePair.to];
 if(kind==='sketch')return sketchWaiting(r);
 if(patternModes.includes(kind))return patternWaiting(r,kind);
 return r.names.flatMap((_,i)=>r.answers[i]===null?[i]:[]);
}
function roundPlayerStatus(r){
 if(r.phase==='end')return r.names.map(()=>'done');
 if(r.phase==='reveal')return r.names.map((_,seat)=>r.ready[seat]?'ready':'next');
 const [kind]=cardAt(r,r.round);
 const waiting=new Set(waitingPlayers(r));
 if(duelModes.includes(kind)){
   const players=duelPlayers(r);
   return r.names.map((_,seat)=>waiting.has(seat)?'turn':players.includes(seat)?'queued':'spectator');
 }
 if(kind==='story'){
   const completed=new Set(r.storyLines.map(entry=>entry.i));
   const upcoming=new Set(Array.from({length:storyLength(r)-r.storyLines.length},(_,offset)=>(storyTurn(r)+offset)%r.names.length));
   return r.names.map((_,seat)=>waiting.has(seat)?'turn':completed.has(seat)?'done':upcoming.has(seat)?'queued':'spectator');
 }
 if(kind==='puzzle')return r.names.map((_,seat)=>waiting.has(seat)?'turn':'help');
 if(kind==='challenge')return r.names.map((_,seat)=>waiting.has(seat)?'turn':
   seat===r.challengePair.from?'help':seat===r.challengePair.to?'queued':'spectator');
 if(kind==='code')return r.names.map((_,seat)=>waiting.has(seat)?'turn':'queued');
 if(kind==='sketch'){
   const artist=sketchArtist(r);
   return r.names.map((_,seat)=>{
     if(waiting.has(seat))return seat===artist?'turn':'pending';
     return !r.art||seat===artist?'queued':'done';
   });
 }
 return r.names.map((_,seat)=>waiting.has(seat)?'pending':'done');
}
async function remindLate(env,id,version,r,now){
 if(r.phase!=='play'||!Number.isFinite(r.dueAt)||r.dueAt>now||r.reminded)return;
 const waiting=waitingPlayers(r);
 if(!waiting.length)return;
 const claimed=await env.DB.prepare("UPDATE rooms SET data=json_set(data,'$.reminded',1), version=version+1 WHERE id=? AND version=?")
   .bind(id,version).run();
 if(claimed.meta.changes)await notifyPlayers(env,id,'وقت الرد عدى. الجولة لسه مفتوحة، ارجع كمّل.',-1,waiting);
}
async function checkLateRooms(env,now){
 const {results}=await env.DB.prepare(`
   SELECT id,version,data FROM rooms
   WHERE json_extract(data,'$.phase')='play'
     AND json_extract(data,'$.reminded')=0
     AND json_extract(data,'$.dueAt')<=?
     AND expires>=?
   ORDER BY json_extract(data,'$.dueAt') LIMIT 1
 `).bind(now,now).all();
 for(const row of results)await remindLate(env,row.id,row.version,JSON.parse(row.data),now);
}

const roundReactionKeys=['clap','laugh','eyes','fire'];
function finishRound(r,points){
 const [kind,id]=cardAt(r,r.round);
 const result={kind,points};
 if(duelModes.includes(kind)){
   result.players=duelPlayers(r);
   result.winner=r.duel.winner;
   result.outcome=r.duel.winner!==null?'win':points>0?'draw':'closed';
 }
 if(kind==='challenge')result.challenge={...r.challengePair,outcome:r.challengeOutcome};
 if(kind==='predict'){
   const [prompt,...options]=predictionCards[id];
   result.prediction={prompt,options,players:r.names.map((_,seat)=>predictionResult(r,seat))};
 }
 (r.recap??=[])[r.round]=result;
 r.score+=points;
 r.earned=points;
 r.phase='reveal';
 r.dueAt=null;
}
function resetRound(r,now){
 r.answers=r.names.map(()=>null);
 r.ready=r.names.map(()=>false);
 r.guesses=[];
 r.art=null;
 r.sketchWinner=null;
 r.sketchMarked=null;
 r.sketchRetries=null;
 r.sketchActivity=null;
 r.storyLines=[];
 r.roundReactions=null;
 r.earned=0;
 r.duel=null;
 r.bluff=null;
 if(r.phase==='play'&&cardAt(r,r.round)[0]==='challenge')resetChallenge(r,cardAt(r,r.round)[1]);
 if(r.phase==='play'&&cardAt(r,r.round)[0]==='bluff')bluffReset(r);
 if(r.phase==='play'&&duelModes.includes(cardAt(r,r.round)[0]))duelReset(r,cardAt(r,r.round)[0]);
 r.dueAt=r.phase==='play'?now+answerWindow(r):null;
 if(r.phase==='play'&&cardAt(r,r.round)[0]==='challenge')r.dueAt=null;
 if(r.phase==='play'&&cardAt(r,r.round)[0]==='memory'){r.peekUntil=now+7000;r.dueAt=r.peekUntil+answerWindow(r);}
 r.reminded=false;
}
async function roomImage(db,roomId,r,i,imageId){
 if(typeof imageId!=='string'||!/^[a-f0-9]{24}$/.test(imageId)||
    !r.chat.some(message=>message.imageId===imageId))return json({error:'الملصق مش متاح.'},404);
 const image=await db.prepare('SELECT mime,data FROM room_stickers WHERE id=? AND room_id=? AND (recipient IS NULL OR sender=? OR recipient=?)')
   .bind(imageId,roomId,i,i).first();
 if(!image)return json({error:'الملصق مش متاح.'},404);
 return new Response(Uint8Array.from(atob(image.data),char=>char.charCodeAt(0)),{
   headers:{'Content-Type':image.mime,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}
 });
}
function photoType(data){
 if(typeof data!=='string'||data.length>maxStickerData||!data.length||data.length%4||
    !/^[A-Za-z0-9+/]+={0,2}$/.test(data))return null;
 const signature=atob(data.slice(0,20));
 if(signature.startsWith('RIFF')&&signature.slice(8,12)==='WEBP')return 'image/webp';
 if(signature.startsWith('\x89PNG\r\n\x1a\n'))return 'image/png';
 return null;
}
function appendChat(r,entry){
 r.chatId=(r.chatId??0)+1;
 r.chat=[...r.chat,{...entry,id:r.chatId}].slice(-60);
}
function rebuildMatch(r,i,b,now,web,phase){
 const mode=i===0&&roomModes.includes(b.mode)?b.mode:r.mode??'classic';
 const roleOffsets=nextRoleOffsets(r);
 for(const pattern of patternModes){
   if(r.mode===pattern&&r.patternSeen)r[pattern+'Seen']=r.patternSeen;
 }
 const rounds=i===0&&[3,6,12].includes(b.rounds)?b.rounds:r.rounds??12;
 if(i===0&&Array.isArray(b.activities))r.activities=mixActivities(b.activities);
 if(mode==='classic'&&i===0&&Array.isArray(b.topics)){
   r.topics=chosenTopics(b.topics,web);
   r.webLabels=Object.fromEntries(Object.entries(web).map(([id,pack])=>[id,pack.title]));
 }
 const minutes=replyMinutes(i===0?b.replyMinutes:undefined,replyMinutes(r.replyMinutes));
 Object.assign(r,matchDeck(mode,rounds,r,web),{mode,rounds,replyMinutes:minutes,roleOffsets,round:0,phase,score:0,recap:[],match:(r.match??0)+1});
 resetRound(r,now);
}
function update(r,i,b,now,web) {
 if(b.action==='change-game'){
   rebuildMatch(r,i,b,now,web,r.phase==='wait'?'wait':'play');
   return true;
 }
 if(b.action==='start' && i===0 && r.phase==='wait' && r.names.length>=2){
   r.phase='play';
   resetRound(r,now);
   return true;
 }
 if(['say','sticker','hint','photo'].includes(b.action) && r.names[1]) {
   const to=b.to??null;
   if(to!==null&&(!Number.isInteger(to)||to<0||to>=r.names.length||to===i)) return false;
   const chatEntry={i,to,kind:b.action};
   if(b.action==='say'){
     chatEntry.message=typeof b.message==='string'?b.message.trim().slice(0,180):'';
     if(!chatEntry.message) return false;
     if(b.mention!=null)chatEntry.mention=b.mention;
   }else if(b.action==='sticker'){
     if(!stickers.has(b.sticker)) return false;
     chatEntry.sticker=b.sticker;
   }else if(b.action==='photo'){
     if(!b.imageId) return false;
     chatEntry.imageId=b.imageId;
   }else{
     if(r.phase!=='play'||b.round!==r.round||i===solver(r)) return false;
     const [kind,id]=cardAt(r,r.round);
     if(kind!=='puzzle') return false;
     chatEntry.message=content(kind,id)[1];
     chatEntry.round=r.round;
     chatEntry.match=r.match??0;
   }
   appendChat(r,chatEntry);
   return true;
 }
 if(b.action==='again' && r.phase==='end'){
   r.ready[i]=true;
   if(i===0||r.ready.every(Boolean))rebuildMatch(r,i,b,now,web,'play');
   return true;
 }
 if(b.round!==r.round) return false;
 const challengeReveal=r.phase==='reveal'&&cardAt(r,r.round)[0]==='challenge';
 if(challengeReveal&&b.action==='challenge-penalty')return updateChallengePenalty(r,i,b);
 if(b.action==='round-react'&&r.phase==='reveal'&&roundReactionKeys.includes(b.reaction)){
   r.roundReactions??=r.names.map(()=>null);
   r.roundReactions[i]=r.roundReactions[i]===b.reaction?null:b.reaction;
   return true;
 }
 if((b.action==='next'||(b.action==='advance'&&i===0)) && r.phase==='reveal'){
   if(challengeReveal&&r.challengeOutcome==='passed'&&r.challengePenaltyDecision==null)return false;
   r.ready[i]=true;
   if(b.action==='advance'||r.ready.every(Boolean)){
     if(cardAt(r,r.round)[0]==='code')r.codeNext=((r.codeNext??roleTurns(r,'code'))+Math.max(1,r.guesses.length))%r.names.length;
     r.round++;
     r.phase=r.round===r.order.length?'end':'play';
     resetRound(r,now);
   }
   return true;
 }
 if(r.phase!=='play') return false;
 const [kind,id]=cardAt(r,r.round);
 if(kind==='bluff')return updateBluff(r,i,b,now,id);
 if(duelModes.includes(kind))return updateDuel(r,i,b,now,kind);
 if(kind==='sketch')return updateSketch(r,i,b,now);
 if(kind==='story')return updateStory(r,i,b,now,id);
 if(kind==='challenge')return updateChallenge(r,i,b,now);
 if(kind==='predict')return updatePrediction(r,i,b);
 if(kind==='word'||kind==='oddword')return updateWords(r,i,b,id,kind);
 if(patternModes.includes(kind))return updatePattern(r,i,b,now,kind,id);
 if(b.action==='close'&&i===0){
   finishRound(r,kind==='puzzle'?0:tally(r,kind,id));
   return true;
 }
 const maxChoice={estimate:100000,vote:r.names.length-1,order:255}[kind]??3;
 if(b.action!=='choose'||!Number.isInteger(b.choice)||b.choice<0||b.choice>maxChoice||
   (kind==='order'&&!isOrderCode(b.choice)))return false;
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
const pagesOrigin='https://tarek1482000.github.io';
function isPagesRequest(request){return request.headers.get('Origin')===pagesOrigin;}
const pagesApiPaths=new Set(['/api','/account','/account/avatar','/push-key','/chat-media/upload','/chat-media/file']);
function pagesCors(response){
 const headers=new Headers(response.headers);headers.set('Access-Control-Allow-Origin',pagesOrigin);headers.set('Vary','Origin');
 headers.set('Access-Control-Allow-Methods','GET, POST, DELETE, OPTIONS');
 headers.set('Access-Control-Allow-Headers','Content-Type, Authorization, X-Chat-Room, X-Chat-Media, X-Chat-To');
 headers.set('Access-Control-Max-Age','600');headers.delete('Set-Cookie');
 return new Response(response.body,{status:response.status,headers});
}
const worker={
 scheduled(event,env,ctx){
   env=databaseEnv(env);
   const now=Date.now();
   if(event.cron==='15 * * * *')ctx.waitUntil(env.DB.batch([
     env.DB.prepare('DELETE FROM rooms WHERE expires < ?').bind(now),
     env.DB.prepare('DELETE FROM account_sessions WHERE expires < ?').bind(now),
     env.DB.prepare('DELETE FROM account_limits WHERE bucket < ?').bind(Math.floor(now/accountRateWindow)-1),
     ...(canLinkAccountEmail(env)?[env.DB.prepare('DELETE FROM account_email_checks WHERE expires < ?').bind(now-emailCooldown),env.DB.prepare('DELETE FROM account_password_resets WHERE expires < ?').bind(now-emailCooldown)]:[])
   ]));
   else ctx.waitUntil(checkLateRooms(env,now));
 },
 async fetch(request,env,ctx) {
   env=databaseEnv(env);
   const path=new URL(request.url).pathname;
   if(path==='/offline'&&request.method==='GET')return Response.redirect(new URL('/offline/',request.url).href,308);
   if(request.method==='GET' && Object.hasOwn(ASSETS,path)){
     const [contentType,base64]=ASSETS[path];
     return new Response(Uint8Array.from(atob(base64),char=>char.charCodeAt(0)),{
       headers:{'Content-Type':contentType,'Cache-Control':path==='/app-version.json'||path==='/sw.js'||path.startsWith('/arcade')||path.startsWith('/offline/')?'no-cache':'public, max-age=3600'}
     });
   }
   if(path==='/push-key' && request.method==='GET')return json({key:canPush(env)?env.VAPID_PUBLIC_KEY:null});
   if(path==='/' && request.method==='GET') return new Response(env.LOCAL_OFFLINE?HTML.replace('<html ','<html data-local-offline '):HTML,{headers:{'Content-Type':'text/html; charset=utf-8','Referrer-Policy':'no-referrer','Cache-Control':'no-store'}});
   if(path==='/account/avatar')return accountAvatarRoute(request,env.DB);
   if(path==='/account')return accountRoute(request,env,ctx);
   if(path==='/admin'||path.startsWith('/admin/'))return onlineAdmin(request,env.DB);
   if(path==='/chat-media/upload'||path==='/chat-media/file')return chatMediaRoute(request,env.DB,path);
   if(path!=='/api' || request.method!=='POST') return json({error:'الصفحة مش موجودة.'},404);
   let b;
   try{
     const input=await request.text();
     if(input.length>maxStickerData+1024) return json({error:'الرسالة طويلة.'},413);
     b=JSON.parse(input);
     if(!b || typeof b!=='object') throw new Error();
     if(b.action!=='photo'&&input.length>(b.action==='sketch-publish'?maxSketchLength+512:4096))return json({error:'الرسالة طويلة.'},413);
   }catch{return json({error:'الطلب غير صالح.'},400);}
   const db=env.DB;
   const now=Date.now();
   if(canLinkAccountEmail(env)&&sessionToken(request)){
     const signedIn=await accountProfile(db,request);
     if(signedIn&&!await db.prepare('SELECT email FROM account_emails WHERE username_key=?').bind(signedIn.username_key).first()){
       return json({error:'أكد إيميل حسابك عشان تكمّل اللعب.',emailRequired:true},403);
     }
   }
   if(b.action==='topic-search'||b.action==='topic-import'){
     if(env.LOCAL_OFFLINE)return json({error:'البحث على الإنترنت مش متاح في النسخة اللوكال. اختار موضوع من الموجودين.'},503);
     try{
       if(b.action==='topic-search'){
         const query=typeof b.query==='string'?b.query.trim().slice(0,80):'';
         if(query.length<2)return json({error:'اكتب موضوع من حرفين على الأقل.'},400);
         return json({results:await wikiSearch(query)});
       }
       if(!Number.isSafeInteger(b.pageId)||b.pageId<1||b.pageId>999999999999)return json({error:'اختار موضوع من نتائج البحث.'},400);
       const topic=await buildWikiTopic(db,b.pageId);
       return topic?json({topic}):json({error:'الموضوع ده مفيهوش معلومات كفاية لأسئلة واضحة. جرّب موضوع أوسع.'},422);
     }catch(error){
       const reason=/^Wikipedia HTTP [0-9]{3}$/.test(error.message)?error.message:error.name;
       console.warn('topic-source-failed',reason);
       return json({error:'مصدر البحث مش متاح حاليًا. جرّب تاني بعد شوية.'},503);
     }
   }
   if(socialActions.has(b.action))return socialRoute(request,db,b,now);
   const direct=b.action==='join'&&b.direct===true;
   const profile=(b.action==='create'||b.action==='join')?await accountProfile(db,request):null;
   const accountKey=profile?.username_key??null;
   if(profile&&!validNewUsername(profile.username))return json({error:'حدّث اسم المستخدم للإنجليزي من «حسابي» قبل الدخول لأوضة جديدة.'},409);
   if(direct&&(!accountKey||!ownOrigin(request)))return json({error:'سجّل دخول بالحساب اللي وصلته الدعوة.'},403);
   const name=profile?.username??(typeof b.name==='string'?b.name.trim().slice(0,22):'');
   if(b.action==='create'){
     if(!name) return json({error:'اكتب اسمك الأول.'},400);
     await db.prepare('DELETE FROM rooms WHERE expires < ?').bind(now).run();
     const id=hex(8), token=hex(24);
     const rounds=[3,6,12].includes(b.rounds)?b.rounds:12;
     const mode=roomModes.includes(b.mode)?b.mode:'classic';
     const web=mode==='classic'?await loadWikiTopics(db,b.topics):{};
     const topics=chosenTopics(b.topics,web);
     const webLabels=Object.fromEntries(Object.entries(web).map(([id,pack])=>[id,pack.title]));
     const activities=mixActivities(b.activities);
     const deck=matchDeck(mode,rounds,{topics,activities,recent:sanitizeRecent(b.recent)},web);
     const r={mode,replyMinutes:replyMinutes(b.replyMinutes),names:[name],keys:[token],accounts:[accountKey],lastSeen:[now],inviteCode:hex(6),phase:'wait',round:0,score:0,rounds,topics,activities,webLabels,...deck,answers:[null],guesses:[],ready:[false],chat:[]};
     await db.prepare('INSERT INTO rooms (id,expires,data) VALUES (?,?,?)').bind(id,now+duration,JSON.stringify(r)).run();
     return json({id,token,state:await roomView(db,r,0)});
   }
   const code=typeof b.code==='string'?b.code.toLowerCase().replace(/[\s-]/g,''):'';
   if(b.action==='join'&&!b.id&&!direct){
     if(!/^[a-f0-9]{12}$/.test(code))return json({error:'اكتب كود الدعوة كامل.'},400);
     const {results}=await db.prepare("SELECT id FROM rooms WHERE json_extract(data, '$.inviteCode')=? AND expires>=? LIMIT 2").bind(code,now).all();
     if(!results.length)return json({error:'كود الدعوة مش صحيح أو الأوضة انتهت.'},404);
     if(results.length>1)return json({error:'استخدم رابط الدعوة للدخول للأوضة.'},409);
     b.id=results[0].id;
   }
   if(typeof b.id!=='string'||!/^[a-f0-9]{16}$/.test(b.id)) return json({error:'رابط الدعوة مش صحيح.'},400);
   let savedImageId;
   for(let attempt=0;attempt<16;attempt++){
     const row=await db.prepare('SELECT data,version FROM rooms WHERE id=? AND expires>=?').bind(b.id,now).first();
     if(!row) return json({error:'الأوضة انتهت أو الرابط غلط. افتحوا أوضة جديدة.'},404);
     const r=JSON.parse(row.data);
     // Older empty rooms reserved a second seat.
     if(r.phase==='wait' && r.names[1]===null){
       for(const field of ['names','keys','answers','ready']) r[field].pop();
     }
     if(b.action==='join'){
       if(direct){
         const invitation=await directRoomInvite(db,b.id,accountKey,now);
         if(!invitation)return json({error:'الدعوة مش متاحة للحساب ده أو مدتها خلصت.'},403);
         const existing=r.accounts?.indexOf(accountKey)??-1;
         if(existing>=0){
           await markInviteJoined(db,b.id,accountKey).catch(()=>{});
           return json({id:b.id,token:r.keys[existing],state:await roomView(db,r,existing)});
         }
       }
       if(r.phase!=='wait') return json({error:'اللعبة بدأت. افتحوا أوضة جديدة لو عايزين تلعبوا سوا.'},409);
       if(r.names.length>=capacity) return json({error:'الأوضة مليانة. الحد الأقصى ١٢ لاعب.'},409);
       if(!name) return json({error:'اكتب اسمك الأول.'},400);
       if(!direct&&!r.inviteCode) return json({error:'الدعوة قديمة. اطلب من صاحب الأوضة يفتح أوضة جديدة.'},409);
       if(!direct&&code!==r.inviteCode) return json({error:'رمز الدخول مش صحيح. اطلب الرمز من صاحب الأوضة.'},403);
       const token=hex(24);
       const seat=r.names.length;
       r.accounts??=r.names.map(()=>null);
       r.accounts[seat]=accountKey;
       r.names.push(name);r.keys.push(token);r.answers.push(null);r.ready.push(false);
       markRoomSeen(r,seat,now);
       const updateRoom='UPDATE rooms SET data=?, version=version+1 WHERE id=? AND version=?';
       const args=[JSON.stringify(r),b.id,row.version];
       const saved=await (direct?
         db.prepare(updateRoom+' AND EXISTS('+availableDirectInvite+')').bind(...args,b.id,accountKey,now):
         db.prepare(updateRoom).bind(...args)).run();
       if(saved.meta.changes){
         if(direct)await markInviteJoined(db,b.id,accountKey).catch(()=>{});
         if(seat===1&&ctx)ctx.waitUntil(notifyPlayers(env,b.id,'لاعب تاني وصل. الأوضة جاهزة تبدأ.',seat,0));
         return json({id:b.id,token,state:await roomView(db,r,seat)});
       }
       continue;
     }
     const i=typeof b.token==='string'?r.keys.indexOf(b.token):-1;
     if(i<0) return json({error:'الدخول للأوضة محتاج رابط الدعوة أو نفس المتصفح اللي دخلت منه.'},403);
     if(b.action==='push-on'||b.action==='push-off')return updatePush(env,b.id,i,b.action,b.subscription);
     if(b.action==='push-presence')return setPushPresence(env,b.id,i,b,now);
     if(b.action==='sticker-image')return roomImage(db,b.id,r,i,b.imageId);
     if(b.action==='room-voice'){
       if(!ownOrigin(request))return json({error:'افتح صوت الأوضة من صفحة اللعبة.'},403);
       const result=updateRoomVoice(r,i,b,now);
       if(result.error)return json({error:result.error,code:result.code},result.status);
       if(result.changed){
         const saved=await db.prepare('UPDATE rooms SET data=?, version=version+1 WHERE id=? AND version=?')
           .bind(JSON.stringify(r),b.id,row.version).run();
         if(!saved.meta.changes)continue;
       }
       return json(voiceResponse(r,i,b.session,now));
     }
     if(b.action==='say'&&b.mention!=null){
       if(!Number.isInteger(b.mention)||b.mention<0||b.mention>=r.names.length||b.mention===i||
          (b.to!=null&&b.to!==b.mention)){
         return json({error:'اختار لاعب موجود في الأوضة عشان تبعت له المنشن.'},400);
       }
     }
     if(b.action==='change-game'){
       if(i!==0)return json({error:'صاحب الأوضة بس يقدر يغيّر اللعبة.'},403);
       if(!roomModes.includes(b.mode))return json({error:'اختار لعبة من القايمة عشان تكمّل.'},400);
       if(b.mode===r.mode)return json({error:'دي اللعبة اللي مختارة بالفعل. اختار لعبة تانية.'},409);
     }
     if(Number.isInteger(b.match)&&b.match!==(r.match??0)&&!['state','say','photo','sticker','delete-message'].includes(b.action)){
       return json({code:'room-game-changed',error:'اللعبة اتغيّرت قبل ما طلبك يوصل. استنى الجولة الجديدة وجرّب فيها.'},409);
     }
     if(b.action==='photo'&&!savedImageId){
       const to=b.to??null;
       if(r.names.length<2||to!==null&&(!Number.isInteger(to)||to<0||to>=r.names.length||to===i))
         return json({error:'اختار لاعب موجود في الأوضة.'},400);
       const mime=photoType(b.data);
       if(!mime)return json({error:'الملصق كبير أو نوع الصورة مش مدعوم.'},400);
       const imageId=hex(12);
       const stored=await db.prepare('INSERT INTO room_stickers (id,room_id,sender,recipient,mime,data) SELECT ?,?,?,?,?,? WHERE (SELECT COUNT(*) FROM room_stickers WHERE room_id=?)<120')
         .bind(imageId,b.id,i,to,mime,b.data,b.id).run();
       if(!stored.meta.changes)return json({error:'الأوضة وصلت للحد بتاع ملصقات الصور.'},409);
       savedImageId=imageId;
     }
     const previousPhase=r.phase;
     const previousBluffStage=r.bluff?.stage;
     const action=b.action==='photo'?{...b,imageId:savedImageId}:b;
     if(b.action==='state'){
       let version=row.version;
       const activityChanged=markSketchActivity(r,i,b,now);
       if(markRoomSeen(r,i,now)||activityChanged){
         // A heartbeat must never retry over a concurrent game move or block a state read.
         try{
           const saved=await db.prepare('UPDATE rooms SET data=?, version=version+1 WHERE id=? AND version=?')
             .bind(JSON.stringify(r),b.id,version).run();
           if(saved.meta.changes)version++;
         }catch(error){console.warn('room-presence-write-failed',error.name);}
       }
       if(ctx&&r.phase==='play'&&!r.reminded&&r.dueAt<=now)ctx.waitUntil(remindLate(env,b.id,version,r,now));
       return json({state:await roomView(db,r,i)});
     }
     const buildsMatch=b.action==='change-game'||b.action==='again'&&r.phase==='end';
     const selectedMode=i===0&&roomModes.includes(b.mode)?b.mode:r.mode??'classic';
     const web=buildsMatch&&selectedMode==='classic'?await loadWikiTopics(db,i===0&&Array.isArray(b.topics)?b.topics:r.topics):undefined;
     const deleted=b.action==='delete-message'?r.chat.find(entry=>entry.i===i&&entry.id===b.messageId):null;
     if(b.action==='delete-message'){
       if(!deleted)return json({error:'تقدر تحذف رسالة بعتها بنفسك ولسه موجودة.'},404);
       r.chat=r.chat.filter(entry=>entry.id!==deleted.id);
     }else if(!update(r,i,action,now,web)){
       if(b.action==='challenge-options')return json({error:'اكتب اختيارين مختلفين لو الدور عليك.'},409);
       if(b.action==='challenge-question')return json({error:'اكتب السؤال وإبعته وإنت اللي عليك السؤال في الجولة دي.'},409);
       if(b.action==='challenge-use-ready')return json({error:'اللي عليه السؤال هو اللي يختار السؤال العشوائي قبل ما الإجابة تبدأ.'},409);
       if(b.action==='challenge-choice'&&r.phase==='play'&&r.challengeReady===false)
         return json({error:'استنّى لحد ما السؤال والاختيارات يبقوا جاهزين.'},409);
       if(b.action==='challenge-penalty')return json({error:'العقاب يتبعت مرة واحدة بعد ما اللاعب يعدّي السؤال.'},409);
       if(['sketch-correct','sketch-retry'].includes(b.action)||(b.action==='sketch-pick'&&b.previous!==undefined)){
         return json({error:'التخمين أو الجولة اتغيّروا. استنى التحديث وجرّب تاني.'},409);
       }
       return json({state:await roomView(db,r,i)});
     }
     markRoomSeen(r,i,now);
     const saved=await db.prepare('UPDATE rooms SET data=?, version=version+1 WHERE id=? AND version=?').bind(JSON.stringify(r),b.id,row.version).run();
     if(saved.meta.changes){
       if(deleted)await removeChatFile(db,b.id,deleted).catch(()=>{});
       const message=b.action==='change-game'&&r.phase==='play'?'صاحب الأوضة غيّر اللعبة وبدأ ماتش جديد.':b.action==='sketch-publish'?'الرسمة جاهزة. دوركم تخمّنوا.':previousBluffStage==='write'&&r.bluff?.stage==='vote'&&r.phase==='play'?'الكذبات جاهزة. اختاروا الحقيقة!':phaseNotice(previousPhase,r.phase);
       if(b.action==='pattern-submit'&&r.phase==='play'&&cardAt(r,r.round)[0]==='code'&&ctx)ctx.waitUntil(notifyPlayers(env,b.id,'دورك في تخمين كود الفريق.',i,[codeTurn(r)]));
       if((b.action==='story-add'||b.action==='story-pass')&&r.phase==='play'&&ctx)ctx.waitUntil(notifyPlayers(env,b.id,'دورك تكمّل الحكاية.',i,[storyTurn(r)]));
       if(b.action==='sketch-retry'&&ctx)ctx.waitUntil(notifyPlayers(env,b.id,'الرسّام طلب منك تخمّن تاني.',i,[b.winner]));
       if(message&&ctx)ctx.waitUntil(notifyPlayers(env,b.id,message,i));
       if(b.action==='say'&&Number.isInteger(b.mention)&&ctx){
         ctx.waitUntil(notifyPlayers(env,b.id,'عندك منشن جديد في شات لمّة لعب.',i,[b.mention]));
       }
       return json({state:await roomView(db,r,i)});
     }
   }
   return json({error:'الأوضة مشغولة لحظة. جرّب تاني.'},503);
 }
};
export default {
 scheduled:worker.scheduled,
 async fetch(request,env,ctx){
   const pages=isPagesRequest(request)&&pagesApiPaths.has(new URL(request.url).pathname);
   if(pages&&request.method==='OPTIONS')return pagesCors(new Response(null,{status:204}));
   const response=await worker.fetch(request,env,ctx);
   return pages?pagesCors(response):response;
 }
};
