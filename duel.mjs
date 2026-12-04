const duelModes=['xo','connect4'];
function duelSize(kind){return kind==='xo'?[3,3,3]:[6,7,4];}
function duelPlayers(r){
 const first=(r.round+(r.match??0))%r.names.length;
 return [first,(first+1)%r.names.length];
}
function duelDeck(kind,rounds){return {order:Array.from({length:rounds},()=>[kind,null])};}
function duelReset(r,kind){const [rows,cols]=duelSize(kind);r.duel={board:Array(rows*cols).fill(null),moves:0,winner:null,line:[]};}
function duelTurn(r){return duelPlayers(r)[r.duel.moves%2];}
function duelLine(board,rows,cols,need,index){
 const mark=board[index], y=Math.floor(index/cols),x=index%cols;
 for(const [dy,dx] of [[0,1],[1,0],[1,1],[1,-1]]){
   const line=[index];
   for(const sign of [-1,1])for(let n=1;n<need;n++){
     const ny=y+dy*n*sign,nx=x+dx*n*sign;
     if(ny<0||ny>=rows||nx<0||nx>=cols||board[ny*cols+nx]!==mark)break;
     line.push(ny*cols+nx);
   }
   if(line.length>=need)return line;
 }
 return [];
}
function duelView(r,result,kind){return {...result,kind,...r.duel,players:duelPlayers(r),turn:duelTurn(r),earned:r.earned};}
function updateDuel(r,i,b,now,kind){
 if(b.action==='close'&&i===0){finishRound(r,0);return true;}
 const d=r.duel,[rows,cols,need]=duelSize(kind);
 if(b.action!=='duel-move'||i!==duelTurn(r)||b.step!==d.moves||!Number.isInteger(b.cell)||b.cell<0)return false;
 let index=b.cell;
 if(kind==='connect4'){
   if(index>=cols)return false;
   let row=rows-1;while(row>=0&&d.board[row*cols+index]!==null)row--;
   if(row<0)return false;
   index=row*cols+index;
 }
 if(index>=d.board.length||d.board[index]!==null)return false;
 d.board[index]=d.moves%2;d.moves++;
 d.line=duelLine(d.board,rows,cols,need,index);
 if(d.line.length){d.winner=i;finishRound(r,2);}
 else if(d.moves===d.board.length)finishRound(r,2);
 else{r.dueAt=now+answerWindow(r);r.reminded=false;}
 return true;
}
