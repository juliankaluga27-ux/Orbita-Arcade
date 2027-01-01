games[18]=function(o){
  var b=board(8,8,79,196,103),view={},asked=null,altered=false,z=chessStart(),sel=-1,tip=-1,hist=[],played=[],delay=0,promo=null,reply=null,thinking=false,last=null,info='',local=!!save.localChess||!!o.net,askedAt=0,clock=null,times=[],before=0
  o.local=local
  o.freeHints=!!save.arrows
  // The clock starts with White's first move, as in the online rooms.
  var black=o.net&&o.net.side==1
  if(black)b=turnedBoard(b,64)
  o.netTurn=function(){return z.turn>0?0:1}
  o.netMove=function(m){play(m)}
  function setClock(){clock=local&&!o.net&&save.clockTime?{left:[save.clockTime,save.clockTime],add:save.clockAdd||0}:null}
  setClock()
  function runClock(){
    var now=Date.now(),gone=(now-before)/1000,k=z.turn>0?0:1
    before=now
    // A long gap means the game was paused or the app was in the background.
    if(!clock||!hist.length||gone>1.5)return
    clock.left[k]=M.max(0,clock.left[k]-gone)
    dirty=true
    if(clock.left[k])return
    var alone=z.a.every(function(v){return v*z.turn>=0||A(v)==6})
    promo=null
    o.result=alone?'Koniec czasu • remis':z.turn<0?'Koniec czasu • wygrywają białe':'Koniec czasu • wygrywają czarne'
    end(true)
  }
  var legal=chessMoves(z)
  if(!local&&stockfishLevel(D))wakeStockfish(function(){})
  function play(m,freeMove){
    if(o.net)o.net.done(m,z.turn>0?1:0)
    var kingCaptured=A(z.a[m[1]])==6
    hist.push(z);
    played.push(m)
    times.push(clock?clock.left.slice():null)
    if(clock)clock.left[z.turn>0?0:1]+=clock.add
    if(freeMove){
      altered=true
      var tiles=z.a.slice()
      var piece=tiles[m[0]]
      tiles[m[1]]=A(piece)==1&&(m[1]<8||m[1]>=56)?5*z.turn:piece
      tiles[m[0]]=0
      z={a:tiles,turn:-z.turn,castle:0,ep:-1,half:0}
    }else z=chessNext(z,m);
    sel=tip=-1;
    last=m
    promo=null;
    dirty=true;
    sound('point')
    if(kingCaptured){o.result='Koniec partii';return end(z.turn<0||local)}
    legal=chessMoves(z)
    if(!legal.length&&checked(z)){
      o.result=z.turn<0?'Mat • wygrywają białe':'Mat • wygrywają czarne';
      o.winner=z.turn<0?0:1
      return end(local||z.turn<0)
    }
    var material=z.a.filter(function(v){
      return v&&A(v)!=6
    })
    if(!legal.length||z.half>=100||!material.length||material.length==1&&[2,3].indexOf(A(material[0]))>=0||hist.filter(function(t){
      return t.turn==z.turn&&t.castle==z.castle&&t.ep==z.ep&&t.a.join()==z.a.join()
    }).length>=2){
      o.result='Remis';
      o.winner=-1
      o.penalty=2;
      return end(true)
    }
    if(z.turn<0&&!local)delay=12
  }
  // Positions since the last capture or pawn move, for spotting repetitions.
  function line50(steps){return z.half?(steps?played:hist).slice(-z.half):[]}
  o.probe=function(){return {z:z,legal:legal,thinking:thinking,view:view}}
  o.play=play
  // Hidden engine settings: advantage bar and best move for the current position.
  function watch(){
    if(o.net&&!o.net.mine())return
    if(!(save.lab&&lab('bar'))&&!showBest()||view.z===z||asked===z&&Date.now()-askedAt<5000||delay||thinking||!legal.length)return
    var at=asked=z
    askedAt=Date.now()
    function got(answer){if(g===o&&z===at&&answer){view={z:at,score:answer.score*at.turn,move:answer.move};dirty=true}}
    // After a free Hacket move only the Orbita engine accepts the position.
    if(altered)return askChess({game:'chess',position:z,past:line50(),depth:24,ms:350,judge:true,style:1},null,got)
    judgeChess(z,line50(),line50(true),350,got)
  }
  // The finished game, position by position, for the review screen.
  o.review=function(){
    if(altered||!played.length)return null
    return chessReview(hist.concat([z]),played.slice(),function(turn){return o.net?(turn>0)!=!!black:local||turn>0},black)
  }
  o.keep=function(){return delay||thinking||promo||reply?null:[z,hist,played,altered,clock,times]}
  o.restore=function(q){z=q[0];hist=q[1];played=q[2];altered=q[3];if(q.length>4){clock=q[4];times=q[5]}last=played[played.length-1]||null;legal=chessMoves(z);sel=tip=-1}
  o.step=function(){
    runClock()
    if(mode!='play')return
    watch()
    if(reply){
      var answer=reply
      reply=null
      thinking=false
      info=engineNote(answer)
      play(answer.move)
    }else if(delay&&!--delay){
      thinking=true
      dirty=true
      if(D==0&&rand(4)==0){reply={move:legal[rand(legal.length)]};return}
      var limits=engineLimits(D,18),strength=stockfishLevel(D)
      // After a free Hacket move the other king may stand in check, which only the Orbita engine accepts.
      if(attacked(z.a,z.a.indexOf(-z.turn*6),z.turn))strength=null
      askChess({game:'chess',position:z,past:line50(),line:line50(true),depth:limits.depth,ms:limits.ms,elo:limits.elo},strength,function(answer){if(g===o)reply=answer||{move:legal[0]}})
    }
  }
  o.input=function(t,x,y){
    if(t||delay||thinking||promo)return;
    var i=b.at(x,y); if(i<0)return
    var m=legal.filter(function(v){
      return v[0]==sel&&v[1]==i
    })
    if(m.length>1){
      promo=m;
      return
    }
    if(m.length)return play(m[0]);
    if(hacketAdmin&&!o.net&&sel>=0&&i!=sel&&z.a[i]*z.turn<=0){
      return play([sel,i,0],true)
    }

    sel=z.a[i]*z.turn>0?i:-1;
    tip=-1
  }
  o.hint=function(){
    if(delay||thinking||promo)return;
    if(stockfishReady()&&!attacked(z.a,z.a.indexOf(-z.turn*6),z.turn)){
      var at=z
      say('Stockfish szuka ruchu…')
      return askChess({game:'chess',position:z,past:line50(),line:line50(true),depth:12,ms:400},{elo:0,ms:500},function(answer){
        if(g!==o||z!==at||!answer)return
        sel=answer.move[0];tip=answer.move[1]
        notice=''
        dirty=true
      })
    }
    var m=chessBest(z,line50(),400);
    if(m){sel=m[0];tip=m[1]}
  }
  o.draw=function(){
    o.info=(z.turn==1?'Białe':local?'Czarne':'Komputer myśli…')+(checked(z)?'  •  Szach':'');
    drawChess(z,last,null,sel,tip,black)
    if(view.move&&(!o.net||o.net.mine())){
      if(save.lab&&lab('bar')&&(!o.net||lab('online')))evalBar(150,103,632,view.score,'M')
      if(showBest()&&view.z===z&&mode=='play'&&!promo)moveArrow(b.x(view.move[0]),b.y(view.move[0]),b.x(view.move[1]),b.y(view.move[1]))
    }
    legal.forEach(function(m){
      if(m[0]==sel)dot(b.x(m[1]),b.y(m[1])+(z.a[m[1]]?26:0),m[1]==tip?13:9,m[1]==tip?red:'#198276')
    })
    if(quiet()&&z.turn>0&&!delay&&!thinking&&!promo){
      if(o.coachBoard!==z){o.coachBoard=z;o.coachMove=chessBest(z,line50(),180)}
      if(o.coachMove)[0,1].forEach(function(k){whisper(b.x(o.coachMove[k])+33,b.y(o.coachMove[k])-33)})
    }
    if(clock)drawClocks(clock.left,mode=='play'&&hist.length?z.turn>0?0:1:-1,0)
    if(promo)promo.forEach(function(m,i){
      btn(838,178+i*70,172,54,['','','Skoczek','Goniec','Wieża','Hetman'][m[2]],function(){
        play(m)
      })
    })
    else if(!o.net){
      if((info||D==3)&&!local&&!portrait)txt(D==3?'Bot: Elo '+eloOf(18):info,925,226,18,white,'center',180)
      btn(837,260,175,55,'Cofnij',function(){
        if(hist.length){
          stopEngine()
          reply=last=null
          thinking=false
          z=hist.pop();
          played.pop()
          var back=times.pop()
          if(clock&&back)clock.left=back
          promo=null
          if(!local&&z.turn<0&&hist.length){z=hist.pop();played.pop();times.pop()}
          delay=0;
          sel=tip=-1;
          legal=chessMoves(z)
        }
      })
      btn(837,340,175,55,local?'Tryb z botem':'Graj we dwoje',function(){
        if(!hist.length){
          local=o.local=save.localChess=!local;
          save.chessMode=local?'local':'bot';
          setClock()
          persist()
        }else say('Wybierz tryb przed pierwszym ruchem.')
      })
    }
  }
}

