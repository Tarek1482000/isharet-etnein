// Social bluff: each player writes an invented answer, then votes in secret.
// Cards are server-side only. The first answer is never exposed until reveal.
const bluffCards=[
 ['الحيوان اللي عنده ٣ قلوب اسمه إيه؟','الأخطبوط','الحوت الأزرق','قنديل البحر','الأخطبوط عنده قلبين للخياشيم وقلب لباقي الجسم.'],
 ['أكبر عضو في جسم الإنسان هو إيه؟','الجلد','الكبد','الرئة','الجلد بيغطّي ويحمي الجسم كله، وده أكبر عضو فيه.'],
 ['الكوكب اللي بيلف حوالين نفسه في أقل وقت هو إيه؟','المشتري','المريخ','عطارد','يوم المشتري حوالي ١٠ ساعات بس.'],
 ['إيه اسم الكتابة اللي استخدمها المصريين القدماء على جدران المعابد؟','الهيروغليفية','المسمارية','القبطية','الرموز الهيروغليفية كانت بتستخدم في الكتابة المصرية القديمة.'],
 ['أسرع حيوان على الأرض في الجري هو إيه؟','الفهد الصياد','الحصان العربي','الغزال','الفهد الصياد يقدر يوصل لسرعة عالية جدًا في المسافات القصيرة.'],
 ['إيه اسم الطبقة اللي على سنان الإنسان من برّه وبتبقى شديدة الصلابة؟','المينا','الكالسيوم','العاج','المينا هي الطبقة الخارجية اللي بتحمي السن.'],
 ['إيه الدولة اللي فيها مدينة البندقية وقنواتها المائية؟','إيطاليا','فرنسا','اليونان','البندقية مدينة إيطالية مشهورة بقنواتها.'],
 ['إيه الطائر اللي بيبيض أكبر بيضة بين الطيور الموجودة دلوقتي؟','النعامة','طائر الإيمو','البطريق الإمبراطوري','بيض النعام هو أكبر بيض الطيور الحيّة.'],
 ['القطعة الموسيقية اللي بتتعزف في بداية عرض أوبرا اسمها إيه؟','افتتاحية','موال','مقطوعة ختامية','الافتتاحية مقدّمة موسيقية للعمل.'],
 ['إيه اسم الممر المائي اللي بيتربط فيه البحر الأحمر بالبحر المتوسط في مصر؟','قناة السويس','مضيق هرمز','خليج العقبة','قناة السويس بتوصل البحرين من غير لفّ حوالين أفريقيا.'],
 ['الإبرة المغناطيسية في البوصلة بتساعدنا نعرف اتجاه إيه؟','الشمال','الجنوب الغربي','الشرق','البوصلة بتشير لاتجاه الشمال المغناطيسي.'],
 ['إيه المعدن السائل في درجة حرارة الغرفة العادية؟','الزئبق','النحاس','الفضة','الزئبق بيبقى سائل في درجة حرارة الغرفة.'],
 ['النحلة عندها كام رجل؟','٦','٨','٤','زي باقي الحشرات، النحلة عندها ست أرجل.'],
 ['إيه الآلة الموسيقية اللي أوتارها على شكل مثلث مفتوح كبير؟','الهارب','العود','القانون','الهارب التقليدي ليه إطار مثلث كبير وأوتار ممتدة.'],
 ['إيه اسم المحيط الأكبر مساحة على الأرض؟','الهادئ','الأطلسي','الهندي','المحيط الهادئ هو أكبر محيط في العالم.'],
 ['الحجر المشهور اللي ساعد في فك رموز الكتابة المصرية القديمة اسمه إيه؟','حجر رشيد','حجر الكرنك','حجر أبو سمبل','حجر رشيد عليه النص نفسه بأشكال كتابة مختلفة.'],
 ['إيه اسم العملية اللي النبات بيعمل فيها غذاء باستخدام ضوء الشمس؟','البناء الضوئي','التبخر','التخمّر','النبات بيستخدم الضوء والمياه وثاني أكسيد الكربون في البناء الضوئي.'],
 ['أنهي حيوان ثديي قادر على الطيران الحقيقي؟','الخفاش','السنجاب الطائر','البطريق','الخفاش بيطير بجناحاته؛ السنجاب الطائر بينزلق في الهواء.'],
 ['لو عملت شكل له خمس أضلاع مستقيمة اسمه إيه؟','خماسي الأضلاع','سداسي الأضلاع','متوازي الأضلاع','الشكل الخماسي عنده خمسة أضلاع.'],
 ['أنهي كوكب مشهور بإن دورانه حوالين الشمس بياخد حوالي ٨٨ يوم؟','عطارد','الزهرة','الأرض','عطارد أقرب كوكب للشمس وبيكمل دورته في ٨٨ يوم تقريبًا.'],
 ['الاسم العلمي للحاسة اللي بتساعدك تتشمم الروائح هو إيه؟','الشم','السمع','التوازن','الأنف بيلتقط جزيئات الروائح، والحاسة اسمها الشم.'],
 ['إيه اسم الحلو المصري اللي بيتعمل عادةً من عجينة شعر رفيع وسمنة وشربات؟','الكنافة','البسبوسة','القطايف','الكنافة بتتكوّن من خيوط عجين رفيعة جدًا.'],
 ['الضوء اللي بنشوفه من القمر في الليل أصله إيه؟','ضوء الشمس المنعكس','نار على سطح القمر','ضوء النجوم القريبة','القمر مش بيضيء من نفسه، لكنه بيعكس ضوء الشمس.'],
 ['مربع الشطرنج عليه كام خانة؟','٦٤','٨١','٣٢','لوح الشطرنج ٨ في ٨، يعني ٦٤ خانة.'],
 ['إيه اسم الجهاز اللي بنستخدمه لتكبير الأجسام الصغيرة جدًا زي الخلايا؟','المجهر','التلسكوب','البارومتر','المجهر بيكبّر الأجسام الصغيرة اللي ممكن ما نشوفهاش بالعين.'],
 ['إيه لون الدم وهو جوه جسم الإنسان؟','أحمر','أزرق','أخضر','الدم أحمر؛ الأوردة ممكن تبان زرقا بسبب طريقة مرور الضوء في الجلد.'],
 ['صحراء أفريقيا الكبيرة المعروفة باسم الصحراء الكبرى بتقع في أنهي ناحية من القارة؟','الشمال','الجنوب','الشرق','الصحراء الكبرى بتمتد عبر شمال أفريقيا.'],
 ['إيه اسم النقطة اللي الأرض بتلف حوالينها بشكل تخيّلي من الشمال للجنوب؟','محور الأرض','خط الاستواء','مدار القمر','الأرض بتدور حوالين محور تخيلي بين القطبين.'],
 ['إيه اسم الحشرة اللي بتمر بمراحل البيضة واليرقة والشرنقة عشان تبقى فراشة؟','الفراشة','الصرصور','النمل الأبيض','الفراشة بتمر بمراحل التحول الكامل قبل ما تطلع بأجنحة.'],
 ['في أي لعبة رياضية بيحاول اللاعب يوصل الكرة للسلة؟','كرة السلة','الكرة الطائرة','كرة اليد','كرة السلة هدفها تسجيل الكرة جوّه السلة.'],
 ['إيه اسم السد المصري المشهور جنوب مدينة أسوان؟','السد العالي','خزان القناطر','سد دمياط','السد العالي موجود جنوب أسوان على نهر النيل.'],
 ['إيه نوع الطاقة اللي الألواح الشمسية بتحولها لكهربا؟','ضوء الشمس','حرارة الأرض','صوت الرياح','الخلايا الشمسية بتحوّل طاقة الضوء لكهرباء.'],
 ['إيه اسم المادة اللي القلم الرصاص بيكتب بيها عادةً؟','الجرافيت','الرصاص المعدني','الفحم الخشبي','سن القلم الرصاص بيتكوّن عادة من الجرافيت، مش الرصاص.'],
 ['إيه من الحاجات دي بتتمدد لما تتجمد؟','المياه','الزيت','الزجاج','المياه بتتمدّد لما تتحول لتلج.'],
 ['اسم الكوكب اللي معروف بالكوكب الأحمر إيه؟','المريخ','زحل','نبتون','أكاسيد الحديد على سطح المريخ بتدّيه اللون الأحمر.'],
 ['في نظام قياس الوقت العادي، الدقيقة فيها كام ثانية؟','٦٠','١٠٠','٣٦','الدقيقة ٦٠ ثانية؛ ملّي ثانية جزء أصغر من الثانية.']
];

