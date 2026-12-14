games[18]=function(o){
  var b=board(8,8,79,196,103),z=chessStart(),sel=-1,tip=-1,hist=[],delay=0,promo=null,local=!!save.localChess
  function index(s){
    return (8-Number(s[1]))*8+s.charCodeAt(0)-97
  }
  var opening=['','e2e4 e7e5','d2d4 d7d5','c2c4 e7e5','g1f3 d7d5','e2e4 c7c5','e2e4 c7c6','d2d4 g8f6','e2e4 e7e6','e2e4 d7d5'][L]
  if(opening)opening.split(' ').forEach(function(q){
    z=chessNext(z,[index(q),index(q.slice(2))])
  })
  var legal=chessMoves(z)
  function play(m){
    hist.push(z);
    z=chessNext(z,m);
    sel=tip=-1;
    promo=null;
    dirty=true;
    legal=chessMoves(z)
    if(!legal.length&&checked(z)){
      o.result=z.turn<0?'Mat • wygrywają białe':'Mat • wygrywają czarne';
      return end(local||z.turn<0)
    }
    var material=z.a.filter(function(v){
      return v&&A(v)!=6
    })
    if(!legal.length||z.half>=100||!material.length||material.length==1&&[2,3].indexOf(A(material[0]))>=0||hist.filter(function(t){
      return t.turn==z.turn&&t.castle==z.castle&&t.ep==z.ep&&t.a.join()==z.a.join()
    }).length>=2){
      o.result='Remis';
      o.penalty=2;
      return end(true)
    }
    if(z.turn<0&&!local)delay=12
  }
  o.step=function(){
    if(delay&&!--delay)play(D==0&&rand(3)==0?legal[rand(legal.length)]:chessBest(z,D+1))
  }
  o.input=function(t,x,y){
    if(t||delay||promo)return;
    var i=b.at(x,y),m=legal.filter(function(v){
      return v[0]==sel&&v[1]==i
    })
    if(m.length>1){
      promo=m;
      return
    }
    if(m.length)return play(m[0]);
    sel=z.a[i]*z.turn>0?i:-1;
    tip=-1
  }
  o.hint=function(){
    if(delay||promo)return;
    var m=chessBest(z,2);
    sel=m[0];
    tip=m[1]
  }
  o.draw=function(){
    o.info=(z.turn==1?'Białe':local?'Czarne':'Komputer')+(checked(z)?'  •  Szach':'');
    b.base()
    z.a.forEach(function(p,i){
      var x=b.x(i),y=b.y(i),light=(i+F(i/8))%2==0
      box(x-39.5,y-39.5,79,79,i==sel?gold:i==tip?mint:light?'#f0dbb7':'#aa805d')
      if(p){
        var sym=' ♟♞♝♜♛♚'[A(p)];
        txt(sym,x+1,y+3,64,navy);
        txt(sym,x,y,61,p>0?white:'#101d35')
      }
      if(i>=56)txt('abcdefgh'[i-56],x+30,y+30,12,navy);
      if(i%8==0)txt(8-F(i/8),x-30,y-29,12,navy)
    })
    legal.forEach(function(m){
      if(m[0]==sel)dot(b.x(m[1]),b.y(m[1])+(z.a[m[1]]?26:0),m[1]==tip?13:9,m[1]==tip?red:'#198276')
    })
    if(promo)promo.forEach(function(m,i){
      btn(838,178+i*70,172,54,['','','Skoczek','Goniec','Wieża','Hetman'][m[2]],function(){
        play(m)
      })
    })
    else{
      btn(837,260,175,55,'Cofnij',function(){
        if(hist.length){
          z=hist.pop();
          if(!local&&z.turn<0&&hist.length)z=hist.pop();
          delay=0;
          sel=tip=-1;
          legal=chessMoves(z)
        }
      })
      btn(837,340,175,55,local?'Tryb z botem':'Graj we dwoje',function(){
        if(!hist.length){
          local=save.localChess=!local;
          save.chessMode=local?'local':'bot';
          persist()
        }else say('Wybierz tryb przed pierwszym ruchem.')
      })
    }
  }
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
function chessBest(z,depth){
  var nodes=0,values=[0,100,320,330,500,900,20000],limitNodes=depth>=3?3600:1200
  function score(z){
    var val=0
    for(var i=0;i<64;i++){
      var p=z.a[i];
      if(!p)continue;
      var s=p>0?1:-1,center=7-A(i%8-3.5)-A(F(i/8)-3.5)
      val+=s*(values[A(p)]+(A(p)==1?(s>0?6-F(i/8):F(i/8)-1)*6:0)+center*(A(p)==6?-3:3))
    }
    return val*z.turn
  }
  function search(t,d,lo,hi){
    nodes++;
    if(!d||nodes>limitNodes)return [score(t)]
    var list=chessMoves(t),result=[-1e7]
    if(!list.length)return [checked(t)?-100000-d:0]
    list.sort(function(x,y){
      return values[A(t.a[y[1]])]-values[A(t.a[x[1]])]+(y[2]-x[2])*100
    })
    for(var j=0;j<list.length;j++){
      var m=list[j],child=chessNext(t,m),v=-search(child,d-1,-hi,-lo)[0]
      if(v>result[0])result=[v,m];
      lo=M.max(lo,v);
      if(lo>=hi||nodes>limitNodes)break
    }
    return result
  }
  return search(z,depth,-1e7,1e7)[1]
}



var inkEndpoint='https://multiplicatingkid.pl/multiplayerinkdeck/api.php'
var inkRoomPattern=/^[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{8}$/
var inkTokenPattern=/^[0-9a-f]{64}$/
var inkRoomPending=false

function chessSelect(vertical){
  var x=vertical?34:88,w=vertical?700:848,y=vertical?445:374
  var choices=[['Z botem','bot'],['2 osoby','local'],['Online InkDeck','online']]
  var choice=save.chessMode||(save.localChess?'local':'bot')
  choices.forEach(function(option,i){
    btn(x+i*w/3,y,w/3-9,58,option[0],function(){
      save.chessMode=option[1]
      save.localChess=option[1]=='local'
      persist()
      dirty=true
    },choice==option[1]?gold:null)
  })
  if(choice=='online'){
    var session=readInkRoom()
    if(inkRoomPending){
      txt('Trwa łączenie z InkDeckiem…',vertical?384:512,y+120,24,white)
      return
    }
    txt(session?'Zapisany pokój  '+session.code:'Utwórz pokój lub dołącz kodem z InkDecka.',vertical?384:512,y+120,24,white)
    btn(x,y+163,w/2-9,64,session?'Wznów pokój':'Utwórz pokój',function(){openInkChess(session?'resume':'create')},mint)
    if(!session)btn(x+w/2,y+163,w/2-9,64,'Dołącz kodem',function(){
      askOrbita('Wpisz kod pokoju InkDeck','code',function(code){openInkChess('join',code)})
    })
    return
  }
  if(choice=='bot'){
    ;['Łatwy','Normalny','Trudny'].forEach(function(label,i){
      btn(x+i*w/3,y+80,w/3-9,56,label,function(){
        D=i
        save.d18=i
        persist()
        dirty=true
      },D==i?mint:null)
    })
  }
  btn(vertical?126:369,y+171,vertical?516:286,72,'GRAJ',function(){
    save.stages18=false
    save.localChess=choice=='local'
    start()
  },gold)
}

function readInkRoom(){
  try{
    var room=JSON.parse(localStorage.orbitaInkChess||'null')
    if(room&&inkRoomPattern.test(room.code)&&inkTokenPattern.test(room.token))return room
  }catch(ignore){}
  return null
}

function storeInkRoom(room){
  try{
    if(room)localStorage.orbitaInkChess=JSON.stringify(room)
    else localStorage.removeItem('orbitaInkChess')
  }catch(ignore){}
}

function inkRequest(payload,done){
  var request=new XMLHttpRequest(),finished=false
  function finish(error,data,status){
    if(finished)return
    finished=true
    done(error,data,status)
  }
  try{
    request.open('POST',inkEndpoint,true)
    request.timeout=15000
    request.setRequestHeader('Content-Type','application/json')
    request.onload=function(){
      var response
      try{response=JSON.parse(request.responseText)}catch(ignore){}
      if(request.status>=200&&request.status<300&&response&&response.ok)finish(null,response,request.status)
      else finish(response&&response.error||'Serwer InkDeck nie odpowiedział poprawnie.',null,request.status)
    }
    request.onerror=request.ontimeout=function(){finish('Sprawdź połączenie z serwerem InkDeck.',null,0)}
    request.send(JSON.stringify(payload))
  }catch(ignore){finish('Nie udało się połączyć z serwerem InkDeck.',null,0)}
}

function openInkChess(action,code){
  if(inkRoomPending)return
  go('play')
  var game=g={online:true,input:function(){},hint:function(){},step:function(){},draw:function(){}}
  var room=readInkRoom(),snapshot=null,selected=-1,promotion=null
  var busy=false,lastPoll=0,status='Łączenie…',received=0,stopped=false
  var b=board(8,8,79,196,103)
  function current(){return g===game&&id==18&&(mode=='play'||mode=='pause')}
  function message(text){status=text;dirty=true}
  function accept(data){
    if(!data||data.game!='chess'||!inkRoomPattern.test(data.code)||!data.state||!Array.isArray(data.state.board)||
       data.state.board.length!=64||!Array.isArray(data.legal))return message('Nieprawidłowa odpowiedź serwera.')
    if(room&&data.code!=room.code)return message('Serwer zwrócił inny pokój.')
    if(!room){
      if(!inkTokenPattern.test(data.token))return message('Brakuje klucza gracza.')
      room={code:data.code,token:data.token}
      storeInkRoom(room)
    }
    if(snapshot&&data.revision<snapshot.revision)return
    if(!snapshot||data.revision!=snapshot.revision){
      selected=-1
      promotion=null
    }
    snapshot=data
    received=Date.now()
    message('')
  }
  function send(payload,callback){
    if(busy)return
    var allocating=payload.action=='create'||payload.action=='join'
    busy=true
    if(allocating)inkRoomPending=true
    inkRequest(payload,function(error,data,http){
      busy=false
      if(allocating)inkRoomPending=false
      dirty=true
      lastPoll=Date.now()
      // Keep newly allocated rooms resumable if navigation happened during the request.
      if(!current()){
        if(!error&&(payload.action=='create'||payload.action=='join')&&data&&data.game=='chess'&&
           inkRoomPattern.test(data.code)&&inkTokenPattern.test(data.token)){
          storeInkRoom({code:data.code,token:data.token})
        }
        if(!error&&payload.action=='leave')storeInkRoom(null)
        return
      }
      if(error){
        if(payload.action=='state'&&http==403){
          room=null
          snapshot=null
          storeInkRoom(null)
        }
        message(error)
        return
      }
      if(callback)callback();else accept(data)
    })
  }
  function command(action,move,callback){
    if(!room)return
    send({action:action,code:room.code,token:room.token,revision:snapshot?snapshot.revision:0,move:move||null},callback)
  }
  function move(m,piece){
    promotion=null
    command('move',{from:m.from,to:m.to,promotion:piece||'q'})
  }
  function canMove(){
    return snapshot&&snapshot.joined&&!snapshot.state.over&&snapshot.side==snapshot.state.turn&&!busy
  }
  function cell(i){return snapshot&&snapshot.side==1?63-i:i}
  game.input=function(t,x,y){
    if(t||!canMove()||promotion)return
    var i=b.at(x,y)
    if(i<0)return
    i=cell(i)
    for(var k=0;k<snapshot.legal.length;k++){
      var m=snapshot.legal[k]
      if(m.from!=selected||m.to!=i)continue
      var piece=snapshot.state.board[selected]
      if(piece.toLowerCase()=='p'&&(i<8||i>=56))promotion=m
      else move(m)
      return
    }
    selected=snapshot.legal.some(function(m){return m.from==i})?i:-1
  }
  game.step=function(){
    if(!stopped&&room&&!busy&&Date.now()-lastPoll>=2300)command('state')
    if(snapshot&&snapshot.state.clock_started&&tick%30==0)dirty=true
  }
  function leave(){
    if(!room||busy)return
    askOrbita('Opuścić pokój? Trwająca partia zakończy się poddaniem.','confirm',function(){
      command('leave',null,function(){
        stopped=true
        storeInkRoom(null)
        go('select')
      })
    })
  }
  function clockLabel(seconds){
    var remaining=M.max(0,M.ceil(seconds)),s=remaining%60
    return F(remaining/60)+':'+(s<10?'0':'')+s
  }
  game.draw=function(){
    var state=snapshot&&snapshot.state,ready=snapshot&&snapshot.joined
    game.info=snapshot?snapshot.code+' · '+(snapshot.side?'czarne':'białe'):'Online InkDeck'
    game.stageText='Online'
    b.base()
    for(var i=0;i<64;i++){
      var si=cell(i),x=b.x(i),y=b.y(i),p=state?state.board[si]:''
      box(x-39.5,y-39.5,79,79,si==selected?gold:(i+F(i/8))%2?'#aa805d':'#f0dbb7')
      if(p){
        var symbol='♟♞♝♜♛♚'['pnbrqk'.indexOf(p.toLowerCase())]
        txt(symbol,x+1,y+3,64,navy)
        txt(symbol,x,y,61,p.toUpperCase()==p?white:'#101d35')
      }
    }
    if(canMove())snapshot.legal.forEach(function(m){if(m.from==selected)dot(b.x(cell(m.to)),b.y(cell(m.to)),9,'#198276')})
    var messageText=status
    if(!messageText&&snapshot){
      if(!ready)messageText='Czekam na drugiego gracza'
      else if(state.over)messageText=state.winner==null?'Remis':state.winner==snapshot.side?'Wygrana':'Przegrana'
      else messageText=state.turn==snapshot.side?'Twój ruch':'Ruch drugiego gracza'
    }
    if(portrait)game.footer=messageText
    else txt(messageText,512,752,19,white,'center',700)
    if(state&&state.seconds>0&&state.remaining){
      var elapsed=state.clock_started&&!state.over?(Date.now()-received)/1000:0
      var clocks=state.remaining.map(function(time,side){return clockLabel(time-(state.turn==side?elapsed:0))})
      game.info+=' · '+clocks.join(' / ')
    }
    if(promotion){
      ;[['Hetman','q'],['Wieża','r'],['Goniec','b'],['Skoczek','n']].forEach(function(piece,j){
        btn(838,175+j*68,170,54,piece[0],function(){move(promotion,piece[1])})
      })
    }else if(room){
      if(ready)btn(838,290,170,54,state.over?(state.rematch_offer!==null&&state.rematch_offer!==snapshot.side?'Przyjmij rewanż':'Rewanż'):
        state.draw_offer!==null&&state.draw_offer!==snapshot.side?'Przyjmij remis':'Zaproponuj remis',function(){
          command(state.over?'rematch':'draw')
        })
      btn(838,370,170,54,'Opuść pokój',leave)
    }else if(!busy)btn(838,370,170,54,'Wróć',function(){go('select')})
  }
  if(action=='resume')command('state')
  else if(action=='create')send({action:'create',game:'chess',seconds:0,increment:0})
  else send({action:'join',game:'chess',code:code})
}