// The board with pieces. Black sits at the bottom when flip is set.
function drawChess(z,last,best,sel,tip,flip){
  var b=board(8,8,79,196,103)
  b.base()
  function at(i){return flip?63-i:i}
  z.a.forEach(function(p,i){
    var k=at(i),x=b.x(k),y=b.y(k),light=(k+F(k/8))%2==0
    box(x-39.5,y-39.5,79,79,i==sel?gold:i==tip?mint:last&&(last[0]==i||last[1]==i)?light?'#e3cf7c':'#b89a4a':light?'#f0dbb7':'#aa805d')
    if(p)drawChessFigure(p,x,y)
    if(k>=56)txt('abcdefgh'[i%8],x+30,y+30,12,navy);
    if(k%8==0)txt(8-F(i/8),x-30,y-29,12,navy)
  })
  if(best)moveArrow(b.x(at(best[0])),b.y(at(best[0])),b.x(at(best[1])),b.y(at(best[1])))
}
// A game, position by position, for the review screen.
function chessReview(all,moves,mine,flip){
  return {all:all,moves:moves,mark:'M',side:function(i){return all[i].turn},mine:function(i){return mine(all[i].turn)},
    name:function(m){return squareName(m[0])+'–'+squareName(m[1])+(m[2]?' = '+['','','S','G','W','H'][m[2]]:'')},
    ask:function(i,done){
      var p=all[i],from=M.max(0,i-p.half)
      if(!chessMoves(p).length)return done({score:checked(p)?-30000:0})
      judgeChess(p,all.slice(from,i),moves.slice(from,i),220,done)
    },
    draw:function(i,best){drawChess(all[i],i?moves[i-1]:null,best,-1,-1,flip)}}
}
// Rebuilds a game from the boards that an online room sent.
function chessFromRoom(log){
  var all=[],moves=[]
  log.forEach(function(q){
    var a=q.b.map(function(p){return p?('pnbrqk'.indexOf(p.toLowerCase())+1)*(p==p.toUpperCase()?1:-1):0}),turn=q.t?-1:1,last=all[all.length-1],found=null
    if(last)chessMoves(last).some(function(m){
      var next=chessNext(last,m)
      if(next.turn==turn&&next.a.join()==a.join())found=[m,next]
      return found
    })
    if(found){moves.push(found[0]);all.push(found[1]);return}
    // Moves made while the app was closed are unknown, so the review starts after them.
    function home(k,r,s){return a[k]==6*s&&a[r]==4*s}
    all=[{a:a,turn:turn,castle:(home(4,0,-1)?1:0)|(home(4,7,-1)?2:0)|(home(60,56,1)?4:0)|(home(60,63,1)?8:0),ep:-1,half:0}]
    moves=[]
  })
  return {all:all,moves:moves}
}