function bluffDeck(rounds,seen=[]){
 const all=bluffCards.map((_,id)=>id);
 const known=Array.isArray(seen)?seen:[];
 const selected=shuffled(all.filter(id=>!known.includes(id))).concat(shuffled(all.filter(id=>known.includes(id)))).slice(0,rounds);
 return {order:selected.map(id=>['bluff',id]),bluffSeen:[...new Set([...known.filter(id=>all.includes(id)&&!selected.includes(id)),...selected])].slice(-24)};
}

function bluffText(value){
 if(typeof value!=='string')return null;
 // Cap both the raw and canonical input, collapse whitespace, remove controls and bidi marks.
 if(value.length>216)return null;
 const text=value.normalize('NFKC').replace(/[\p{Cc}\p{Cf}]/gu,' ').replace(/\s+/g,' ').trim();
 return text.length>=1&&text.length<=72&&/[\p{L}\p{Nd}]/u.test(text)?text:null;
}

function bluffKey(value){
 return value.normalize('NFKC').toLowerCase().replace(/[\u064b-\u065f\u0670\u0640]/g,'')
   .replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه')
   .replace(/[٠-٩]/g,ch=>String(ch.charCodeAt(0)-0x660)).replace(/[۰-۹]/g,ch=>String(ch.charCodeAt(0)-0x6f0))
   .replace(/[^\p{L}\p{Nd}]/gu,'');
}

