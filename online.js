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
      var code=window.prompt('Wpisz 8 znaków kodu pokoju InkDeck','')
      if(code===null)return
      code=code.toUpperCase().replace(/\s/g,'')
      if(!inkRoomPattern.test(code)){
        window.alert('Kod pokoju składa się z ośmiu znaków.')
        return
      }
      openInkChess('join',code)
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
    if(!window.confirm('Opuścić pokój? Trwająca partia zakończy się poddaniem.'))return
    command('leave',null,function(){
      stopped=true
      storeInkRoom(null)
      go('select')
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
