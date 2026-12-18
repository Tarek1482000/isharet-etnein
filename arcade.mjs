// Pure game rules shared by the arcade UI and automated tests.
export const W=600,H=420;
export const tableStars=[7,14,21];
export const pairDeckSizes=[4,8,12];
function flipPanel(board,index){
 const x=index%4,y=Math.floor(index/4);
 for(const [dx,dy] of [[0,0],[1,0],[-1,0],[0,1],[0,-1]]){
  if(x+dx>=0&&x+dx<4&&y+dy>=0&&y+dy<4){
   const target=(y+dy)*4+x+dx;
   board[target]=!board[target];
  }
 }
}
const slideNeighbors=index=>[index-3,index+3,index%3===0?-1:index-1,index%3===2?-1:index+1].filter(value=>value>=0&&value<9);
const solvedSlide=board=>board.every((tile,index)=>tile===(index+1)%9);
function slideTile(board,index){
 const empty=board.indexOf(0);
 if(!slideNeighbors(empty).includes(index))return false;
 [board[index],board[empty]]=[board[empty],board[index]];
 return true;
}
export function newTableGame(mode,players=1,seed,pairCount=8){
 const size=Number.isInteger(players)?Math.min(6,Math.max(1,players)):1;
 const rng=initialSeed(seed);
 const game={mode,seed:rng,rng,turn:0,moves:0,done:false,scores:Array(size).fill(0)};
 if(mode==='panels'){
  game.board=Array(16).fill(false);
  for(let i=0;i<5;i++)flipPanel(game.board,Math.floor(random(game)*16));
  if(!game.board.some(Boolean))flipPanel(game.board,5);
 }else if(mode==='pairs'){
  const pairs=pairDeckSizes.includes(pairCount)?pairCount:8;
  game.cards=Array.from({length:pairs*2},(_,i)=>i%pairs);
  for(let i=game.cards.length-1;i>0;i--){
   const j=Math.floor(random(game)*(i+1));
   [game.cards[i],game.cards[j]]=[game.cards[j],game.cards[i]];
  }
  game.open=[];game.matched=Array(game.cards.length).fill(false);
 }else if(mode==='slide'){
  game.board=[1,2,3,4,5,6,7,8,0];
  let previous=-1;
  for(let i=0;i<17;i++){
   const empty=game.board.indexOf(0);
   const moves=slideNeighbors(empty).filter(index=>index!==previous);
   slideTile(game.board,moves[Math.floor(random(game)*moves.length)]);
   previous=empty;
  }
 }else if(mode==='stones'){
  game.remaining=21;
 }else if(mode==='stars'){
  game.position=0;
 }else throw new RangeError('Unknown table game');
 return game;
}
export function moveTableGame(game,move){
 if(game.done)return false;
 if(game.mode==='panels'){
  if(!Number.isInteger(move)||move<0||move>=16)return false;
  flipPanel(game.board,move);game.moves++;
  game.done=!game.board.some(Boolean);
  return true;
 }
 if(game.mode==='slide'){
  if(!slideTile(game.board,move))return false;
  game.moves++;
  game.done=solvedSlide(game.board);
  return true;
 }
 if(game.mode==='stones'){
  if(![1,2,3].includes(move)||move>game.remaining)return false;
  game.remaining-=move;
  game.moves++;
  game.done=game.remaining===0;
  if(game.done)game.scores[game.turn]=1;
  else game.turn=(game.turn+1)%game.scores.length;
  return true;
 }
 if(game.mode==='stars'){
  if(![1,2,3].includes(move)||game.position+move>21)return false;
  game.position+=move;game.moves++;
  if(tableStars.includes(game.position))game.scores[game.turn]++;
  game.done=game.position===21;
  if(!game.done)game.turn=(game.turn+1)%game.scores.length;
  return true;
 }
 if(move==='next'&&game.open.length===2){
  game.open=[];game.turn=(game.turn+1)%game.scores.length;
  return true;
 }
 if(!Number.isInteger(move)||move<0||move>=game.cards.length||game.matched[move]||game.open.includes(move)||game.open.length===2)return false;
 game.open.push(move);
 if(game.open.length===2){
  game.moves++;
  const [a,b]=game.open;
  if(game.cards[a]===game.cards[b]){
   game.matched[a]=game.matched[b]=true;
   game.scores[game.turn]++;
   game.open=[];
   game.done=game.matched.every(Boolean);
  }
 }
 return true;
}
export function stoneBotMove(game){
 return game.remaining%4||1+Math.floor(random(game)*Math.min(3,game.remaining));
}
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
const approach=(value,target,rate,dt)=>value+clamp(target-value,-rate*dt,rate*dt);
export const levels=[
 {start:[75,345,-Math.PI/2],target:[475,85,0],walls:[[120,100,75,165],[355,35,65,105],[355,180,65,115],[475,135,85,45]]},
 {start:[65,350,-Math.PI/2],target:[515,345,Math.PI/2],walls:[[100,35,115,100],[100,200,115,150],[300,80,70,210],[460,35,95,125],[465,250,45,55]]},
 {start:[75,350,-Math.PI/2],target:[500,75,0],walls:[[100,45,65,235],[235,135,70,245],[380,30,65,195],[470,120,100,65],[470,275,95,45]]}
];
const deliveries=[[500,345],[285,75],[70,75]];
export function newDrive(mode,level=0){
 const map=mode==='parking'?levels[level%levels.length]:{start:[65,345,-Math.PI/2],walls:[[130,100,85,150],[320,145,85,160],[450,40,100,155]],target:null};
 const [x,y,a]=map.start;
 return {mode,level,x,y,a,v:0,time:0,hits:0,stop:0,blocked:null,done:false,walls:map.walls,target:map.target,deliveries:mode==='delivery'?deliveries:[],checkpoint:0};
}
function collision(x,y,a,walls){
 // Separating-axis test for a rotated rectangle against the garage walls.
 const c=Math.cos(a),n=Math.sin(a),rx=15*Math.abs(c)+8*Math.abs(n),ry=15*Math.abs(n)+8*Math.abs(c);
 if(x-rx<8||x+rx>W-8||y-ry<8||y+ry>H-8)return true;
 return walls.some(([wx,wy,w,h])=>{const dx=wx+w/2-x,dy=wy+h/2-y;
   return Math.abs(dx)<w/2+rx&&Math.abs(dy)<h/2+ry&&
     Math.abs(dx*c+dy*n)<15+w/2*Math.abs(c)+h/2*Math.abs(n)&&
     Math.abs(-dx*n+dy*c)<8+w/2*Math.abs(n)+h/2*Math.abs(c);
 });
}
export const drivingMaxSpeed=mode=>mode==='race'?168:mode==='parking'?78:95;
const speedLimit=input=>clamp(input.speedLimit??1,.35,1);
export function driveStep(s,input,dt){
 if(s.done)return s;
 dt=clamp(dt,0,.05);s.time+=dt;s.stop=Math.max(0,s.stop-dt);
 const pedals=input.up||input.down;
 const wheel=input.left||input.right;
 const autoSteer=!pedals&&!wheel&&Number.isFinite(input.heading);
 const turn=wheel?Number(Boolean(input.right))-Number(Boolean(input.left)):clamp(input.steer??0,-1,1);
 const speedBeforeTurn=Math.abs(s.v);
 const steering=(.72+.28*Math.min(speedBeforeTurn/22,1))*Math.max(.7,1-Math.max(0,speedBeforeTurn-22)/160);
 const difference=autoSteer?Math.atan2(Math.sin(input.heading-s.a),Math.cos(input.heading-s.a)):0;
 const turning=autoSteer&&Math.abs(difference)>.18;
 const throttle=pedals?Number(Boolean(input.up))-Number(Boolean(input.down)):clamp(input.throttle??0,-1,1);
 const target=input.brake||turning?0:throttle*(throttle<0?42:drivingMaxSpeed(s.mode))*speedLimit(input);
 const rate=input.brake||turning?260:!throttle||s.v*throttle<0?150:throttle>0?76:62;
 s.v=approach(s.v,target,rate,dt);
 const speed=Math.abs(s.v);
 const a=s.a+(autoSteer?clamp(difference,-4*dt,4*dt):turn*2.65*dt*(s.v<0?-1:1)*steering);
 const x=s.x+Math.cos(a)*s.v*dt,y=s.y+Math.sin(a)*s.v*dt;
 if(collision(x,y,a,s.walls)){
   if(speed>0&&!s.blocked){s.hits++;s.stop=.65;s.blocked={x:s.x,y:s.y};}
   s.v=0;
 }else{
   if(s.blocked&&(!throttle||Math.hypot(x-s.blocked.x,y-s.blocked.y)>4))s.blocked=null;
   s.x=x;s.y=y;s.a=a;
 }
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
export function driveScore(s){
 const base=s.mode==='parking'?1200:2400;
 const penalties=s.time*10+s.hits*70;
 return Math.max(s.done?100:0,Math.round(base-penalties));
}
export function newRace(difficulty='normal'){return {lane:1,x:1,time:0,distance:0,bot:0,speed:0,hits:0,done:false,cool:0,flash:0,botLane:2,botX:2,botSpeed:0,botHits:0,botCool:0,difficulty,obstacles:Array.from({length:22},(_,i)=>({at:125+i*98,lane:(i*7+Math.floor(i/3))%3,hit:false,botHit:false}))};}
export function raceStep(s,input,dt){
 if(s.done)return s;dt=clamp(dt,0,.05);s.time+=dt;s.cool=Math.max(0,s.cool-dt);
 const turn=input.right||input.left?Number(Boolean(input.right))-Number(Boolean(input.left)):Number.isInteger(input.lane)?Math.sign(input.lane-s.lane):0;
 if(!s.cool&&turn){s.lane=clamp(s.lane+turn,0,2);s.cool=.22;}
 s.x+=(s.lane-s.x)*Math.min(1,dt*15);
 const throttle=clamp(input.throttle??0,-1,1);
 const topSpeed=drivingMaxSpeed('race');
 const target=input.brake?32:Math.min(topSpeed*speedLimit(input),input.up?topSpeed:108+throttle*(throttle<0?76:60));
 s.speed=approach(s.speed,target,input.brake?220:s.speed>target?145:92,dt);
 s.distance+=s.speed*dt;s.flash=Math.max(0,s.flash-dt);
 // The computer has its own car, look-ahead, lane changes and collision state.
 s.botCool=Math.max(0,s.botCool-dt);
 if(!s.botCool){const threat=s.obstacles.find(o=>o.lane===s.botLane&&o.at>s.bot-12&&o.at<s.bot+105);
   if(threat){const lanes=[0,1,2].filter(v=>v!==s.botLane);lanes.sort((a,b)=>{const risk=lane=>Math.min(200,...s.obstacles.filter(o=>o.lane===lane&&o.at>s.bot-12).map(o=>o.at-s.bot));return risk(b)-risk(a);});s.botLane=lanes[0];s.botCool=.24;}}
 s.botX+=(s.botLane-s.botX)*Math.min(1,dt*10);
 const botTarget=s.difficulty==='easy'?103:s.difficulty==='hard'?150:130;
 s.botSpeed=clamp(s.botSpeed+clamp(botTarget-s.botSpeed,-220*dt,90*dt),45,botTarget);
 s.bot+=s.botSpeed*dt;
 for(const o of s.obstacles){
   if(!o.hit&&Math.abs(o.at-s.distance)<24&&Math.abs(s.x-o.lane)<.42){o.hit=true;s.hits++;s.speed=Math.min(s.speed,48);s.flash=.5;}
   if(!o.botHit&&Math.abs(o.at-s.bot)<24&&Math.abs(s.botX-o.lane)<.42){o.botHit=true;s.botHits++;s.botSpeed=48;}
 }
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

// Seeded, local-friendly arcade modes. State is deliberately plain data, so
// games can be replayed and tested independently of a browser or a DOM.
const initialSeed=seed=>Number.isInteger(seed)?seed>>>0:(Math.random()*0x100000000)>>>0;
function random(s){s.rng=(Math.imul(s.rng,1664525)+1013904223)>>>0;return s.rng/0x100000000;}
export const SNAKE_COLS=22,SNAKE_ROWS=15;
const sameCell=(a,b)=>a.x===b.x&&a.y===b.y;
function snakeFood(s){const occupied=new Set(s.body.map(p=>p.y*SNAKE_COLS+p.x));const open=[];
 for(let y=0;y<SNAKE_ROWS;y++)for(let x=0;x<SNAKE_COLS;x++)if(!occupied.has(y*SNAKE_COLS+x))open.push({x,y});
 return open.length?open[Math.floor(random(s)*open.length)]:null;
}
export function newSnake(seed){const rng=initialSeed(seed);const s={seed:rng,rng,body:[{x:6,y:7},{x:5,y:7},{x:4,y:7}],dir:{x:1,y:0},nextDir:{x:1,y:0},food:null,score:0,time:0,acc:0,interval:.17,done:false,won:false};s.food=snakeFood(s);return s;}
export function snakeStep(s,input={},dt=0){
 if(s.done)return s;dt=clamp(dt,0,.25);s.time+=dt;s.acc+=dt;
 const directions=[[input.up,0,-1],[input.down,0,1],[input.left,-1,0],[input.right,1,0]];
 for(const [active,x,y] of directions)if(active&&x*s.dir.x+y*s.dir.y===0){s.nextDir={x,y};break;}
 while(s.acc>=s.interval&&!s.done){s.acc-=s.interval;s.dir=s.nextDir;const head={x:s.body[0].x+s.dir.x,y:s.body[0].y+s.dir.y};const eat=s.food&&sameCell(head,s.food);
   if(head.x<0||head.x>=SNAKE_COLS||head.y<0||head.y>=SNAKE_ROWS||s.body.slice(0,eat?undefined:-1).some(p=>sameCell(p,head))){s.done=true;break;}
   s.body.unshift(head);if(eat){s.score+=100;s.interval=Math.max(.075,.17-(s.body.length-3)*.006);s.food=snakeFood(s);if(!s.food){s.won=true;s.done=true;}}
   else s.body.pop();
 }return s;
}

export const BREAKOUT_PADDLE_Y=379,BREAKOUT_PADDLE_W=112,BREAKOUT_BALL_R=7;
export function newBreakout(){const paddleX=W/2;
 return {paddleX,ball:{x:paddleX,y:BREAKOUT_PADDLE_Y-BREAKOUT_BALL_R-2,vx:0,vy:0},lives:3,score:0,bricks:Array.from({length:45},(_,i)=>({x:39+i%9*59,y:40+Math.floor(i/9)*27,w:52,h:20,alive:true,row:Math.floor(i/9)})),waiting:true,ready:true,time:0,done:false,won:false};
}
function resetBall(s){s.waiting=true;s.ready=false;s.ball={x:s.paddleX,y:BREAKOUT_PADDLE_Y-BREAKOUT_BALL_R-2,vx:0,vy:0};}
export function breakoutStep(s,input={},dt=0){
 if(s.done)return s;dt=clamp(dt,0,.05);s.time+=dt;
 const axis=Number(Boolean(input.right))-Number(Boolean(input.left)),half=BREAKOUT_PADDLE_W/2;
 s.paddleX=clamp(Number.isFinite(input.pointer)?input.pointer:s.paddleX+axis*420*dt,12+half,W-12-half);
 const launch=Boolean(input.up||input.brake);if(!launch)s.ready=true;
 const b=s.ball,r=BREAKOUT_BALL_R;
 if(s.waiting){b.x=s.paddleX;b.y=BREAKOUT_PADDLE_Y-r-2;if(launch&&s.ready){s.waiting=false;b.vx=145;b.vy=-238;}else return s;}
 const steps=Math.max(1,Math.ceil(dt/.008));
 for(let i=0;i<steps&&!s.waiting&&!s.done;i++){
   const oldX=b.x,oldY=b.y;b.x+=b.vx*dt/steps;b.y+=b.vy*dt/steps;
   if(b.x<r+9){b.x=r+9;b.vx=Math.abs(b.vx);}else if(b.x>W-r-9){b.x=W-r-9;b.vx=-Math.abs(b.vx);}
   if(b.y<r+9){b.y=r+9;b.vy=Math.abs(b.vy);}
   if(b.vy>0&&oldY+r<=BREAKOUT_PADDLE_Y&&b.y+r>=BREAKOUT_PADDLE_Y&&Math.abs(b.x-s.paddleX)<=half+r){
     b.y=BREAKOUT_PADDLE_Y-r-.2;const speed=Math.min(465,Math.hypot(b.vx,b.vy)*1.035),angle=clamp((b.x-s.paddleX)/half,-1,1)*1.08;
     b.vx=Math.sin(angle)*speed;b.vy=-Math.abs(Math.cos(angle)*speed);
     if(Math.abs(b.vx)<30)b.vx=axis<0?-30:30;
   }
   for(const brick of s.bricks){if(!brick.alive)continue;const nx=clamp(b.x,brick.x,brick.x+brick.w),ny=clamp(b.y,brick.y,brick.y+brick.h);
     if(Math.hypot(b.x-nx,b.y-ny)>r)continue;
     brick.alive=false;s.score+=50;
     if(oldY+r<=brick.y){b.y=brick.y-r-.1;b.vy=-Math.abs(b.vy);}else if(oldY-r>=brick.y+brick.h){b.y=brick.y+brick.h+r+.1;b.vy=Math.abs(b.vy);}else if(oldX+r<=brick.x){b.x=brick.x-r-.1;b.vx=-Math.abs(b.vx);}else if(oldX-r>=brick.x+brick.w){b.x=brick.x+brick.w+r+.1;b.vx=Math.abs(b.vx);}else b.vy=-b.vy;
     if(!s.bricks.some(v=>v.alive)){s.won=true;s.done=true;s.score+=s.lives*150;}break;
   }
   if(b.y>H+r){s.lives--;if(s.lives===0)s.done=true;else resetBall(s);}
 }return s;
}

export const REACTION_ROUNDS=5;
// Same UTC-day challenge for everybody, computed locally without a server or login.
export function dailyChallenge(day=Math.floor(Date.now()/86400000)){
 const choices=['snake','reaction','race','parking','delivery','breakout'];
 const index=((day%choices.length)+choices.length)%choices.length;
 return {game:choices[index],level:((Math.floor(day/choices.length)%3)+3)%3,difficulty:'normal',seed:Math.imul(day,2654435761)>>>0};
}
function reactionDelay(s){return .9+random(s)*2.2;}
export function newReaction(seed){const rng=initialSeed(seed),s={seed:rng,rng,phase:'wait',elapsed:0,delay:0,round:1,results:[],hitTimes:[],falseStarts:0,misses:0,score:0,time:0,done:false,last:null};s.delay=reactionDelay(s);return s;}
function reactionResult(s,ms,reason){
 s.results.push(ms);
 s.last={ms,reason};
 if(reason==='hit'){
  s.hitTimes.push(ms);
  s.score+=Math.max(1,Math.round(1000-ms));
 }
 s.phase='result';
 s.elapsed=0;
}
export function reactionPress(s){if(s.done)return s;
 if(s.phase==='wait'){s.falseStarts++;reactionResult(s,2500,'early');}
 else if(s.phase==='go'){reactionResult(s,Math.max(1,Math.round(s.elapsed*1000)),'hit');}
 return s;
}
export function reactionStep(s,dt=0){if(s.done)return s;dt=clamp(dt,0,.25);s.time+=dt;s.elapsed+=dt;
 if(s.phase==='wait'&&s.elapsed>=s.delay){s.elapsed-=s.delay;s.phase='go';}
 if(s.phase==='go'&&s.elapsed>=2.5){s.misses++;reactionResult(s,2500,'miss');}
 if(s.phase==='result'&&s.elapsed>=.85){if(s.results.length>=REACTION_ROUNDS){s.done=true;s.phase='finished';}else{s.round++;s.phase='wait';s.elapsed=0;s.delay=reactionDelay(s);}}
 return s;
}
