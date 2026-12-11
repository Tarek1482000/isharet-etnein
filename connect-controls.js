function connectColumns(board,line,canDrop,attribute){
 const arabic=number=>number.toLocaleString('ar-EG');
 return '<div class="connect-columns" dir="ltr" role="group" aria-label="أعمدة اللعب">'+Array.from({length:7},(_,column)=>{
   const entries=Array.from({length:6},(_,row)=>row*7+column);
   const contents=entries.filter(index=>board[index]!==null).reverse().map(index=>board[index]===0?'أحمر':'أصفر');
   const label='عمود '+arabic(column+1)+(contents.length?'، من تحت لفوق: '+contents.join('، '):'، فاضي');
   return '<button type="button" '+attribute+'="'+column+'" aria-label="'+label+'" '+(canDrop(column)?'':'disabled')+
     '><span class="connect-number" aria-hidden="true">'+arabic(column+1)+'</span>'+entries.map(index=>
       '<span class="connect-slot" aria-hidden="true" data-piece="'+(board[index]??'empty')+'"'+(line.includes(index)?' data-win':'')+'></span>'
     ).join('')+'</button>';
 }).join('')+'</div>';
}