// Signed pieces, white positive. Squares run from a8 to h1.
function chessStart(){
  var a=[-4,-2,-3,-5,-6,-3,-2,-4],p=seq(8,function(){
    return 1
  })
  return {a:a.concat(p.map(function(){
    return -1
  }),seq(32,function(){
    return 0
  }),p,a.map(function(v){
    return -v
  })),castle:15,ep:-1,half:0,turn:1}
}
var vectors=[[1,0],[0,1],[-1,0],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]],knights=[[1,2],[-1,2],[1,-2],[-1,-2],[2,1],[-2,1],[-2,-1],[2,-1]]
function dest(i,x,y){
  var a=i%8+x,b=F(i/8)+y;
  return a<0||a>7||b<0||b>7?-1:a+b*8
}
function attacked(a,i,side){
  for(var k=0;k<8;k++){
    var d=vectors[k],j=i,l=0
    while((j=dest(j,d[0],d[1]))>=0){
      l++;
      var p=a[j]*side;
      if(!p)continue
      if(p==5||p==(k<4?4:3)||l==1&&(p==6||p==1&&k>=4&&d[1]==side))return true;
      break
    }
    if(a[dest(i,knights[k][0],knights[k][1])]==side*2)return true
  }
  return false
}
function chessNext(z,m){
  var a=z.a.slice(),i=m[0],j=m[1],p=a[i],s=z.turn,r=z.castle
  if(A(p)==1&&j==z.ep)a[j+s*8]=0
  if(A(p)==6){
    r&=s==1?3:12;
    if(A(i-j)==2){
      var h=i<j?i+3:i-4;
      a[(i+j)/2]=a[h];
      a[h]=0
    }
  }
  if(i==0||j==0)r&=14;
  if(i==7||j==7)r&=13;
  if(i==56||j==56)r&=11;
  if(i==63||j==63)r&=7
  var reset=A(p)==1||a[j];
  a[i]=0;
  a[j]=m[2]?s*m[2]:p
  return {a:a,turn:-s,castle:r,ep:A(p)==1&&A(i-j)==16?(i+j)/2:-1,half:reset?0:z.half+1}
}
function chessMoves(z){
  var a=z.a,s=z.turn,out=[]
  function add(i,j){
    if(j<0||a[j]*s>0||A(a[j])==6)return
    var prom=A(a[i])==1&&(j<8||j>=56),m=[i,j,prom?5:0],t=chessNext(z,m)
    if(!attacked(t.a,t.a.indexOf(s*6),-s)){
      out.push(m);
      if(prom)for(var k=2;k<5;k++)out.push([i,j,k])
    }
  }
  for(var i=0;i<64;i++){
    var p=a[i]*s;
    if(p<=0)continue
    if(p==1){
      var j=i-s*8;
      if(a[j]===0){
        add(i,j);
        if(F(i/8)==(s==1?6:1)&&a[j-s*8]===0)add(i,j-s*8)
      }
      for(var u=-1;u<=1;u+=2){
        j=dest(i,u,-s);
        if(j>=0&&(a[j]*s<0||j==z.ep))add(i,j)
      }
      continue
    }
    var dirs=p==2?knights:vectors
    for(var h=p==3?4:0;h<(p==4?4:8);h++){
      var d=dirs[h];
      j=i;
      while((j=dest(j,d[0],d[1]))>=0){
        add(i,j);
        if(a[j]||p==2||p==6)break
      }
    }
    if(p==6&&i==(s==1?60:4)&&!attacked(a,i,-s)){
      for(u=-1;u<=1;u+=2){
        var mask=(s==1?4:1)*(u<0?1:2)
        if(z.castle&mask&&a[i+(u>0?3:-4)]==4*s&&!a[i+u]&&!a[i+2*u]&&(u>0||!a[i-3])&&!attacked(a,i+u,-s))add(i,i+2*u)
      }
    }
  }
  return out
}
function checked(z){
  return attacked(z.a,z.a.indexOf(z.turn*6),-z.turn)
}
// A quick answer on the main thread, for hints only.
function chessBest(z,past,ms){
  var answer=localEngine.think({game:'chess',position:z,past:past||[],depth:12,ms:engineSpeed&&engineSpeed<12?M.min(ms,250):ms})
  return answer&&answer.move
}

