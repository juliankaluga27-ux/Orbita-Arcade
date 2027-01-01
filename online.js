var inkEndpoint='https://multiplicatingkid.pl/multiplayerinkdeck/api.php'
var inkRoomPattern=/^[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{8}$/
var inkTokenPattern=/^[0-9a-f]{64}$/
var inkRoomPending=false

var inkGameNames={15:'checkers',16:'ttt',18:'chess'}

function inkSelect(vertical,gameType,y){
  var x=vertical?34:88,w=vertical?700:848
  var session=readInkRoom(gameType)
  if(inkRoomPending){
    txt('Trwa łączenie z InkDeckiem…',vertical?384:512,y,24,white)
    return
  }
  txt(session?'Zapisany pokój  '+session.code:'Utwórz pokój lub dołącz kodem z InkDecka.',vertical?384:512,y,24,white)
  btn(x,y+43,w/2-9,64,session?'Wznów pokój':'Utwórz pokój',function(){
    openInkGame(gameType,session?'resume':'create')
  },mint)
  if(!session)btn(x+w/2,y+43,w/2-9,64,'Dołącz kodem',function(){
    askOrbita('Wpisz kod pokoju InkDeck','code',function(code){openInkGame(gameType,'join',code)})
  })
}

function inkRoomStorage(gameType){
  return gameType=='chess'?'orbitaInkChess':gameType=='checkers'?'orbitaInkCheckers':'orbitaInkTtt'
}

function readInkRoom(gameType){
  try{
    var room=JSON.parse(localStorage.getItem(inkRoomStorage(gameType))||'null')
    if(room&&inkRoomPattern.test(room.code)&&inkTokenPattern.test(room.token))return room
  }catch(ignore){}
  return null
}

function storeInkRoom(gameType,room){
  try{
    if(room)localStorage.setItem(inkRoomStorage(gameType),JSON.stringify(room))
    else localStorage.removeItem(inkRoomStorage(gameType))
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

function openInkGame(gameType,action,code){
  if(inkRoomPending)return
  disableHacket()
  var screen=id
  go('play')
  // The review needs the board code, so it loads in the background.
  if(gameType!='ttt')loadGame(screen,function(){dirty=true})
  var log=readLog()
  var game=g={online:true,input:function(){},hint:function(){},step:function(){},draw:function(){}}
  var room=readInkRoom(gameType),snapshot=null,selected=-1,promotion=null
  var busy=false,lastPoll=0,status='Łączenie…',received=0,stopped=false
  var size=gameType=='ttt'?3:8
  var cellSize=gameType=='ttt'?200:79
  var b=board(size,size,cellSize,gameType=='ttt'?212:196,gameType=='ttt'?117:103)
  function current(){return g===game&&id==screen&&(mode=='play'||mode=='pause')}
  // Every board of the current game is kept, so that it can be reviewed when it ends.
  function readLog(){
    try{var q=JSON.parse(localStorage.getItem('orbitaInkLog-'+gameType)||'null');if(q&&Array.isArray(q.list))return q}catch(ignore){}
    return {code:'',list:[]}
  }
  function record(data){
    var state=data.state,list=log.list,last=list[list.length-1]
    if(gameType=='ttt')return
    if(log.code!=data.code||log.over&&!state.over){log={code:data.code,list:list=[],over:false};last=null}
    // A capture in progress is not a whole move yet.
    if(!(state.forced>=0&&!state.over)&&(!last||last.t!=state.turn||last.b.join()!=state.board.join()))list.push({b:state.board,t:state.turn})
    log.over=!!state.over
    try{localStorage.setItem('orbitaInkLog-'+gameType,JSON.stringify(log))}catch(ignore){}
  }
  function reviewRoom(){
    if(!gameReady(screen))return say('Wczytuję…')
    var rules=gameType=='checkers'&&roomRules(snapshot.state.rules),black=snapshot.side==1
    var q=rules?draughtsFromRoom(log.list,rules):chessFromRoom(log.list)
    function mine(turn){return turn==(black?-1:1)}
    if(!q.moves.length)return say('Nie ma zapisanych ruchów tej partii.')
    openReview(rules?draughtsReview(q.all,q.moves,rules,mine,black):chessReview(q.all,q.moves,mine,black))
  }
  // With the arrows code on, the best move shows on this screen only.
  var plan=null,planFor=''
  function think(){
    if(!save.arrows||gameType=='ttt'||!gameReady(screen)||!canMove())return
    var state=snapshot.state,rules=gameType=='checkers'&&roomRules(state.rules),turn=state.turn?-1:1
    // During a capture the plan made at its start still holds.
    if(state.forced>=0&&plan&&plan.indexOf(state.forced)>=0)return
    var now=state.board.join()+state.turn
    if(planFor==now)return
    planFor=now
    plan=null
    function got(answer){if(g===game&&planFor==now&&answer&&answer.move){plan=rules?answer.move.p:answer.move.slice(0,2);dirty=true}}
    if(rules){
      if(state.forced>=0)return
      judgeDraughts(state.board.map(Number),turn,rules,[],600,got)
    }else{
      var q=chessFromRoom(log.list),z=q.all[q.all.length-1]
      if(z&&z.turn==turn)judgeChess(z,z.half?q.all.slice(0,-1).slice(-z.half):[],z.half?q.moves.slice(-z.half):[],600,got)
    }
  }
  function message(text){status=text;dirty=true}
  function accept(data){
    if(!data||data.game!=gameType||!inkRoomPattern.test(data.code)||!data.state||!Array.isArray(data.state.board)||
       data.state.board.length!=size*size||!Array.isArray(data.legal))return message('Nieprawidłowa odpowiedź serwera.')
    if(room&&data.code!=room.code)return message('Serwer zwrócił inny pokój.')
    if(!room){
      if(!inkTokenPattern.test(data.token))return message('Brakuje klucza gracza.')
      room={code:data.code,token:data.token}
      storeInkRoom(gameType,room)
    }
    if(snapshot&&data.revision<snapshot.revision)return
    if(!snapshot||data.revision!=snapshot.revision){
      selected=-1
      promotion=null
    }
    if(!snapshot||data.revision!=snapshot.revision)record(data)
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
        if(!error&&(payload.action=='create'||payload.action=='join')&&data&&data.game==gameType&&
           inkRoomPattern.test(data.code)&&inkTokenPattern.test(data.token)){
          storeInkRoom(gameType,{code:data.code,token:data.token})
        }
        if(!error&&payload.action=='leave')storeInkRoom(gameType,null)
        return
      }
      if(error){
        if(payload.action=='state'&&http==403){
          room=null
          snapshot=null
          storeInkRoom(gameType,null)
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
    var data=gameType=='ttt'?{to:m.to}:{from:m.from,to:m.to}
    if(gameType=='chess')data.promotion=piece||'q'
    command('move',data)
  }
  function canMove(){
    return snapshot&&snapshot.joined&&!snapshot.state.over&&snapshot.side==snapshot.state.turn&&!busy
  }
  function cell(i){return gameType!='ttt'&&snapshot&&snapshot.side==1?63-i:i}
  game.input=function(t,x,y){
    if(t||!canMove()||promotion)return
    var i=b.at(x,y)
    if(i<0)return
    i=cell(i)
    for(var k=0;k<snapshot.legal.length;k++){
      var m=snapshot.legal[k]
      if(m.to!=i||gameType!='ttt'&&m.from!=selected)continue
      var piece=snapshot.state.board[selected]
      if(gameType=='chess'&&piece.toLowerCase()=='p'&&(i<8||i>=56))promotion=m
      else move(m)
      return
    }
    selected=snapshot.legal.some(function(m){return m.from==i})?i:-1
  }
  game.step=function(){
    think()
    if(!stopped&&room&&!busy&&Date.now()-lastPoll>=(canMove()?2300:snapshot&&snapshot.joined&&!snapshot.state.over?500:1200))command('state')
    if(snapshot&&snapshot.state.clock_started&&!snapshot.state.over&&tick%3==0)dirty=true
  }
  function leave(){
    if(!room||busy)return
    askOrbita('Opuścić pokój? Trwająca partia zakończy się poddaniem.','confirm',function(){
      command('leave',null,function(){
        stopped=true
        storeInkRoom(gameType,null)
        go('select')
      })
    })
  }
  game.draw=function(){
    var state=snapshot&&snapshot.state,ready=snapshot&&snapshot.joined
    var sideName=snapshot&&(gameType=='ttt'?(snapshot.side?'O':'X'):(snapshot.side?'czarne':'białe'))
    game.info=snapshot?snapshot.code+' · '+sideName:'Online InkDeck'
    game.stageText='Online'
    b.base()
    for(var i=0;i<size*size;i++){
      var si=cell(i),x=b.x(i),y=b.y(i),p=state?state.board[si]:''
      if(gameType=='ttt'){
        b.tile(i,'#25365d')
        if(p=='X'){
          line(x-48,y-48,x+48,y+48,red,17)
          line(x+48,y-48,x-48,y+48,red,17)
        }else if(p=='O'){
          dot(x,y,62,mint)
          dot(x,y,45,'#25365d')
        }
        continue
      }
      box(x-39.5,y-39.5,79,79,si==selected?gold:(i+F(i/8))%2?'#aa805d':'#f0dbb7')
      if(p&&gameType=='chess'){
        var symbol='pnbrqk'.indexOf(p.toLowerCase())+1
        drawChessFigure(p==p.toUpperCase()?symbol:-symbol,x,y)
      }
      if(p&&gameType=='checkers'){
        dot(x,y+3,33,navy)
        dot(x,y,29,p>0?white:'#283956')
        dot(x,y,19,p>0?'#ead3ae':'#526581')
        if(A(p)==2)sprite(14,x,y,43)
      }
    }
    if(canMove()&&gameType!='ttt')snapshot.legal.forEach(function(m){if(m.from==selected)dot(b.x(cell(m.to)),b.y(cell(m.to)),9,'#198276')})
    if(save.arrows&&plan&&canMove()&&!promotion&&(planFor==state.board.join()+state.turn||state.forced>=0)){
      var way=state.forced>=0?plan.slice(M.max(0,plan.indexOf(state.forced))):plan
      way=way.map(cell)
      if(way.length>1){if(gameType=='chess')moveArrow(b.x(way[0]),b.y(way[0]),b.x(way[1]),b.y(way[1]));else draughtsArrow(b,way,79)}
    }
    var messageText=status
    if(!messageText&&snapshot){
      if(!ready)messageText='Czekam na drugiego gracza'
      else if(state.over)messageText=state.winner==null?'Remis':state.winner==snapshot.side?'Wygrana':'Przegrana'
      if(state.over&&state.reason=='czas')messageText=tr(messageText)+' • '+tr('koniec czasu')
      else messageText=state.turn==snapshot.side?'Twój ruch':'Ruch drugiego gracza'
    }
    if(snapshot&&!ready){
      box(222,300,580,190,navy,24,mint)
      txt('Podaj ten kod drugiej osobie',512,342,24)
      txt(snapshot.code.split('').join(' '),512,398,50,gold,'center',540)
      txt('Niech wybierze Online, a potem Dołącz kodem.',512,455,20,white,'center',540)
    }
    if(gameType=='checkers'&&state)messageText=tr(messageText)+'  •  '+tr(state.rules=='english'?'Zasady angielskie: dama o 1 pole, dowolne bicie':'Zasady polskie: dama lata, dowolne bicie')
    if(portrait)game.footer=messageText
    else txt(messageText,512,752,19,white,'center',700)
    if(state&&state.seconds>0&&state.remaining){
      var elapsed=state.clock_started&&!state.over?(Date.now()-received)/1000:0
      drawClocks(state.remaining.map(function(time,side){return M.max(0,time-(state.turn==side?elapsed:0))}),state.clock_started&&!state.over?state.turn:-1,snapshot.side)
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
      // Only finished games, and only when the engine settings allow it.
      if(state&&state.over&&gameType!='ttt'&&save.lab&&lab('online'))btn(838,450,170,54,'Analiza partii',reviewRoom,mint)
    }else if(!busy)btn(838,370,170,54,'Wróć',function(){go('select')})
  }
  if(action=='resume')command('state')
  else if(action=='create')send({action:'create',game:gameType,rules:gameType=='checkers'?'polish':undefined,seconds:gameType=='chess'?save.clockTime||0:0,increment:gameType=='chess'&&save.clockTime?save.clockAdd||0:0})
  else send({action:'join',game:gameType,code:code})
}

function drawChessFigure(piece,x,y){
  var light=piece>0
  dot(x,y+1,32,light?'#513b2b':'#f2dfbd')
  dot(x,y,29,light?'#fff5df':'#14233a')
  txt(' ♟♞♝♜♛♚'[A(piece)],x,y,51,light?'#1a2a3d':'#fff5df')
}
