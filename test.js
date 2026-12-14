const fs=require('fs'),vm=require('vm'),{createCanvas,Image}=require('@napi-rs/canvas'),canvas=createCanvas(1024,768)
const ctx={document:{getElementById:()=>canvas,addEventListener(){}},window:{addEventListener(){}},localStorage:{},requestAnimationFrame(){},Image,console,shot:n=>fs.writeFileSync(n+'.png',canvas.toBuffer('image/png'))}
vm.createContext(ctx)
for(let f of ['levels','play','interface','logic','chess','arcade','boot'])vm.runInContext(fs.readFileSync(f+'.js','utf8'),ctx)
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
 for(var i=0;i<names.length;i++)for(var d=0;d<3;d++)for(var l=0;l<10;l++){choose(i);D=d;L=l;start();g.hint();if(i===9&&!solve(crates[d*10+l]))throw Error("crate"); g.input(0,510,415,[510,415]);g.input(1,580,447,[510,415]);g.input(2,580,447,[510,415]);for(tick=0;tick<120&&mode=="play";tick++)g.step();if(l==9)paint();tests++}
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
 while(mode=='play'&&cnt++<30){g.hint();var oldDot=dot;var point;dot=function(x,y,r,col){if(r===21&&col==red)point=[x,y]};paint();dot=oldDot;assert(point,'missing hint');g.input(0,point[0],point[1]);point=null}
 assert(mode=='won','lights out')
 choose(11);D=F(i/10);L=i%10;start();for(tick=0;tick<45;tick++)g.step();assert(mode=='play','unstable towers')
 g.input(0,163,490);g.input(1,80,540);g.input(2,80,540);assert(g.flying,'launch');for(tick=0;tick<150&&mode=='play';tick++)g.step();assert(!g.flying||mode=='won','flight')
}
console.log('Rotation, lights, slingshot OK')
for(var k=0;k<30;k++){var a=crates[k],n=0;while(a[0][0]!=4&&n++<40)a=shifted(a,solve(a));if(n>=40)throw Error('solver')}
`,ctx),500)
