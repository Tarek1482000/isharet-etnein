const patternModes=['code','memory'];
const patternSymbols=[0,1,2,3,4,5];
function patternDeck(mode,rounds,seen=[]){
 const combinations=patternSymbols.flatMap(a=>patternSymbols.filter(b=>b!==a).flatMap(b=>
   patternSymbols.filter(c=>c!==a&&c!==b).flatMap(c=>patternSymbols.filter(d=>d!==a&&d!==b&&d!==c).map(d=>''+a+b+c+d))));
 const fresh=shuffled(combinations.filter(item=>!seen.includes(item)));
 const selected=fresh.concat(shuffled(combinations.filter(item=>seen.includes(item)))).slice(0,rounds);
 return {order:selected.map(item=>[mode,item]),patternSeen:[...new Set([...seen.filter(item=>!selected.includes(item)),...selected])].slice(-348)};
}
function codeTurn(r){
 return ((r.codeNext??roleTurns(r,'code'))+r.guesses.length)%r.names.length;
}
function patternView(r,i,result,kind,answer){
 const reveal=r.phase==='reveal';
 const base={...result,kind,count:r.answers.filter(value=>value!==null).length,selected:r.answers[i],earned:r.earned};
 if(kind==='code'){
   return {...base,turn:codeTurn(r),nextTurn:(codeTurn(r)+1)%r.names.length,...(reveal?{pattern:answer}:{})};
 }
 return {...base,peekUntil:r.peekUntil,
   ...(reveal||Date.now()<r.peekUntil?{pattern:answer}:{}),
   ...(reveal?{submissions:r.answers,correct:r.answers.filter(value=>value===answer).length}:{}),
 };
}
function patternWaiting(r,kind){
 if(kind==='code')return [codeTurn(r)];
 return r.names.flatMap((_,i)=>r.answers[i]===null?[i]:[]);
}
function scoreCodeGuess(answer,guess){
 const remaining=Array(patternSymbols.length).fill(0);
 const outOfPlace=[];
 let exact=0,misplaced=0;
 for(let i=0;i<answer.length;i++){
   if(answer[i]===guess[i])exact++;
   else{
     remaining[Number(answer[i])]++;
     outOfPlace.push(Number(guess[i]));
   }
 }
 for(const symbol of outOfPlace){
   if(remaining[symbol]>0){remaining[symbol]--;misplaced++;}
 }
 return {exact,misplaced};
}
function updatePattern(r,i,b,now,kind,answer){
 if(b.action==='close'&&i===0){finishRound(r,0);return true;}
 const pass=kind==='memory'&&b.action==='memory-pass';
 if(!pass&&(b.action!=='pattern-submit'||typeof b.pattern!=='string'||!/^[0-5]{4}$/.test(b.pattern)||new Set(b.pattern).size!==4))return false;
 if(kind==='code'){
   if(i!==codeTurn(r)||r.guesses.some(item=>item.pattern===b.pattern))return false;
   const {exact,misplaced}=scoreCodeGuess(answer,b.pattern);
   r.guesses.push({pattern:b.pattern,exact,misplaced,i});
   if(exact===4||r.guesses.length===6)finishRound(r,exact===4?2:0);
   else {r.dueAt=now+answerWindow(r);r.reminded=false;}
   return true;
 }
 if(now<r.peekUntil||r.answers[i]!==null)return false;
 r.answers[i]=pass?'':b.pattern;
 if(r.answers.every(value=>value!==null)){
   const correct=r.answers.filter(value=>value===answer).length;
   finishRound(r,correct===r.names.length?2:correct>=Math.max(1,Math.ceil(r.names.length/2))?1:0);
 }
 return true;
}
