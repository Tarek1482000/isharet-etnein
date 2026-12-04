// Pure game rules shared by the arcade UI and automated tests.
export const W=600,H=420;
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
export const levels=[
 {start:[75,345,-Math.PI/2],target:[475,85,0],walls:[[120,100,75,165],[355,35,65,105],[355,180,65,115],[475,135,85,45]]},
 {start:[65,350,-Math.PI/2],target:[515,345,Math.PI/2],walls:[[100,35,115,100],[100,200,115,150],[300,80,70,210],[460,35,95,125],[465,250,45,55]]},
 {start:[75,350,-Math.PI/2],target:[500,75,0],walls:[[100,45,65,235],[235,135,70,245],[380,30,65,195],[470,120,100,65],[470,275,95,45]]}
];
const deliveries=[[500,345],[285,75],[70,75]];
export function newDrive(mode,level=0){
 const map=mode==='parking'?levels[level%levels.length]:{start:[65,345,-Math.PI/2],walls:[[130,100,85,150],[320,145,85,160],[450,40,100,155]],target:null};
 const [x,y,a]=map.start;
 return {mode,level,x,y,a,v:0,time:0,hits:0,stop:0,done:false,walls:map.walls,target:map.target,deliveries:mode==='delivery'?deliveries:[],checkpoint:0};
}
function collision(x,y,a,walls){
 // Test the car's four corners and center against map edges and parked vehicles.
 const points=[[0,0],[-15,-8],[-15,8],[15,-8],[15,8]];
 return points.some(([u,v])=>{const px=x+u*Math.cos(a)-v*Math.sin(a),py=y+u*Math.sin(a)+v*Math.cos(a);
   return px<8||px>W-8||py<8||py>H-8||walls.some(([wx,wy,w,h])=>px>wx&&px<wx+w&&py>wy&&py<wy+h);});
}
export function driveStep(s,input,dt){
 if(s.done)return s;
 dt=clamp(dt,0,.05);s.time+=dt;s.stop=Math.max(0,s.stop-dt);
 const throttle=Number(Boolean(input.up))-Number(Boolean(input.down));
 s.v=clamp(s.v+throttle*145*dt,-78,160);
 if(!throttle)s.v*=Math.pow(.035,dt);
 if(input.brake)s.v*=Math.pow(.003,dt);
 const turn=Number(Boolean(input.right))-Number(Boolean(input.left));
 const a=s.a+turn*2.75*dt*(s.v>=0?1:-1)*Math.min(1,Math.abs(s.v)/35);
 const x=s.x+Math.cos(a)*s.v*dt,y=s.y+Math.sin(a)*s.v*dt;
 if(collision(x,y,a,s.walls)){if(!s.stop){s.hits++;s.stop=.65;}s.v=0;}
 else{s.x=x;s.y=y;s.a=a;}
 if(s.mode==='parking'){
   const [tx,ty,heading]=s.target;
   const aligned=Math.abs(Math.cos(s.a-heading))>.94;
   const dx=s.x-tx,dy=s.y-ty,along=dx*Math.cos(heading)+dy*Math.sin(heading),across=-dx*Math.sin(heading)+dy*Math.cos(heading);
   if(Math.abs(along)<12&&Math.abs(across)<7&&aligned&&Math.abs(s.v)<9)s.done=true;
 }else{
   const target=s.deliveries[s.checkpoint];
   if(target&&Math.hypot(s.x-target[0],s.y-target[1])<29&&Math.abs(s.v)<25){s.checkpoint++;if(s.checkpoint===s.deliveries.length)s.done=true;}
 }
 return s;
}
export function driveScore(s){return Math.max(0,Math.round((s.mode==='parking'?1200:2400)-s.time*10-s.hits*70));}
export function newRace(){return {lane:1,x:1,time:0,distance:0,bot:0,speed:0,hits:0,done:false,cool:0,obstacles:Array.from({length:22},(_,i)=>({at:125+i*98,lane:(i*7+Math.floor(i/3))%3,hit:false}))};}
export function raceStep(s,input,dt){
 if(s.done)return s;dt=clamp(dt,0,.05);s.time+=dt;s.cool=Math.max(0,s.cool-dt);
 if(!s.cool){if(input.left||input.right){s.lane=clamp(s.lane+(input.right?1:-1),0,2);s.cool=.19;}}
 s.x+=(s.lane-s.x)*Math.min(1,dt*12);
 s.speed=clamp(s.speed+(input.brake?-220:input.up?110:45)*dt,45,205);
 s.distance+=s.speed*dt;s.bot+=145*dt;
 for(const o of s.obstacles)if(!o.hit&&Math.abs(o.at-s.distance)<24&&Math.abs(s.x-o.lane)<.42){o.hit=true;s.hits++;s.speed=48;}
 if(s.distance>=2400||s.bot>=2400){s.done=true;s.won=s.distance>=2400&&s.distance>=s.bot;}return s;
}
export function boardSize(kind){return kind==='xo'?[3,3,3]:[6,7,4];}
export function boardMoves(kind,board){const [rows,cols]=boardSize(kind);return kind==='xo'?board.flatMap((v,i)=>v===null?[i]:[]):Array.from({length:cols},(_,i)=>i).filter(i=>board[i]===null);}
export function boardPlay(kind,board,move,mark){
 if(!boardMoves(kind,board).includes(move))return null;
 const [rows,cols,need]=boardSize(kind),next=board.slice();let index=move;
 if(kind==='connect4'){let row=rows-1;while(next[row*cols+move]!==null)row--;index=row*cols+move;}
 next[index]=mark;const y=Math.floor(index/cols),x=index%cols;
 for(const [dy,dx] of [[0,1],[1,0],[1,1],[1,-1]]){const line=[index];for(const sign of [-1,1])for(let n=1;n<need;n++){
   const yy=y+dy*n*sign,xx=x+dx*n*sign;if(yy<0||yy>=rows||xx<0||xx>=cols||next[yy*cols+xx]!==mark)break;line.push(yy*cols+xx);
 }if(line.length>=need)return {board:next,winner:mark,line,done:true};}
 return {board:next,winner:null,line:[],done:next.every(v=>v!==null)};
}
export function botMove(kind,board,hard=true){
 const moves=boardMoves(kind,board);if(!moves.length)return null;
 if(!hard&&Math.random()<.45)return moves[Math.floor(Math.random()*moves.length)];
 function search(b,mark,depth){
   if(!depth)return 0;const legal=boardMoves(kind,b);if(!legal.length)return 0;
   let best=-Infinity;
   for(const move of legal){const next=boardPlay(kind,b,move,mark);const score=next.winner===mark?100+depth:next.done?0:-search(next.board,1-mark,depth-1);best=Math.max(best,score);}return best;
 }
 const center=kind==='xo'?4:3,depth=kind==='xo'?moves.length:4;
 return moves.map(move=>{const next=boardPlay(kind,board,move,1);return {move,score:next.winner===1?1000:next.done?0:-search(next.board,0,depth-1)-Math.abs(move-center)*.01};}).sort((a,b)=>b.score-a.score)[0].move;
}
