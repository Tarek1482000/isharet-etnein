const storyOpenings=[
 'أول ما فتحنا الباب، سمعنا حد بيقول «أخيرًا وصلتوا».',
 'الموبايل رنّ، والاسم اللي على الشاشة كان «أنا من بكرة».',
 'أوردر الأكل وصل، بس الكيس كان بيتحرّك.',
 'في نص الفرح، العريس نادى على قطة عشان تمسك المايك.',
 'السواق وقف وقال «من هنا الأدوار هتتبدّل».',
 'المرآة ابتسمت قبل ما حد يبتسم قدّامها.',
 'صحينا لقينا الشارع كله لابس نفس الشراب.',
 'فتحنا الشنطة وطلع منها صوت بيقول «اقفلوا النور».',
 'آخر راكب في القطر ساب ورقة مكتوب عليها اسمنا.',
 'الدي جي أعلن إن الأغنية الجاية هتغيّر الجو حرفيًا.',
 'طلبنا قهوة. الجرسون رجع بخريطة.',
 'رجعنا البيت ولقينا الباب عليه لافتة «التصوير بدأ».'
];
const plotWords=['بطريق','شبشب','مغناطيس','ملوخية','مظلة','كلاكس','مفتاح','ديناصور','طبق','تذكرة','شمعة','مكنسة'];
function storyDeck(rounds,seen=[]){
 const all=storyOpenings.flatMap((_,scene)=>plotWords.map((_,word)=>scene*plotWords.length+word));
 const cards=shuffled(all.filter(id=>!seen.includes(id))).concat(shuffled(all.filter(id=>seen.includes(id)))).slice(0,rounds);
 return {order:cards.map(id=>['story',id]),storySeen:[...new Set([...seen.filter(id=>!cards.includes(id)),...cards])].slice(-132)};
}
function storyTurn(r){
 return (roleTurns(r,'story')*storyLength(r)+r.storyLines.length)%r.names.length;
}
function storyLength(r){
 return Math.max(3,Math.min(4,r.names.length));
}
function storyWord(id,step){
 return plotWords[(id%plotWords.length+step*5)%plotWords.length];
}
const storyTwists=[
 'حوّل الموقف لمقلب.','خلّي حاجة عادية تتكلم.','اكتب اللي حصل من وجهة نظر شخصية تانية.',
 'خلّي اللي باين إنه مشكلة يطلع هو الحل.','ادخل شخصية محدش كان متوقعها.',
 'خلّي القصة تتحوّل من موقف جاد لحاجة مضحكة.'
];
const storyEndings=['اختمها بكشف سر.','اقفل الحكاية بمفاجأة مضحكة.','حوّل حاجة في آخر جملة لمفاجأة في النهاية.'];
function storyTwist(id,step,steps){
 if(step===steps-1)return storyEndings[id%storyEndings.length];
 return storyTwists[(id+Math.floor(id/plotWords.length)+step)%storyTwists.length];
}
function storyView(r,i,result,id){
 const reveal=r.phase==='reveal';
 const turn=storyTurn(r);
 const opening=storyOpenings[Math.floor(id/plotWords.length)];
 const previous=r.storyLines.findLast(entry=>entry.line)?.line??opening;
 const step=r.storyLines.length,steps=storyLength(r);
 return {...result,kind:'story',turn,step,steps,
   ...(reveal?{opening,lines:r.storyLines,earned:r.earned}:turn===i?{previous,keyword:storyWord(id,step),twist:storyTwist(id,step,steps)}:{})};
}
function updateStory(r,i,b,now,id){
 if(b.action==='close'&&i===0){finishRound(r,r.storyLines.some(entry=>entry.line)?1:0);return true;}
 if(i!==storyTurn(r)||b.step!==r.storyLines.length)return false;
 const skip=b.action==='story-pass';
 const line=typeof b.line==='string'?b.line.trim().replace(/\s+/g,' '):'';
 const words=wordKey(line).match(/\p{L}+/gu)??[];
 const keyword=wordKey(storyWord(id,r.storyLines.length));
 if(!skip&&(b.action!=='story-add'||line.length>130||words.length<2||!words.some(word=>word===keyword||word==='ال'+keyword)))return false;
 r.storyLines.push({i,line:skip?'':line});
 if(r.storyLines.length===storyLength(r)){
   const count=r.storyLines.filter(entry=>entry.line).length;
   finishRound(r,count===storyLength(r)?2:count>0?1:0);
 }else{
   r.dueAt=now+answerWindow(r);
   r.reminded=false;
 }
 return true;
}
