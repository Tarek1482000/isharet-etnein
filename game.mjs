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
const pick = (pool,count) => {
 const options = pool.map((_,index) => index);
 return Array.from({length:count}, () => options.splice(Math.floor(Math.random()*options.length),1)[0]);
};
const sequence = () => {
 const choices = {
   puzzle:pick(puzzles,3), match:pick(matches,3), quiz:pick(quizzes,2), estimate:pick(estimates,2)
 };
 return ['puzzle','match','quiz','estimate','puzzle','match','quiz','estimate','puzzle','match']
   .map(kind=>[kind,choices[kind].shift()]);
};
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
   const correct=group.filter(value=>value===quizzes[id][2]).length;
   return correct>=majority?2:correct>=Math.ceil(r.names.length/2)?1:0;
 }
 const [,target,margin]=estimates[id];
 const close=group.filter(value=>Math.abs(value-target)<=margin).length;
 return close>=majority?2:close>=Math.ceil(r.names.length/2)?1:0;
}
const view = (r,i) => {
 const {names,round,phase,score,guesses,chat,ready} = r;
 const visibleChat=chat.filter(message=>message.to==null||message.i===i||message.to===i);
 const result = {names,round,phase,score,guesses,chat:visibleChat,ready,i,total:r.order.length,capacity};
 if (i===0 && phase==='wait') result.inviteCode=r.inviteCode;
 if (phase==='wait' || phase==='end') return result;
 const [kind,id]=cardAt(r,round);
 if (kind!=='puzzle') {
   const reveal=phase==='reveal';
   const count=r.answers.filter(value=>value!==null).length;
   const shared={...result,kind,selected:r.answers[i],count,reveal:reveal?r.answers:null,earned:reveal?(r.earned??tally(r,kind,id)):null};
   if (kind==='estimate') {
     const [prompt,target,margin,explanation]=estimates[id];
     return {...shared,prompt,margin,...(reveal?{target,explanation}:{})};
   }
   const [prompt,options,answer,explanation]=(kind==='match'?matches:quizzes)[id];
   return {...shared,prompt,options,...(reveal&&kind==='quiz'?{answer,explanation}:{})};
 }
 const [title,clue,options,answer]=puzzles[id];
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
     chatEntry.message=puzzles[id][1];
   }
   r.chatId=chatEntry.id;
   r.chat=[...r.chat,chatEntry].slice(-60);
   return true;
 }
 if(b.action==='again' && r.phase==='end'){
   r.ready[i]=true;
   if(i===0||r.ready.every(Boolean)){
     const solved=r.order.filter((_,index)=>cardAt(r,index)[0]==='puzzle').length;
     Object.assign(r,{round:0,phase:'play',score:0,order:sequence(),turnOffset:((r.turnOffset??0)+solved)%r.names.length});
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
   if(b.choice===puzzles[id][3]) finishRound(r,3-r.guesses.length);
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
     const r={names:[name],keys:[token],inviteCode:hex(6),phase:'wait',round:0,score:0,order:sequence(),answers:[null],guesses:[],ready:[false],chat:[]};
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