// Full-strength opinion about a position, for the advantage bar and the review.
function judgeChess(z,past,line,ms,done){
  askChess({game:'chess',position:z,past:past,line:line,depth:24,ms:ms,judge:true,style:1},stockfishUsable()?{elo:0,ms:ms}:null,done)
}
function chessSelect(vertical){
  labButton(vertical)
  var x=vertical?34:88,w=vertical?700:848,y=vertical?445:374
  var choices=[['Z botem','bot'],['Zagadki','puzzles'],['2 osoby','local'],['Online','online']]
  var choice=save.chessMode||(save.localChess?'local':'bot')
  choices.forEach(function(option,i){
    btn(x+i*w/4,y,w/4-9,58,option[0],function(){
      if(option[1]=='puzzles')return choose(84)
      if(option[1]=='online')return openLive(18)
      save.chessMode=option[1]
      save.localChess=option[1]=='local'
      persist()
      dirty=true
    },choice==option[1]?gold:null)
  })
  if(choice=='local')clockSetup(x,y+80,w-6,56)
  if(choice=='bot'){
    ;[['Łatwy',0],['Normalny',1],['Trudny',2],['Mistrz',4],['Własne Elo',3]].forEach(function(row,n){
      var label=row[0],i=row[1]
      btn(x+n*w/5,y+80,w/5-9,56,label,function(){
        D=i
        save.d18=i
        persist()
        dirty=true
      },D==i?mint:null)
    })
  }
  var custom=choice=='bot'&&D==3
  if(custom)eloRow(vertical?174:302,y+148,52)
  save.stages18=false
  save.localChess=choice=='local'
  playButton(vertical?126:369,y+(custom?212:171),vertical?516:286,72)
  if(choice=='bot')txt('Silnik: '+(stockfishLevel(D)?'Stockfish '+stockfishPick()+' (licencja GPL)':'Orbita'),vertical?384:512,y+(custom?310:270),17,'#afc3dc')
}

