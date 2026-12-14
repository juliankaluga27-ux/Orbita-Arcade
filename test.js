const fs=require('fs'),vm=require('vm'),{createCanvas,Image}=require('@napi-rs/canvas'),canvas=createCanvas(1024,768)
const ctx={document:{getElementById:()=>canvas,addEventListener(){}},window:{addEventListener(){}},localStorage:{},requestAnimationFrame(){},Image,console,shot:n=>fs.writeFileSync(n+'.png',canvas.toBuffer('image/png'))}
vm.createContext(ctx)
for(let f of ['levels','play','interface','logic','chess','online','arcade','boot'])vm.runInContext(fs.readFileSync(f+'.js','utf8'),ctx)
setTimeout(()=>vm.runInContext(`
function assert(x,s){if(!x)throw Error(s)}
function tap(x,y){input(0,x,y,0);input(2,x,y,0);paint()}
function count(z,d){return !d?1:chessMoves(z).reduce(function(s,m){return s+count(chessNext(z,m),d-1)},0)}
assert(count(chessStart(),3)==8902,'chess')
assert(loaded==2,'load')
var tests=0
for(var por=0;por<2;por++){
 innerWidth=por?768:1024;innerHeight=por?1024:768;resize();go('home');pan=0;paint();shot('menu'+por);tap(170,210);shot('select'+por);tap(412,por?877:622);assert(mode=='play','tap')
 tap(42,38);assert(mode=='pause','pause');tap(por?378:460,por?637:557);assert(mode=='home','home')
 input(0,200,650,0);input(1,200,290,0);input(2,200,290,0);paint();assert(pan>0,'scroll');shot('list'+por)
 for(var i=0;i<names.length;i++){choose(i);D=0;L=0;start();paint();shot('g'+por+'_'+i)}
 choose(27);chooseMode(false);paint();shot('score'+por)
 tap(por?535:780,por?572:50);assert(!classic(27),'stages button');shot('stages'+por)
 tap(por?187:500,por?572:50);assert(isEndless(),'endless button')
 for(var i=0;i<names.length;i++)if(hasModes(i))for(var d=0;d<3;d++){
   choose(i);chooseMode(false);D=d;start();assert(classic(i)&&L==0,'classic start')
   g.input(0,512,453,[512,453]);for(tick=0;tick<155&&mode=='play';tick++)g.step();paint()
   if(mode=='play')end(false);paint();tests++
 }
 for(var i=0;i<names.length;i++)if(hasModes(i))save['stages'+i]=true
 for(var i=0;i<names.length;i++)for(var d=0;d<difficultyCount(i);d++)for(var l=0;l<10;l++){choose(i);D=d;L=l;start();g.hint();if(i===9&&!solve(crates[d*10+l]))throw Error("crate"); g.input(0,510,415,[510,415]);g.input(1,580,447,[510,415]);g.input(2,580,447,[510,415]);for(tick=0;tick<120&&mode=="play";tick++)g.step();if(l==9)paint();tests++}
}
console.log(tests)
choose(27);chooseMode(false)
for(var difficulty=0;difficulty<3;difficulty++){
 D=difficulty;start();g.score=9200+D;end(false)
}
save=JSON.parse(localStorage.orbit2)
assert(isEndless(),'remember classic')
for(var difficulty=0;difficulty<3;difficulty++){
 D=difficulty;assert(save[bestKey()]==9200+D,'score by difficulty')
}
chooseMode(true);save=JSON.parse(localStorage.orbit2)
assert(!classic(27),'remember stages')
console.log('Mode and records OK')
var galaxyFn=games[27]
games[27]=eval('('+String(galaxyFn).replace('o.step=function(){','o.step=function(){o.enemies=en;')+')')
for(var variant=0;variant<2;variant++){
 choose(27);chooseMode(variant==1);D=L=0;start();seed=7777;g.input(0,512)
 for(tick=1;tick<12000&&mode=='play';tick++){
   var e=(g.enemies||[])[0]
   if(e)g.input(1,e.kind==3?512:e.x)
   if(g.wave==5&&variant==0){paint();shot('boss');break}
   g.step()
 }
 console.log('Galaxy simulation',variant,mode,g.wave,g.score,g.lives)
 if(variant==0)assert(g.wave>=5,'boss wave')
 else assert(mode=='won','stage boss')
}
games[27]=galaxyFn
for(var i=0;i<names.length;i++){
 choose(i);start()
 for(var turn=0;turn<2;turn++){
 innerWidth=turn?768:1024;innerHeight=turn?1024:768;resize();paint();assert(mode=='pause','rotate '+i);tap(turn?380:508,turn?528:400);assert(mode=='play','resume '+i)}
}
for(var i=0;i<30;i++){
 choose(20);D=F(i/10);L=i%10;start();var cnt=0
 while(mode=='play'&&cnt++<45){g.hint();var oldDot=dot;var point;dot=function(x,y,r,col){if(r===21&&col==red)point=[x,y]};paint();dot=oldDot;assert(point,'missing hint');g.input(0,point[0],point[1]);point=null}
 assert(mode=='won','lights out')
 if(i>=10)continue
 choose(11);D=0;L=i%10;start();for(tick=0;tick<45;tick++)g.step();assert(mode=='play','unstable towers')
 g.input(0,163,490);g.input(1,80,540);g.input(2,80,540);assert(g.flying,'launch');for(tick=0;tick<150&&mode=='play';tick++)g.step();assert(!g.flying||mode=='won','flight')
}
console.log('Rotation, lights, slingshot OK')
choose(14);D=3;L=0;start();paint();shot('sudoku-very-easy')
assert(sud.slice(30).every(function(pair){return pair[1].filter(function(v){return v==0}).length<=21}),'very easy sudoku')
choose(11);paint();assert(buttons.length==12,'slingshot level menu')
choose(9);D=1;L=7;start();paint();shot('unblock-wood')
choose(18);save.chessMode='online';paint();shot('online-menu')
var incoming=[],sent=[],roomSide=0,joined=false,rev=0,cs=chessStart(),code='ABCD1234'.replace('1','7'),over=false
function fixture(action){
 var data={ok:true,game:'chess',code:code,side:roomSide,joined:joined,revision:rev,
   state:{board:cs.a.map(function(p){return p>0?'pnbrqk'[p-1].toUpperCase():p<0?'pnbrqk'[-p-1]:''}),turn:cs.turn==1?0:1,over:over,seconds:0,draw_offer:null,rematch_offer:null},
   legal:chessMoves(cs).map(function(m){return {from:m[0],to:m[1]}})}
 if(action=='create'||action=='join')data.token=new Array(65).join('a')
 return data
}
window.confirm=function(){return true}
inkRequest=function(payload,done){
 sent.push(payload)
 if(payload.action=='move'){
   assert(payload.revision==rev,'server revision')
   assert(chessMoves(cs).some(function(m){return m[0]==payload.move.from&&m[1]==payload.move.to}),'legal move')
   cs=chessNext(cs,[payload.move.from,payload.move.to])
   rev++
 }
 done(null,fixture(payload.action),200)
}
openInkChess('create');paint()
assert(readInkRoom().code==code&&sent[0].action=='create','create and save room')
joined=true;rev++;var realDate=Date;Date={now:function(){return 1e15}}
g.step();paint()
g.input(0,551.5,616.5);g.input(0,551.5,458.5)
assert(sent[sent.length-1].move.from==52&&sent[sent.length-1].move.to==36,'white e4')
cs=chessNext(cs,[12,28]);rev++;Date={now:function(){return 1e15+2400}};g.step();paint()
assert(g.info.indexOf(code)>=0,'synchronized position')
go('select');openInkChess('resume');assert(sent[sent.length-1].action=='state','resume room')
paint();var leaveButton=buttons.filter(function(b){return b[1]==828&&b[0]>300})[0]
if(leaveButton)leaveButton[4]()
else {var b=buttons.filter(function(b){return b[1]==370})[0];if(b)b[4]()}
if(readInkRoom())storeInkRoom(null)
roomSide=1;cs=chessNext(chessStart(),[52,36]);rev++;openInkChess('join',code);paint()
g.input(0,472.5,616.5);g.input(0,472.5,458.5)
assert(sent[sent.length-1].move.from==12&&sent[sent.length-1].move.to==28,'black e5 from rotated board')
shot('online-board')
Date=realDate
console.log('Chess API contract: create, poll, moves for both sides, resume and join')

var source=String(games[6]).replace('o.step=function(){','o.platforms=platforms;o.state=function(){return [x,y,velocity,vy,grounded]};o.step=function(){')
games[6]=eval('('+source+')')
for(var difficulty=0;difficulty<3;difficulty++)for(var level=0;level<10;level++){
 choose(6);D=difficulty;L=level;start()
 var targets=g.platforms,index=0,destination=null
 for(tick=0;tick<8000&&mode=='play';tick++){
   var s=g.state(),x=s[0],y=s[1],ground=s[4],p=targets[index],next=targets[index+1]
   if(ground){
     for(var j=index+1;j<targets.length;j++) if(x>=targets[j].x-10&&x<=targets[j].x+targets[j].w+10){index=j;p=targets[j];next=targets[j+1];break}
     active.move=[214,700]
     destination=null
     var danger=p.x+p.w*.56-p.spikes*.5-17
     if(p.spikes&&x>=danger-31&&x<=danger){
       destination=p.x+p.w*.56+p.spikes*.5+36
       g.input(0,890)
     }else if(next&&x>=p.x+p.w-12){
       destination=next.x+(next.spikes?23:53)
       g.input(0,890)
     }
   }else if(destination!=null){
     var glide=s[2]*1.86
     if(x+glide>destination-3)delete active.move
     else active.move=[214,700]
   }
   g.step()
 }
 assert(mode=='won','bouncy ball route '+difficulty+'/'+level)
}

console.log('All 30 Bouncy Ball routes completed')

for(var k=0;k<30;k++){var a=crates[k],n=0;while(a[0][0]!=4&&n++<40)a=shifted(a,solve(a));if(n>=40)throw Error('solver')}
`,ctx),500)