function bluffReset(r){r.bluff={stage:'write',options:[],correct:null};}

function bluffBeginVote(r,id,now){
 const [,truth,first,second]=bluffCards[id];
 const byKey=new Map([[bluffKey(truth),{text:truth,truth:true,authors:[]}]]);
 r.answers.forEach((text,player)=>{
   if(text===null)return;
   const key=bluffKey(text);
   if(!key||key===bluffKey(truth))return;
   const existing=byKey.get(key);
   if(existing)existing.authors.push(player);
   else byKey.set(key,{text,truth:false,authors:[player]});
 });
 // Give even a two-player room enough alternatives to make a real choice.
 // Authorless decoys avoid forcing someone to vote for their own submission.
 for(const decoy of [first,second]){
   if(byKey.size>=4)break;
   const key=bluffKey(decoy);
   if(!byKey.has(key))byKey.set(key,{text:decoy,truth:false,authors:[]});
 }
 const options=shuffled([...byKey.values()]);
 r.bluff={stage:'vote',options,correct:options.findIndex(option=>option.truth)};
 r.answers=r.names.map(()=>null);
 r.dueAt=now+answerWindow(r);
 r.reminded=false;
}

function bluffResults(r){
 const {options,correct}=r.bluff;
 return r.names.map((_,player)=>{
   const pick=r.answers[player];
   const found=pick===correct;
   const fooled=r.answers.reduce((count,voterPick,voter)=>count+Number(voter!==player&&voterPick!==null&&options[voterPick]?.authors.includes(player)),0);
   return {pick,correct:found,fooled,points:(found?2:0)+fooled};
 });
}

function bluffLeaderboard(r){
 const totals=r.names.map(()=>0);
 for(const entry of r.recap??[])if(entry?.kind==='bluff'&&Array.isArray(entry.bluffScores))
   entry.bluffScores.forEach((points,player)=>{if(player<totals.length&&Number.isFinite(points))totals[player]+=points;});
 return totals.map((points,player)=>({player,points})).sort((a,b)=>b.points-a.points||a.player-b.player);
}

function bluffFinish(r){
 const results=bluffResults(r);
 const correct=results.filter(row=>row.correct).length;
 const points=correct===r.names.length?2:correct>=Math.ceil(r.names.length/2)?1:0;
 finishRound(r,points);
 r.recap[r.round].bluffScores=results.map(row=>row.points);
}

function bluffWaiting(r){return r.names.flatMap((_,player)=>r.answers[player]===null?[player]:[]);}

function bluffView(r,i,result,id){
 const [prompt,,,,explanation]=bluffCards[id];
 const stage=r.bluff.stage;
 const base={...result,kind:'bluff',stage,prompt,selected:r.answers[i],count:r.answers.filter(answer=>answer!==null).length};
 if(r.phase==='reveal')return {...base,correct:r.bluff.correct,answers:r.bluff.options,results:bluffResults(r),leaderboard:bluffLeaderboard(r),explanation,earned:r.earned};
 if(stage==='write')return base;
 return {...base,options:r.bluff.options.map(option=>option.text),ownChoices:r.bluff.options.flatMap((option,index)=>option.authors.includes(i)?[index]:[])};
}

function updateBluff(r,i,b,now,id){
 if(!r.bluff||!bluffCards[id])return false;
 if(b.action==='close'&&i===0){
   if(r.bluff.stage==='write')bluffBeginVote(r,id,now);
   else bluffFinish(r);
   return true;
 }
 if(r.answers[i]!==null)return false;
 if(r.bluff.stage==='write'){
   if(b.action!=='bluff-write')return false;
   const text=bluffText(b.text);
   if(text===null)return false;
   r.answers[i]=text;
   if(r.answers.every(answer=>answer!==null))bluffBeginVote(r,id,now);
   return true;
 }
 if(b.action!=='bluff-vote'||!Number.isInteger(b.choice)||b.choice<0||b.choice>=r.bluff.options.length||r.bluff.options[b.choice].authors.includes(i))return false;
 r.answers[i]=b.choice;
 if(r.answers.every(answer=>answer!==null))bluffFinish(r);
 return true;
}
