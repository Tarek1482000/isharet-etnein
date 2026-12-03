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
const duration = 86400000;
const json = (body,status=200) => Response.json(body,{status,headers:{'Cache-Control':'no-store'}});
const pick = (pool,count) => {
 const options = pool.map((_,index) => index);
 return Array.from({length:count}, () => options.splice(Math.floor(Math.random()*options.length),1)[0]);
};
const sequence = () => {
 const [a,b,c,d] = pick(puzzles,4);
 const [e,f] = pick(matches,2);
 return [a,e,b,c,f,d];
};
const hex = bytes => [...crypto.getRandomValues(new Uint8Array(bytes))].map(n=>n.toString(16).padStart(2,'0')).join('');
const isMatch = round => round===1 || round===4;
const solver = (round, count) => [0,-1,1,2,-1,3][round] % count;
const view = (r,i) => {
 const {names,round,phase,score,guesses,chat,ready} = r;
 const result = {names,round,phase,score,guesses,chat,ready,i};
 if (i===0 && phase==='wait') result.inviteCode=r.inviteCode;
 if (phase==='wait' || phase==='end') return result;
 const id=r.order[round];
 if (isMatch(round)) {
   const [prompt,options]=matches[id];
   return {...result,kind:'match',prompt,options,selected:r.answers[i],reveal:phase==='reveal'?r.answers:null};
 }
 const [title,clue,options,answer]=puzzles[id];
 return {...result,kind:'puzzle',title,role:solver(round,names.length)===i?'solve':'guide',
   ...(solver(round,names.length)===i||phase==='reveal'?{options}:{}),
   ...(solver(round,names.length)!==i||phase==='reveal'?{clue}:{}),
   ...(phase==='reveal'?{answer,success:guesses.includes(answer)}:{})};
};
function update(r,i,b) {
 if(b.action==='start' && i===0 && r.phase==='wait' && r.names.length>=2){
   r.phase='play';
   return true;
 }
 if(b.action==='say' && r.names[1]) {
   const message=typeof b.message==='string'?b.message.trim().slice(0,180):'';
   if(!message) return false;
   r.chat=[...r.chat,{i,message}].slice(-20);
   return true;
 }
 if(b.action==='next' && b.round===r.round && r.phase==='reveal' && !r.ready[i]) {
   r.ready[i]=true;
   if(r.ready.every(Boolean)){
     r.round++;
     r.phase=r.round===6?'end':'play';
     r.answers=r.names.map(()=>null);r.ready=r.names.map(()=>false);r.guesses=[];
   }
   return true;
 }
 if(b.action==='again' && r.phase==='end' && !r.ready[i]){
   r.ready[i]=true;
   if(r.ready.every(Boolean)) Object.assign(r,{round:0,phase:'play',score:0,order:sequence(),ready:r.names.map(()=>false)});
   return true;
 }
 if(b.action!=='choose'||b.round!==r.round||r.phase!=='play'||!Number.isInteger(b.choice)||b.choice<0||b.choice>3) return false;
 if(isMatch(r.round)){
   if(r.answers[i]!==null) return false;
   r.answers[i]=b.choice;
   if(r.answers.every(x=>x!==null)){
     if(r.answers.every(answer=>answer===r.answers[0])) r.score+=2;
     r.phase='reveal';
   }
 } else {
   if(solver(r.round,r.names.length)!==i || r.guesses.includes(b.choice)) return false;
   r.guesses.push(b.choice);
   if(b.choice===puzzles[r.order[r.round]][3]){
     r.score+=3-r.guesses.length;r.phase='reveal';
   } else if(r.guesses.length===2) r.phase='reveal';
 }
 return true;
}
export default {
 async fetch(request,env) {
   const path=new URL(request.url).pathname;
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
   for(let attempt=0;attempt<6;attempt++){
     const row=await db.prepare('SELECT data,version FROM rooms WHERE id=? AND expires>=?').bind(b.id,now).first();
     if(!row) return json({error:'الأوضة انتهت أو الرابط غلط. افتحوا أوضة جديدة.'},404);
     const r=JSON.parse(row.data);
     // Older empty rooms reserved a second seat.
     if(r.phase==='wait' && r.names[1]===null){
       for(const field of ['names','keys','answers','ready']) r[field].pop();
     }
     if(b.action==='join'){
       if(r.phase!=='wait') return json({error:'اللعبة بدأت. افتحوا أوضة جديدة لو عايزين تلعبوا سوا.'},409);
       if(r.names.length>=4) return json({error:'الأوضة مليانة. الحد الأقصى ٤ لاعبين.'},409);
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
